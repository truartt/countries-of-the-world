// Data checks: run with `node tests/data.test.js`
const path = require("path");
const fs = require("fs");
const vm = require("vm");
const { COUNTRIES, CONTINENTS, normalize } = require("../js/countries.js");

const root = path.join(__dirname, "..");
const ctx = { window: {} };
ctx.self = ctx.window; ctx.globalThis = ctx.window;
vm.createContext(ctx);
for (const f of ["vendor/d3.min.js", "vendor/topojson-client.min.js", "vendor/world-50m.js"]) {
  vm.runInContext(fs.readFileSync(path.join(root, f), "utf8"), ctx);
}
const d3 = ctx.window.d3 || ctx.d3;
const topojson = ctx.window.topojson || ctx.topojson;
const world = ctx.window.WORLD_TOPO;

let failures = 0;
const check = (ok, msg) => { if (!ok) { failures++; console.log("FAIL:", msg); } };

// 1. Exactly 195 countries, unique names, valid continents
check(COUNTRIES.length === 195, `expected 195 countries, got ${COUNTRIES.length}`);
check(new Set(COUNTRIES.map(c => c.name)).size === 195, "duplicate display names");
for (const c of COUNTRIES) check(CONTINENTS.includes(c.continent), `${c.name}: bad continent`);
const perCont = {};
for (const c of COUNTRIES) perCont[c.continent] = (perCont[c.continent] || 0) + 1;
console.log("Per continent:", perCont);

// 2. No alias belongs to two countries
const owner = new Map();
for (const c of COUNTRIES) for (const k of c.keys) {
  check(!owner.has(k) || owner.get(k) === c.id, `alias "${k}" used by ${COUNTRIES[owner.get(k)]?.name} and ${c.name}`);
  owner.set(k, c.id);
  check(k.length >= 2, `${c.name}: alias too short "${k}"`);
}

// 3. Normalization examples from the spec
const eq = (a, b) => check(normalize(a) === b, `normalize("${a}") = "${normalize(a)}", expected "${b}"`);
eq("South Korea", "southkorea"); eq("south-korea", "southkorea");
eq("UNITED STATES", "unitedstates"); eq("Côte d'Ivoire", "cotedivoire");
eq("  São Tomé & Príncipe!! ", "saotomeprincipe");
for (const typed of ["cote d'ivoire", "COTE D IVOIRE", "ivory-coast", "Sao Tome and Principe", "st. kitts & nevis",
  "Bosnia & Herzegovina", "the gambia", "TÜRKIYE", "czech republic", "vatican city", "holy see", "myanmar", "burma", "usa", "u.s.a."]) {
  check(owner.has(normalize(typed)), `"${typed}" not recognised`);
}
// Incomplete names must not match
for (const typed of ["united", "south", "north", "saint", "new", "papua", "republic", "korea", "guin", "pol", "ug",
  "sao tome", "st vincent", "saint vincent", "st kitts", "antigua", "trinidad", "bosnia", "vatican", "timor",
  "salvador", "emirates", "america", "solomons", "marshalls", "lao", "britain", "macedonia", "congo"]) {
  check(!owner.has(normalize(typed)), `incomplete "${typed}" should not match`);
}

// 4. Every marker lies inside the right country polygon (Tuvalu is not in the 50m atlas)
const ATLAS = {
  "Bosnia and Herzegovina": "Bosnia and Herz.", "North Macedonia": "Macedonia", "Vatican City": "Vatican",
  "Czechia": "Czechia", "Democratic Republic of the Congo": "Dem. Rep. Congo", "Republic of the Congo": "Congo",
  "Equatorial Guinea": "Eq. Guinea", "Eswatini": "eSwatini", "Ivory Coast": "Côte d'Ivoire",
  "São Tomé and Príncipe": "São Tomé and Principe", "South Sudan": "S. Sudan", "Central African Republic": "Central African Rep.",
  "Antigua and Barbuda": "Antigua and Barb.", "Dominican Republic": "Dominican Rep.", "Saint Kitts and Nevis": "St. Kitts and Nevis",
  "Saint Vincent and the Grenadines": "St. Vin. and Gren.", "United States": "United States of America",
  "Marshall Islands": "Marshall Is.", "Solomon Islands": "Solomon Is.",
};
const features = topojson.feature(world, world.objects.countries).features;
const byName = new Map(features.map(f => [f.properties.name, f]));
for (const c of COUNTRIES) {
  if (c.name === "Tuvalu") continue;
  const f = byName.get(ATLAS[c.name] || c.name);
  if (!f) { check(false, `${c.name}: no atlas feature`); continue; }
  check(d3.geoContains(f, [c.lon, c.lat]), `${c.name}: marker (${c.lat}, ${c.lon}) is outside its country`);
}

console.log(failures ? `\n${failures} failure(s)` : "\nAll data checks passed.");
process.exit(failures ? 1 : 0);
