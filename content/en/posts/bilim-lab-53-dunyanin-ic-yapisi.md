---
title: "Bilim Lab 53 · Earth's Interior and Magnetic Field: Seismic Waves, the Geodynamo, Reversals"
date: 2026-12-28T01:35:00+03:00
summary: "Read Earth's interior with earthquake waves: P and S rays, wavefronts, shadow zones and eleven seismic phases in the PREM model, with travel times matching TauP to 0.01 s. Earth's magnetic field from 1900 to 2030 with IGRF-14, the dip pole drifting from Canada towards Siberia and the South Atlantic Anomaly; a reversal scenario and the self-reversing Rikitake dynamo. Vine–Matthews magnetic stripes at mid-ocean ridges with the real reversal time scale. Layer profiles, a three-station epicentre puzzle, a magnetic field map and a calculator. Checked with 14 tests."
tags: ["Bilim Lab", "Geology", "Geophysics", "Simulation"]
category: "App"
math: true
---

Nobody has been to the centre of the Earth; the deepest borehole stopped at 12 kilometres. Yet we know the radius of the core quite well, that the inner core is solid and the outer core liquid, and what the pressure is at the centre. Earthquake waves tell us: passing through the Earth they speed up, bend and reflect, and some places they never reach at all. Iron flowing in the liquid outer core also generates Earth's magnetic field. Every few hundred thousand years that field reverses on its own, and the record of those reversals lies in stripes on the ocean floor. The three scenes of this lab tell these three stories with real data: seismic waves, the magnetic field and the ocean floor. The interface is in Turkish.

<div class="app-actions">
<a class="pdf-card" href="/bilim-lab/53/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/></svg></span>
  <span class="pdf-text"><strong>Open the simulation</strong><small>Runs in the browser · Turkish interface</small></span>
</a>
</div>

<div class="app-shots single">
  <figure><img src="/bilim-lab/ekran/53.jpg" alt="Cross-section of the Earth: crust, mantle, orange outer core and yellow inner core. Rays from an earthquake at the top and the wavefronts 14 minutes later are visible: blue P and red S fronts in the mantle, yellow and purple fronts in the core. In the lower half, blue and red shadow arcs from 98° to 145° and beyond 103°, and three stations at 100°, 120° and 140°. On the right, elapsed time 14 min 0 s, first arrival at the first station PP at 17 min 48 s, a scenario note and phase selection" loading="lazy"><figcaption>The “shadow zone” scenario 14 minutes after the earthquake: the stations sit in the shadow that direct P cannot reach</figcaption></figure>
</div>

### What's inside

- **Seismic waves scene:** a cross-section of the Earth in the PREM model, coloured by layer, P or S speed, density or temperature. A fan of rays from an earthquake and wavefronts moving with time; the P shadow (98°–145°) and S shadow (beyond 103°) marked as arcs. Eleven phases can be switched on and off: P, S, PcP, ScS, PKP, PKiKP, PKIKP, SKS, PP, SS and PKJKP, which crosses the inner core as an S wave. Drag the earthquake and the three stations; focal depth 0–700 km. Travel-time curves, synthetic seismograms and an arrival table per station (with the S − P difference).
- **Six seismic scenarios:** a shallow earthquake, the shadow zone, the weak arrivals with which Lehmann discovered the inner core, a 600 km deep earthquake, the antipode (180°) and core reflections.
- **Magnetic field scene:** field lines in a meridian section, the rotation and dipole axes, compass needles at the surface and schematic flow in the core. Four modes: the real field from 1900 to 2030 with IGRF-14; the dipole alone; a reversal scenario (the field weakens and grows complex while the dipole changes sign over a few thousand years); the chaotic reversals of the Rikitake dynamo. Total field, inclination, declination and secular variation in twelve cities; the dipole moment's decline since 1900 and the Gauss coefficients.
- **Ocean floor scene:** as the ridge opens, new crust is magnetised in the direction of the field at that moment. The magnetic anomaly a ship measures above, the stripes seen from above in the middle, a cross-section below. The polarity sequence comes from the real Cande–Kent (1995) time scale, at random, or from the Rikitake dynamo. Spreading rate, latitude, ridge strike and magnetisation are adjustable. Six scenarios: the Reykjanes Ridge, the Mid-Atlantic, the East Pacific Rise, north–south and east–west ridges on the equator, and random reversals.
- **Tools:** **layer profiles** of speed, density, gravity, pressure and temperature with depth; an **epicentre puzzle** in which you find a hidden earthquake from the S − P times at three stations (with distance circles on a world map); an **IGRF map** of total field, inclination, declination and vertical component (1900–2030, the paths of the dip poles, the South Atlantic Anomaly, values at a clicked point); the **Rikitake dynamo** with its interval distribution compared with real chrons and a Poisson distribution; a **calculator** for palaeolatitude from inclination, field from latitude, spreading rate from stripe width, ocean depth from crustal age, distance from S − P, central pressure and field from dipole moment.
- **Reference:** a ten-layer table computed from PREM (click to jump to the profile), depth scales, today's field values from IGRF, a history from Gilbert (1600) to IGRF-14 (2024) and seven common misconceptions.
- **A ten-section theory** chapter, eight “Try it yourself” questions, a share code, undo, and CSV and image downloads.

### Method and validation

Density and wave speeds come from Dziewonski and Anderson's PREM (the piecewise-linear version used by TauP). Mass, gravity and pressure are integrated in 1 km steps: $M(r)=\int_0^r 4\pi r'^2\rho\,dr'$, $g=GM(r)/r^2$, $dP/dr=-\rho g$. In a spherically layered Earth the ray parameter $p = r\sin i / v$ is constant along each ray. The model is split into shells thinner than 40 km with $v = A r^b$ in each, for which the distance and time integrals have closed forms; for each phase $p$ is scanned to get $\Delta(p)$ and $T(p)$, and arrivals at a station are where $\Delta(p)$ crosses its distance. The magnetic field is synthesised from the IGRF-14 spherical-harmonic coefficients (every 5 years from 1900 to 2025, with a 2030 forecast), converting geodetic to geocentric latitude on the WGS84 ellipsoid. The Rikitake equations $\dot x = -\mu x + yz$, $\dot y = -\mu y + (z-K)x$, $\dot z = 1 - xy$ are integrated with fourth-order Runge–Kutta. On the ocean floor, crust at distance $x$ from a ridge with half-rate $u$ is $|x|/u$ old; the 0.5 km magnetised layer is split into polygonal blocks and the anomaly at sea level is the exact 2D integral of the magnetic charges on the block edges.

- **Mass and structure:** integrated mass 5.9755 × 10²⁴ kg (5.9722 from GM/G); moment of inertia I/(MR²) = 0.3309 (measured 0.3307); gravity 9.825 m/s² at the surface and 10.69 at the core–mantle boundary; pressure 364.1 GPa at the centre and 135.9 at the core–mantle boundary (PREM: 363.9 and 135.8).
- **Travel times:** 15 arrivals compared with TauP for the same model and a surface source (P, S, PcP, ScS, PKiKP, PKIKP, SKS, PP, PKP at various distances): largest difference 0.01 s. Last direct P at 98.4°, first PKP at 145.0° (TauP: 98.3° and 145.1°). The slope of the travel-time curve matches $p$ to within 0.14%.
- **IGRF-14:** components at six points and years agree with the independent ppigrf library to within 0.05 nT. Istanbul 2025: F = 48,034 nT, I = 58.91°, D = 5.99°. Dipole moment 8.32 × 10²² A·m² in 1900 and 7.69 in 2025 (7.6% decline). North dip pole in 2025: 85.73° N, 138.6° E.
- **Rikitake:** zero residual at the fixed point; 89 reversals in 1000 time units with μ = 1, K = 2.
- **Magnetised blocks:** a distant block's field matches the 2D dipole formula to 0.00%; the field outside a very wide slab is 0.2 nT (zero for an infinite slab). Vine–Matthews: at the pole with a 20 mm/yr half-rate, the anomaly crosses zero 15.28 km from the ridge (Brunhes–Matuyama boundary 20 × 0.78 = 15.6 km), and the profile is exactly symmetric.
- **S − P:** an 8-minute difference gives 57.5° (TauP: 495 s at 60°). All 14 tests can also be run from inside the page.

### Sources

A. M. Dziewonski and D. L. Anderson, “Preliminary reference Earth model”, *Phys. Earth Planet. Inter.* 25, 297 (1981); H. P. Crotwell, T. J. Owens and J. Ritsema, “The TauP Toolkit”, *Seismol. Res. Lett.* 70, 154 (1999); IAGA V-MOD, [IGRF-14 coefficients](https://doi.org/10.5281/zenodo.14012302) (2024); S. C. Cande and D. V. Kent, *J. Geophys. Res.* 100, 6093 (1995); F. J. Vine and D. H. Matthews, *Nature* 199, 947 (1963); B. Parsons and J. G. Sclater, *J. Geophys. Res.* 82, 803 (1977); T. Rikitake, *Proc. Camb. Phil. Soc.* 54, 89 (1958); G. A. Glatzmaier and P. H. Roberts, *Nature* 377, 203 (1995); I. Lehmann, “P′”, *Publ. Bur. Centr. Séism. Internat.* A14, 87 (1936); J. G. Williams, *Astron. J.* 108, 711 (1994); B. S. Singer et al., *Science Advances* 5, eaaw4621 (2019); Y. Cao, B. Romanowicz and N. Takeuchi, *Science* 308, 1453 (2005); F. D. Stacey and P. M. Davis, *Physics of the Earth* (4th ed., 2008); coastlines: Natural Earth.

### Simplifications

The Earth is spherical and layered: speed depends only on depth, with no flattening, subducting slabs, mantle plumes or inner-core anisotropy. Only arrival times are computed; amplitudes, attenuation, diffraction (Pdiff at the shadow edge) and surface waves are not. The temperature profile is not measured but an approximate curve estimated from experiments and models. Field lines in the section use only the axial terms, and the flow in the core is schematic. The reversal film is a scenario, not an observation, and the Rikitake dynamo is not a model of the real core but the simplest example of chaotic reversals. On the ocean floor the magnetisation is uniform in each block, the thickness constant and the ridge straight, with no transform faults or noise.

This simulation was prepared with the help of AI (Claude). The whole series: [Bilim Lab](/en/posts/bilim-lab/).
