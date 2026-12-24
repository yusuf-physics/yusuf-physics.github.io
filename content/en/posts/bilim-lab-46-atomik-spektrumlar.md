---
title: "Bilim Lab 46 · Atomic Spectra: Every Element's Fingerprint in Light"
date: 2026-12-25T01:10:00+03:00
summary: "Emission and absorption spectra of 29 elements from NIST atomic data: gas tubes, flame tests, Kirchhoff's experiment, the Sun and the stars. Saha and Boltzmann equilibrium, Voigt line profiles, radiative transfer and CIE colour. The hydrogen atom (Bohr, Dirac fine structure, deuterium), Grotrian diagrams, the curve of growth, spectral classes, grating and prism design, Doppler shifts and a mystery-sample game. Checked with 24 tests."
tags: ["Bilim Lab", "Chemistry", "Physics", "Spectroscopy", "Simulation"]
category: "App"
math: true
---

Send the light of a sodium lamp through a prism and you see a single yellow line; a mercury lamp gives violet, blue and green lines; the Sun's continuous spectrum is cut by hundreds of dark lines. Every element emits and absorbs light only at its own wavelengths. In 1860 Kirchhoff and Bunsen used these "barcodes" to discover caesium and rubidium, and in 1868 helium was seen in the Sun's spectrum before it was found on Earth. This lab computes the lines from NIST's atomic data: add elements, change temperature, density and velocity, put the gas in front of a hot light source, and follow step by step why lines look bright or dark, thin or broad. The interface is in Turkish.

<div class="app-actions">
<a class="pdf-card" href="/bilim-lab/46/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/></svg></span>
  <span class="pdf-text"><strong>Open the simulation</strong><small>Runs in the browser · Turkish interface</small></span>
</a>
</div>

<div class="app-shots single">
  <figure><img src="/bilim-lab/ekran/46.jpg" alt="The solar spectrum: a coloured spectrum strip from 380 to 700 nm with dark lines, below it an intensity–wavelength plot with Fraunhofer letters K, H, h, G, F, b, E, D, C and line labels; the side panel shows the transition data of the selected sodium D₂ line and the elements of the solar mixture" loading="lazy"><figcaption>The "Güneş" (Sun) preset: a 4700 K line-forming layer in front of a 5772 K continuum; the selected Na 588.995 nm line has an optical depth of about 10,000 and a saturated core</figcaption></figure>
</div>

### What is in it

- **Spectroscope:** a coloured spectrum strip and a calibrated intensity plot (linear, logarithmic, normalised). Drag to zoom; click a line to see which two levels of which atom produce it, with its A coefficient, oscillator strength, optical depth and equivalent width. Layers: line labels, a reference ruler of element lines, the blackbody curve, eye sensitivity, Fraunhofer letters.
- **Sources and controls:** gas tube, flame, gas in front of a hot body, and star. 29 elements (including deuterium) can be added and mixed from a periodic table. Temperature, a separate electron (excitation) temperature, column density, electron density, line-of-sight velocity, turbulence, collision rate, background temperature and spectrometer resolution are adjustable. Temperature, velocity (binary star), column density and electron density can be swept.
- **13 presets:** sodium and mercury lamps, a neon sign, a hydrogen tube, flame tests, the discovery of caesium (1860), Kirchhoff's experiment (1859), the Sun, Vega, Betelgeuse, Hα fine structure, deuterium (Urey 1932) and the discovery of helium (1868).
- **Charts:** perceived colour (CIE 1931 diagram), ionisation fractions of the selected element (Saha), and the true and instrument-broadened profile of the selected line.
- **Mystery sample:** a gas of 2–4 random elements; identify them by comparing its lines with the reference ruler.
- **Tools:** hydrogen-like atoms (H, D, T, He⁺, Li²⁺, positronium, muonium; series, Dirac fine structure); Grotrian diagrams of 12 atoms from NIST levels with level populations versus temperature; the curve of growth and line profile; spectral classes from Saha–Boltzmann with spectrum strips from O to M; grating and prism design (resolving power); Doppler shifts (from Jupiter's pull on the Sun to the quasar 3C 273).
- **Reference:** a sortable element catalogue (ionisation energy, strong lines, flame colour, solar abundance), Fraunhofer lines, everyday light sources, a unit converter, constants, history, common misconceptions and a safety guide. Eleven theory sections, 9 "try it yourself" questions, a share code, CSV and image download.

### Model

The gas is a single uniform layer. With background light $I_0$ and optical depth $\tau(\lambda)$, radiative transfer gives all three of Kirchhoff's laws at once:

$$I(\lambda) = I_0(\lambda)\,e^{-\tau(\lambda)} + B_\lambda(T)\left(1-e^{-\tau(\lambda)}\right).$$

Ionisation fractions follow the Saha equation and level populations the Boltzmann distribution; partition functions were tabulated from NIST levels between 1500 and 50,000 K:

$$\frac{N_{i+1}n_e}{N_i} = 2\frac{U_{i+1}}{U_i}\left(\frac{2\pi m_e kT}{h^2}\right)^{3/2}e^{-\chi/kT},\qquad \frac{N_i}{N}=\frac{g_i e^{-E_i/kT}}{U(T)}.$$

Each line's optical depth is proportional to its oscillator strength, $\tau(\lambda) = N_i \dfrac{\pi e^2}{4\pi\varepsilon_0 m_e c}\,f\,\dfrac{\lambda^2}{c}\,\phi(\lambda)\,(1-e^{-hc/\lambda kT})$. The profile $\phi$ is the Voigt function, the convolution of Doppler (Gaussian) and natural plus collisional (Lorentzian) broadening, computed with Humlíček's (1982) algorithm. Hydrogen lines get Stark broadening from the measurements of Parigger and co-workers (2019). Overlapping lines are solved together on a fine grid and then convolved with the spectrometer's Gaussian instrument profile. Hydrogen-like atoms use the Dirac formula with the reduced mass:

$$E_{nj} = \mu c^2\left\{\left[1+\left(\frac{Z\alpha}{n-\delta}\right)^2\right]^{-1/2}-1\right\},\qquad \delta = j+\tfrac12-\sqrt{(j+\tfrac12)^2-Z^2\alpha^2}.$$

### Validation

- **Hydrogen:** the Hα 3d₅/₂ → 2p₃/₂ component is 656.2852 nm in air, identical to NIST; Hβ 486.1361 nm (NIST 486.1362); Balmer limit 364.60 nm; deuterium shift 0.179 nm (Urey 1932); He⁺ 4 → 3 line 468.58 nm; positronium 1S–2S 243.0 nm.
- **Atomic data:** with the air correction Na D₂ is 588.9951 nm (NIST 588.9950); f(D₂) from the A coefficient is 0.641 (NIST 0.640).
- **Radiation:** Wien constant 2.8978 mm K; Stefan–Boltzmann ratio 1.0000; the core of an optically thick line equals B(T) exactly; lines vanish when gas and background have the same temperature; the total energy of an optically thin gas matches Σ S·B to 0.04%.
- **Line profile:** the Voigt function agrees with numerical convolution to 5 digits; the curve of growth gives W = S for weak lines and approaches the √(2SΓ) limit in the damping regime.
- **Saha and stars:** at P_e = 20 N/m², hydrogen is half ionised at 9556 K (textbook ≈ 9600 K); Balmer lines peak at 9875 K (A0 stars, [Rochester lecture handout](https://astro.pas.rochester.edu/~forrest/A241/handout06.pdf) ≈ 9500 K). In the Sun preset the equivalent widths are Na D₂ 0.084, Hβ 0.36 and Mg b₁ 0.14 nm; observed values are 0.075, 0.37 and 0.16 nm.
- **Colour and optics:** equal-energy spectrum (0.333, 0.333); sodium flame (0.570, 0.429) against the 589 nm spectral colour (0.569, 0.430). Resolving the Na D doublet needs R = 987; N-BK7 glass has n_d = 1.5168 (SCHOTT). A 30 km/s Doppler shift moves Hα by 0.0657 nm. All 24 tests can also be run from inside the page.

Sources: [NIST Atomic Spectra Database](https://physics.nist.gov/PhysRefData/ASD/lines_form.html), solar composition from [Asplund et al. 2009](https://arxiv.org/abs/0909.0948), CIE 1931 colour-matching functions ([colour-science](https://github.com/colour-science/colour)), Stark widths via the [review by Harilal et al.](https://arxiv.org/abs/2201.08783).

### Simplifications

The gas is a single uniform layer in local thermodynamic equilibrium. In real gas tubes the populations do not follow Boltzmann; here they are approximated with a separate electron (excitation) temperature. For stars and the Sun this is the Schuster–Schwarzschild "reversing layer" model: the spectra are qualitatively right, but equivalent widths can be off by a factor of a few because they are not computed from a real model atmosphere. There are no molecules (CaOH, SrOH, BaOH in flames; CH in the Sun; O₂ in Earth's atmosphere; TiO in cool stars) and no H⁻ continuum opacity, so calcium and strontium flames show the violet and blue of their atomic lines rather than their real brick-red colour. Only allowed lines are included: forbidden lines such as the green oxygen line of the aurora are missing. Only the 8–75 strongest lines of each species are kept (about 1840 in total). The Stark profile of hydrogen is approximated as a Lorentzian.

This simulation was prepared with the help of AI (Claude). The whole series: [Bilim Lab](/en/posts/bilim-lab/).
