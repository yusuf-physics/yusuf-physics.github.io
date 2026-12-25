---
title: "Bilim Lab 13 · The Double-Slit Experiment: How Single Particles Draw Fringes"
date: 2026-12-17T00:40:00+03:00
lastmod: 2026-12-26T02:00:00+03:00
summary: "Send light, electrons, neutrons, helium atoms and large molecules through two slits one at a time: each lands as a single dot, thousands draw interference fringes. A which-path detector erases them and a quantum eraser brings them back. Build your own slit mask; try white light, coherence, a phase shifter and the Talbot carpet. Checked with 28 tests."
tags: ["Bilim Lab", "Physics", "Quantum", "Optics", "Simulation"]
category: "App"
math: true
---

> **Update (26 December 2026):** The simulation has been extended. You can now build the slit mask yourself: add slits, drag and widen them, and set the transmission and phase of each one. A phase shifter, source size (spatial coherence), spectral width and white light, a quantum eraser, helium atoms and a 25 kDa molecule were added. The number of presets grew from 7 to 18 (including Carnal–Mlynek 1991 and Fein 2019). There are five new tools: a matter-wave calculator, the Talbot carpet, a parameter scanner, coherence charts and eraser curves. Layers, an event log, a share code, a timeline, common misconceptions and a table of constants were also added. The validation tests grew from 13 to 28.

The most famous experiment in quantum mechanics: particles are sent through two narrow slits one by one. Each lands on the screen as a single dot, yet after thousands have arrived, bright and dark fringes appear, as if every particle had passed through both slits like a wave. Put a detector at the slits that records which way each particle went, and the fringes vanish. In this simulation you can try it with light, electrons, neutrons and 60-atom carbon molecules. The interface is in Turkish.

<div class="app-actions">
<a class="pdf-card" href="/bilim-lab/13/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/></svg></span>
  <span class="pdf-text"><strong>Open the simulation</strong><small>Runs in the browser · Turkish interface</small></span>
</a>
</div>

<div class="app-shots single">
  <figure><img src="/bilim-lab/ekran/13.jpg" alt="On the left a grey schematic of white light passing two slits; on the right 11,500 photons on the dark detector screen, each in its own colour: white at the centre, coloured fringes to the sides that fade outwards. The side panel shows a fringe spacing of 3.30 mm, visibility 0.734 and a coherence length of about 1 µm" loading="lazy"><figcaption>The “white light” preset: each photon in its own colour; the central fringe is white and after a few fringes the colours mix and the pattern fades</figcaption></figure>
</div>

### What's inside

- **Particle build-up:** particles land on the screen one at a time; the rate runs from one to tens of thousands per second. The distribution expected from theory is drawn beside the screen, with an optional envelope and fringe numbers.
- **Six kinds of particle:** light (in its own colour), electrons (relativistic de Broglie wavelength), neutrons, helium atoms, C₆₀ and a 25,000 u molecule. Number of slits (1–10), spacing, width and screen distance are adjustable.
- **Your own slit mask:** build the mask yourself instead of a regular array. Click an empty spot to add a slit; drag it, widen it from its edge; set the amplitude transmission and phase (a glass plate) of the selected slit, copy or delete it; undo.
- **Quality of the light:** a phase shifter in slit 1 (the pattern moves by φ/2π fringes), the angular size of the source (van Cittert–Zernike coherence; fringes vanish at θ = λ/d), spectral width (LED, laser) and 400–700 nm white light. In white light each photon lands in its own colour.
- **Which-path and eraser:** as the detector distinguishability D grows, the fringes fade. In quantum-eraser mode the path is marked by polarisation; filtering the “+” or “−” particles by the result of a 45° polariser brings back fringes and anti-fringes.
- **18 presets:** historical experiments (Young, Taylor’s feeble light, Jönsson 1961, Zeilinger 1988, Carnal–Mlynek 1991, Arndt 1999, Bach 2013, Fein 2019) and demonstrations (single slit, grating, CD grating, white light, LED, sunlight and coherence, quantum eraser, phase shifter, partial which-path information, custom mask).
- **Charts:** counts against theory (including the eraser subsets); the visibility–which-path diagram; how the deviation from theory shrinks with the number of particles; the phasor diagram.
- **Tools:** a matter-wave calculator (nine objects from a photon to a walking person; λ, fringe spacing, Talbot length, size/λ); the Talbot carpet (paraxial or exact propagation); a parameter scanner (λ, d, N, phase, bandwidth, source size or D, one row per value); coherence charts; eraser curves.
- **Reference:** a table of real experiments, a timeline from 1665 to 2023, seven common misconceptions and a table of constants. The theory section has six new parts; there are eight “try it yourself” questions, an event log, a share code, and CSV and image download.

### Method and validation

The amplitude on the screen is a Huygens–Fresnel sum, with each slit split into dozens of point sources. The detector multiplies the interference term by the overlap of its two internal states:

$$P(y) = |\psi_1|^2 + |\psi_2|^2 + 2\gamma\,\mathrm{Re}(\psi_1\psi_2^*),\qquad \gamma = \sqrt{1-D^2}$$

- **Far field:** largest difference between the numerical pattern and the Fraunhofer formula: 0.011%.
- **Fringe spacing:** measured 3.898 mm against λL/d = 3.900 mm. The first single-slit minimum is at 16.250 mm, equal to λL/a.
- **Energy conservation:** two slits put exactly 2.0000 times the light of one slit on the screen; interference only redistributes it.
- **Duality relation:** at D = 0.6 the visibility is 0.8002 (expected 0.8000); at D = 0.95 it is 0.3128 (expected 0.3122).
- **Grating:** with 5 slits the central intensity is 24.999 times that of one slit (N² = 25), with 3 small peaks between two main ones (N − 2).
- **Statistics:** χ² per degree of freedom 0.72 for 20,000 particles. The deviation from theory falls as N^−0.53 (expected −0.5).
- **de Broglie:** 600 eV electron 50.05 pm, 50 keV electron 5.355 pm, C₆₀ at 220 m/s 2.52 pm, helium at 1000 m/s 99.7 pm, a 25,000 u molecule at 300 m/s 53.2 fm (Fein and colleagues report 53 fm as their shortest).
- **Custom mask and phase:** two slits built by hand give exactly the same pattern as the regular array. φ = π in slit 1 makes the central fringe fully dark; φ = π/2 shifts the pattern by 0.2499 fringes (expected 0.25). With amplitudes 1 and 0.5 the visibility is 0.8003 (expected 2t/(1 + t²) = 0.8).
- **Coherence:** with source size θ = λ/(πd) the visibility is 0.8417 (sinc 1 = 0.8415); at θ = λ/d it is 0.0007. With a 5% spectral width the visibility of the third fringe is 0.6399 (exp(−(2πmσ)²/2) = 0.6414).
- **Quantum eraser:** the “+” and “−” subsets add up exactly to the pattern without interference. In 100,000 particles the “−”/“+” ratio at the central fringe is 0.094 (expected 0.095).
- **Talbot effect:** the pattern at z<sub>T</sub> = 2d²/λ matches the grating with r = 0.997, and at z<sub>T</sub>/2 the half-period-shifted grating with r = 0.991. A 41-slit Huygens sum and the exact-propagation Fourier series agree with r = 0.987. At d/λ = 20, exact propagation lowers the revival to r = 0.857: perfect revival holds only in the d ≫ λ approximation.

### Sources

- Tonomura et al., [Demonstration of single-electron buildup of an interference pattern](https://doi.org/10.1119/1.16104), Am. J. Phys. 57, 117 (1989)
- Carnal and Mlynek, [Young’s double-slit experiment with atoms](https://doi.org/10.1103/PhysRevLett.66.2689), Phys. Rev. Lett. 66, 2689 (1991)
- Englert, [Fringe visibility and which-way information](https://doi.org/10.1103/PhysRevLett.77.2154), Phys. Rev. Lett. 77, 2154 (1996)
- Arndt et al., [Wave–particle duality of C₆₀ molecules](https://doi.org/10.1038/44348), Nature 401, 680 (1999)
- Jacques et al., [Wheeler’s delayed-choice gedanken experiment](https://doi.org/10.1126/science.1136303), Science 315, 966 (2007)
- Bach et al., [Controlled double-slit electron diffraction](https://doi.org/10.1088/1367-2630/15/3/033018), New J. Phys. 15, 033018 (2013)
- Fein et al., [Quantum superposition of molecules beyond 25 kDa](https://doi.org/10.1038/s41567-019-0663-9), Nature Physics 15, 1242 (2019)
- Tirole et al., [Double-slit time diffraction at optical frequencies](https://doi.org/10.1038/s41567-023-01993-w), Nature Physics 19, 999 (2023)

### Simplifications

The speed spread of the particles is represented only by the “spectral width”, as a Gaussian. The source is taken as a uniform slit source. The slits sit in an infinitely thin screen and there is no obliquity factor. White light is represented by 16 equal-energy colours; the colour sensitivity of the eye is ignored. The eraser and the detector are ideal (two internal states, fully or partly overlapping). The Talbot carpet is for an infinite grating; the Talbot–Lau interferometer of Fein and colleagues is represented in the lab by 10 slits and an assumed speed of 300 m/s. The C₆₀ grating of thousands of slits is represented by 10; the van der Waals interaction between molecule and slit edge is left out. In the Jönsson and Bach experiments electron lenses magnify the pattern, so the screen distances here are representative. The wave panel on the left is schematic; the screen and charts on the right are to scale.

This simulation was made with the help of AI (Claude). The whole series: [Bilim Lab](/en/posts/bilim-lab/).
