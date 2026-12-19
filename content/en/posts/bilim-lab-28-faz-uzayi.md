---
title: "Bilim Lab 28 · Differential Equations and Phase Space: Drawing the Future with Arrows"
date: 2026-12-20T00:50:00+03:00
summary: "Put an arrow at every point of the plane, start from a point and follow the future. Hare–lynx cycles, the paradox of enrichment, the separatrix of a pendulum, the Van der Pol limit cycle; equilibria, eigenvalues, Euler versus Runge–Kutta, and fitting a model to real fur records."
tags: ["Bilim Lab", "Mathematics", "Differential equations", "Simulation"]
category: "App"
math: true
---

A differential equation does not tell you a quantity, it tells you how that quantity changes. When two quantities affect each other (prey and predator, a pendulum's angle and its speed) every possible state is a point in a plane, and the equation puts an arrow at that point. The curves that follow the arrows show every possible future of the system: equilibria, decaying spirals, cycles that never end. In this simulation you can explore six systems in that plane, compare numerical methods and fit a model to the 1845–1935 hare and lynx fur records. The interface is in Turkish.

<div class="app-actions">
<a class="pdf-card" href="/bilim-lab/28/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/></svg></span>
  <span class="pdf-text"><strong>Open the simulation</strong><small>Runs in the browser · Turkish interface</small></span>
</a>
</div>

<div class="app-shots single">
  <figure><img src="/bilim-lab/ekran/28.jpg" alt="Phase plane of a pendulum: angle from −3π to 3π on the horizontal axis, angular velocity on the vertical axis; grey direction-field arrows, green vertical nullclines, an orange horizontal nullcline; centres every 2π with saddle points between them; two nested closed swinging orbits in the middle, two wavy orbits above and below that go over the top and rotate; on the right the type of the selected equilibrium (centre), eigenvalues ±1.00i, period 6.743 s and energy drift 4·10⁻¹⁰" loading="lazy"><figcaption>Phase plane of an undamped pendulum: the closed curves in the middle are back-and-forth swinging, the wavy curves above and below are the pendulum going over the top and rotating. The selected orbit has a period of 6.743 s; with RK4 the energy has changed by a fraction of 4·10⁻¹⁰ after 22 s</figcaption></figure>
</div>

### What's inside

- **Phase plane:** direction-field arrows, nullclines (x′ = 0 and y′ = 0) and a drifting cloud of particles. Clicking the plane starts an orbit from that point; equilibria are drawn with markers for stable, unstable and saddle.
- **Six systems:** Lotka–Volterra predator–prey, predator–prey with a carrying capacity, the Rosenzweig–MacArthur model with a saturating predator, a damped or undamped pendulum, the Van der Pol oscillator, and a linear system with free parameters.
- **Live readouts:** the type and eigenvalues of the selected equilibrium, trace and determinant, the period of the selected orbit, and the numerical drift of the conserved quantity (V for Lotka–Volterra, energy for the pendulum).
- **Three charts:** the time series of the selected orbit; where every equilibrium sits in the trace–determinant plane (for the linear system you can click this plane to choose a matrix); the error of the Euler, Heun and Runge–Kutta 4 methods against step size (log–log).
- **Presets:** predator–prey cycles, Euler drift, carrying capacity, the paradox of enrichment and a poor environment, swinging and rotating pendulum, damped pendulum, Van der Pol and a relaxation oscillation, linear spiral and saddle.
- **Real data:** the Hudson's Bay Company snowshoe hare and Canada lynx fur records, 1845–1935. Choose a 20-year window, fit the Lotka–Volterra model, and see the direction the data turn in the phase plane and how far the lynx lag behind; the fitted parameters can be sent to the phase plane with one click.
- CSV and image download.

### Model

Each system is a pair of first-order equations. Lotka–Volterra, for example:

$$\dot x = \alpha x - \beta x y,\qquad \dot y = \delta x y - \gamma y,\qquad V = \delta x - \gamma\ln x + \beta y - \alpha \ln y = \text{const}$$

At an equilibrium, the trace and determinant of the Jacobian decide its type: a negative determinant gives a saddle; with a positive determinant the equilibrium is stable when the trace is negative and unstable when it is positive, a spiral when trace² < 4·det and a node otherwise.

$$\lambda^2 - (\operatorname{tr} J)\,\lambda + \det J = 0$$

In the Rosenzweig–MacArthur model ($\dot x = x(1-x/K) - xy/(1+x)$, $\dot y = bxy/(1+x) - my$) the equilibrium loses stability once $K$ passes $1 + 2x^\ast$, and a limit cycle is born (a Hopf bifurcation). Orbits advance with the chosen method (Euler, Heun or RK4) at a fixed step; the data fit minimises the sum of squared differences between the logarithms of model and data with the Nelder–Mead method.

### Validation

- **Order of the methods:** on a linear system with a known exact solution, halving the step reduces the error by 2.07 for Euler, 4.03 for Heun and 16.1 for RK4 (log₂ ratios 1.05 / 2.01 / 4.01).
- **Conserved quantity:** in Lotka–Volterra with h = 0.1 year, after 50 years the relative change of V is 0.37 for Euler, 1.0·10⁻⁴ for Heun and 7.5·10⁻⁹ for RK4. For the pendulum, RK4 changes the energy by a fraction of 3.7·10⁻¹⁰ at t = 200; Euler doubles it.
- **Periods:** the small-oscillation period of Lotka–Volterra is 9.2441 years numerically and 9.2440 years from 2π/√(αγ). For the pendulum, the numerical period at amplitudes of 0.1–2.5 rad matches the exact elliptic-integral value to within 10⁻¹² (10.36 s at 2.5 rad). The period of the Van der Pol limit cycle at μ = 1 is 6.66329, as in the literature; at μ = 0.1 the amplitude is 2.0001.
- **Hopf threshold:** in Rosenzweig–MacArthur (m = 0.2, b = 0.5) the trace vanishes at K = 2.333333 numerically, the same as the formula 1 + 2x*.
- **Jacobians and equilibria:** the analytic Jacobians agree with numerical derivatives to about 10⁻¹⁰; at every equilibrium found from the formulas |f| < 2·10⁻¹⁵.
- **Real data:** in the 1900–1920 window the fit has a log error of 0.73 and the model's small-oscillation period is 9.1 years. Over 1845–1935 lynx furs follow hare furs by 1 year on average, and in all nine ten-year windows the data turn counterclockwise in the phase plane, as Lotka–Volterra predicts.

### Simplifications

The models are two-dimensional and deterministic: no randomness, seasons, age structure or space. The fur records are numbers of furs traded, not numbers of animals; the number of trappers and the prices changed over the years. Lotka–Volterra does not fully explain the real hare–lynx cycle: the fitted parameters change several-fold with the chosen window, yet the period comes out at 9–10 years in every window. The data pin down how long a cycle lasts, but not the four rates one by one. Each fit is the best local solution found from six starting points.

This simulation was made with the help of AI (Claude). The whole series: [Bilim Lab](/en/posts/bilim-lab/).
