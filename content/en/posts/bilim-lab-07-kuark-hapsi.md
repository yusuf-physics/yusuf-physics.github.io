---
title: "Bilim Lab 07 · Quark Confinement: Why Has No One Ever Seen a Lone Quark?"
date: 2026-12-15T00:45:00+03:00
summary: "Stretch the colour flux tube between a quark and an antiquark: the Cornell potential, a constant pull of about 15 tonnes-force and a string that breaks at 1.25 fm. Charmonium and bottomonium levels are computed from the Schrödinger equation and compared with PDG values; the running coupling αs and hadronisation in the Lund string model."
tags: ["Bilim Lab", "Physics", "QCD", "Particle physics", "Simulation"]
category: "App"
math: true
---

A few electronvolts pull an electron out of an atom. Pulling a quark out of a proton is impossible: however much energy you supply, you never end up with a single quark. The reason is that gluons, which carry the strong force, carry colour charge themselves. Instead of spreading out, the colour field squeezes into a thin tube that pulls the quarks back with a constant force, independent of distance. This simulation lets you stretch that tube, watch it break and see how the same potential explains the heavy-quarkonium spectrum. The interface is in Turkish.

<div class="app-actions">
<a class="pdf-card" href="/bilim-lab/07/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/></svg></span>
  <span class="pdf-text"><strong>Open the simulation</strong><small>Runs in the browser · Turkish interface</small></span>
</a>
</div>

<div class="app-shots single">
  <figure><img src="/bilim-lab/ekran/07.jpg" alt="A colour flux tube 1.05 fm long between a red quark and an anti-red antiquark" loading="lazy"><figcaption>Flux tube at 1.05 fm: a pull of about 16.6 tonnes-force</figcaption></figure>
</div>

### What's inside

- **Flux tube:** stretch the quark–antiquark pair by hand or automatically. At short range the field lines spread like a dipole; further apart they gather into a tube. Gluon exchange changes the quark's colour, and the antiquark always carries the matching anticolour, so the pair stays colourless.
- **String breaking:** at about 1.25 fm the ground state switches from a string to two mesons; with a strange sea quark the break moves to 1.56 fm. Scenarios compare with an electric field and show an unbreakable string (gluons only).
- **Readouts:** separation, force (tonnes and newtons), potential energy, breaking distance and the string content of the ground state.
- **Charts:** the Cornell potential and its parts; charmonium and bottomonium levels with wave functions next to the measured values; the running coupling αs from M_Z down to 1 GeV.
- **Hadronisation:** the space–time diagram of an e⁺e⁻ event in the Lund string model: breaking points, “yo-yo” mesons and world lines; a rapidity distribution that fills as events accumulate, and a collision-energy control.

### Method and validation

The potential is $V(r) = -\kappa\hbar c/r + \sigma r$ with the values compiled by Eichten and Quigg (1995): $\kappa = 0.52$, $\sigma = 1/a^2$ ($a = 2.34$ GeV⁻¹, i.e. 0.926 GeV/fm), $m_c = 1.84$ GeV, $m_b = 5.18$ GeV. The radial Schrödinger equation uses 2400-point finite differences; eigenvalues come from Sturm-sequence bisection and wave functions from inverse iteration.

- For a pure Coulomb potential the first two levels match the Bohr formula within 0.01 MeV; for a pure linear potential the first three match the zeros of the Airy function to a relative error of $10^{-5}$.
- Spin-averaged level spacings (model / experiment, MeV): charmonium 1P−1S 428 / 457, 2S−1S 591 / 605; bottomonium 1P−1S 498 / 454, 2S−1S 592 / 572, 3S−1S 937 / 910. The model also shows that the 2S−1S spacing barely depends on the quark mass.
- The J/ψ has a size of 0.38 fm and the Υ(1S) 0.20 fm. The Sommer condition $r_0^2F(r_0) = 1.65$ gives $r_0 = 0.491$ fm (about 0.47–0.50 fm in lattice QCD). $\sqrt\sigma$ = 427 MeV; the string tension is 15.1 tonnes-force.
- The breaking distance and the energy gap at breaking are set to the lattice QCD result of Bali et al. (2005): $r_c \approx 1.25$ fm, $\Delta E\cdot r_c \approx 0.33$.
- Two-loop running from $\alpha_s(M_Z) = 0.1180$ gives $\alpha_s(m_\tau) = 0.313$ and $\alpha_s(m_b) = 0.224$.
- The Lund model conserves energy and momentum within $10^{-13}$ GeV in every event. At 91.2 GeV it gives 14 primary hadrons per event and about 12 charged particles after decays; LEP measured an average of 21. The gap comes from the missing gluon radiation. The hadron count grows from 9 to 17 between 20 and 200 GeV, roughly as $\ln s$.

Of the measured masses, h<sub>c</sub>(1P), η<sub>b</sub>(1S) and h<sub>b</sub>(1P) were read from the table in the PDG 2024 heavy-quarkonium review. The other masses are well-known PDG summary-table values that were not individually re-checked against the source for this work.

### Simplifications

The quarkonium model has no spin–spin, spin–orbit or relativistic corrections. Because the zero of the potential is free, level spacings are compared rather than absolute masses. The flux tube is drawn schematically. String breaking is shown with a two-state mixing model. The strange quark raises the breaking threshold by 0.3 GeV, which is a rough estimate. Hadronisation is 1+1 dimensional, with no gluon radiation, no baryons and no detailed decay chains.

This simulation was prepared with the help of AI (Claude). The whole series: [Bilim Lab](/en/posts/bilim-lab/).
