(function () {
  const { COUNTRIES, CONTINENTS, normalize } = window.CountryData;
  const { GAME_SECONDS, createMatcher, formatTime } = window.Game;
  const TOTAL = COUNTRIES.length;

  const $ = (id) => document.getElementById(id);
  const el = {
    start: $("start-screen"), game: $("game"), answer: $("answer"), feedback: $("feedback"),
    score: $("score"), completed: $("completed"), remaining: $("remaining"), timer: $("timer"),
    progressBar: $("progress-bar"), progressText: $("progress-text"),
    controls: $("controls"), results: $("results"), tooltip: $("tooltip"), mapWrap: $("map-wrap"),
    pauseBtn: $("pause-btn"), pauseOverlay: $("pause-overlay"),
  };

  const matcher = createMatcher(COUNTRIES);
  const state = { phase: "start", guessed: new Set(), startedAt: 0, endedAt: 0, tick: null, cont: null, pausedAt: 0, pausedTotal: 0 };

  // ======================= Map =======================
  const W = 1000;
  const svg = d3.select("#map");
  const features = topojson
    .feature(WORLD_TOPO, WORLD_TOPO.objects.countries)
    .features.filter((f) => f.properties.name !== "Antarctica");
  const projection = d3.geoNaturalEarth1().rotate([-11, 0]);
  projection.fitWidth(W, { type: "FeatureCollection", features });
  const geoPath = d3.geoPath(projection);
  const [[, y0], [, y1]] = geoPath.bounds({ type: "FeatureCollection", features });
  const H = Math.ceil(y1 - y0 + 16);
  projection.translate([projection.translate()[0], projection.translate()[1] - y0 + 8]);
  svg.attr("viewBox", `0 0 ${W} ${H}`);

  const landLayer = svg.append("g");
  const landPaths = landLayer
    .selectAll("path").data(features).join("path")
    .attr("class", "land").attr("d", geoPath);

  // Link each country to the map shape containing its marker (for light green fill).
  const shapeOf = new Map();
  const boxes = features.map((f) => d3.geoBounds(f));
  for (const c of COUNTRIES) {
    features.some((f, i) => {
      const [[x0, la0], [x1, la1]] = boxes[i];
      const inLon = x0 <= x1 ? c.lon >= x0 && c.lon <= x1 : c.lon >= x0 || c.lon <= x1;
      if (inLon && c.lat >= la0 && c.lat <= la1 && d3.geoContains(f, [c.lon, c.lat])) {
        shapeOf.set(c.id, landPaths.nodes()[i]);
        return true;
      }
      return false;
    });
  }

  for (const c of COUNTRIES) [c.x, c.y] = projection([c.lon, c.lat]);

  const markerLayer = svg.append("g");
  const markers = markerLayer
    .selectAll("circle").data(COUNTRIES, (d) => d.id).join("circle")
    .attr("class", "marker")
    .on("mouseenter", (event, d) => showTooltip(d))
    .on("mouseleave", hideTooltip)
    .on("click", (event, d) => zoomToCountry(d));
  const markerNodes = markers.nodes();

  let transform = d3.zoomIdentity;
  function placeMarkers() {
    const k = transform.k;
    const r = Math.min(6, 3.2 + k * 0.5);
    markers
      .attr("cx", (d) => transform.applyX(d.x))
      .attr("cy", (d) => transform.applyY(d.y))
      .attr("r", r);
  }

  const zoom = d3.zoom()
    .scaleExtent([1, 24])
    .translateExtent([[0, 0], [W, H]])
    .on("zoom", (event) => {
      transform = event.transform;
      landLayer.attr("transform", transform);
      placeMarkers();
      hideTooltip();
    });
  svg.call(zoom).on("dblclick.zoom", null);
  placeMarkers();

  function zoomBy(factor) { svg.call(zoom.scaleBy, factor); }
  function zoomToCountry(c) {
    const k = Math.max(transform.k, 5);
    svg.call(zoom.transform, d3.zoomIdentity.translate(W / 2, H / 2).scale(k).translate(-c.x, -c.y));
  }
  $("zoom-in").addEventListener("click", () => { zoomBy(1.6); refocus(); });
  $("zoom-out").addEventListener("click", () => { zoomBy(1 / 1.6); refocus(); });
  $("zoom-reset").addEventListener("click", () => { svg.call(zoom.transform, d3.zoomIdentity); refocus(); });

  // Names are only revealed for guessed countries, or for all once the game is over.
  function showTooltip(c) {
    const reveal = state.phase === "ended" || state.guessed.has(c.id);
    if (!reveal) return hideTooltip();
    const svgRect = svg.node().getBoundingClientRect();
    const scale = svgRect.width / W;
    el.tooltip.textContent = c.name;
    el.tooltip.style.left = transform.applyX(c.x) * scale + "px";
    el.tooltip.style.top = transform.applyY(c.y) * scale + "px";
    el.tooltip.hidden = false;
  }
  function hideTooltip() { el.tooltip.hidden = true; }

  function setMarker(c, ok) {
    markerNodes[c.id].classList.toggle("ok", ok);
    if (ok) markerNodes[c.id].parentNode.appendChild(markerNodes[c.id]); // keep guessed markers on top
    const shape = shapeOf.get(c.id);
    if (shape) shape.classList.toggle("ok", ok);
  }

  // ======================= Game flow =======================
  function startGame() {
    initAudio();
    clearInterval(state.tick);
    state.guessed = new Set();
    state.cont = null;
    state.phase = "playing";
    state.startedAt = Date.now();
    state.endedAt = 0;
    state.pausedAt = 0;
    state.pausedTotal = 0;
    for (const c of COUNTRIES) setMarker(c, false);
    // Restore original marker order (DOM order was changed when markers turned green).
    for (const node of markerNodes) markerLayer.node().appendChild(node);

    el.start.hidden = true;
    el.game.hidden = false;
    el.results.hidden = true;
    el.controls.hidden = false;
    el.pauseOverlay.hidden = true;
    el.pauseBtn.textContent = "Pause";
    $("restart-confirm").hidden = true;
    $("restart-btn").hidden = false;
    el.answer.disabled = false;
    el.answer.value = "";
    setFeedback("");
    svg.call(zoom.transform, d3.zoomIdentity);
    updateStats();
    updateTimer();
    state.tick = setInterval(updateTimer, 250);
    el.answer.focus();
  }

  function endGame(reason) {
    if (state.phase !== "playing") return;
    if (state.pausedAt) resumeGame();
    state.phase = "ended";
    state.endedAt = Date.now();
    clearInterval(state.tick);
    el.answer.disabled = true;
    el.answer.value = "";
    setFeedback("");
    updateTimer();
    renderResults(reason);
  }

  // ---------- Pause ----------
  function pauseGame() {
    if (state.phase !== "playing" || state.pausedAt) return;
    state.pausedAt = Date.now();
    el.answer.disabled = true;
    el.pauseOverlay.hidden = false; // covers the map so a pause can't be used to study it
    el.pauseBtn.textContent = "Resume";
    hideTooltip();
    updateTimer();
  }
  function resumeGame() {
    if (!state.pausedAt) return;
    state.pausedTotal += Date.now() - state.pausedAt;
    state.pausedAt = 0;
    el.answer.disabled = false;
    el.pauseOverlay.hidden = true;
    el.pauseBtn.textContent = "Pause";
    updateTimer();
    el.answer.focus();
  }

  function elapsedSeconds() {
    const now = state.endedAt || state.pausedAt || Date.now();
    return Math.min(GAME_SECONDS, (now - state.startedAt - state.pausedTotal) / 1000);
  }

  function updateTimer() {
    const left = Math.max(0, GAME_SECONDS - elapsedSeconds());
    el.timer.textContent = formatTime(Math.ceil(left));
    el.timer.parentElement.classList.toggle("low", left <= 60);
    if (left <= 0 && state.phase === "playing") endGame("timeout");
  }

  function updateStats() {
    const n = state.guessed.size;
    const pct = Math.round((n / TOTAL) * 100);
    el.score.textContent = n;
    el.completed.textContent = n;
    el.remaining.textContent = TOTAL - n;
    el.progressBar.style.width = (n / TOTAL) * 100 + "%";
    el.progressText.textContent = pct + "%";
  }

  function setFeedback(html) { el.feedback.innerHTML = html || "&nbsp;"; }

  // ---------- Sound ----------
  // A short two-note chime, built once as a WAV and played through a normal <audio> element.
  // (Safari can silently suspend Web Audio, and iPhones mute it with the silent switch.)
  function makeChimeUrl() {
    const rate = 22050, length = Math.round(rate * 0.27);
    const buf = new DataView(new ArrayBuffer(44 + length * 2));
    const text = (at, str) => [...str].forEach((ch, i) => buf.setUint8(at + i, ch.charCodeAt(0)));
    text(0, "RIFF"); buf.setUint32(4, 36 + length * 2, true); text(8, "WAVE");
    text(12, "fmt "); buf.setUint32(16, 16, true); buf.setUint16(20, 1, true); buf.setUint16(22, 1, true);
    buf.setUint32(24, rate, true); buf.setUint32(28, rate * 2, true); buf.setUint16(32, 2, true);
    buf.setUint16(34, 16, true); text(36, "data"); buf.setUint32(40, length * 2, true);
    const note = (t, freq, start) => {
      const x = t - start;
      if (x < 0 || x > 0.2) return 0;
      return Math.sin(2 * Math.PI * freq * x) * Math.min(1, x / 0.008) * Math.exp(-x * 22);
    };
    for (let i = 0; i < length; i++) {
      const t = i / rate;
      const v = 0.45 * (note(t, 880, 0) + note(t, 1320, 0.07));
      buf.setInt16(44 + i * 2, Math.max(-1, Math.min(1, v)) * 32767, true);
    }
    let bin = "";
    new Uint8Array(buf.buffer).forEach((byte) => (bin += String.fromCharCode(byte)));
    return "data:audio/wav;base64," + btoa(bin);
  }

  const chime = new Audio(makeChimeUrl());
  chime.preload = "auto";

  // Browsers only allow sound after a click: play it silently once when the game starts.
  function initAudio() {
    chime.muted = true;
    const restore = () => { chime.pause(); chime.currentTime = 0; chime.muted = false; };
    Promise.resolve(chime.play()).then(restore, restore);
  }

  function playCorrect() {
    chime.muted = false;
    chime.currentTime = 0;
    Promise.resolve(chime.play()).catch((err) => {
      if (err && err.name === "NotAllowedError") {
        el.feedback.append(" · Your browser is blocking sound for this page");
      }
    });
  }

  // ---------- Answers ----------
  // A complete name is accepted instantly. If it is also the start of a longer name
  // ("Niger" → "Nigeria", "Vatican City" → "Vatican City State"), the letters typed next are
  // checked against that longer name: finishing "Nigeria" swaps Niger for Nigeria.
  function accept(id, typedKey) {
    if (state.phase !== "playing" || state.guessed.has(id)) return;
    const c = COUNTRIES[id];
    state.guessed.add(id);
    setMarker(c, true);
    el.answer.value = "";
    state.cont = matcher.continuation(typedKey, id, state.guessed);
    setFeedback(`<span class="ok">✓ ${c.name}</span>`);
    playCorrect();
    updateStats();
    if (state.guessed.size === TOTAL) endGame("complete");
  }

  function unaccept(id) {
    state.guessed.delete(id);
    setMarker(COUNTRIES[id], false);
    updateStats();
  }

  // Returns true if the typed text was handled as the continuation of the previous answer.
  function handleContinuation(typed) {
    if (!state.cont) return false;
    if (!typed) return true;
    const r = matcher.resolveContinuation(state.cont, typed);
    if (!r) { state.cont = null; return false; }
    if (r.kind === "same") {
      el.answer.value = "";
      state.cont = matcher.continuation(r.full, state.cont.fromId, state.guessed);
    } else if (r.kind === "other") {
      unaccept(state.cont.fromId);
      accept(r.id, r.full);
    }
    return true;
  }

  function onInput() {
    if (state.phase !== "playing" || state.pausedAt) return;
    const typed = normalize(el.answer.value);
    if (handleContinuation(typed)) return;
    const m = matcher.match(typed, state.guessed);
    if (!m) return;
    if (m.already) {
      setFeedback(`${COUNTRIES[m.id].name} is already named`);
      if (m.immediate) el.answer.value = ""; // keep text if the user may be typing a longer name
      return;
    }
    accept(m.id, typed);
  }

  function refocus() { if (state.phase === "playing" && !state.pausedAt) el.answer.focus(); }

  // ======================= Results =======================
  function renderResults(reason) {
    const n = state.guessed.size;
    const missed = COUNTRIES.filter((c) => !state.guessed.has(c.id));
    const correct = COUNTRIES.filter((c) => state.guessed.has(c.id));
    const time = formatTime(elapsedSeconds());

    $("result-title").textContent = reason === "complete" ? "Congratulations!" : "Results";
    const msg = $("result-message");
    msg.classList.toggle("success", reason === "complete");
    msg.textContent =
      reason === "complete" ? `You named all 195 countries in ${time}.`
      : reason === "timeout" ? "Time's up."
      : "You gave up.";

    $("r-score").textContent = `${n} / ${TOTAL}`;
    $("r-correct").textContent = n;
    $("r-missed").textContent = missed.length;
    $("r-percent").textContent = Math.round((n / TOTAL) * 100) + "%";
    $("r-time").textContent = time;

    $("missed-heading").textContent = `Missed countries (${missed.length})`;
    renderGroups($("missed-list"), missed, "No missed countries — perfect score!");
    $("correct-count").textContent = correct.length;
    renderGroups($("correct-list"), correct, "None yet.");

    el.controls.hidden = true;
    el.results.hidden = false;
    el.results.scrollTop = 0;
  }

  function renderGroups(container, list, emptyText) {
    container.innerHTML = "";
    if (!list.length) {
      container.innerHTML = `<p class="none">${emptyText}</p>`;
      return;
    }
    for (const cont of CONTINENTS) {
      const items = list.filter((c) => c.continent === cont).sort((a, b) => a.name.localeCompare(b.name));
      if (!items.length) continue;
      const block = document.createElement("div");
      block.className = "continent";
      block.innerHTML = `<h4>${cont} <span>(${items.length})</span></h4>`;
      const ul = document.createElement("ul");
      for (const c of items) {
        const li = document.createElement("li");
        li.textContent = c.name;
        li.addEventListener("mouseenter", () => { markerNodes[c.id].classList.add("focus"); showTooltip(c); });
        li.addEventListener("mouseleave", () => { markerNodes[c.id].classList.remove("focus"); hideTooltip(); });
        li.addEventListener("click", () => {
          zoomToCountry(c);
          showTooltip(c);
          if (window.innerWidth <= 1000) el.mapWrap.scrollIntoView({ block: "start" });
        });
        ul.appendChild(li);
      }
      block.appendChild(ul);
      container.appendChild(block);
    }
  }

  // ======================= Events =======================
  $("start-btn").addEventListener("click", startGame);
  $("tryagain-btn").addEventListener("click", startGame);
  $("giveup-btn").addEventListener("click", () => endGame("giveup"));
  el.pauseBtn.addEventListener("click", () => (state.pausedAt ? resumeGame() : pauseGame()));
  $("resume-btn").addEventListener("click", resumeGame);
  // In-page confirmation (browser confirm() dialogs are blocked when the game is embedded).
  function showRestartConfirm(show) {
    $("restart-confirm").hidden = !show;
    $("restart-btn").hidden = show;
    if (show) $("restart-yes").focus(); else refocus();
  }
  $("restart-btn").addEventListener("click", () => showRestartConfirm(true));
  $("restart-no").addEventListener("click", () => showRestartConfirm(false));
  $("restart-yes").addEventListener("click", () => { showRestartConfirm(false); startGame(); });
  el.answer.addEventListener("input", onInput);

  // Typing anywhere goes into the answer box while playing.
  document.addEventListener("keydown", (e) => {
    if (state.phase !== "playing" || state.pausedAt || document.activeElement === el.answer) return;
    if (!$("restart-confirm").hidden) return;
    if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) el.answer.focus();
  });

  // Expose a tiny hook for automated testing in the browser console.
  window.__app = { state, COUNTRIES, endGame };
})();
