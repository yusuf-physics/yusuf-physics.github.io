---
title: "Bilim Lab 39 · Reaction–Diffusion: Spots, Stripes and Spirals Drawn by Chemistry"
date: 2026-12-21T02:35:00+03:00
summary: "Patterns that arise on their own from a uniform mixture when two chemicals react and spread: dividing spots, labyrinths, Turing's spots and stripes, and the rotating spirals of the Belousov–Zhabotinsky reaction."
tags: ["Bilim Lab", "Chemistry", "Patterns", "Simulation"]
category: "App"
math: true
---

Diffusion wipes out differences: a drop of ink spreads through water until the colour is even. In 1952 Alan Turing showed that the opposite can also happen: if two reacting chemicals spread at different rates, a uniform mixture can break up by itself into spots or stripes. The simulation has three views: the surprising variety of patterns in the Gray–Scott model, Turing's activator–inhibitor patterns, and the waves of the Belousov–Zhabotinsky reaction. The interface is in Turkish.

<div class="app-actions">
<a class="pdf-card" href="/bilim-lab/39/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/></svg></span>
  <span class="pdf-text"><strong>Open the simulation</strong><small>Runs in the browser · Turkish interface</small></span>
</a>
</div>

<div class="app-shots single">
  <figure><img src="/bilim-lab/ekran/39.jpg" alt="More than a hundred pale green spots in a regular arrangement on a dark background; beside it the step count 32,072, spot count 105, area covered by the catalyst 20.5 percent and the F and k controls" loading="lazy"><figcaption>Gray–Scott model at F = 0.0367, k = 0.0649: three small seeds have divided again and again into 105 spots that fill the dish</figcaption></figure>
</div>

### What's inside

- **Gray–Scott patterns:** dividing spots, labyrinth, coral, worms, holes, spiral waves and chaos; a clickable F–k map with the saddle-node and Hopf curves; spot count, area covered by the catalyst, concentrations along the middle line.
- **Turing patterns:** with the Schnakenberg model, spots, stripes near the threshold, disturbances dying out below it, and large spots; the growth-rate curve from linear stability, the spectrum of the pattern and its measured wavelength.
- **Chemical waves (BZ):** a spiral born from a broken wave, a pair of spirals, target waves and colliding waves from two pacemakers; the oscillation at one point, the phase plane, the period and the front speed.
- A brush to add or remove chemicals or break a wave, and a speed control.
- Tests that run in the browser, CSV and image downloads.

### Model

In the Gray–Scott model U is the food and V a catalyst that speeds up its own production (U + 2V → 3V):

$$\frac{\partial u}{\partial t} = D_u\nabla^2 u - uv^2 + F(1-u),\qquad \frac{\partial v}{\partial t} = D_v\nabla^2 v + uv^2 - (F+k)v$$

The Turing view uses the Schnakenberg model, with the inhibitor v spreading d times faster than the activator u:

$$\frac{\partial u}{\partial t} = \nabla^2 u + a - u + u^2 v,\qquad \frac{\partial v}{\partial t} = d\,\nabla^2 v + b - u^2 v$$

Linear stability gives the growth rate σ(k) of a small disturbance $e^{\sigma t}\cos kx$; for a = 0.1, b = 0.9 a pattern forms once d > 8.57. BZ waves are solved with Barkley's model of an excitable medium:

$$\frac{\partial u}{\partial t} = \nabla^2 u + \frac{1}{\varepsilon}\,u(1-u)\Big(u - \frac{v+b}{a}\Big),\qquad \frac{\partial v}{\partial t} = u - v$$

### Validation

- **Diffusion:** the variance of a point source is 200.00 (2Dt = 200) and the total amount is conserved exactly.
- **Fisher–KPP front (1937):** measured speed 1.940; theory with Bramson's correction 1.948.
- **Excitation front:** measured speed 4.197; theory √(2D/ε)(½ − b/a) = 4.200.
- **Turing instability:** growth rates of disturbances with 3, 6 and 9 waves are 0.071, 0.237 and −0.044; linear stability gives 0.069, 0.237 and −0.047.
- **Pattern wavelength:** 11.64; fastest-growing wavelength 12.92, unstable band 7.6–23.1. Mature patterns come out about 15% shorter than linear theory predicts.
- **Gray–Scott well-mixed tank:** the final state and the saddle-node boundary match the closed-form results (0.2821, 0.3191 and k = 0.0600).

### Simplifications

The models are not detailed mechanisms of real reactions but simple two-variable models that capture their behaviour; the real BZ mechanism has dozens of steps. The medium is two-dimensional and uniform, with constant temperature and no flow. Units are dimensionless. The explicit Euler method is used with a time step below the stability limit, but the grid can cause small differences in sharp patterns.

This simulation was made with the help of AI (Claude). The whole series: [Bilim Lab](/en/posts/bilim-lab/).
