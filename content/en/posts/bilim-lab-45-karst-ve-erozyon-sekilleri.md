---
title: "Bilim Lab 45 · Karst: The Underground World Water Carves from Rock"
date: 2026-12-24T01:20:00+03:00
summary: "Groundwater, CO₂-driven dissolution and the “breakthrough” of fractures in a cross-section of a limestone plateau: vanishing streams, swallow holes, stacked cave levels, collapse dolines and the sinkholes opened by over-pumping. Carbonate chemistry and mixing corrosion, a single-fracture model, a stalagmite grower and a denudation calculator. Checked against Plummer–Busenberg constants, Dreybrodt kinetics and published scalings."
tags: ["Bilim Lab", "Geology", "Geography", "Chemistry", "Simulation"]
category: "App"
math: true
---

Most of the rain that falls on a limestone plateau never reaches a stream: it soaks into the soil, disappears into fractures in the rock and comes out kilometres away at a single large spring. On the way the water dissolves the rock. The carbon dioxide it picks up in the soil makes it slightly acidic, and over thousands of years it turns narrow fractures into caves. In this lab you grow a cross-section of a limestone plateau in fast-forward, change the climate, the river and groundwater use, and then study the same process through chemistry, a single fracture, a stalagmite and the lowering of the surface. The interface is in Turkish.

<div class="app-actions">
<a class="pdf-card" href="/bilim-lab/45/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/></svg></span>
  <span class="pdf-text"><strong>Open the simulation</strong><small>Runs in the browser · Turkish interface</small></span>
</a>
</div>

<div class="app-shots single">
  <figure><img src="/bilim-lab/ekran/45.jpg" alt="Cross-section of a limestone plateau: an impermeable shale cover on the left, black vertical shafts and stepped horizontal cave passages in the rock, a slope down to the valley and a spring on the right; a side panel with the share of water going underground, the widest void and controls" loading="lazy"><figcaption>The “incising river” scenario after 95,000 years: as base level dropped, dry cave levels remained at former water-table positions</figcaption></figure>
</div>

### What's inside

- **Cross-section:** a 1000 m × 500 m plateau on an 80 × 40 grid. Every step solves the groundwater flow exactly; where the head reaches the surface the water seeps out, and surface water runs downhill and sinks at the first permeable spot (a swallow hole). Water approaches saturation cell by cell according to the dissolution kinetics and widens the fractures. Vertical shafts form above the water table, horizontal passages around it. The roofs of wide air-filled voids collapse, the breakdown migrates upwards and opens a doline or sinkhole at the surface. Speleothems grow in air-filled caves.
- **Controls:** recharge, soil CO₂, temperature, river incision rate, well pumping and simulation speed. Click the section to open a fracture, draw impermeable shale, drill a well or inspect a cell. Water-table, surface-water, aggressiveness and speleothem layers; an event log, undo and “+50,000 years”.
- **7 scenarios:** young plateau, shale-capped plateau (swallow hole and underground river), incising river (stacked caves), sinkhole (over-pumping), tropical, cold and dry, unfractured rock.
- **Charts:** the water budget (to the spring, surface runoff, sinking at swallow holes), growth of the widest void over time, and the calcite saturation of the water with depth.
- **Tools:** carbonate chemistry (solubility against CO₂ pressure and temperature, pH, hardness, mixing corrosion of two waters); breakthrough of a single fracture (discharge and aperture profiles, linear against Dreybrodt kinetics); a stalagmite grower (equilibrium diameter, growth rate, a climate-change band); a denudation and age calculator (five climates, the age gap between cave levels).
- **Reference:** a table of karst landforms with examples from Türkiye, a short list of water chemistry, a history from 1893 to today and common misconceptions. A 9-part theory section, 8 “Try it yourself” questions, a share code, and CSV and image downloads.

### Model

The overall reaction of limestone dissolution is

$$\mathrm{CaCO_3 + CO_2 + H_2O \rightleftharpoons Ca^{2+} + 2\,HCO_3^-}.$$

The equilibrium is solved exactly with the temperature-dependent constants of Plummer and Busenberg (1982) and Debye–Hückel activities. The dissolution rate is linear far from saturation and fourth-order beyond 90% (Dreybrodt):

$$F = k_1\left(1-\frac{c}{c_{eq}}\right),\qquad F = k_n\left(1-\frac{c}{c_{eq}}\right)^4 .$$

Discharge through a fracture grows with the cube of the aperture, $Q = \dfrac{\rho g}{12\mu}\,a^3\,w\,\nabla h$. A fracture therefore widens very slowly at first, and once its outlet opens the discharge suddenly rises a thousandfold (“breakthrough”). The equilibrium radius of a stalagmite is $R_{eq}=\sqrt{V/(\pi\alpha\tau)}$ and the chemical denudation rate of the surface is $D = q\,c_{eq}\,M/\rho$.

### Validation

- **Chemistry:** the constants at 25 °C match Plummer–Busenberg. Calcite-saturated water in equilibrium with the atmosphere (pCO₂ = 10⁻³·⁴⁰⁸) has pH 8.218 and Ca 0.520 mmol/L; [aqion](https://www.aqion.de/sd/166) gives 8.22 and 0.53. A tenfold rise in CO₂ raises Ca 2.30 times; water at 0 °C carries more calcite than at 25 °C. A mixture of two saturated waters is undersaturated (SI = −0.27).
- **Kinetics:** the closed-form outlet concentration of a cell matches RK4. The breakthrough time of a single fracture agrees within 0.3% with 60 and 120 cells; the scaling exponents are 3.18 and 1.38, close to the theoretical 3 and 4/3. With linear kinetics alone there is no breakthrough.
- **Flow:** the banded Cholesky solver is accurate to 10⁻¹⁴; the water balance of the section closes within 10⁻⁹ and no cell has a head above the surface. On the young plateau, surface runoff falls from 81% to zero in about 4,000 years.
- **Stalagmites:** at 10 °C with 0.1 cm³ drops every 30 s the equilibrium radius is 9.0 cm; [Dreybrodt and Romanov (2008)](https://ojs.zrc-sazu.si/carsologica/article/view/145) give 9 cm. The unit conversion is 1.169 × 10⁹ cm/yr.
- **Denudation:** 38 mm per thousand years in a temperate climate, within the range of measured karst denudation rates. The tests can also be run from inside the page.

### Simplifications

The section is two-dimensional, with one representative fracture per cell. Flow is steady (no storage), and laminar flow is capped at an aperture of 3 cm. Unsaturated flow in the vadose zone is represented by saturated flow with reduced horizontal conductivity. There is no mechanical erosion, sediment fill or cave ventilation. The collapse rule is qualitative: its time scale is not derived from rock strength. The spring only discharges water; under over-pumping the water table falls to the bottom of the wells.

This simulation was prepared with the help of AI (Claude). The whole series: [Bilim Lab](/en/posts/bilim-lab/).
