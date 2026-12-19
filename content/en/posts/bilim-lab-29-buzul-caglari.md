---
title: "Bilim Lab 29 · Ice Ages: The Clock in the Sky"
date: 2026-12-20T01:05:00+03:00
summary: "Earth's orbit slowly changes shape, its axis nods and turns; when northern summers cool, ice sheets grow. Compute the Milankovitch cycles from a real orbital solution and compare them with 2 million years of seafloor and Antarctic ice-core records."
tags: ["Bilim Lab", "Climate", "Ice ages", "Simulation"]
category: "App"
math: true
---

Over the last 2.6 million years, ice sheets kilometres thick covered North America and Europe again and again and then retreated. The clock behind these cycles is in the sky: the eccentricity of Earth's orbit, the tilt of its axis (obliquity) and the turning of that axis (precession) change over tens of thousands of years. The total sunlight stays almost the same, but how it is shared between seasons and latitudes changes; when northern summers are cool enough, the winter snow does not melt and ice builds up. In this simulation you can compute these cycles from a real orbital solution and compare the result with records from seafloor sediments and Antarctic ice. The interface is in Turkish.

<div class="app-actions">
<a class="pdf-card" href="/bilim-lab/29/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/></svg></span>
  <span class="pdf-text"><strong>Open the simulation</strong><small>Runs in the browser · Turkish interface</small></span>
</a>
</div>

<div class="app-shots single">
  <figure><img src="/bilim-lab/ekran/29.jpg" alt="Last Glacial Maximum, 21,000 years ago: on the left the orbit seen from above, perihelion on 16 January; in the middle a North America cross-section with an ice sheet about 4.4 km thick, sea level −114 m, ice margin at 43°N; below, eccentricity, obliquity, precession, 65°N summer insolation and the LR04 ice volume with the Imbrie model over the last 150,000 years; on the right 65°N summer sun 469.6 W/m², Antarctica −9.4 °C, CO₂ 191 ppm" loading="lazy"><figcaption>The Last Glacial Maximum (21,000 years ago): about 4 km of ice over North America, sea level 114 m below today, Antarctica 9.4 °C colder, 191 ppm of CO₂ in the air. The timeline below shows the orbital cycles, 65°N summer insolation and ice volume on the same axis</figcaption></figure>
</div>

### What's inside

- **Orbit view:** the orbit at the selected time seen from above, with equinoxes, solstices and the date of perihelion. The eccentricity can be exaggerated tenfold so that it is visible.
- **Ice-sheet cross-section:** the schematic thickness and margin of the ice sheet on a 35–80°N section of North America, and a rough sea level. The amount of ice comes from the seafloor record or, if you choose, from the model.
- **Timeline:** eccentricity, obliquity, precession, the chosen summer forcing, the LR04 seafloor δ¹⁸O record with the Imbrie model, and EPICA Antarctic temperature with CO₂, stacked on the same time axis. A cursor can be dragged along it, and the Play button moves time forward.
- **Three charts:** the insolation difference between the selected time and today (a latitude × season heat map); daily insolation at 65°N through the year; a periodogram of the chosen record with the 19–23, 41, 100 and 405 kyr bands.
- **Three summer forcings:** the 21 June daily mean at 65°N, the caloric summer half-year, and summer energy (the total over days above a 275 W/m² threshold).
- **Presets:** the Last Glacial Maximum, the start of the last glacial, the Eemian warm period, the Holocene summer-insolation peak, MIS 11, the 41-kyr world (1.5 million years ago) and 50,000 years from now.
- **Readouts:** eccentricity, obliquity, perihelion date, length of northern summer, seafloor δ¹⁸O, rough sea level, Antarctic temperature anomaly and CO₂.
- CSV and image download.

### Model

The mean insolation of one day at a latitude depends on the Sun's longitude (λ), the obliquity (ε) and the Earth–Sun distance:

$$Q = \frac{S_0}{\pi}\left(\frac{a}{r}\right)^2\left[h_0\sin\varphi\sin\delta + \cos\varphi\cos\delta\sin h_0\right],\quad \sin\delta = \sin\varepsilon\sin\lambda,\quad \cos h_0 = -\tan\varphi\tan\delta$$

Eccentricity, obliquity and the longitude of perihelion come from the La2004 orbital solution of Laskar et al. (2004), every thousand years from 2 million years ago to 100,000 years from now. Ice volume follows the Imbrie and Imbrie (1980) model: ice approaches the inverted summer insolation with a time constant, but slowly while growing and quickly while melting.

$$\frac{dy}{dt} = \frac{x - y}{\tau},\qquad \tau = \frac{T_m}{1 - b}\ \text{(growing)},\qquad \tau = \frac{T_m}{1 + b}\ \text{(melting)}$$

Records: the LR04 benthic δ¹⁸O stack (Lisiecki and Raymo 2005), the EPICA Dome C temperature anomaly (Jouzel et al. 2007) and the Antarctic composite CO₂ record (Bereiter et al. 2015).

### Validation

- **Conservation:** the global annual mean insolation matches S₀/(4√(1−e²)) to within 6·10⁻⁶; the polar annual mean (172.354 W/m²) is the same as S₀ sin ε/(π√(1−e²)).
- **Table comparison:** 21 June insolation for 1950 differs from the Berger and Loutre (1991) table by at most 0.12% at six latitudes.
- **Two orbital solutions:** 60°N June insolation over the last million years differs between La2004 and Berger–Loutre (1991) by 2.5 W/m² RMS and 9.9 W/m² at most (the swing is about 100 W/m²).
- **Kepler's second law:** today northern summer lasts 186.41 days and winter 178.84 days, the same as the observed equinox dates.
- **Periods:** the periodogram of the forcing gives obliquity at 41.2 kyr, precession at 19.0 / 22.4 / 23.7 kyr and eccentricity at 96 / 127 / 405 kyr; these are Berger's known periods.
- **Mid-Pleistocene transition:** the dominant period in LR04 is 96 kyr over the last 800,000 years and 41 kyr between 1.25 and 2 million years ago.
- **Last Glacial Maximum:** in EPICA, Antarctica is 9.8 °C colder and CO₂ is 183 ppm (266 ppm 5,000 years ago); over 800,000 years temperature and CO₂ correlate at r = 0.89.
- **Model and data:** the Imbrie model agrees with LR04 over the last 800,000 years at r = 0.47 (21 June forcing) and 0.53 (summer energy). The 100-kyr band holds 24% of the power in the model and 67% in the record.

### Simplifications

The Imbrie model has a single ice-volume variable; there is no CO₂, ocean circulation, or sinking and erosion of the bedrock under the ice. So it catches the precession and obliquity rhythms but cannot produce the large 100-kyr sawtooth of the last 800,000 years; that open question is what the page sets out to show. The ice-sheet cross-section is schematic: the thickness comes from a single ice-flow-law profile, the width and sea level from a linear scaling of the δ¹⁸O record. δ¹⁸O reflects both ice volume and deep-water temperature. The EPICA temperature applies to Antarctica only, and the record goes back 800,000 years.

This simulation was made with the help of AI (Claude). The whole series: [Bilim Lab](/en/posts/bilim-lab/).
