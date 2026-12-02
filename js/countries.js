// The 195 countries: 193 UN member states + Vatican City + Palestine.
// Row format: [display name, continent, latitude, longitude, [alternative names]]
// Marker coordinates are placed inside each country's territory (capital or main
// landmass for small/island states). Alternative names are matched after the same
// normalization as typed input (letters a–z only), so punctuation in them is irrelevant.
// Alternative names must be complete names (no shortened forms like "Sao Tome" or
// "St Vincent"); only a few very common abbreviations are kept (UK, USA, UAE, DRC).
(function () {
  const EU = "Europe", AS = "Asia", AF = "Africa", NA = "North America", SA = "South America", OC = "Oceania";

  const ROWS = [
    // ---------- Europe (45) ----------
    ["Albania", EU, 41.15, 20.17, []],
    ["Andorra", EU, 42.51, 1.52, []],
    ["Austria", EU, 47.52, 14.55, []],
    ["Belarus", EU, 53.71, 27.95, []],
    ["Belgium", EU, 50.50, 4.47, []],
    ["Bosnia and Herzegovina", EU, 43.92, 17.68, ["Bosnia-Herzegovina", "Bosnia & Herzegovina"]],
    ["Bulgaria", EU, 42.73, 25.49, []],
    ["Croatia", EU, 45.60, 16.20, []],
    ["Cyprus", EU, 34.90, 33.00, []],
    ["Czechia", EU, 49.82, 15.47, ["Czech Republic"]],
    ["Denmark", EU, 56.10, 9.20, []],
    ["Estonia", EU, 58.60, 25.01, []],
    ["Finland", EU, 62.50, 26.00, []],
    ["France", EU, 46.60, 2.40, []],
    ["Germany", EU, 51.17, 10.45, []],
    ["Greece", EU, 39.30, 22.00, []],
    ["Hungary", EU, 47.16, 19.50, []],
    ["Iceland", EU, 64.96, -19.02, []],
    ["Ireland", EU, 53.20, -8.00, ["Republic of Ireland", "Eire"]],
    ["Italy", EU, 41.20, 15.20, []],
    ["Latvia", EU, 56.88, 24.60, []],
    ["Liechtenstein", EU, 47.16, 9.55, []],
    ["Lithuania", EU, 55.17, 23.88, []],
    ["Luxembourg", EU, 49.75, 6.13, []],
    ["Malta", EU, 35.90, 14.43, []],
    ["Moldova", EU, 47.20, 28.50, ["Republic of Moldova"]],
    ["Monaco", EU, 43.753, 7.407, []],
    ["Montenegro", EU, 42.71, 19.37, []],
    ["Netherlands", EU, 52.13, 5.29, ["Holland"]],
    ["North Macedonia", EU, 41.61, 21.75, []],
    ["Norway", EU, 61.50, 9.50, []],
    ["Poland", EU, 51.92, 19.15, []],
    ["Portugal", EU, 39.60, -8.00, []],
    ["Romania", EU, 45.94, 24.97, []],
    ["Russia", EU, 62.00, 95.00, ["Russian Federation"]],
    ["San Marino", EU, 43.94, 12.46, []],
    ["Serbia", EU, 44.02, 21.00, []],
    ["Slovakia", EU, 48.67, 19.70, ["Slovak Republic"]],
    ["Slovenia", EU, 46.15, 14.99, []],
    ["Spain", EU, 40.20, -3.70, []],
    ["Sweden", EU, 62.00, 16.00, []],
    ["Switzerland", EU, 46.82, 8.23, []],
    ["Ukraine", EU, 49.00, 31.40, []],
    ["United Kingdom", EU, 53.00, -1.80, ["UK", "Great Britain"]],
    ["Vatican City", EU, 41.902, 12.434, ["Holy See", "Vatican City State"]],

    // ---------- Asia (47) ----------
    ["Afghanistan", AS, 33.90, 67.70, []],
    ["Armenia", AS, 40.07, 45.04, []],
    ["Azerbaijan", AS, 40.14, 47.58, []],
    ["Bahrain", AS, 26.07, 50.56, []],
    ["Bangladesh", AS, 23.68, 90.36, []],
    ["Bhutan", AS, 27.51, 90.43, []],
    ["Brunei", AS, 4.54, 114.73, ["Brunei Darussalam"]],
    ["Cambodia", AS, 12.57, 104.99, ["Kampuchea"]],
    ["China", AS, 35.90, 104.20, ["People's Republic of China"]],
    ["Georgia", AS, 42.32, 43.36, []],
    ["India", AS, 22.00, 79.00, []],
    ["Indonesia", AS, -0.80, 114.00, []],
    ["Iran", AS, 32.43, 53.69, ["Islamic Republic of Iran", "Persia"]],
    ["Iraq", AS, 33.22, 43.68, []],
    ["Israel", AS, 30.80, 34.85, []],
    ["Japan", AS, 36.20, 138.25, []],
    ["Jordan", AS, 30.59, 36.24, []],
    ["Kazakhstan", AS, 48.02, 66.92, []],
    ["Kuwait", AS, 29.31, 47.48, []],
    ["Kyrgyzstan", AS, 41.20, 74.77, ["Kyrgyz Republic", "Kirghizia"]],
    ["Laos", AS, 19.86, 102.50, ["Lao PDR", "Lao People's Democratic Republic"]],
    ["Lebanon", AS, 33.85, 35.86, []],
    ["Malaysia", AS, 4.21, 101.98, []],
    ["Maldives", AS, 4.197, 73.503, []],
    ["Mongolia", AS, 46.86, 103.85, []],
    ["Myanmar", AS, 21.91, 95.96, ["Burma"]],
    ["Nepal", AS, 28.39, 84.12, []],
    ["North Korea", AS, 40.34, 127.51, ["Democratic People's Republic of Korea", "Korea North"]],
    ["Oman", AS, 21.51, 55.92, []],
    ["Pakistan", AS, 30.38, 69.35, []],
    ["Palestine", AS, 31.95, 35.25, ["State of Palestine", "Palestinian Territories"]],
    ["Philippines", AS, 15.95, 121.42, []],
    ["Qatar", AS, 25.35, 51.18, []],
    ["Saudi Arabia", AS, 23.89, 45.08, []],
    ["Singapore", AS, 1.35, 103.82, []],
    ["South Korea", AS, 35.91, 127.77, ["Republic of Korea", "Korea South"]],
    ["Sri Lanka", AS, 7.87, 80.77, ["Ceylon"]],
    ["Syria", AS, 34.80, 38.99, ["Syrian Arab Republic"]],
    ["Tajikistan", AS, 38.86, 71.28, []],
    ["Thailand", AS, 15.87, 100.99, ["Siam"]],
    ["Timor-Leste", AS, -8.87, 125.73, ["East Timor"]],
    ["Turkey", AS, 38.96, 35.24, ["Türkiye"]],
    ["Turkmenistan", AS, 38.97, 59.56, []],
    ["United Arab Emirates", AS, 23.42, 53.85, ["UAE"]],
    ["Uzbekistan", AS, 41.38, 64.59, []],
    ["Vietnam", AS, 14.06, 108.28, ["Viet Nam"]],
    ["Yemen", AS, 15.55, 48.52, []],

    // ---------- Africa (54) ----------
    ["Algeria", AF, 28.03, 1.66, []],
    ["Angola", AF, -11.20, 17.87, []],
    ["Benin", AF, 9.31, 2.32, []],
    ["Botswana", AF, -22.33, 24.68, []],
    ["Burkina Faso", AF, 12.24, -1.56, []],
    ["Burundi", AF, -3.37, 29.92, []],
    ["Cabo Verde", AF, 15.12, -23.60, ["Cape Verde"]],
    ["Cameroon", AF, 5.70, 12.35, []],
    ["Central African Republic", AF, 6.61, 20.94, []],
    ["Chad", AF, 15.45, 18.73, []],
    ["Comoros", AF, -11.70, 43.30, []],
    ["Democratic Republic of the Congo", AF, -2.90, 23.60, ["DR Congo", "DRC", "Democratic Republic of Congo", "Congo-Kinshasa", "Congo DR", "Congo (Kinshasa)", "Zaire"]],
    ["Republic of the Congo", AF, -0.80, 15.20, ["Republic of Congo", "Congo-Brazzaville", "Congo Republic", "Congo (Brazzaville)"]],
    ["Djibouti", AF, 11.83, 42.59, []],
    ["Egypt", AF, 26.82, 30.80, []],
    ["Equatorial Guinea", AF, 1.65, 10.27, []],
    ["Eritrea", AF, 15.36, 38.85, []],
    ["Eswatini", AF, -26.52, 31.47, ["Swaziland"]],
    ["Ethiopia", AF, 9.15, 40.49, []],
    ["Gabon", AF, -0.80, 11.61, []],
    ["Gambia", AF, 13.44, -15.31, []],
    ["Ghana", AF, 7.95, -1.02, []],
    ["Guinea", AF, 10.40, -10.90, []],
    ["Guinea-Bissau", AF, 12.00, -15.00, []],
    ["Ivory Coast", AF, 7.54, -5.55, ["Côte d'Ivoire", "Cote d'Ivoire"]],
    ["Kenya", AF, 0.02, 37.91, []],
    ["Lesotho", AF, -29.61, 28.23, []],
    ["Liberia", AF, 6.43, -9.43, []],
    ["Libya", AF, 26.34, 17.23, []],
    ["Madagascar", AF, -19.00, 46.80, []],
    ["Malawi", AF, -13.25, 34.30, []],
    ["Mali", AF, 17.57, -3.99, []],
    ["Mauritania", AF, 20.50, -10.50, []],
    ["Mauritius", AF, -20.25, 57.55, []],
    ["Morocco", AF, 31.79, -7.09, []],
    ["Mozambique", AF, -18.67, 35.53, []],
    ["Namibia", AF, -22.96, 18.49, []],
    ["Niger", AF, 17.61, 8.08, []],
    ["Nigeria", AF, 9.08, 8.68, []],
    ["Rwanda", AF, -1.94, 29.87, []],
    ["São Tomé and Príncipe", AF, 0.25, 6.60, ["Sao Tome and Principe", "Sao Tome & Principe"]],
    ["Senegal", AF, 14.50, -14.45, []],
    ["Seychelles", AF, -4.68, 55.49, []],
    ["Sierra Leone", AF, 8.46, -11.78, []],
    ["Somalia", AF, 5.15, 46.20, []],
    ["South Africa", AF, -30.56, 22.94, []],
    ["South Sudan", AF, 6.88, 31.31, []],
    ["Sudan", AF, 15.00, 30.00, []],
    ["Tanzania", AF, -6.37, 34.89, ["United Republic of Tanzania"]],
    ["Togo", AF, 8.62, 0.98, []],
    ["Tunisia", AF, 33.89, 9.54, []],
    ["Uganda", AF, 1.37, 32.29, []],
    ["Zambia", AF, -13.13, 27.85, []],
    ["Zimbabwe", AF, -19.02, 29.15, []],

    // ---------- North America (23) ----------
    ["Antigua and Barbuda", NA, 17.08, -61.80, ["Antigua & Barbuda"]],
    ["Bahamas", NA, 25.03, -77.40, []],
    ["Barbados", NA, 13.17, -59.55, []],
    ["Belize", NA, 17.19, -88.50, []],
    ["Canada", NA, 56.13, -106.35, []],
    ["Costa Rica", NA, 9.75, -83.75, []],
    ["Cuba", NA, 21.52, -77.78, []],
    ["Dominica", NA, 15.41, -61.36, []],
    ["Dominican Republic", NA, 18.74, -70.16, []],
    ["El Salvador", NA, 13.79, -88.90, []],
    ["Grenada", NA, 12.12, -61.68, []],
    ["Guatemala", NA, 15.78, -90.23, []],
    ["Haiti", NA, 18.97, -72.29, []],
    ["Honduras", NA, 15.20, -86.24, []],
    ["Jamaica", NA, 18.11, -77.30, []],
    ["Mexico", NA, 23.63, -102.55, []],
    ["Nicaragua", NA, 12.87, -85.21, []],
    ["Panama", NA, 8.54, -80.78, []],
    ["Saint Kitts and Nevis", NA, 17.30, -62.73, ["St Kitts and Nevis", "Saint Kitts & Nevis", "St Kitts & Nevis", "Saint Christopher and Nevis"]],
    ["Saint Lucia", NA, 13.91, -60.98, ["St Lucia"]],
    ["Saint Vincent and the Grenadines", NA, 13.25, -61.20, ["St Vincent and the Grenadines", "Saint Vincent and Grenadines", "St Vincent and Grenadines", "Saint Vincent & the Grenadines", "St Vincent & the Grenadines"]],
    ["Trinidad and Tobago", NA, 10.45, -61.25, ["Trinidad & Tobago"]],
    ["United States", NA, 39.80, -98.60, ["United States of America", "USA"]],

    // ---------- South America (12) ----------
    ["Argentina", SA, -36.00, -65.00, []],
    ["Bolivia", SA, -16.29, -63.59, []],
    ["Brazil", SA, -10.30, -53.10, []],
    ["Chile", SA, -30.00, -70.80, []],
    ["Colombia", SA, 4.57, -74.30, []],
    ["Ecuador", SA, -1.83, -78.18, []],
    ["Guyana", SA, 4.86, -58.93, []],
    ["Paraguay", SA, -23.44, -58.44, []],
    ["Peru", SA, -9.19, -75.02, []],
    ["Suriname", SA, 3.92, -56.03, ["Surinam"]],
    ["Uruguay", SA, -32.52, -55.77, []],
    ["Venezuela", SA, 7.00, -66.00, []],

    // ---------- Oceania (14) ----------
    ["Australia", OC, -25.27, 133.78, []],
    ["Fiji", OC, -17.80, 178.00, []],
    ["Kiribati", OC, -0.712, 174.468, []],
    ["Marshall Islands", OC, 7.09, 171.25, []],
    ["Micronesia", OC, 6.88, 158.22, ["Federated States of Micronesia"]],
    ["Nauru", OC, -0.53, 166.93, []],
    ["New Zealand", OC, -41.80, 172.60, ["Aotearoa"]],
    ["Palau", OC, 7.50, 134.58, []],
    ["Papua New Guinea", OC, -6.31, 143.96, []],
    ["Samoa", OC, -13.631, -172.437, ["Western Samoa"]],
    ["Solomon Islands", OC, -9.65, 160.16, []],
    ["Tonga", OC, -21.18, -175.20, []],
    ["Tuvalu", OC, -8.52, 179.20, []],
    ["Vanuatu", OC, -15.38, 166.96, []],
  ];

  const CONTINENTS = [EU, AS, AF, NA, SA, OC];

  // Lowercase, strip accents, keep only letters a–z.
  function normalize(text) {
    return String(text)
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .toLowerCase()
      .replace(/[^a-z]/g, "");
  }

  const COUNTRIES = ROWS.map(([name, continent, lat, lon, alts], id) => {
    const keys = new Set();
    for (const n of [name, ...alts]) {
      // Also accept the name without the word "and" ("Trinidad Tobago").
      const variants = [n, n.replace(/\s+(and|&)\s+/gi, " ")];
      for (const v of variants) {
        const k = normalize(v);
        keys.add(k);
        keys.add("the" + k); // "The Gambia", "The Bahamas", "The Netherlands"...
        if (k.startsWith("saint")) keys.add("st" + k.slice(5));
      }
    }
    return { id, name, continent, lat, lon, keys: [...keys] };
  });

  const api = { COUNTRIES, CONTINENTS, normalize };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else window.CountryData = api;
})();
