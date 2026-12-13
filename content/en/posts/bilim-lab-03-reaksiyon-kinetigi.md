---
title: "Bilim Lab 03 · Reaction Kinetics and Chemical Equilibrium: Which Collisions Become Reactions?"
date: 2026-12-13T09:00:00+03:00
summary: "A two-dimensional gas of hundreds of colliding molecules, where only collisions above the activation energy react. Temperature, energy barriers, catalysts and Le Chatelier's principle can be watched molecule by molecule, and the Haber–Bosch and N₂O₄ equilibria are computed from real thermodynamic data."
tags: ["Bilim Lab", "Chemistry", "Kinetics", "Thermodynamics", "Simulation"]
category: "App"
math: true
---

How fast a reaction runs depends on how often, and how hard, molecules collide. In this simulation hundreds of molecules really do collide in a box. A–B collisions that bring at least $E_a$ along the line of centres turn into C + D. The interface is in Turkish.

<div class="app-actions">
<a class="pdf-card" href="/bilim-lab/03/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/></svg></span>
  <span class="pdf-text"><strong>Open the simulation</strong><small>Runs in the browser · Turkish interface</small></span>
</a>
</div>

<div class="app-shots single">
  <figure><img src="/bilim-lab/ekran/03.jpg" alt="Box of colliding molecules with Q and K readouts" loading="lazy"><figcaption>A + B ⇌ C + D at equilibrium</figcaption></figure>
</div>

### Features

- **Molecular dynamics** of hard disks with exact elastic collisions. Reactions are marked with rings.
- **Controls:** temperature, activation energy, reaction enthalpy, number of molecules, catalyst and heat bath. With the bath off, an exothermic reaction really heats the gas.
- **Le Chatelier:** add A and B or C and D, or remove products. The reaction quotient Q is compared live with the equilibrium constant K.
- **Charts:** molecule counts with the collision-theory prediction, the Maxwell–Boltzmann energy distribution, and the energy profile.
- **Real reactions:** the Haber–Bosch ammonia equilibrium and an N₂O₄ ⇌ 2NO₂ syringe, both from NIST-JANAF data. Compress the syringe and the colour darkens, then fades.

### Method and validation

Two-dimensional collision theory gives $k = 2d\,\langle v_{rel}\rangle\,\chi\,e^{-E_a/RT}$. The simulation was checked against it:

- rate constants are 96–98% of theory at four temperatures;
- the Arrhenius slope returns 9.98 kJ/mol, against a true value of 10;
- the equilibrium constant matches $e^{-\Delta H/RT}$ within 2% in three cases;
- a catalyst speeds the reaction up 3.31-fold, against an expected 3.33;
- energy is conserved to 10⁻¹⁵;
- Haber ammonia yields agree with Larson and Dodge (1923) within 6–10% up to 100 atm.

The molecules are two-dimensional, of equal mass and without internal motion. The real gases are treated as ideal, so the Haber yield at 300 atm comes out too low.

Prepared with the help of AI (Claude). The whole series: [Bilim Lab](/en/posts/bilim-lab/).
