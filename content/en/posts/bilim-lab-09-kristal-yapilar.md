---
title: "Bilim Lab 09 · Crystal Structures: How Do Atoms Stack?"
date: 2026-12-15T01:05:00+03:00
summary: "Explore 13 crystals in nine structure types as rotatable 3D unit cells: packing fraction, coordination number, Miller planes, ABC and ABAB layers, density from the lattice constant and the X-ray powder diffraction pattern."
tags: ["Bilim Lab", "Chemistry", "Crystallography", "X-ray diffraction", "Simulation"]
category: "App"
math: true
---

A grain of salt, a copper wire and a diamond are each one small box of atoms repeated billions of times in every direction. In this simulation you can turn that box, the unit cell, in your hands, grow and shrink the atoms and slice the crystal along its planes. You see how the way atoms stack sets density and hardness, and how it shows up in the fingerprint X-rays draw. The interface is in Turkish.

<div class="app-actions">
<a class="pdf-card" href="/bilim-lab/09/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/></svg></span>
  <span class="pdf-text"><strong>Open the simulation</strong><small>Runs in the browser · Turkish interface</small></span>
</a>
</div>

<div class="app-shots single">
  <figure><img src="/bilim-lab/ekran/09.jpg" alt="Cubic NaCl unit cell of purple sodium and green chlorine ions, cut by a red triangular (111) plane" loading="lazy"><figcaption>Rock salt (NaCl): the (111) plane passes through Na⁺ ions only</figcaption></figure>
</div>

### What's inside

- **13 crystals, 9 structure types:** polonium (simple cubic), iron and tungsten (BCC), copper, aluminium and gold (FCC), magnesium (hexagonal close-packed), NaCl, CsCl, diamond, silicon, ZnS and graphite.
- **3D unit cell:** drag to rotate, extend to 1–3 cells, grow the atoms up to touching spheres. Click an atom to see its nearest neighbours and neighbour shells.
- **Miller planes:** (100), (110), (111) and the basal plane in hexagonal structures, with the plane spacing and Bragg angle.
- **Close-packed layers:** ABCABC along [111] in copper and ABAB in magnesium, shown in colour.
- **Charts:** packing fraction of all 13 crystals, neighbour shells of the selected atom, computed against measured density.
- **X-ray powder diffraction:** pattern for Cu Kα, Mo Kα or any wavelength; peak table (hkl, d, 2θ, intensity, multiplicity), systematic absences and two crystals overlaid for comparison.

### Method and validation

Each structure is defined by its cell vectors and the fractional positions of its atoms. The packing fraction is $\varphi = Z\cdot\tfrac{4}{3}\pi r^3/V$; peaks come from Bragg's law $n\lambda = 2d\sin\theta$ and the structure factor $F_{hkl}=\sum_j f_j\,e^{2\pi i(hx_j+ky_j+lz_j)}$.

- **Packing fraction:** the general code gives 0.5236 / 0.6802 / 0.7405 / 0.3401 for simple cubic, BCC, FCC and diamond, matching π/6, √3π/8, π/(3√2) and √3π/16 to four digits. HCP with the ideal c/a also gives 0.7405 and 12 equal neighbours.
- **Coordination:** the neighbour count finds the textbook value in all nine structures (6, 8, 12, 12, 6, 8, 4, 4, 3).
- **Density:** density computed from the lattice constant alone agrees with the measured value within 1% for 12 crystals: iron 7.874 / 7.874, copper 8.935 / 8.935, tungsten 19.254 / 19.25, NaCl 2.164 / 2.17 g/cm³. The largest gap is ZnS (0.9%).
- **Avogadro's number:** iron's lattice constant and density give 6.0223×10²³ (definition 6.0221×10²³).
- **Diffraction:** with Cu Kα the copper (111) peak is at 43.32°, iron (110) at 44.67°, silicon (111) at 28.44° and graphite (002) at 26.55°. Mixed-index reflections vanish in FCC, odd h+k+l in BCC, and (200) in diamond. Computed copper intensities (111):(200):(220) = 100:46:21.

Lattice constants come from AMCSD, WebElements, Wikipedia's lattice constant table and published tables, each listed in the simulation's method section. Magnesium's lattice constants, the Cs⁺ and Zn²⁺ ionic radii, the ZnS density and the expected 2θ values other than copper's were not checked directly against the source.

### Simplifications

Atoms are hard spheres. In metals the radius is half the nearest-neighbour distance; in ionic crystals it is the Shannon ionic radius. In diffraction the atomic scattering factor is a qualitative exponential (f ≈ Z·e^(−3.5 s²)) and thermal vibration is a single Debye–Waller factor (B = 0.5 Å²), so peak positions are exact and intensities approximate. Crystal defects, thermal expansion and peak broadening from grain size are not modelled.

This simulation was prepared with the help of AI (Claude). The whole series: [Bilim Lab](/en/posts/bilim-lab/).
