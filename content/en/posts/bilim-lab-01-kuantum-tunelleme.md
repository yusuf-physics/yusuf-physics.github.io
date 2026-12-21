---
title: "Bilim Lab 01 · Quantum Tunnelling: How Does an Electron Pass Through a Wall?"
date: 2026-12-11T09:00:00+03:00
summary: "The time-dependent Schrödinger equation solved in real time in the browser. Drag barriers, wells, Coulomb walls and crystal lattices into place to build your own quantum landscape. Separate tools cover alpha decay, the STM, bound states and energy bands; twelve tests compare the results with independent exact answers."
tags: ["Bilim Lab", "Quantum Mechanics", "Physics", "Simulation"]
category: "App"
math: true
lastmod: 2026-12-22T01:30:00+03:00
---

> **Update (22 December 2026):** The simulation has been greatly expanded. The potential is now built from drag-and-drop objects, with 15 presets, a bound-state solver, a space-time ribbon, the momentum distribution and five tools (barrier scanner, bound states, alpha decay, STM and field emission, energy bands). The number of validation tests went from 5 to 12.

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
  <figure><img src="/bilim-lab/ekran/01.jpg" alt="An electron wave packet partly reflected from and partly transmitted through a thin barrier" loading="lazy"><figcaption>Tunnelling: the packet splits in two (72% reflected, 28% transmitted). The black dot is a classical particle with the same energy.</figcaption></figure>
</div>

### Features

The interface is in Turkish.

- **Build your own quantum landscape.** Add rectangular barriers, wells, steps, Gaussian hills, triangular barriers (field emission), Coulomb barriers, crystal lattices and parabolas. Drag an object's body to move it and its handles to change height and width. Arrow keys, copy, delete and undo work too, and you can still draw the potential by hand.
- **Drop the packet anywhere.** In packet mode, the point you click sets the packet's position and its height sets the energy. Packets can also be sent from right to left.
- **15 presets:** tunnelling, thick barrier, over-barrier reflection, resonant tunnelling diode, step, quantum reflection from a drop, Ramsauer well, smooth hill, field emission, Bragg reflection from a crystal lattice, alpha decay, the ammonia double well, harmonic oscillator, free packet and an empty stage.
- **Layers:** phase colour, Re ψ and Im ψ, the classically forbidden region, probability current j(x), bound-state levels and a classical particle with the same energy.
- **Four charts:** where the probability goes over time (R/T, left/right well, survival, or ⟨x⟩ and Δx depending on the scene), T(E) from the exact solution and from WKB on a linear or log axis, a space-time ribbon of |ψ(x,t)|², and the momentum distribution |φ(k)|².
- **Double wells and decay.** In the ammonia preset the probability oscillates between the wells as sin²(ΔE t/2ħ), and the log compares each peak with theory. The alpha preset starts from a quasi-bound level; the lifetime fitted to the exponential decay is shown live.
- **Five tools:**
  - *Barrier scanner:* the exponential fall of T with barrier width, comparing the exact result, WKB and the thick-barrier formula.
  - *Bound states:* eigenstates of the current potential, node counts and the packet's decomposition into them. Any level, or the sum of the lowest two, can be started with one click.
  - *Alpha decay:* 20 real nuclei from ²³²Th to ²¹²Po, the Gamow model and a Geiger–Nuttall plot.
  - *STM and field emission:* work functions of 12 materials, a scanning animation in constant-current and constant-height modes, and the Fowler–Nordheim curve.
  - *Energy bands:* the Kronig–Penney band structure; the lattice can be sent to the lab in one click.
- **Reference:** tunnelling scales, units and constants, a history from 1926 to the 2025 Nobel Prize, and common mistakes.
- **Theory:** eight sections, "Inside the simulation" and eight "Try it yourself" questions.
- **Save and share:** share code, CSV and PNG download, event log.

### Model

The equation is solved with the split-step Fourier method (2048 points, Δx ≈ 0.0052 nm, Δt ≈ 0.12 as) with complex absorbing boundaries. The stationary transmission is computed exactly on the same grid with a transfer matrix. Bound states come from finite differences (Sturm sequence and inverse iteration). The alpha tool uses the closed form of the Gamow integral:

$$G = \frac{\sqrt{2\mu Q}}{\hbar}\, b\left[\arccos\sqrt{R/b} - \sqrt{(R/b)(1-R/b)}\right]$$

### Validation

Twelve tests can be rerun with the button on the page:

- probability is conserved to 5×10⁻¹⁴ and energy to 10⁻⁶;
- tunnelling: numerical T 33.24% against 33.36% from the stationary calculation (0.35% apart);
- harmonic oscillator: largest error in the first six eigenvalues 7×10⁻⁴; finite square well: 0.05%;
- double well: after πħ/ΔE, 99.4% of the probability is in the other well;
- the Gamow model reproduces the half-lives of 16 even-even nuclei, spread over 24 orders of magnitude, with a single prefactor and an rms error of 0.36 orders;
- Kronig–Penney: in a 12-cell lattice T = 9×10⁻⁸ in the middle of the gap and 0.84 on average in the second band;
- STM exponential law: the numerical −d ln T/da matches 2κ within 0.4%.

### Simplifications

The model is one-dimensional, with a single particle and no spin, relativity or electron–electron interaction. Barriers are rounded to whole grid cells. The STM tool is a one-dimensional exponential model that ignores the electronic structure of tip and surface. The field-emission curve is for zero temperature. The alpha model uses a fixed 35 MeV well depth inside the nucleus.

Prepared with the help of AI (Claude). The whole series: [Bilim Lab](/en/posts/bilim-lab/).
