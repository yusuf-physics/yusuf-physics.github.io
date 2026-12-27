---
title: "Bilim Lab 52 · Colliding Galaxies: Tails, Bridges, Mergers"
date: 2026-12-28T01:05:00+03:00
summary: "Galaxy collisions with the Toomre method: each galaxy is a bulge, a disk and a dark matter halo, and thousands of stars move in their field. Watch tidal tails, bridges, rings and shells form in 3D. Twelve scenarios (Toomre's passages, the Antennae, the Mice, M51, the Cartwheel, the Tadpole, Milky Way–Andromeda, a shell elliptical, a cluster fly-by, a satellite merger, a compact group); your own set-up of up to six galaxies, an orbit builder and dynamical friction. Rotation curve, self-gravitating N-body, parameter scanner and calculator. Checked with 15 tests."
tags: ["Bilim Lab", "Physics", "Astrophysics", "Simulation"]
category: "App"
math: true
---

When two galaxies collide their stars almost never touch, yet the galaxies become unrecognisable: tails hundreds of thousands of light years long, bridges between the two, expanding rings, nested shells. In 1972 Alar and Juri Toomre showed with a simple calculation that these are not explosions but nothing more than the tidal effect of gravity. In this lab you collide galaxies yourself with the same method: change the masses, the tilt and spin of the disks, the closest-approach distance and the speed, and watch when tails grow long and when galaxies merge. The interface is in Turkish.

<div class="app-actions">
<a class="pdf-card" href="/bilim-lab/52/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/></svg></span>
  <span class="pdf-text"><strong>Open the simulation</strong><small>Runs in the browser · Turkish interface</small></span>
</a>
</div>

<div class="app-shots single">
  <figure><img src="/bilim-lab/ekran/52.jpg" alt="Two spiral galaxies, NGC 4038 (blue) and NGC 4039 (orange), in a dark 3D view 400 million years after their first close approach: a long curved tail of stars stretches from each, and the paths of their centres are drawn. Scenario, view and colour buttons above; on the right, time 820 million years, separation 93 kpc, relative speed 85 km/s, 10.7 per cent of stars in tails and bridges, a scenario note and the galaxy list" loading="lazy"><figcaption>The “Antennae” scenario: long tidal tails behind both galaxies 400 million years after the first close passage</figcaption></figure>
</div>

### What's inside

- **3D main view:** thousands of star and gas particles; drag to rotate, pan and zoom. Top, tilted and side views; lock the camera on the centre of mass or on a galaxy. Four colour modes: source galaxy, stars and gas, binding (in the disk, in a tail, captured by the other galaxy, free) and speed.
- **Twelve scenarios:** Toomre's prograde and retrograde passages, the Antennae (NGC 4038/39), the Mice (NGC 4676), the Whirlpool (M51 and NGC 5195), the Cartwheel ring, the Tadpole (UGC 10214), Milky Way–Andromeda, a shell elliptical (radial infall), a fast fly-by in a cluster, a satellite merger and a four-galaxy compact group. Each is not a detailed model of the real system but an analogue showing the same physical situation.
- **Your own set-up:** add up to six galaxies (Milky Way- and Andromeda-like spirals, an M33-like small spiral, an LMC-like dwarf, giant and dwarf ellipticals); change mass, number of stars, disk tilt, position and velocity. Drag a galaxy's centre to move it and its velocity arrow to change its direction; double-click to add a galaxy. The orbit builder sets two galaxies on a course with the closest approach and speed you choose.
- **Physics settings:** dynamical friction (on/off, strength) and time step; layers for the tidal radius, predicted orbit, velocity arrows and trails. Click a star to see where it came from, which galaxy it is bound to now, and its speed.
- **Four charts:** separation of the centres (close passages marked), orbital energy and energy lost to friction (their sum stays constant), where the stars are (in the disk, in a tail, captured, free) and a star-formation indicator derived from gas compression. An event log records close passages, mergers and tail formation.
- **Tools:** a **rotation curve** compared with the measurement of Eilers et al. (2019), with the dark matter fraction; a small **self-gravitating N-body** system where stars really pull on each other (Plummer sphere, cold collapse, hot and warm spheres, head-on and grazing mergers; virial ratio and Lagrangian radii); a **parameter scanner** that varies one parameter and measures the fraction of stars stripped; a **calculator** for the tidal radius, the impulse approximation, the dynamical friction time, the chance of a stellar collision, mass from rotation speed, and unit conversion.
- **Reference:** ten real interacting galaxies that load the matching scenario when clicked, the model galaxies compared with their real counterparts, a “why stars don't collide” scale table, a timeline from Holmberg's 1941 light-bulb experiment to Gaia–Enceladus and the 2025 Andromeda forecast, and seven common misconceptions.
- **Ten theory sections**, seven “Try it yourself” questions, a share code, undo, CSV and image download.

### Method and validation

Each galaxy is a fixed-shape potential with three parts: a Hernquist bulge, a Miyamoto–Nagai disk and a Hernquist dark matter halo,

$$\Phi(R,z) = -\frac{GM_b}{r+a_b} - \frac{GM_d}{\sqrt{R^2 + \left(a_d + \sqrt{z^2+b_d^2}\right)^2}} - \frac{GM_h}{r+a_h}.$$

The Milky Way model rotates at 229.6 km/s at the Sun's radius and departs from the measurement of Eilers et al. (2019) by at most 1.2 km/s between 6 and 25 kpc. The galaxy centres move under a single mutual potential energy in which the smaller galaxy is pulled like a mass in the larger one's extended potential, so the forces are equal and opposite and energy and momentum are conserved. Stars do not attract each other; they move only in the field of all the galaxies (the Toomres' “restricted N-body” method). Dynamical friction, which makes galaxies merge, is applied to the smaller galaxy with Chandrasekhar's formula and its reaction to the larger one; the energy it removes is recorded. Galaxies merge when they are close enough and slower than the escape speed. The integrator is a symplectic kick–drift–kick leapfrog with a 1-million-year step. Which galaxy a star is bound to is found from its energy relative to each galaxy.

- **Conservation:** two galaxies without friction over 3 billion years change their energy by 0.23 × 10⁻⁶ and their momentum by zero. With friction on, orbital energy plus the energy removed stays constant to within 1.7 × 10⁻³.
- **Orbits:** point masses orbit in 3084.8 million years, against 3078.6 from Kepler's law. A requested 10 kpc closest approach is measured at 10.00 kpc, 403 million years later.
- **Galaxy:** an isolated Milky Way-like disk changes its radii by 3.7% on average over 2 billion years (≈ 8 orbits) and all its stars stay bound.
- **Tidal physics:** a 10¹¹ M☉ mass passing 10 kpc away at 3000 km/s gives a star 28.57 km/s; the impulse approximation 2GM/(bV) gives 28.67 km/s. In a Toomre passage (equal masses, parabolic, closest approach 22 kpc) 14.5% of the stars in a prograde disk go to the other galaxy or into space, 0.0% in a retrograde one. Tidal radius 50 × (1/300)^⅓ = 7.47 kpc.
- **Milky Way–Andromeda:** at 770 kpc with 109.3 km/s approach and 17 km/s tangential speed, the first close passage comes after 3.95 billion years at 19 kpc and the merger after 6.1 billion; van der Marel et al. (2012): 3.87 and 5.86 billion years. With a 60 km/s tangential speed the closest approach would be 120 kpc and there would be no merger in 12 billion years.
- **Self-gravitating N-body:** a Plummer sphere's virial ratio 2K/|W| goes 0.99 → 1.01; in a cold collapse it jumps to 1.72 and settles at 1.15. The probability of a stellar collision is 2.0 × 10⁻¹². All 15 tests can also be run from inside the page.

### Sources

A. Toomre and J. Toomre, “Galactic Bridges and Tails”, *ApJ* 178, 623 (1972); E. Holmberg, *ApJ* 94, 385 (1941); S. Chandrasekhar, *ApJ* 97, 255 (1943); J. Binney and S. Tremaine, *Galactic Dynamics* (2nd ed., 2008); L. Hernquist, *ApJ* 356, 359 (1990); M. Miyamoto and R. Nagai, *PASJ* 27, 533 (1975); J. E. Barnes and L. Hernquist, *ARA&A* 30, 705 (1992); A.-C. Eilers et al., *ApJ* 871, 120 (2019); T. C. Licquia and J. A. Newman, *ApJ* 806, 96 (2015); R. P. van der Marel et al., *ApJ* 753, 8 and 9 (2012); T. Sawala et al., [“No certainty of a Milky Way–Andromeda collision”](https://doi.org/10.1038/s41550-025-02563-1), *Nature Astronomy* (2025); F. Schweizer et al., *AJ* 136, 1482 (2008); K. B. W. McQuinn et al., *ApJ* 826, 21 (2016); P. J. Quinn, *ApJ* 279, 596 (1984); A. Helmi et al., *Nature* 563, 85 (2018).

### Simplifications

In the main lab stars do not attract each other: tails, bridges, rings and shells come out right, but spiral arms and bars formed by the disk's own gravity, and the inner structure of the merger remnant, do not; the self-gravitating N-body tool shows what is missing on a small scale. Haloes do not strip mass from each other and keep their shape; the merger rate comes only from Chandrasekhar's formula and is approximate, and in real simulations too the merger time is very sensitive to the orbit. Gas moves collisionlessly like the stars: there is no pressure, cooling, shocks or real star formation; the star-formation indicator only measures how compressed the gas particles are. Black holes and feedback are not modelled. The Milky Way–Andromeda scenario leaves out M33, the Large Magellanic Cloud and the mass uncertainties; it shows one possible future. The masses, sizes and orbits in the scenarios are simple choices showing the same physical situation, not detailed models of the real systems.

This simulation was prepared with the help of AI (Claude). The whole series: [Bilim Lab](/en/posts/bilim-lab/).
