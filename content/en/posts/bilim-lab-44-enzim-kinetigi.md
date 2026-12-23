---
title: "Bilim Lab 44 · Enzyme Kinetics: Molecules Meet, Bind and Turn Over"
date: 2026-12-24T00:50:00+03:00
summary: "A laboratory that follows enzyme, substrate, product and inhibitor molecules one by one: Michaelis–Menten saturation, competitive, uncompetitive, mixed and irreversible inhibition, temperature and pH, a comparison of Km and Vmax fitting methods, IC50 and the cooperative binding of haemoglobin. Checked against the full mass-action model and real enzyme data."
tags: ["Bilim Lab", "Biology", "Chemistry", "Biochemistry", "Simulation"]
category: "App"
math: true
---

Nearly every chemical reaction in your body is sped up by an enzyme. Carbonic anhydrase joins a million CO₂ molecules to water every second; acetylcholinesterase ends a nerve signal within a millisecond. Yet all enzymes follow the same simple rule: the rate rises with substrate and then saturates, because the number of enzymes is limited. In this lab you follow the enzymes and substrates in a drop of solution one by one, add inhibitors and change temperature and pH, and then test the same law on drugs, experiment design and the haemoglobin in your blood. The interface is in Turkish.

<div class="app-actions">
<a class="pdf-card" href="/bilim-lab/44/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/></svg></span>
  <span class="pdf-text"><strong>Open the simulation</strong><small>Runs in the browser · Turkish interface</small></span>
</a>
</div>

<div class="app-shots single">
  <figure><img src="/bilim-lab/ekran/44.jpg" alt="A reaction vessel seen from above with green and purple enzyme discs, yellow substrate dots, blue products and red square inhibitors; a side panel with product formation rate, fraction of busy enzymes and controls" loading="lazy"><figcaption>Acetylcholinesterase with a competitive inhibitor at [I] = 3 Ki: red enzymes hold an inhibitor, purple ones a substrate</figcaption></figure>
</div>

### What's inside

- **Reaction vessel:** enzymes, substrate, product and inhibitor as individual molecules. Binding, unbinding without reaction, turnover and inhibitor binding happen at random times through the Gillespie algorithm; the clock runs in real units (from microseconds to hours). Click the vessel to drop substrate or inhibitor or to add an enzyme. An enzyme can be selected and inspected, pinned (an immobilised enzyme), copied or deleted. Turnover-count and trail layers, an event log, undo and a single-event step.
- **Controls:** a catalogue of 15 enzymes, the number of enzymes, starting substrate, inhibitor type (competitive, uncompetitive, mixed with α, irreversible), inhibitor concentration, temperature and pH.
- **12 scenarios:** classic, saturation, dilute, three types of inhibition, an irreversible nerve-agent-like inhibitor, pepsin at the wrong pH, high fever, Taq polymerase at 72 °C, the speed record of carbonic anhydrase and a single enzyme molecule.
- **Charts:** molecule counts over time (with the mean ODE solution of the same reactions), the vessel's current rate on the Michaelis–Menten curve, and a Lineweaver–Burk plot.
- **Tools:** a virtual rate measurement with four fitting methods (nonlinear, Lineweaver–Burk, Eadie–Hofstee, Hanes–Woolf) and a 1000-run Monte Carlo comparison; an inhibition comparer (v–[S], Lineweaver–Burk, Dixon; apparent Km and Vmax, IC50 and Cheng–Prusoff); a temperature and pH scanner; oxygen binding curves of haemoglobin and myoglobin (exercise, fetal haemoglobin, 4000 m, carbon monoxide); a conversion calculator with the integrated Michaelis–Menten equation.
- **Reference:** a sourced enzyme catalogue, a table of inhibition types, which type well-known drugs and poisons are, linearisations, units, a history from 1833 to 2018 and common misconceptions. A 9-part theory section, 8 “Try it yourself” questions, a share code, and CSV and image downloads.

### The model

The reactions in the vessel are

$$E + S \underset{k_{-1}}{\overset{k_1}{\rightleftharpoons}} ES \xrightarrow{k_{cat}} E + P$$

together with their inhibited forms (EI, ESI and the irreversible EX). In the steady state the rate is

$$v = \frac{V_{max}[S]}{\alpha_E K_m + \alpha_{ES}[S]},\qquad K_m = \frac{k_{-1}+k_{cat}}{k_1},\quad \alpha_E = 1+\frac{[I]}{K_i},\quad \alpha_{ES} = 1+\frac{[I]}{\alpha K_i}.$$

The vessel volume is chosen so that the Km concentration equals 60 molecules. Temperature acts through the Arrhenius law times a two-state (folded–unfolded) equilibrium, and pH through the bell curve of two ionising groups. Substrate depletion uses the Lambert W solution of the integrated equation, and cooperative binding the Hill equation.

### Validation

- **Steady-state approximation:** in the RK4 solution of the full mass-action equations, the rate matches the Michaelis–Menten formula to 10⁻⁶; total enzyme and matter are conserved to 10⁻¹³.
- **Integrated equation:** the Lambert W solution and the numerical progress curve agree to 10⁻⁶ at 90% conversion; at low concentration the half-life is Km ln2 / Vmax.
- **Single molecules:** the mean of 40 Gillespie runs agrees with the ODE solution within 3%.
- **Inhibition:** the apparent Km and Vmax measured from the full model agree with the formulas within 0.2% for competitive, uncompetitive and mixed inhibition. The numerical IC50 matches the Cheng–Prusoff relation to 10⁻⁶.
- **Real data:** kcat/Km for carbonic anhydrase, acetylcholinesterase, fumarase and catalase within 10% of Stryer's table. Haemoglobin (P₅₀ = 26.8 mmHg, n = 2.7) is 97.2% saturated at 100 mmHg and 74.7% at 40 mmHg.
- **Fitting:** on noise-free data all four methods recover Km and Vmax to 10⁻¹⁴; with constant noise the Km scatter of Lineweaver–Burk is several times that of the nonlinear fit. The tests can also be run from inside the page.

### Simplifications

The solution is assumed well mixed; the positions of the molecules are only visual. Km does not change with temperature and pH, only kcat does; there is no product inhibition, reverse reaction or substrate inhibition. The kcat values of enzymes not marked ✓ in the catalogue and all melting temperatures are representative. The binding rate constant is chosen so that Km and kcat stay unchanged and the diffusion limit is not exceeded.

This simulation was made with the help of AI (Claude). The whole series: [Bilim Lab](/en/posts/bilim-lab/).
