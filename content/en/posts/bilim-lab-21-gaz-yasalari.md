---
title: "Bilim Lab 21 · Gas Laws and Molecular Dynamics: Pressure Is an Average of Collisions"
date: 2026-12-18T00:56:00+03:00
summary: "A few hundred molecules collide in a box with a piston while temperature, pressure and volume are measured live. Boyle's, Charles's, Gay-Lussac's and Avogadro's laws, adiabatic compression, the Maxwell–Boltzmann speed distribution, condensation and crystallisation with Lennard-Jones attraction; the van der Waals equation and the critical point for real gases."
tags: ["Bilim Lab", "Chemistry", "Gas laws", "Simulation"]
category: "App"
math: true
---

The pressure of a gas is the average momentum its molecules leave on the walls as they bounce off; its temperature is how fast those molecules move. In this simulation a few hundred molecules move according to Newton's laws in a box closed by a piston. Push the piston, heat the box or add molecules, and the gas laws appear on their own. Cool the box far enough and the gas turns first into droplets, then into a crystal. The interface is in Turkish.

<div class="app-actions">
<a class="pdf-card" href="/bilim-lab/21/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/></svg></span>
  <span class="pdf-text"><strong>Open the simulation</strong><small>Runs in the browser · Turkish interface</small></span>
</a>
</div>

<div class="app-shots single">
  <figure><img src="/bilim-lab/ekran/21.jpg" alt="Molecules coloured from blue to red by speed form seven or eight droplets with sparse vapour between them in a box closed by a piston; on the right a thermometer reading 42 K, a pressure bar far below the ideal-gas value, and readouts of temperature, pressure, Z and the condensed fraction" loading="lazy"><figcaption>The “condensation” scenario after 398 ps: 300 molecules cooled to 42 K, 63% of them in droplets; the pressure is a fifth of the ideal-gas value (Z = 0.22)</figcaption></figure>
</div>

### What's inside

- **Box with a piston:** 20–600 molecules coloured by speed. The piston can be dragged with the mouse, set with a slider, or left free to balance a constant outside pressure.
- **Two interactions:** repulsion only (close to an ideal gas) or Lennard-Jones (repulsion and attraction). Units follow argon: σ = 0.34 nm, ε/k = 119.8 K.
- **Heat exchange:** insulated box, heat-bath walls, or a velocity-rescaling thermostat.
- **Eight scenarios:** free gas, Boyle, Charles, Gay-Lussac, Avogadro, adiabatic compression, condensation and crystallisation.
- **Live measurements and charts:** temperature, wall pressure, area, Z = PA/NkT, condensed fraction; a speed histogram against the 2-D Maxwell–Boltzmann curve (with the Kolmogorov–Smirnov distance), a P–A diagram and time series.
- **Real gases:** 3-D speed distributions of helium, argon, nitrogen, oxygen, methane, CO₂ and water vapour, with the most probable, mean and rms speeds at any temperature.
- **Van der Waals:** isotherms with real a, b constants, the liquid–vapour region from Maxwell's equal-area rule, the critical point and a comparison with NIST measurements.
- CSV and image download.

### Method

Molecules move in a plane; the equations are solved with velocity Verlet in steps of 0.005 τ (τ = 2.16 ps), with cell lists for neighbour search. The interaction is the Lennard-Jones potential:

$$u(r) = 4\varepsilon\left[\left(\frac{\sigma}{r}\right)^{12} - \left(\frac{\sigma}{r}\right)^{6}\right]$$

Pressure is measured as the momentum delivered to the walls divided by perimeter and time; the virial equation is computed as well. In two dimensions the ideal gas law and the speed distribution are:

$$PA = NkT,\qquad f(v) = \frac{mv}{kT}\,e^{-mv^2/2kT}$$

For real gases, the van der Waals equation and its critical constants:

$$\left(P + \frac{a}{V_m^2}\right)(V_m - b) = RT,\qquad T_c = \frac{8a}{27Rb},\quad P_c = \frac{a}{27b^2}$$

### Validation

- **Energy conservation:** in an insulated Lennard-Jones gas over 40 τ the energy fluctuates by 7.9 × 10⁻⁴ of the kinetic energy; 2.7 × 10⁻⁴ with half the time step.
- **Equipartition:** the two axes share the kinetic energy 0.494 / 0.506 (expected 0.5 / 0.5). Heat-bath walls at 1.5 ε/k bring the gas to 1.516.
- **Maxwell–Boltzmann:** Kolmogorov–Smirnov distance 0.0061 for 15,000 speed samples (5% threshold 0.0111).
- **Dilute-gas pressure:** PA/NkT is 1.059 from the walls and 1.050 from the virial; the second virial coefficient predicts 1.049.
- **Boyle:** halving the area multiplies the pressure (corrected for the temperature difference) by 2.077; expected 2.073.
- **Adiabatic compression:** halving the area raises the temperature by a factor of 2.130; 2 for an ideal 2-D gas, 2.134 once the molecules' own area is included.
- **Condensation:** at 0.35 ε/k, 87% of the molecules are in the dense phase and Z = 0.06.
- **Van der Waals, CO₂:** T<sub>c</sub> = 304.1 K and P<sub>c</sub> = 73.75 bar (NIST: 304.18 K, 73.80 bar). The critical volume is 0.129 L/mol against a measured 0.092: a known weakness of the model. At 0.9 T<sub>c</sub> the equal-area rule gives P/P<sub>c</sub> = 0.647, and the chemical potentials of the two phases are equal.
- **N₂ at 300 K:** rms speed 516.8 m/s.

### Simplifications

The model is two-dimensional: a 2-D gas has γ = 2 and a different speed distribution from 3-D; the 3-D results are shown separately on the page. With a few hundred molecules the measurements fluctuate. The Lennard-Jones force is cut at 2.5σ, which shifts the phase boundaries somewhat. The walls are flat and hard. Van der Waals is a mean-field model and is quantitatively rough near the critical point and for liquid densities.

This simulation was made with the help of AI (Claude). The whole series: [Bilim Lab](/en/posts/bilim-lab/).
