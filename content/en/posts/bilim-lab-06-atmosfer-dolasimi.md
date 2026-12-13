---
title: "Bilim Lab 06 · Atmospheric Circulation: Why Do Winds Blow in Belts?"
date: 2026-12-14T01:05:00+03:00
summary: "Trade winds, westerlies and polar easterlies on a turning globe, with the Hadley, Ferrel and polar cells in a latitude–height section. Held–Hou and Lindzen–Hou theory shows how the cells narrow, widen and multiply as rotation, the equator-to-pole temperature contrast, tropospheric depth and season change. The Coriolis effect is shown with a turntable and inertial oscillations."
tags: ["Bilim Lab", "Climate", "Meteorology", "Coriolis", "Simulation"]
category: "App"
math: true
---

Air heated at the equator rises and flows toward the poles. On a non-rotating planet each hemisphere would have a single cell from equator to pole. On Earth, poleward-moving air conserves angular momentum and quickly becomes a strong westerly wind, so the Hadley cell ends at 25–30° latitude. This simulation computes where the cell ends from theory and shows how the wind belts rearrange when rotation, temperature contrast or season change. The interface is in Turkish.

<div class="app-actions">
<a class="pdf-card" href="/bilim-lab/06/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/></svg></span>
  <span class="pdf-text"><strong>Open the simulation</strong><small>Runs in the browser · Turkish interface</small></span>
</a>
</div>

<div class="app-shots single">
  <figure><img src="/bilim-lab/ekran/06.jpg" alt="Turning globe with wind belts and a latitude–height section of the Hadley, Ferrel and polar cells" loading="lazy"><figcaption>Earth: Hadley edge at 25.8°, three cells per hemisphere</figcaption></figure>
</div>

### What's inside

- **Turning globe:** trade winds and polar easterlies in orange, westerlies in blue, jet streams as dashed red lines. Wind particles drift along the belts.
- **Section:** Hadley, Ferrel and polar cells, the rising branch (ITCZ) and the jets. Each cell turns at a speed set by its computed strength.
- **Controls:** day length (6 hours to 250 days), equator-to-pole temperature contrast, depth of the circulating layer and the latitude of strongest heating (season).
- **Scenarios:** Earth, northern summer, northern winter, slowly rotating like Venus, a fast 6-hour day and a warming climate.
- **Charts:** radiative-equilibrium and circulation temperatures with their equal areas, the angular-momentum-conserving wind above the cell, and the Hadley edge against day length (Jupiter, Earth, Mars, Titan and Venus marked).
- **Coriolis:** a puck on a frictionless turntable seen from space and from the table; the inertial circle of a water mass on the sphere, with measured period and radius.

### Method and validation

The Hadley cell is solved with the small-angle version of the Lindzen–Hou (1988) model. Angular momentum is conserved aloft, $u = \Omega a(y^2-y_1^2)$, and gradient-wind balance gives the temperature profile $\theta_M$. The cell edges follow from continuity $\theta_M=\theta_E$ at the edges and $\int(\theta_E-\theta_M)\,dy=0$ in each cell, solved with nested bisections. The number of Ferrel and polar belts is estimated from the Rhines scale.

- In the symmetric case the numerical edge is 25.75°, and the Held–Hou formula $\varphi_H=\sqrt{5gH\Delta\theta/(3\Omega^2a^2\theta_0)}$ also gives 25.75°; the equal-area residual is $10^{-14}$.
- With the heating maximum moved to 6° N the rising branch moves to 21.1° N. The winter cell is 62° wide and about 100 times stronger than the summer cell, the asymmetry Lindzen and Hou found.
- The inertial oscillation period at 45° is 16.927 hours against 2π/f = 16.924 hours. At 57° it is 14.27 hours, consistent with the roughly 14-hour currents measured in the Baltic Sea in 1933.
- Speed is conserved to $10^{-11}$ m/s over 40 hours of frictionless motion, and the turntable solution matches the transformed straight line to $10^{-14}$.
- Against observations, the theoretical Hadley edge is 26° and the observed one about 30°. The theoretical jet is 97 m/s; the observed subtropical jet is 30–50 m/s. The difference comes from the eddies that spread momentum, which the model leaves out.

### Simplifications

The model is axisymmetric and dry: no moisture, clouds, land–sea contrast or mountains. The small-angle approximation breaks down when the heating shift exceeds ±15° or rotation is very slow; the symmetric solution is shown then. Ferrel and polar cells are drawn schematically from the Rhines scale, not from the theory. The winds on the globe are drawn from theory, not measured.

This simulation was made with the help of AI (Claude). The whole series: [Bilim Lab](/en/posts/bilim-lab/).
