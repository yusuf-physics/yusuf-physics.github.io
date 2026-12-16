---
title: "Bilim Lab 13 · The Double-Slit Experiment: How Single Particles Draw Fringes"
date: 2026-12-17T00:40:00+03:00
summary: "Send light, electrons, neutrons and C₆₀ molecules through two slits one at a time: each lands as a single dot, thousands draw interference fringes. A which-path detector erases them; with partial information the visibility follows V² + D² = 1."
tags: ["Bilim Lab", "Physics", "Quantum", "Optics", "Simulation"]
category: "App"
math: true
---

The most famous experiment in quantum mechanics: particles are sent through two narrow slits one by one. Each lands on the screen as a single dot, yet after thousands have arrived, bright and dark fringes appear, as if every particle had passed through both slits like a wave. Put a detector at the slits that records which way each particle went, and the fringes vanish. In this simulation you can try it with light, electrons, neutrons and 60-atom carbon molecules. The interface is in Turkish.

<div class="app-actions">
<a class="pdf-card" href="/bilim-lab/13/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/></svg></span>
  <span class="pdf-text"><strong>Open the simulation</strong><small>Runs in the browser · Turkish interface</small></span>
</a>
</div>

<div class="app-shots single">
  <figure><img src="/bilim-lab/ekran/13.jpg" alt="Left: schematic of a red light wave passing two slits. Right: a dark detector screen where single dots build interference fringes, with the theory curve" loading="lazy"><figcaption>Young's set-up: after 2,500 photons the fringes start to show</figcaption></figure>
</div>

### What's inside

- **Particle build-up:** particles land one at a time; the rate goes from one to tens of thousands per second. The theoretical distribution is drawn beside the screen.
- **Four kinds of particle:** light (drawn in its own colour), electrons (relativistic de Broglie wavelength), neutrons and C₆₀ molecules. Number of slits (1–10), spacing, width and screen distance are adjustable.
- **Which-path detector:** as the detector's distinguishability D grows, the fringes fade. With full information every dot takes the colour of its slit and the pattern becomes a sum of single-slit patterns.
- **Charts:** counts against theory; visibility against which-path information (theory and measured); how the deviation from theory shrinks with the number of particles.
- **Phasor diagram:** the wavelets reaching one point on the screen added head to tail, showing why the arrows close to zero at a dark fringe.
- **Real experiments:** a Young set-up, Jönsson (1961), Bach et al. (2013), Zeilinger et al. (1988, neutrons) and Arndt et al. (1999, C₆₀), each loadable with one click.

### Method and validation

The amplitude on the screen is a Huygens–Fresnel sum, with each slit split into dozens of point sources. The detector multiplies the interference term by the overlap of its two internal states:

$$P(y) = |\psi_1|^2 + |\psi_2|^2 + 2\gamma\,\mathrm{Re}(\psi_1\psi_2^*),\qquad \gamma = \sqrt{1-D^2}$$

- **Far field:** largest difference between the numerical pattern and the Fraunhofer formula: 0.011%.
- **Fringe spacing:** measured 3.898 mm against λL/d = 3.900 mm. The first single-slit minimum is at 16.250 mm, equal to λL/a.
- **Energy conservation:** two slits put exactly 2.0000 times the light of one slit on the screen; interference only redistributes it.
- **Duality relation:** at D = 0.6 the visibility is 0.8002 (expected 0.8000); at D = 0.95 it is 0.3128 (expected 0.3122).
- **Grating:** with 5 slits the central intensity is 24.999 times that of one slit (N² = 25), with 3 small peaks between two main ones (N − 2).
- **Statistics:** χ² per degree of freedom 0.83 for 20,000 particles. The deviation from theory falls as N^−0.502 (expected −0.5).
- **de Broglie:** a 600 eV electron gives 50.05 pm, a 50 keV electron 5.355 pm, C₆₀ at 220 m/s 2.52 pm.

### Simplifications

Particles have a single speed (in real experiments a speed spread blurs the fringes slightly), the source is fully coherent and the slits sit in an infinitely thin screen. The C₆₀ grating of thousands of slits is represented by 10; the van der Waals interaction between molecule and slit edge is left out. In the Jönsson and Bach experiments electron lenses magnify the pattern, so the screen distances here are representative. The wave panel on the left is schematic; the screen and charts on the right are to scale.

This simulation was made with the help of AI (Claude). The whole series: [Bilim Lab](/en/posts/bilim-lab/).
