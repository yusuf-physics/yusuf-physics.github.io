---
title: "Bilim Lab 20 · The Greenhouse Effect and Earth's Energy Balance: Why Does the Ocean Delay Warming?"
date: 2026-12-18T00:54:00+03:00
summary: "Sunlight comes in, infrared goes out; when CO₂ makes the way out harder, Earth warms until the books balance again. An atmosphere scene with photons, SSP scenarios in a two-box ocean model, the grey layer model, Venus–Earth–Mars and snowball Earth hysteresis."
tags: ["Bilim Lab", "Climate", "Greenhouse effect", "Simulation"]
category: "App"
math: true
---

Earth gives the energy it receives from the Sun back to space as infrared radiation. CO₂ and water vapour in the atmosphere hold back part of that radiation and re-emit it, so the surface is about 33 °C warmer than it would be without an atmosphere. As CO₂ rises, less radiation escapes and the planet warms until incoming and outgoing energy are equal again. This warming is not instant: most of the extra energy goes into the ocean, and the deep ocean warms over centuries. In this simulation you can run CO₂ scenarios from 1850 to 2300, build an atmosphere layer by layer and see how the ice-albedo effect can freeze Earth completely. The interface is in Turkish.

<div class="app-actions">
<a class="pdf-card" href="/bilim-lab/20/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/></svg></span>
  <span class="pdf-text"><strong>Open the simulation</strong><small>Runs in the browser · Turkish interface</small></span>
</a>
</div>

<div class="app-shots single">
  <figure><img src="/bilim-lab/ekran/20.jpg" alt="Against dark space, three atmospheric layers separated by dashed lines above a curved planet surface; yellow sunlight photons coming down, a few white reflected photons and red wavy infrared photons moving between the layers; a temperature bar on the right, and a side panel with year, warming, CO₂, forcing, energy imbalance and sliders" loading="lazy"><figcaption>SSP2-4.5 scenario, 2086: CO₂ 588 ppm, warming +2.23 °C, energy imbalance +1.09 W/m². Surface warming is 0.72 times the equilibrium value for this forcing (3.11 °C)</figcaption></figure>
</div>

### What's inside

- **Photon scene:** yellow sunlight photons come in and some are reflected by clouds and the surface. Red infrared photons leave the surface, are absorbed in the atmospheric layers and re-emitted randomly up or down. More CO₂ means a higher absorption probability (illustrative, not quantitative).
- **Scenarios:** SSP1-1.9, SSP1-2.6, SSP2-4.5, SSP3-7.0, SSP5-8.5, abrupt 2 × CO₂, 1% per year and concentration held at the 2025 level. Measured CO₂ for 1850–2025 (Law Dome ice core and Mauna Loa).
- **Controls:** climate sensitivity (ECS), ocean mixed-layer depth, albedo change after 2026 and a rough multiplier for non-CO₂ factors.
- **Charts:** CO₂ concentration, surface and deep-ocean warming (with NASA GISTEMP observations and IPCC AR6 ranges), forcing and energy imbalance.
- **Grey atmosphere:** 0–8 layers, absorption per layer, albedo and solar input; Venus, Earth and Mars presets, layer temperatures and flux arrows.
- **Snowball Earth:** dim and brighten the Sun in a Budyko–Sellers type latitude model and follow the hysteresis of the ice line.
- **Real numbers table** (NOAA, IPCC AR6, WMO, Turkish State Meteorological Service) and CSV and image download.

### Model

The effective radiating temperature is the temperature at which absorbed sunlight equals black-body emission:

$$T_e = \left(\frac{S(1-\alpha)}{4\sigma}\right)^{1/4} \approx 255\ \mathrm{K},\qquad T_s = T_e\,(N+1)^{1/4}$$

the second being the surface temperature under N fully absorbing grey layers. CO₂ forcing uses the Myhre et al. (1998) expression; the scenarios run in a two-box energy balance model (mixed layer and deep ocean):

$$\Delta F = 5.35\,\ln\frac{C}{C_0},\qquad C\frac{dT}{dt} = F - \lambda T - \gamma (T - T_D),\qquad C_D\frac{dT_D}{dt} = \gamma (T - T_D)$$

Here λ = ΔF₂ₓ / ECS, C ≈ 7.6 W yr m⁻² K⁻¹ (80 m), C<sub>D</sub> = 106 W yr m⁻² K⁻¹, γ = 0.7 W m⁻² K⁻¹ (close to the model means of Geoffroy et al. 2013). Scenario concentrations come from the tables of Meinshausen et al. (2020). The latitude model uses the coefficients of North et al. (1981): longwave A + BT, diffusive heat transport, ice below −10 °C.

### Validation

- **Effective temperature:** 254.6 K for S = 1361 W/m² and albedo 0.3; for Venus and Mars it matches NASA's values (226.6 and 209.8 K).
- **Grey atmosphere:** the numerical solution gives T<sub>s</sub>/T<sub>e</sub> = 1.18921 = 2<sup>1/4</sup> for one layer and 1.49535 = 5<sup>1/4</sup> for four; outgoing radiation equals absorbed sunlight. A single layer needs ε = 0.779 for T<sub>s</sub> = 288 K.
- **Forcing:** 3.708 W/m² for 2 × CO₂ (IPCC TAR: 3.7; AR6 effective forcing 3.93). 2.07 W/m² for 2019 (AR6: 2.16).
- **Two-box model:** ΔT = ΔF/λ = 3.0000 °C after 5000 years; energy conservation error below 10⁻⁶ W yr/m²; largest difference from the analytic solution 10⁻⁷ °C. With 1% per year growth the transient response (TCR) is 1.93 °C (AR6: 1.8 [1.4–2.2]).
- **Against observations:** with CO₂ only the 2011–2020 mean is 0.95 °C, with the non-CO₂ multiplier 1.20 °C (AR6 observed: 1.09 [0.95–1.20]). Energy imbalance for 2006–2018 is 0.61 W/m² (observed 0.79 [0.52–1.06]).
- **Latitude model:** with fixed albedo T₀ = 14.97 °C and T₂ = −27.95 °C, equal to the analytic solution (paper: 14.97 and −28.0). Under today's Sun the ice line sits at 72.9° (paper: sin φ = 0.95, about 72°). A second stable state exists under the same Sun: a −36.4 °C snowball. The planet freezes when the Sun drops to 0.876 and needs 1.324 to thaw (analytic: 1.323).

### Simplifications

Forcing comes from CO₂ only; methane, nitrous oxide and aerosols are not modelled separately. The "non-CO₂ factors" box only scales forcing by the AR6 2019 ratio (2.72 / 2.16). There is no carbon cycle: concentrations come from the scenario. The feedback parameter is constant, and without volcanoes, the solar cycle or El Niño the model shows no year-to-year variability. The number and motion of photons are illustrative only. The latitude model has no seasons, land–ocean contrast or cloud changes, and the snowball thresholds are very sensitive to the parameters. The results illustrate mechanisms; they are not climate projections.

This simulation was made with the help of AI (Claude). The whole series: [Bilim Lab](/en/posts/bilim-lab/).
