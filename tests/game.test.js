// Matching logic checks: run with `node tests/game.test.js`
const { COUNTRIES, normalize } = require("../js/countries.js");
const { createMatcher, formatTime } = require("../js/game.js");

let failures = 0;
const check = (ok, msg) => { if (!ok) { failures++; console.log("FAIL:", msg); } };
const m = createMatcher(COUNTRIES);
const id = (name) => COUNTRIES.find((c) => c.name === name).id;
const match = (typed, guessed = new Set()) => m.match(normalize(typed), guessed);

// Every official name and every alias is recognised, letter by letter, only when complete.
for (const c of COUNTRIES) {
  const r = match(c.name);
  check(r && r.id === c.id, `${c.name} not recognised`);
  const full = normalize(c.name);
  for (let i = 1; i < full.length; i++) {
    const p = match(full.slice(0, i));
    check(!p || p.id !== c.id || c.keys.includes(full.slice(0, i)), `${c.name}: prefix "${full.slice(0, i)}" accepted`);
  }
}

// Spec examples
for (const t of ["South Korea", "south-korea", "southkorea", "SOUTH KOREA"]) check(match(t)?.id === id("South Korea"), t);
check(match("UNITED STATES")?.id === id("United States"), "UNITED STATES");
check(match("Côte d'Ivoire")?.id === id("Ivory Coast"), "Côte d'Ivoire");
check(match("cotedivoire")?.id === id("Ivory Coast"), "cotedivoire");

// Every name is accepted instantly; a following longer name is tracked as a continuation
const g = new Set();
const cont = m.continuation("niger", id("Niger"), g);
check(cont && cont.keys.includes("nigeria"), "niger should allow continuing to nigeria");
check(m.resolveContinuation(cont, "i")?.kind === "partial", "nigeri is partial");
const r = m.resolveContinuation(cont, "ia");
check(r?.kind === "other" && r.id === id("Nigeria"), "nigeria swaps niger for nigeria");
check(m.resolveContinuation(cont, "b") === null, "niger + b is unrelated");
check(m.continuation("niger", id("Niger"), new Set([id("Nigeria")])) === null, "no continuation once nigeria is guessed");
check(m.continuation("germany", id("Germany"), g) === null, "germany has no continuation");
const vc = m.continuation("vaticancity", id("Vatican City"), g);
check(m.resolveContinuation(vc, "state")?.kind === "same", "vatican city state is the same country");
check(match("guinea")?.id === id("Guinea") && match("dominica")?.id === id("Dominica"), "guinea/dominica");

// Duplicates are reported as already named
check(match("france", new Set([id("France")])).already === true, "duplicate france");

check(formatTime(900) === "15:00" && formatTime(61) === "1:01" && formatTime(0) === "0:00", "formatTime");

console.log(failures ? `\n${failures} failure(s)` : "All game logic checks passed.");
process.exit(failures ? 1 : 0);
