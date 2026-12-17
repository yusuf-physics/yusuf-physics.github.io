---
title: "Bilim Lab 19 · Black Hole Ray Tracing: Why Does the Far Side of the Disk Appear on Top?"
date: 2026-12-18T00:53:00+03:00
summary: "A simulation that renders a thin accretion disk around a Schwarzschild black hole by sending a light ray from every pixel. Photon sphere, the 3√3 M shadow, Doppler beaming, gravitational redshift, Einstein ring and the ISCO; shadow sizes of M87* and Sgr A* compared with EHT measurements."
tags: ["Bilim Lab", "Physics", "Black hole", "Simulation"]
category: "App"
math: true
---

Light passing a black hole does not travel in a straight line. That is why a thin accretion disk looks strange next to one: the part of the disk behind the hole shows up as an arc above and below it, a thin ring of light hugs the shadow, and the side turning towards us is tens of times brighter than the other. This simulation sends a light ray backwards from every pixel and bends it according to general relativity; what you see is not a drawing but a computed image. The interface is in Turkish.

<div class="app-actions">
<a class="pdf-card" href="/bilim-lab/19/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/></svg></span>
  <span class="pdf-text"><strong>Open the simulation</strong><small>Runs in the browser · Turkish interface</small></span>
</a>
</div>

<div class="app-shots single">
  <figure><img src="/bilim-lab/ekran/19.jpg" alt="A ray-traced black hole on a starry black background: a black shadow with a dashed shadow boundary, a thin brown-and-white disk crossing in front, and the far side of the disk appearing as a large arc above the shadow and a smaller one below it; the left side is brighter. On the right, shadow diameter 10.38 M, beaming ratio 72 times, g range 0.48–1.39 and control sliders" loading="lazy"><figcaption>The “Luminet 1979” preset: 80° inclination, observer at 1000 M, disk from 6 to 20 M. The left side, turning towards us, is bluish white; the receding right side is dark orange; the apparent shadow diameter is 10.38 M</figcaption></figure>
</div>

### What's inside

- **Ray-traced image:** the black shadow, the thin disk, its gravitationally bent far side and the thin photon rings around the shadow. It renders coarse first, then at full resolution, and stays smooth while the disk rotates.
- **Controls:** inclination (0–90°), observer distance, field of view, inner and outer disk edge, inner disk temperature, exposure and rotation speed. Three colour-shift options: Doppler + gravity, gravity only, no shift. Light bending can be switched off for a "flat space" comparison.
- **Sky:** a lensed star field, a sky grid, and a bright source directly behind the hole that forms an Einstein ring.
- **Six presets:** Luminet 1979 (80°), nearly edge-on (88°), face-on, M87* orientation (17°), Einstein ring, flat-space comparison.
- **Real scale:** the length of M, the orbital period at the inner edge and the shadow size seen from Earth for M87*, Sgr A*, Cygnus X-1 or one solar mass.
- **Photon and particle panel:** fire rays with a chosen impact parameter; capture, orbits around the photon sphere and deflection angle. For massive particles: perihelion precession, the ISCO and plunging orbits.
- **Charts:** g and brightness measured along the middle line of the image, deflection angle against impact parameter (with the weak-field formula), effective potential.
- **EHT table:** predicted shadow diameter against the measured ring for M87* and Sgr A*.
- CSV and image download.

### Model

Units $G = c = M = 1$. Light stays in a plane through the centre; with $u = 1/r$ the orbit equation is

$$\frac{d^2u}{d\varphi^2} + u = 3Mu^2$$

It is solved once with RK4 for 1200 impact parameters, packed densely around the critical value, and stored in a table. For each pixel the angles where the ray crosses the disk plane are found and the radius is read from the table. The frequency ratio of light from the disk is exact because the photon's energy and angular momentum are conserved:

$$g = \frac{\nu_\mathrm{obs}}{\nu_\mathrm{em}} = \frac{\sqrt{1-3M/r}}{1-\Omega\lambda},\qquad \Omega = \sqrt{M/r^3},\qquad I_\mathrm{obs} = g^4 I_\mathrm{em}$$

The disk flux follows Page and Thorne (1974); colours come from the Planck curve multiplied by the CIE colour-matching functions.

### Validation

- **Critical impact parameter:** capture boundary at 5.19615 M ($3\sqrt3$). Photon sphere at 3.00000 M.
- **Weak field:** at b = 1000 M, $\delta\,b/4M$ = 1.00296 (second-order formula 1.00295). Deflection at the solar limb 1.7512″.
- **Strong field:** at b = 6 M, RK4 and an independent integral agree: 98.5137°.
- **ISCO:** 6.00000 M, L = 3.4641 M; accretion efficiency 5.719% ($1-\sqrt{8/9}$).
- **Page–Thorne flux:** numerical integral and closed form agree to a ratio of 1.00000; peak at 9.55 M.
- **Einstein ring:** 0.02015 rad for an observer at 10⁴ M, same as the weak-field estimate.
- **Mercury:** perihelion precession from RK4, 42.98″ per century.
- **Shadows:** 39.7 µas for M87* (EHT ring 42 ± 3 µas), 53.3 µas for Sgr A* (EHT shadow 48.7 ± 7.0, ring 51.8 ± 2.3 µas).
- Largest relative radius error of the ray table 1.9·10⁻⁴; drift of the integrator's conserved quantity 10⁻¹³.

### Simplifications

The black hole does not spin (Schwarzschild, not Kerr). The disk is geometrically thin and opaque and radiates as a black body; the spiral texture is only visual. The matter around the real M87* and Sgr A* is not a thin disk but hot, tenuous plasma seen in radio waves, so the image cannot be compared one-to-one with the EHT pictures. Light travel time (time delay) is ignored and the stars are taken to be at infinity.

This simulation was made with the help of AI (Claude). The whole series: [Bilim Lab](/en/posts/bilim-lab/).
