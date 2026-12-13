---
title: "Bilim Lab 01 · Quantum Tunnelling: How Does an Electron Pass Through a Wall?"
date: 2026-12-11T09:00:00+03:00
summary: "The time-dependent Schrödinger equation solved in real time in the browser. An electron wave packet hits a barrier, partly reflects and partly tunnels through. You can draw your own potential; results agree with a transfer-matrix calculation to within 0.4%."
tags: ["Bilim Lab", "Quantum Mechanics", "Physics", "Simulation"]
category: "App"
math: true
---

A classical ball without enough energy rolls back from a hill. An electron can **tunnel** through the barrier. This simulation solves the one-dimensional time-dependent Schrödinger equation

$$i\hbar\,\frac{\partial \psi}{\partial t} = -\frac{\hbar^2}{2m}\frac{\partial^2\psi}{\partial x^2} + V(x)\,\psi$$

in real time in the browser. You watch the wave packet split at the barrier, coloured by its phase. The interface is in Turkish.

<div class="app-actions">
<a class="pdf-card" href="/bilim-lab/01/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/></svg></span>
  <span class="pdf-text"><strong>Open the simulation</strong><small>Runs in the browser · Turkish interface</small></span>
</a>
</div>

<div class="app-shots single">
  <figure><img src="/bilim-lab/ekran/01.jpg" alt="An electron wave packet partly reflected from and partly transmitted through a thin barrier" loading="lazy"><figcaption>Tunnelling: 67% reflected, 33% transmitted</figcaption></figure>
</div>

### Features

- **Presets:** tunnelling, over-barrier reflection, thick barrier, double-barrier resonance, step, well, harmonic oscillator and free packet.
- **Draw your own potential** with the mouse or a finger.
- **Live measurement** of reflected, trapped and transmitted probability, with the stationary T(E) curve and the packet's energy spread on one chart.
- **Phase colouring** of ψ; Re ψ and Im ψ can be overlaid.
- Units are nm, eV and attoseconds. The computation runs in atomic units.

### Method and validation

The equation is solved with the split-step Fourier method (2048 points, Δt ≈ 0.12 as) with complex absorbing boundaries. Results are checked against an independent transfer-matrix calculation:

- probability is conserved to 10⁻¹³ and energy to 10⁻⁶;
- in the tunnelling preset the numerical T is 33.24% against 33.36% from the stationary calculation, a 0.35% difference;
- six scenarios agree within 0.15–1.3%;
- the coherent-state period in the harmonic oscillator matches the analytic value.

The model is one-dimensional, with a single particle and no spin.

Prepared with the help of AI (Claude). The whole series: [Bilim Lab](/en/posts/bilim-lab/).
