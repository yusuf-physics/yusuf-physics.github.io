---
title: "Bilim Lab 03 · Reaction Kinetics and Chemical Equilibrium: Which Collisions Become Reactions?"
date: 2026-12-13T09:00:00+03:00
summary: "A two-dimensional gas of hundreds of colliding molecules, where only collisions above the activation energy react. Temperature, energy barriers, catalysts and Le Chatelier's principle can be watched molecule by molecule, and the Haber–Bosch and N₂O₄ equilibria are computed from real thermodynamic data."
tags: ["Bilim Lab", "Chemistry", "Kinetics", "Thermodynamics", "Simulation"]
category: "App"
math: true
---

> **Update (24 December 2026):** The simulation has been extended with four new tools: a mechanism laboratory with ten mechanisms (consecutive, parallel, pre-equilibrium, chain, autocatalysis, Lotka and Brusselator oscillations), a rate-law detective with a game for finding the order of a hidden reaction, Arrhenius and Eyring fitting with uncertainty bands, and a general equilibrium calculator for seven industrial reactions. Reference tables, a history, safety notes, an extended theory section and four new “Try it yourself” questions were added too. The validation tests went from 19 to 36.

How fast a reaction runs depends on how often, and how hard, molecules collide. In this simulation hundreds of molecules really do collide in a box. A–B collisions that bring at least $E_a$ along the line of centres turn into C + D. The interface is in Turkish.

<div class="app-actions">
<a class="pdf-card" href="/bilim-lab/03/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/></svg></span>
  <span class="pdf-text"><strong>Open the simulation</strong><small>Runs in the browser · Turkish interface</small></span>
</a>
</div>

<div class="app-shots single">
  <figure><img src="/bilim-lab/ekran/03.jpg" alt="Mechanism laboratory: X and Y concentrations oscillating in time in the Brusselator, with a closed loop in the phase plane below and mechanism choice and rate-constant sliders on the side" loading="lazy"><figcaption>Version 2, mechanism laboratory: a Brusselator settled on its limit cycle, a chemical clock</figcaption></figure>
</div>

### Features

- **Molecular dynamics** of hard disks with exact elastic collisions. Reactions are marked with rings.
- **Controls:** temperature, activation energy, reaction enthalpy, number of molecules, catalyst and heat bath. With the bath off, an exothermic reaction really heats the gas.
- **Le Chatelier:** add A and B or C and D, or remove products. The reaction quotient Q is compared live with the equilibrium constant K.
- **Charts:** molecule counts with the collision-theory prediction, the Maxwell–Boltzmann energy distribution, and the energy profile.
- **Real reactions:** the Haber–Bosch ammonia equilibrium and an N₂O₄ ⇌ 2NO₂ syringe, both from NIST-JANAF data. Compress the syringe and the colour darkens, then fades.
- **Mechanism laboratory (new):** first and second order, consecutive, parallel, reversible, pre-equilibrium, autocatalysis, the H₂ + Br₂ chain, Lotka and the Brusselator. Every rate constant has a slider; the equations are solved with adaptive RK45. A log axis, the order from a rate–concentration plot, a phase plane for oscillators, the peak of the intermediate, pre-equilibrium against steady state, chain length and the Hopf threshold.
- **Rate-law detective (new):** noisy measurements are compared in [A], ln[A] and 1/[A] plots by R². In “hidden reaction” mode you guess the order of an unknown reaction.
- **Arrhenius and Eyring (new):** a measurement set with adjustable temperature range, noise and four example reactions; Ea, ln A, ΔH‡ and ΔS‡ with 95% uncertainties, an extrapolation band to 25 °C and the ten-degree rate factor. It shows why a narrow temperature range cannot pin down Ea.
- **Equilibrium calculator (new):** ammonia, the contact process, the water–gas shift, methanol, steam reforming, thermal NOx and N₂O₄. Conversion, mole fractions, ΔG° and the K = 1 temperature as functions of temperature, pressure, feed ratio and inert gas; conversion–temperature curves at four pressures.
- **Reference (new):** a summary of rate laws, a table of industrial equilibria, a history from 1850 to 1999, common misconceptions and safety notes. The theory now covers mechanisms, chain reactions, Lindemann, transition-state theory, oscillating reactions and ΔG = ΔG° + RT ln Q. Ten “Try it yourself” questions.

### Method and validation

Two-dimensional collision theory gives $k = 2d\,\langle v_{rel}\rangle\,\chi\,e^{-E_a/RT}$. The simulation was checked against it:

- rate constants are 96–98% of theory at four temperatures;
- the Arrhenius slope returns 9.98 kJ/mol, against a true value of 10;
- the equilibrium constant matches $e^{-\Delta H/RT}$ within 2% in three cases;
- a catalyst speeds the reaction up 3.31-fold, against an expected 3.33;
- energy is conserved to 10⁻¹⁵;
- Haber ammonia yields agree with Larson and Dodge (1923) within 6–10% up to 100 atm.

Version 2 tests:

- the RK45 integrator matches the analytic first- and second-order solutions within 10⁻¹¹; the peak of B in the consecutive reaction matches the formula (5.49 s, 0.5774); the H₂ + Br₂ chain conserves atoms to 10⁻¹⁴ and its steady-state rate law matches the full mechanism within 0.02%;
- the Brusselator decays below the Hopf threshold and oscillates above it;
- on noise-free data the Arrhenius fit returns Ea exactly, and the Eyring fit reproduces ΔH‡ = Ea − RT within 0.03 kJ/mol;
- ΔG° at 298 K matches the values from tabulated free energies of formation within 0.1 kJ/mol (SO₃: −141.75 against −141.86; water–gas shift: −28.62 against −28.60);
- the general equilibrium solver matches the dedicated solutions for Haber and N₂O₄ within 10⁻⁴; ΔG = 0 at equilibrium (10⁻¹⁵); inert gas lowers the Haber yield.

The molecules are two-dimensional, of equal mass and without internal motion. The real gases are treated as ideal, so the Haber yield at 300 atm comes out too low. The mechanisms run at constant volume and temperature; the measurements in the rate-law detective and the Arrhenius tool are not real experimental data but are generated from the known laws with added noise.

Prepared with the help of AI (Claude). The whole series: [Bilim Lab](/en/posts/bilim-lab/).
