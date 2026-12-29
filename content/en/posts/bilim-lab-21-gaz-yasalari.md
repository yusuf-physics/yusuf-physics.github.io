---
title: "Bilim Lab 21 · Gas Laws and Molecular Dynamics: Pressure Is an Average of Collisions"
date: 2026-12-18T00:56:00+03:00
lastmod: 2026-12-30T01:40:00+03:00
summary: "Hundreds of molecules collide in a box with a piston while temperature, pressure and volume are measured live. 14 scenarios: the gas laws, a Dalton mixture, Graham effusion, free expansion, a barometric atmosphere, Brownian motion, heat conduction, condensation and crystallisation. 20 real gases, van der Waals and Redlich–Kwong, the atmosphere and boiling point at Turkish altitudes, Otto and Carnot cycles. Checked by 24 tests."
tags: ["Bilim Lab", "Chemistry", "Gas laws", "Simulation"]
category: "App"
math: true
---

> **Update (30 December 2026):** The simulation has been greatly extended. Two kinds of molecule can now be mixed (argon with helium, neon, krypton, xenon or a particle 100 times heavier); gravity, a central partition with a hole, and one hot and one cold wall have been added. Scenarios went from 8 to 14: Dalton, Graham, free (Joule) expansion, barometric atmosphere, Brownian motion and heat conduction. Molecules can be added and removed with the mouse, and a single molecule can be selected and its path traced; the fourth chart shows, depending on the setup, the radial distribution g(r), density versus height, the temperature profile or crossings through the partition. The gas catalogue grew from 7 to 20 and the tools from 2 to 6: Z and real gases (Redlich–Kwong), atmosphere and altitude (11 places in Turkey, boiling point, hot-air balloon), Otto and Carnot cycles, and six calculators. A table of experiments, a timeline, common misconceptions, a safety section (carbon monoxide, LPG, diving), nine “try it yourself” questions, an event log, share codes and undo have been added too. Validation tests went from 14 to 24.

The pressure of a gas is the average momentum its molecules leave on the walls as they bounce off; its temperature is how fast those molecules move. In this simulation a few hundred molecules move according to Newton's laws in a box closed by a piston. Push the piston, heat the box or add molecules, and the gas laws appear on their own. Cool the box far enough and the gas turns first into droplets, then into a crystal. The interface is in Turkish.

<div class="app-actions">
<a class="pdf-card" href="/bilim-lab/21/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/></svg></span>
  <span class="pdf-text"><strong>Open the simulation</strong><small>Runs in the browser · Turkish interface</small></span>
</a>
</div>

<div class="app-shots single">
  <figure><img src="/bilim-lab/ekran/21.jpg" alt="A box with a piston and a central partition with a hole: blue argon and yellow helium molecules crowd the left half, and most of those that crossed to the right are helium; on the right a thermometer and pressure bar, and in the side panel the gas, second-species and heat-exchange controls" loading="lazy"><figcaption>The “Graham” scenario after 131 ps: argon and helium started together in the left half; most of the molecules that went through the hole are helium, which moves √(40/4) ≈ 3.2 times faster</figcaption></figure>
</div>

### What's inside

- **Box with a piston:** 2–800 molecules coloured by speed or by species. The piston can be dragged with the mouse, set with a slider, or left free to balance a constant outside pressure. Molecules can be added and removed with the mouse; a clicked molecule shows its speed, energy and path.
- **Mixtures:** helium, neon, krypton, xenon or a particle 100 times heavier alongside argon; the mixing ratio is set with a slider and each species' partial pressure is measured separately.
- **Gravity, partition and temperature difference:** with gravity the molecules thin out with height; the hole in the central partition can be closed or opened; the left wall can be kept hot and the right wall cold.
- **14 scenarios:** free gas, Boyle, Charles, Gay-Lussac, Avogadro, adiabatic compression, free (Joule) expansion, Dalton, Graham, barometric atmosphere, Brownian motion, heat conduction, condensation and crystallisation.
- **Four charts:** speed histograms per species with 2-D Maxwell–Boltzmann curves, a P–A diagram, time series of temperature and (partial) pressures; depending on the setup, the fourth chart shows the radial distribution g(r), density versus height with the barometric formula, the wall-to-wall temperature profile, or the fraction that has crossed the partition.
- **Speed distribution (3-D):** Maxwell–Boltzmann curves of 20 real gases; most probable, mean and rms speeds, speed of sound, mean free path.
- **Van der Waals:** isotherms for any of 20 gases, the liquid–vapour region from Maxwell's equal-area rule, the critical point, the saturated vapour pressure and a comparison with measured values.
- **Z and real gases:** the compressibility factor of 14 gases from the ideal, van der Waals and Redlich–Kwong equations.
- **Atmosphere and altitude:** pressure and temperature in the standard atmosphere; the boiling point of water, the partial pressure of oxygen and the lift of a hot-air balloon at 12 places including Ankara, Erzurum, Erciyes, Mount Ararat and Everest.
- **Engine cycles:** P–V loops, work and efficiency of the Otto and Carnot cycles.
- **Calculators:** PV = nRT, the combined gas law, tyre pressure, Graham's ratio, diving depth and partial pressures, mean free path and density.
- **Reference:** constants of 20 gases (molar mass, a, b, critical point, kinetic diameter, γ, boiling point), constants and units, 13 historical experiments that load when clicked, a timeline, common misconceptions and gas safety (carbon monoxide, LPG and natural gas, pressurised containers, dry ice, pressure cookers, diving).
- Nine “try it yourself” questions, an event log, share codes, undo, CSV and image download.

### Method

Molecules move in a plane; the equations are solved with velocity Verlet in steps of 0.005 τ (τ = 2.16 ps), with cell lists for neighbour search. The interaction is the Lennard-Jones potential:

$$u(r) = 4\varepsilon\left[\left(\frac{\sigma}{r}\right)^{12} - \left(\frac{\sigma}{r}\right)^{6}\right]$$

Pressure is measured as the momentum delivered to the walls divided by perimeter and time; the virial equation is computed as well. In two dimensions the ideal gas law and the speed distribution are:

$$PA = NkT,\qquad f(v) = \frac{mv}{kT}\,e^{-mv^2/2kT}$$

For real gases, the van der Waals equation and its critical constants:

$$\left(P + \frac{a}{V_m^2}\right)(V_m - b) = RT,\qquad T_c = \frac{8a}{27Rb},\quad P_c = \frac{a}{27b^2}$$

### Validation

All 24 tests can be rerun in the browser on the page.

- **Energy conservation:** in an insulated Lennard-Jones gas over 40 τ the energy fluctuates by 7.9 × 10⁻⁴ of the kinetic energy; 2.7 × 10⁻⁴ with half the time step.
- **Equipartition:** the two axes share the kinetic energy 0.494 / 0.506 (expected 0.5 / 0.5). Heat-bath walls at 1.5 ε/k bring the gas to 1.516.
- **Maxwell–Boltzmann:** Kolmogorov–Smirnov distance 0.0061 for 15,000 speed samples (5% threshold 0.0111).
- **Dilute-gas pressure:** PA/NkT is 1.059 from the walls and 1.050 from the virial; the second virial coefficient predicts 1.049.
- **Boyle:** halving the area multiplies the pressure (corrected for the temperature difference) by 2.077; expected 2.073.
- **Adiabatic compression:** halving the area raises the temperature by a factor of 2.130; 2 for an ideal 2-D gas, 2.134 once the molecules' own area is included.
- **Condensation:** at 0.35 ε/k, 87% of the molecules are in the dense phase and Z = 0.06.
- **Van der Waals, CO₂:** T<sub>c</sub> = 304.1 K and P<sub>c</sub> = 73.75 bar (NIST: 304.18 K, 73.80 bar). The critical volume is 0.129 L/mol against a measured 0.092: a known weakness of the model. At 0.9 T<sub>c</sub> the equal-area rule gives P/P<sub>c</sub> = 0.647, and the chemical potentials of the two phases are equal.
- **N₂ at 300 K:** rms speed 516.8 m/s.
- **Dalton:** for 100 light (m = 1) and 100 heavy (m = 4) molecules the ratio of partial pressures is 1.030 (expected 1); the partial pressures add up exactly to the total; the light species' partial pressure is 1.084 times the ideal value, as the second virial coefficient predicts.
- **Graham:** for two species of mass 1 and 4, crossings in 200 τ are 294 (theory 295) and 151 (theory 148); the ratio is 1.95, against √4 = 2.
- **Barometric formula:** in a dilute gas under gravity, molecules of mass 1 and 2 have mean heights of 16.9σ and 9.9σ; the e^(−mgy/kT) distribution predicts 16.9σ and 9.9σ.
- **Free expansion:** the temperature ratio is 1.019 for a purely repulsive gas (1 for an ideal gas) and 0.806 for a Lennard-Jones gas: attraction cools the gas.
- **Heat conduction:** with walls at 2 and 0.5 ε/k the temperature profile falls steadily from left to right, 1.78 → 1.23 → 0.62 (1.25 expected in the middle). The gap at the ends is the temperature jump at the walls.
- **Radial distribution:** in condensed Lennard-Jones droplets the first peak of g(r) is at 1.15σ (the potential minimum is at 2<sup>1/6</sup>σ ≈ 1.12σ), with height 10.
- **Van der Waals Z<sub>c</sub>:** 3/8 = 0.375; for Redlich–Kwong P/P<sub>c</sub> = 1.0000 at the critical point. Z of CO₂ at 320 K and 50 bar: vdW 0.785, RK 0.769.
- **Standard atmosphere:** 22,633 Pa and 216.65 K at 11 km (same as the ICAO table).
- **Boiling point (Antoine):** 100.00 °C at sea level, 96.9 °C in Ankara (938 m).
- **Engine cycles:** the loop area of the Otto and Carnot cycles equals the heat difference to a ratio of 1.00000; the Otto efficiency matches the formula.

### Simplifications

The model is two-dimensional: a 2-D gas has γ = 2 and a different speed distribution from 3-D; the 3-D results are shown separately on the page. With a few hundred molecules the measurements fluctuate. The Lennard-Jones force is cut at 2.5σ, which shifts the phase boundaries somewhat. The walls are flat and hard. Van der Waals is a mean-field model and is quantitatively rough near the critical point and for liquid densities. The atmosphere tool uses the standard atmosphere; real pressure and temperature vary with the weather. The engine cycles are ideal: no friction, heat loss or real combustion.

Sources: gas constants from the CRC Handbook of Chemistry and Physics and the NIST Chemistry WebBook; kinetic diameters from Breck (1974); the standard atmosphere from ISO 2533 / ICAO; elevations from the relevant encyclopaedia entries.

This simulation was made with the help of AI (Claude). The whole series: [Bilim Lab](/en/posts/bilim-lab/).
