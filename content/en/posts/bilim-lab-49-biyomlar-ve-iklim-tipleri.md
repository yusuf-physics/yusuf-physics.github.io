---
title: "Bilim Lab 49 · Biomes and Climate Types: From Twelve Months to a Landscape"
date: 2026-12-26T01:40:00+03:00
summary: "Monthly 1991–2020 normals for 48 real stations (16 in Türkiye): a step-by-step Köppen–Geiger decision tree, the Whittaker biome diagram, the Walter–Lieth climate diagram, a climograph, world and Türkiye maps. Warm, dry, raise or move a climate to the other hemisphere; draw your own. A Köppen phase map, altitude belts from the Kaçkar Mountains to Kilimanjaro, a warming scenario, the Thornthwaite water balance, Holdridge life zones and a climate quiz. Checked with 21 tests."
tags: ["Bilim Lab", "Geography", "Climate", "Simulation"]
category: "App"
math: true
---

Twelve monthly mean temperatures and twelve monthly rainfall totals are enough to say, to a large extent, whether a place will carry rain forest, Mediterranean scrub, steppe, taiga or tundra. In 1900 Wladimir Köppen looked at vegetation maps and reduced those boundaries to a handful of temperature and rainfall thresholds; the system is still in use. In this lab you can classify the climates of 48 real stations, place them on the biome map, redraw a climate diagram by hand, climb a mountain, or warm the world and watch the classes shift. The interface is in Turkish.

<div class="app-actions">
<a class="pdf-card" href="/bilim-lab/49/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/></svg></span>
  <span class="pdf-text"><strong>Open the simulation</strong><small>Runs in the browser · Turkish interface</small></span>
</a>
</div>

<div class="app-shots single">
  <figure><img src="/bilim-lab/ekran/49.jpg" alt="The Whittaker biome diagram: annual mean temperature across, annual precipitation up; tundra, taiga, temperate forest, shrubland, desert, savanna and rain forest as coloured areas. The 48 stations are dots in Köppen colours; an arrow from London points to London warmed by 4 °C. The side panel shows Köppen class Cfa, an annual mean of 15.7 °C and 615 mm of precipitation" loading="lazy"><figcaption>The Whittaker diagram and the “London +4 °C” scenario: with every month 4 °C warmer, London moves from Cfb to Cfa</figcaption></figure>
</div>

### What is in it

- **Six views:** the Whittaker biome diagram (all stations, an arrow for the change); the Walter–Lieth climate diagram (dry and humid periods, rainfall above 100 mm, frost months; a comparison station dashed); an equirectangular world map; a map of Türkiye with the classes of its 16 stations; the path of the selected climate through the Köppen decision tree with the value at each threshold; a climograph (the monthly temperature–rainfall loop).
- **Change the climate:** add or remove warmth in every month, scale rainfall by a factor, raise the station (6.5 °C/km, optional orographic rainfall increase) or move it to the other hemisphere. Köppen, Whittaker, Holdridge, the Thornthwaite water balance, the UNEP aridity index, the de Martonne index, continentality, the rainfall regime and the growing season update at once. The five most similar stations are listed.
- **Draw your own climate:** drag each month's temperature and rainfall point on the climate diagram; the class updates instantly.
- **Twelve presets:** the Mediterranean climate (İzmir and San Francisco), Rize and Erzurum (two faces of one mountain range), the Central Anatolian steppe, the monsoon, from hot desert to ice desert, taiga and tundra, raising Ankara, London +4 °C, moving Sydney north, altitude at the equator, the borderline station Trabzon, climbing Kilimanjaro.
- **Charts:** continentality (annual temperature range against latitude), day length at the selected latitude, and how the main groups of the 48 stations change under the scenario.
- **Tools:** a Köppen phase map (classes on the plane of temperature change and rainfall factor; click to apply); altitude belts, the tree line and their shift with warming for the Kaçkar Mountains, the Taurus, Erciyes, Kilimanjaro and the Andes; a warming and rainfall scenario for all stations (with a Mediterranean-basin option); the Thornthwaite–Mather water balance with adjustable soil capacity and a monthly table; a quiz that asks for the class of a hidden station from its climate diagram.
- **Reference:** a searchable, sortable station table (each linked to its source); the criteria, vegetation and local examples of 25 Köppen classes; how the aridity threshold is computed and other indices; Türkiye's six climate regions; the nine Whittaker biomes; a timeline; common misconceptions. An eleven-part theory section, eight “try it yourself” questions, a share code, CSV and image download.

### Model

The Köppen–Geiger classification follows the criteria of Peel and colleagues (2007). The boundary of the arid group (B) depends on temperature and on the season of rainfall:

$$P_{\text{th}} = 2\,\bar T + \begin{cases}0 & \ge 70\%\text{ of rain in winter}\\ 28 & \ge 70\%\text{ of rain in summer}\\ 14 & \text{otherwise}\end{cases}\qquad P < 10\,P_{\text{th}} \Rightarrow \text{B}.$$

Then the tree asks whether the warmest month is below 10 °C (E), whether the coldest month is at least 18 °C (A) and whether it is above 0 °C (C or D); summer or winter drought and summer warmth give the second and third letters. Potential evapotranspiration follows Thornthwaite:

$$I=\sum_{i=1}^{12}\Big(\frac{T_i}{5}\Big)^{1.514},\qquad \mathrm{PET}_i = 16\Big(\frac{10\,T_i}{I}\Big)^{a}\,\frac{N_i}{12}\,\frac{d_i}{30}\ \text{mm},$$

where $N_i$ is the day length, $d_i$ the number of days in the month and $a$ a cubic polynomial in $I$. Soil moisture is tracked month by month with the Thornthwaite–Mather method. Biomes come from the digitised polygons of Ricklefs' (2008) Whittaker diagram (R package plotbiomes). Temperature falls with altitude at 6.5 °C/km.

### Validation

- **Classification:** all 18 stations far from a boundary get the Köppen class Wikipedia gives (Manaus Am, Cairo BWh, London Cfb, Moscow Dfb, Beijing Dwa, Konya BSk, Rize Cfa, Vostok EF, Utqiagvik ET…). Shifting Sydney's months by six and moving it north leaves its class unchanged (Cfa). Yakutsk is Dfc with the 1991–2020 normals and Dfd when 1.2 °C colder.
- **Day length:** 12.00 hours at the equator on the equinox; 14.95 hours at 41° N on 21 June (equal to the analytic value); 24 hours on the Arctic Circle.
- **Water balance:** Thornthwaite's two formulas meet within 3% at 26.5 °C (133.2 and 136.5 mm/month); London's annual PET is 687 mm (650–700 mm in the literature); for all 48 stations annual rainfall equals actual evapotranspiration plus surplus to within 1 mm.
- **Other indices:** de Martonne index 18.3 for Ankara (semi-arid); Gorczyński continentality 89 for Yakutsk and 8.7 for London; Holdridge biotemperature 27.4 °C for Manaus (tropical belt); Antalya cools by 6.5 °C when raised 1000 m; the Kaçkar profile runs C → D → E from coast to summit.
- **Scenarios:** at +2 °C, 6 of the 48 stations change class (Ankara Csa → BSk, Moscow Dfb → Dfa, Tehran BSk → BSh, Dakar BSh → BWh…). Ankara's phase map holds 12 different classes. All 21 tests can also be run from inside the page.

Sources: station normals are taken from Wikipedia climate tables (for Türkiye the source is the 1991–2020 normals of the [Turkish State Meteorological Service](https://www.mgm.gov.tr/); each station is linked in the table on the page); Peel, Finlayson and McMahon, [Updated world map of the Köppen–Geiger climate classification](https://hess.copernicus.org/articles/11/1633/2007/) (2007); Beck et al., [Present and future Köppen–Geiger climate classification maps](https://www.nature.com/articles/sdata2018214) (2018); [plotbiomes](https://github.com/valentinitnelav/plotbiomes) (Whittaker polygons); Thornthwaite (1948); Holdridge (1947); [Natural Earth](https://www.naturalearthdata.com/) country borders.

### Simplifications

Summer and winter are taken as April–September and October–March in the northern hemisphere; for stations very close to the equator (Nairobi, Quito) this split is artificial. The C/D boundary is 0 °C; with Köppen's original −3 °C some stations would be classed differently. The Whittaker polygons ignore seasonality. Thornthwaite PET depends only on temperature and day length, not on wind, humidity or radiation. Warming is applied equally to every month and station; in reality winters, the poles and continental interiors warm faster. The vegetation belts in the mountain profiles are general textbook values; the Erciyes, Kilimanjaro and Andes profiles are derived from a nearby station. Some stations give rainfall only; the Moscow data are a 2009–2018 average; US stations were converted from °F and inches; station elevations and coordinates are approximate.

This simulation was prepared with the help of AI (Claude). The whole series: [Bilim Lab](/en/posts/bilim-lab/).
