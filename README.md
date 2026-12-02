# Countries of the World – Geography Study Game

Type all 195 countries (193 UN members + Vatican City + Palestine) in 15 minutes and learn where they are.

## Run

Open `index.html` in a browser. No build step, server, or internet connection needed
(D3, TopoJSON and the Natural Earth 1:50m world map are bundled in `vendor/`).

## Files

- `js/countries.js` – the 195 countries: name, continent, marker coordinates, alternative names, and the `normalize()` function (letters a–z only).
- `js/game.js` – matching logic (complete names only; waits briefly when a name is the start of another, e.g. Niger → Nigeria) and time formatting.
- `js/app.js` – map, input handling, timer, results screen.
- `css/style.css` – styles.

## Tests

```bash
node tests/data.test.js   # 195 countries, unique aliases, normalization, every marker inside its country on the map
node tests/game.test.js   # recognition of every name, no partial matches, prefix handling, duplicates
```
