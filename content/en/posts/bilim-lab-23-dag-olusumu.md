---
title: "Bilim Lab 23 · Mountain Building: A Five-Kilometre Root Under Every Kilometre of Mountain"
date: 2026-12-19T14:10:00+03:00
summary: "When two continents collide, the crust between them thickens, layers fold, thrust faults advance and a deep root grows beneath the mountains. Himalaya, Alps, Eastern Anatolia and the Andes; Airy and Pratt isostasy, flexure, erosion and rebound, the Bouguer anomaly."
tags: ["Bilim Lab", "Geology", "Mountain building", "Simulation"]
category: "App"
math: true
---

India has been moving towards Asia for about 50 million years. The crust in between is squeezed and thickened, sedimentary layers fold and slices of rock ride over each other along thrust faults. Only about a sixth of the thickened crust becomes elevation; the rest forms a root reaching down into the mantle. As erosion strips the peaks, the root pushes the rock back up. In this simulation you can watch a mountain belt in cross-section and rebuild the Himalaya, the Alps or Eastern Anatolia by changing plate speed, densities and erosion. The interface is in Turkish.

<div class="app-actions">
<a class="pdf-card" href="/bilim-lab/23/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/></svg></span>
  <span class="pdf-text"><strong>Open the simulation</strong><small>Runs in the browser · Turkish interface</small></span>
</a>
</div>

<div class="app-shots single">
  <figure><img src="/bilim-lab/ekran/23.jpg" alt="Cross-section of the Indian and Asian plates: folded sedimentary layers, a snow-capped plateau 5.5 km high, deep rocks exposed at the front and a crustal root where the Moho is pushed 29 km down beneath the plateau; at lower right a close-up of folds and red thrust faults, on the right readouts and controls" loading="lazy"><figcaption>Himalaya–Tibet scenario at 50 million years: plateau 5.52 km, crust 69.5 km, root-to-elevation ratio 5.60, erosion at the front 2.74 mm/yr</figcaption></figure>
</div>

### What's inside

- **Cross-section:** a 2200 km section of crust and mantle. Sedimentary layers, granitic upper crust, lower crust, the Moho and the root. Erosion brings deep rocks to the surface.
- **Close-up:** the fold-and-thrust belt at the active front with anticlines, synclines and thrust faults. Click the section to move the window.
- **Controls:** convergence rate, the share of crust that thickens, the maximum plate force, lithospheric strength, crustal thickness, crust and mantle density, elastic thickness (0 = Airy), erosion coefficient and the slope effect. Stop convergence at any moment.
- **Seven scenarios:** Himalaya–Tibet, Alps, Eastern Anatolia (Bitlis–Zagros), Andes, Himalaya with an elastic plate (foreland basin), no erosion, convergence stopping at 40 million years.
- **Charts:** elevation, crustal thickness and Moho depth, rock uplift / surface uplift / erosion rates; the Bouguer gravity anomaly along the section.
- **Isostasy lab:** Airy and Pratt models with an "erode 1 km from the top" button.
- A table of real mountain belts (including the Taurus, the Pontides and Ararat), CSV and image download.

### Model

The section is split into 8 km cells; crustal thickness $S$ follows a conservation equation:

$$\frac{\partial S}{\partial t} + \frac{\partial (uS)}{\partial x} = -E$$

The horizontal velocity $u$ comes from a one-dimensional thin viscous sheet balance (England & McKenzie 1982): the gravitational potential energy of thick crust resists the force transmitted by the plates.

$$4\eta L\,\dot\varepsilon = \tfrac12\, g\rho_c\left(1-\frac{\rho_c}{\rho_m}\right)(S^2-S_0^2) - F$$

When the required force exceeds its limit, convergence slows and the plateau grows sideways instead of upwards. Elevation comes from Airy isostasy or from elastic plate flexure:

$$\Delta h = \Delta S\left(1-\frac{\rho_c}{\rho_m}\right),\qquad r = \Delta S\,\frac{\rho_c}{\rho_m},\qquad \frac{r}{\Delta h} = \frac{\rho_c}{\rho_m-\rho_c}$$

Erosion increases with elevation and slope: $E = k\,h\,[(1-w) + w\,\min(4,\ \text{slope}/0.02)]$.

### Validation

- **Airy root:** for ρc = 2800 and ρm = 3300 kg/m³ the root-to-elevation ratio is 5.600; 20 km of thickening gives 3.030 km of elevation and a 16.970 km root.
- **Rebound:** eroding 1 km of rock from the top lowers the surface by only 151.5 m while the rock rises 848.5 m.
- **Crust conservation:** after 50 million years the cross-section area matches inflow and erosion to 10⁻¹⁵.
- **Erosional decay:** model 2.644 km, analytic solution 2.645 km; the steady height of a single column matches Ṡ/k.
- **Elastic plate:** α = 73.79 km for Te = 30 km; the root under a narrow load is 9.907 km in both the model and the analytic solution; total compensation 1.0001.
- **Bouguer anomaly:** for a wide root the model gives −517.5 mGal against −517.6 for the exact solution. The Himalaya scenario reaches −537 mGal (observed over Tibet: roughly −500 to −550).
- **Plateau ceiling:** without erosion the crust stops at 69.49 km and the elevation at 5.53 km, exactly as the force balance predicts.
- **Against real values:** in the Himalaya scenario the crust is 69.5 km (Tibet ≈ 70 km) and frontal erosion 2.74 mm/yr (High Himalaya 2.7 ± 0.3); Eastern Anatolia gets 47.6 km of crust and 2.2 km of elevation (observed ≈ 45–46 km and ≈ 2 km).

### Simplifications

The model gives elevation averaged over about 100 km; there are no valleys or individual peaks (Everest rises a few kilometres above the plateau). The viscosity profile and the maximum force are tuned parameters, and the presets were chosen to land near real values. Magmatic addition, lower-crustal flow, lateral escape and thermal isostasy are left out, so the Andean crust reaches 60 km in the model rather than the observed 70 km. Folds and faults are drawn from the computed shortening of the crust as an illustration.

This simulation was made with the help of AI (Claude). The whole series: [Bilim Lab](/en/posts/bilim-lab/).
