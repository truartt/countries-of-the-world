// Pure game logic (no DOM) so it can be unit-tested in Node.
(function () {
  const GAME_SECONDS = 15 * 60;

  /**
   * Builds a matcher over all accepted spellings (already normalized keys).
   *
   * match(input, guessed) → null if `input` is not a complete name, otherwise
   *   { id, already, immediate }  where `immediate` is false when a longer name still
   *   starts with the input (only used to decide whether to clear a duplicate).
   *
   * continuation(prefix, fromId, guessed) → the longer names that the user might still be
   *   typing after `prefix` was accepted ("niger" → "nigeria", "vaticancity" → "vaticancitystate"),
   *   or null if there are none.
   *
   * resolveContinuation(cont, typedAfter) → how to treat text typed right after an accepted name:
   *   null                      – unrelated, match it normally
   *   { kind: "partial" }       – still typing the longer name, keep the text
   *   { kind: "same", full }    – finished a longer spelling of the same country
   *   { kind: "other", id, full } – finished a different country ("Niger" was really "Nigeria")
   */
  function createMatcher(countries) {
    const keyToId = new Map();
    for (const c of countries) for (const k of c.keys) keyToId.set(k, c.id);
    const allKeys = [...keyToId.keys()];

    function match(input, guessed) {
      if (!input) return null;
      const id = keyToId.get(input);
      if (id === undefined) return null;
      const already = guessed.has(id);
      const longerExists = allKeys.some((k) => k.length > input.length && k.startsWith(input));
      return { id, already, immediate: !longerExists };
    }

    function continuation(prefix, fromId, guessed) {
      const keys = allKeys.filter((k) => {
        if (k.length <= prefix.length || !k.startsWith(prefix)) return false;
        const id = keyToId.get(k);
        return id === fromId || !guessed.has(id);
      });
      return keys.length ? { prefix, fromId, keys } : null;
    }

    function resolveContinuation(cont, typedAfter) {
      const full = cont.prefix + typedAfter;
      if (!cont.keys.some((k) => k.startsWith(full))) return null;
      if (!cont.keys.includes(full)) return { kind: "partial" };
      const id = keyToId.get(full);
      return id === cont.fromId ? { kind: "same", full } : { kind: "other", id, full };
    }

    return { match, continuation, resolveContinuation };
  }

  function formatTime(totalSeconds) {
    const s = Math.max(0, Math.round(totalSeconds));
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
  }

  const api = { GAME_SECONDS, createMatcher, formatTime };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else window.Game = api;
})();
