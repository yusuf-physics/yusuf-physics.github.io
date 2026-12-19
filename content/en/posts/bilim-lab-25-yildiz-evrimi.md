---
title: "Bilim Lab 25 · Stellar Evolution and the HR Diagram: A Star's Whole Life on One Line"
date: 2026-12-19T14:30:00+03:00
summary: "Pick a star between 0.1 and 40 solar masses and follow it on the Hertzsprung–Russell diagram from birth to its end as a white dwarf, neutron star or black hole. Real MESA models (MIST), internal structure, star clusters and a game where you estimate the age of a mystery cluster."
tags: ["Bilim Lab", "Physics", "Stellar evolution", "Simulation"]
category: "App"
math: true
---

Place stars on a diagram of surface temperature against luminosity and you do not get a random cloud but clear bands: most stars sit on the main sequence, giants lie above it and white dwarfs below. The reason is that every star follows a particular path across this diagram during its life, and that path is set mostly by its initial mass. In this simulation you can choose a mass and follow that path from start to finish, then age hundreds of stars together and measure the age of a star cluster yourself. The interface is in Turkish.

<div class="app-actions">
<a class="pdf-card" href="/bilim-lab/25/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/></svg></span>
  <span class="pdf-text"><strong>Open the simulation</strong><small>Runs in the browser · Turkish interface</small></span>
</a>
</div>

<div class="app-shots single">
  <figure><img src="/bilim-lab/ekran/25.jpg" alt="A dark HR diagram: spectral classes O to M along the top, dashed diagonal lines of constant radius, the grey zero-age main sequence and known stars such as Rigel, Betelgeuse, Sirius B and Proxima Centauri; the track of a one-solar-mass star has climbed from the main sequence onto the red giant branch, where the star is an orange dot. On the right, the star drawn in orange at logarithmic size, its helium-core internal structure and readouts of luminosity, radius and temperature" loading="lazy"><figcaption>A solar-mass star at 11.3 billion years on the red giant branch: 711 L☉, 72.6 R☉, 3497 K; the core is degenerate helium and hydrogen burns in a shell</figcaption></figure>
</div>

### What's inside

- **HR diagram:** temperature increases to the left; spectral classes, lines of constant radius, the zero-age main sequence and 12 real stars with sourced values (the Sun, Sirius A and B, Vega, Rigel, Betelgeuse, Antares, Proxima Centauri…).
- **Single star:** 0.1–40 solar masses. Hayashi and Henyey tracks, main sequence, subgiant, red giant branch, helium flash, red clump, blue loop, AGB and thermal pulses, planetary nebula, white dwarf cooling; for massive stars supergiant, Wolf–Rayet, supernova, neutron star or black hole. Play by evolutionary step or in real time.
- **The star itself:** a view in its black-body colour at logarithmic size (with rings for the Sun, the Earth and 1 AU) and its internal structure in mass coordinate: hydrogen envelope, helium and carbon–oxygen cores, convective regions, burning shells.
- **Charts:** luminosity, radius and temperature through the phases; a Kippenhahn-like structure diagram; central density–temperature plane with degeneracy and ignition lines; main-sequence lifetime against mass; how the lifetime splits between phases.
- **Cluster mode:** 300–3000 stars from a Kroupa or Salpeter mass function, isochrone, turn-off point, mass distribution and counts. Presets: Pleiades, Hyades, M67, a globular cluster. With “mystery cluster” you fit the isochrone without knowing the age and then check your estimate.
- CSV and image download.

### Model

The tracks are computed stellar models: MIST v1.2 tracks made with the MESA code (Choi et al. 2016), solar metallicity. 35 tracks are embedded in the page; each is divided into equivalent evolutionary points, so intermediate masses are interpolated in log M at the same point. A cluster isochrone is drawn by finding the requested age in each star's interpolated age sequence.

The diagram rests on the Stefan–Boltzmann law, which is why stars of equal radius lie on straight lines:

$$L = 4\pi R^2 \sigma T_e^4$$

On the main sequence luminosity rises steeply with mass, so the lifetime drops:

$$L \propto M^{3.5\text{–}4},\qquad t_\mathrm{MS} \propto \frac{M}{L} \propto M^{-2.5}$$

What happens after a track ends is this page's own addition: white dwarfs cool by Mestel's law ($t \approx 10^8/A\,(M/L)^{5/7}$ years) and their radius approaches Nauenberg's mass–radius relation. The upper limit for a white dwarf is the Chandrasekhar mass:

$$M_\mathrm{Ch} = \frac{\sqrt{3\pi}}{2}\,\omega_3\,\frac{(\hbar c/G)^{3/2}}{(\mu_e m_u)^2} \approx 1.46\ M_\odot$$

### Validation

- **Sun:** the 1 M☉ model at 4.57 billion years gives L = 1.11 L☉, R = 1.02 R☉, T = 5848 K. The 10% offset is expected: this grid starts with metallicity 0.0142, the solar-calibrated MIST model with 0.0150.
- **Data compression:** the thinned track in the page and the full MIST track differ by 0.01% in the Sun's L and 0.2 K in T.
- **Stefan–Boltzmann:** IAU nominal L☉, R☉ and σ give T☉ = 5772.0 K; raw MIST rows are consistent in L, R and T (|Δ log R| < 0.0001).
- **Main-sequence lifetime:** 9.88 billion years for 1 M☉ (Hurley et al. 2000 formula 9.99; Geneva models 8.5–8.8); 12.7 million years for 15 M☉ (Hurley 13.1; Ekström et al. 2012: 11.0 non-rotating, 13.4 rotating). Between 1 and 10 M☉ the lifetime–mass slope is −2.59 and the mass–luminosity slope 3.88.
- **Zero-age main sequence:** MIST and the Tout et al. (1996) formulae agree within 3–10% in L and 4% in R from 0.5 to 20 M☉.
- **Physical constants:** Chandrasekhar mass 1.456 M☉; Nauenberg radius of Sirius B 0.00776 R☉ (measured 0.0081); Kelvin–Helmholtz time of the Sun 31 million years (the model reaches the main sequence in 42 million years); dynamical time 26.5 minutes; Wien peak 502 nm.
- **Colour:** the CIE xy chromaticities of 3000, 6500 and 15,000 K black bodies match the Kim et al. (2002) Planckian-locus approximation within 0.001.
- **White dwarf masses:** 0.54, 0.59, 0.66 and 0.90 M☉ from 1, 2, 3 and 5 M☉ stars; the observed relation (Cummings et al. 2018) gives 0.57, 0.65, 0.75 and 1.01. MIST's AGB wind makes somewhat lighter white dwarfs at higher masses.
- **Clusters:** turn-off mass 4.8 M☉ for the Pleiades (115 million years), 2.5 for the Hyades (625 million years) and 1.28 for M67 (4 billion years). In the Kroupa sampling the share of stars above 8 M☉ is 0.652% (analytic 0.647%).

### Simplifications

Single stars only; no mass transfer or mergers in binaries. One metallicity is used, so metal-poor globular clusters are also drawn with solar composition. Clusters have no observational errors, distance or dust. The structure panel shows mass, not radius; the convective envelope is not in the MIST data and is sketched from the surface temperature. Massive-star tracks end after carbon burning; neon, oxygen and silicon burning are not modelled, and the type of remnant after the supernova (8–20 M☉ neutron star, above 25 M☉ black hole) follows a rough rule. The thermally pulsing AGB looks irregular because the track is thinned.

This simulation was made with the help of AI (Claude). The whole series: [Bilim Lab](/en/posts/bilim-lab/).
