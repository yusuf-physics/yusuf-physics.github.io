---
title: "Bilim Lab 61 · Special Relativity: Spacetime Diagrams, Twins, Muons and GPS"
date: 2027-01-01T01:20:00+03:00
summary: "Place events, worldlines and light cones on a Minkowski spacetime diagram, change the reference frame and watch the Lorentz transformation live: simultaneity shifts, clocks slow down, rods contract, and the interval never changes. Twelve presets (the lamp on the train, the twin paradox, the barn–pole paradox, Bell's spaceships, the Rindler horizon, the muon's journey…) and six tools: the relativistic sky, Doppler shifts and apparently faster-than-light jets, interstellar travel at 1 g, particle energies, cosmic-ray muons and satellite clocks. Checked by 17 tests."
tags: ["Bilim Lab", "Physics", "Simulation"]
category: "App"
math: true
---

For us, the clock of someone moving close to the speed of light runs slow; for them, ours does. Both are right, because the two observers slice “now” differently. Special relativity untangles such paradoxes with a single picture: the Minkowski diagram, which draws space and time together. In this lab you place events and worldlines on that diagram and then change the frame with a slider. Events slide along their own hyperbolas; light stays on the 45° lines.

<div class="app-actions">
<a class="pdf-card" href="/bilim-lab/61/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/></svg></span>
  <span class="pdf-text"><strong>Open the simulation</strong><small>Runs in the browser · nothing to install</small></span>
</a>
</div>

<div class="app-shots single">
  <figure><img src="/bilim-lab/ekran/61.jpg" alt="The twin paradox on a Minkowski diagram: a vertical blue line for the twin on Earth, a bent red line for the twin who travels out and back at 0.8c, with yearly light signals between them" loading="lazy"><figcaption>The twin paradox: 10 years on Earth, 6 for the traveller</figcaption></figure>
</div>

### What's inside

- **Spacetime diagram:** events, worldlines, light cones, hyperbolas of equal interval, the tilted axes and grid of a second frame, lines of simultaneity, clock ticks, light signals and the Rindler horizon. Change the frame with the slider, or let the “change frame slowly” button rotate it smoothly in rapidity.
- **Build with the mouse:** add and drag events, fire light pulses both ways, click on empty space to add a body; pan, and zoom with Ctrl + wheel. Bodies move at constant velocity, at constant proper acceleration, or out and back; bodies with length are drawn as strips.
- **Live readouts:** the “world” at the current moment in the chosen frame (positions and clocks), proper-time and velocity graphs, an event table (t, x in two frames), and for two selected events their interval, proper distance or proper time, their order and the frame in which they are simultaneous.
- **Twelve presets:** events and light cones, the lamp on the train, time dilation, length contraction, the barn–pole (ladder) paradox, the twin paradox, constant acceleration and the Rindler horizon, Bell's spaceships, velocity addition, the muon's journey, causality, and an empty diagram. Units of light-years, light-seconds, km or metres.
- **Six tools:** **the relativistic sky** (aberration, Doppler colour and brightness of 3,000 stars; the temperature of the cosmic microwave background ahead and behind); **Doppler and jets** (longitudinal and transverse Doppler, shifted Balmer and sodium lines, the apparently superluminal jets of M87 and GRS 1915+105); **interstellar travel** (from Proxima to Andromeda at 1 g: ship and Earth time, photon-rocket mass ratio, signals received); **energy and momentum** (speed against energy from electrons to the “Oh-My-God” cosmic ray, √s for colliders versus fixed targets, decay lengths); **muons** (survival through the atmosphere, the Frisch–Smith setup); **satellite clocks** (ISS, GPS, Galileo, geostationary, the Moon; the Hafele–Keating results).
- **Reference:** formulas, γ − 1 and the daily time offset at everyday speeds, eleven experiments from Fizeau to optical atomic clocks, a glossary, a timeline from Galileo to GPS, six common misconceptions and relativity in everyday life (GPS, the colour of gold, the electron microscope).
- **Eight sections of theory**, eight “try it yourself” questions, share codes, undo, CSV and image downloads.

### The model

**Lorentz transformation.** In units with $c = 1$, for a frame moving at speed $\beta$ along $x$,

$$t' = \gamma(t - \beta x),\qquad x' = \gamma(x - \beta t),\qquad \gamma = \frac{1}{\sqrt{1-\beta^2}} .$$

The diagram is always drawn in the chosen frame; the interval $s^2 = \Delta t^2 - \Delta x^2$ is the same in every frame.

**Constant proper acceleration.** A body with proper acceleration $a$ follows a hyperbola: $t = \sinh(a\tau)/a$, $x = (\cosh(a\tau) - 1)/a$. Trips are built from an acceleration phase, an optional coasting phase and a deceleration phase; a round trip appends the same sequence in reverse.

**Doppler shift and aberration.** The received frequency is $f = f_0/[\gamma(1-\beta\cos\theta)]$; a moving observer sees directions shifted by $\cos\theta' = (\cos\theta + \beta)/(1+\beta\cos\theta)$. Star colours come from converting black-body spectra to sRGB with the CIE colour-matching functions; brightness comes from integrating the shifted spectrum over visible light.

**Clocks.** In the weak-field approximation, a distant clock's daily offset is $\Delta f/f \approx -v^2/2c^2 + (GM/R_⊕ - GM/r)/c^2$, with $v^2 = GM/r$ on a circular orbit.

### Validation

- **Interval:** across 2,000 random pairs of events, $s^2$ changes by at most $2.4\times10^{-13}$ (relative) under a boost; two successive boosts match a single boost at the relativistically added speed to within $2\times10^{-12}$.
- **Simultaneity:** the order of the events (0, 0) and (1, 3) flips exactly at $\beta = 1/3$.
- **Doppler:** at $\beta = 0.6$ the factor is 2 for an approaching source and 0.8 ($1/\gamma$) transversely. At $\beta = 0.9$, 95.05% of stars crowd into the forward hemisphere (exact value 95%).
- **Travel:** one way to Andromeda at 1 g takes 28.63 years of ship time, matching the analytic formula. A round trip to Proxima takes 7.08 years on board and 11.75 on Earth. The numerical $\int d\tau$ along the worldline is accurate to $4\times10^{-8}$.
- **Twin paradox** (0.8c, 4 light-years): 10 years on Earth, 6 for the traveller, who receives exactly 10 signals from Earth.
- **CERN muon ring (1977):** from $\gamma = 29.33$ and the measured 64.419 and 64.368 µs, the proper lifetimes are 2.1964 and 2.1946 µs (muon at rest: 2.1970 µs).
- **Muons:** 74.7% of muons at $\beta = 0.995$ survive a 1,917 m descent; without relativity it would be 5.4%.
- **GPS:** velocity effect −7.21, gravity +45.72, total +38.51 µs per day. The two effects cancel at exactly $r = 1.5\,R_⊕$.
- **Energy:** a 1 MeV electron moves at 0.9411c; the mass from $E^2 - p^2$ agrees across frames to $2\times10^{-15}$. A 6.8 TeV proton hitting a proton at rest gives $\sqrt s = 113$ GeV, against 13.6 TeV for colliding beams.
- **Fizeau:** relativistic velocity addition gives a drag coefficient of 0.4372 ($1-1/n^2$; Michelson and Morley measured 0.434 ± 0.02 in 1886). **Jets:** for $\beta = 0.99$ the largest apparent speed is 7.018c, at 8.11°.

All 17 tests can also be run from inside the page.

References: A. Einstein, *Ann. Phys.* 17, 891 (1905); H. Minkowski, “Raum und Zeit” (1908); A. A. Michelson, E. W. Morley, *Am. J. Sci.* 31, 377 (1886) and 34, 333 (1887); H. E. Ives, G. R. Stilwell, *J. Opt. Soc. Am.* 28, 215 (1938); B. Rossi, D. B. Hall, *Phys. Rev.* 59, 223 (1941); D. H. Frisch, J. H. Smith, *Am. J. Phys.* 31, 342 (1963); W. Bertozzi, *Am. J. Phys.* 32, 551 (1964); J. C. Hafele, R. E. Keating, *Science* 177, 166 and 168 (1972); J. Bailey et al., *Nature* 268, 301 (1977); N. Ashby, *Living Rev. Relativ.* 6, 1 (2003); C. W. Chou et al., *Science* 329, 1630 (2010); E. F. Taylor, J. A. Wheeler, *Spacetime Physics* (1992).

### Simplifications

The diagram has one space dimension: all motion is along one line, so there is no Thomas–Wigner rotation. The stars in the sky are randomly generated (from realistic distributions of temperature and brightness) and radiate as black bodies. Clock offsets use the weak-field approximation, without Earth's rotation or oblateness. Muons are mono-energetic and come straight down, with no energy loss and no atmospheric density profile. The photon rocket is ideal and converts all of its mass into light.

This simulation was prepared with the help of AI (Claude). The whole series: [Bilim Lab](/en/posts/bilim-lab/).
