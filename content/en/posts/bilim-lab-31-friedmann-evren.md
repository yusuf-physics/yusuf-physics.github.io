---
title: "Bilim Lab 31 · Friedmann Universe Simulator: The Past and Fate of the Cosmos"
date: 2026-12-20T01:40:00+03:00
summary: "Matter, radiation, dark energy and curvature: four numbers set the history and fate of the universe. Change them to see its age, the Big Crunch, the Big Rip and universes with no Big Bang, then test against 580 real supernovae which universe we live in."
tags: ["Bilim Lab", "Physics", "Cosmology", "Simulation"]
category: "App"
math: true
---

One equation says how the universe expands: the one Alexander Friedmann derived from Einstein's equations of general relativity in 1922. Put in how much matter, radiation and dark energy the universe holds and how curved space is, and it gives you its past and its future: how old it is, whether it will expand forever, collapse back one day or tear itself apart. In this simulation you can change those amounts to build different universes, then use real measurements of 580 Type Ia supernovae to test which one is ours. The interface is in Turkish.

<div class="app-actions">
<a class="pdf-card" href="/bilim-lab/31/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/></svg></span>
  <span class="pdf-text"><strong>Open the simulation</strong><small>Runs in the browser · Turkish interface</small></span>
</a>
</div>

<div class="app-shots single">
  <figure><img src="/bilim-lab/ekran/31.jpg" alt="The Planck 2018 universe: on the left the scale factor against time, a = 1 today at 13.8 billion years and the onset of acceleration at about 7.7 billion years; in the middle a field of galaxies with the particle horizon at 46.1 billion light years and the Hubble sphere at 14.5; on the right the age 13.80 billion years, the fate 'endless, accelerating expansion' and sliders" loading="lazy"><figcaption>The Planck 2018 universe: age 13.80 billion years, accelerating for the last 6.1 billion years. The frame shows the edge of the observable universe today (the particle horizon, 46 billion light years) and the Hubble sphere</figcaption></figure>
</div>

### What's inside

- **Scale factor a(t):** the "size" of the universe since the Big Bang. Drag on the plot to move to any moment; the Planck 2018 universe is always shown as a dashed grey curve for comparison.
- **Galaxy field:** galaxies at the chosen moment, the particle horizon (the farthest point whose light has reached us so far) and the Hubble sphere (where recession becomes faster than light). Beyond z = 1090 the universe is opaque and only hot plasma is shown.
- **Ready-made universes:** ours, Einstein–de Sitter (matter only), the empty (Milne) universe, a Big Crunch, collapse from negative Λ, a Big Rip (w = −1.5), a bouncing universe with no Big Bang, and the 1990s "no Λ" guess.
- **Controls:** H₀, Ωm, ΩΛ, the dark-energy equation of state w, flat-universe and radiation switches.
- **Three charts:** the Ωm–ΩΛ plane (click to pick a universe; regions with no Big Bang and with recollapse, the flat and acceleration lines, the area allowed by supernovae); light travel time, present distance and distance at emission against redshift; the shares of matter, radiation, dark energy and curvature through time.
- **Real data:** the Hubble diagram of the 580 Type Ia supernovae of the Union2.1 compilation, residuals relative to an empty universe, χ², a flat-universe fit of Ωm and the best point in the Ωm–ΩΛ plane.
- Readouts: age, fate, H, CMB temperature, curvature, deceleration parameter, onset of acceleration, radius of the observable universe. CSV and image download.

### Model

$$H^2(a) = H_0^2\left[\Omega_r a^{-4} + \Omega_m a^{-3} + \Omega_k a^{-2} + \Omega_\Lambda a^{-3(1+w)}\right],\qquad \Omega_k = 1 - \Omega_m - \Omega_r - \Omega_\Lambda$$

$$\frac{\ddot a}{a} = -\frac{H_0^2}{2}\sum_i (1+3w_i)\,\Omega_i\,a^{-3(1+w_i)}$$

Ages and distances come from integrals (Simpson's rule) and the a(t) curve from solving the second equation with fourth-order Runge–Kutta; in universes without a Big Bang the backward solution passes through the bounce where a is smallest. In the supernova χ² the brightness zero point (together with H₀ and the absolute magnitude) is marginalised analytically, so the data test only the shape of the curve.

### Validation

- **Exact solutions:** age 2/(3H₀) = 9.3123 for matter only and 1/H₀ = 13.9685 billion years for the empty universe (H₀ = 70). In flat ΛCDM the numerical age matches the closed formula to 10⁻¹⁵ and the ODE solution to 10⁻⁵.
- **Big Crunch:** for Ωm = 2 the time from Bang to Crunch is 6.28315/H₀; the cycloid solution gives 2π = 6.28319.
- **Distances:** the luminosity distance matches Mattig's (1958) formula to 10⁻¹².
- **Planck 2018:** age 13.795 billion years (Planck: 13.797 ± 0.023); acceleration begins at z = 0.631; matter–radiation equality at z = 3422.
- **Big Rip:** with w = −1.5, 21.7 billion years to the rip; Caldwell, Kamionkowski and Weinberg (2003) give about 22.
- **Boundaries:** the no-Big-Bang and recollapse boundaries in the Ωm–ΩΛ plane agree with the numerical solution at 18 of 18 points; for Ωm = 0.3 the no-Big-Bang boundary is ΩΛ = 1.713.
- **Supernovae:** the flat fit gives Ωm = 0.278 (0.258–0.297), χ² = 562 for 578 degrees of freedom. Analyses with the full error covariance find about 0.296. On the same data χ² is 1171 for Einstein–de Sitter, 711 for an open matter universe and 562 for ΛCDM.
- **Observable universe:** particle horizon 46.1 billion light years; present distance to the source of the cosmic microwave background 45.2 billion light years.

### Simplifications

The universe is taken as perfectly homogeneous and isotropic; there are no galaxies, clusters or structure formation (the galaxy field is random points that only show the expansion). Neutrinos are counted as massless radiation. The dark-energy w is constant. Supernova errors are diagonal only; without the systematic covariance Ωm comes out a little low. Inflation and physics near the Planck time are not modelled.

This simulation was made with the help of AI (Claude). The full series: [Bilim Lab](/en/posts/bilim-lab/).
