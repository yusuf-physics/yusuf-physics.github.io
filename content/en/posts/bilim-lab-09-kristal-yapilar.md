---
title: "Bilim Lab 09 · Crystal Structures: How Do Atoms Stack?"
date: 2026-12-15T01:05:00+03:00
lastmod: 2027-01-01T01:45:00+03:00
summary: "Explore 61 real crystals as rotatable 3D unit cells, or build your own cell atom by atom. Density, packing, coordination polyhedra, octahedral and tetrahedral voids, Miller planes and slip systems. Six tools: X-ray powder diffraction with Scherrer broadening and an unknown-powder game, atom patterns in planes, ABC stacking sequences and SiC polytypes, the radius-ratio rule, carbon in steel, Vegard's law. Checked by 18 tests."
tags: ["Bilim Lab", "Chemistry", "Crystallography", "X-ray diffraction", "Simulation"]
category: "App"
math: true
---

> **Update (1 January 2027):** The simulation has been rebuilt and greatly extended. The catalogue grew from 13 crystals to 61 in 14 structure types (zinc-blende semiconductors, wurtzite, fluorite, rutile, perovskite, an ordered alloy). You can now build your own unit cell atom by atom and get BCC or FCC with one click through body or face centring. The view gained coordination polyhedra, voids, sets of planes and direction arrows. Six new tools (Scherrer broadening and an unknown-powder game in diffraction, plane patterns and slip systems, stacking sequences, the radius ratio, voids and steel, Vegard's law), fifteen presets, reference tables, share codes and undo were added. There are now 18 tests.

A grain of salt, a copper wire and a diamond are each one small box of atoms repeated billions of times in every direction. In this lab you can turn that box, the unit cell, in your hands, fill it yourself, slice it with planes and shine X-rays through it. You see how the way atoms stack sets density and hardness, and how it shows up in the fingerprint X-rays draw. The interface is in Turkish.

<div class="app-actions">
<a class="pdf-card" href="/bilim-lab/09/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/></svg></span>
  <span class="pdf-text"><strong>Open the simulation</strong><small>Runs in the browser · Turkish interface</small></span>
</a>
</div>

<div class="app-shots single">
  <figure><img src="/bilim-lab/ekran/09.jpg" alt="Two by two by two NaCl cells: small purple sodium and large green chlorine ions, with translucent purple octahedra around the central sodium ions" loading="lazy"><figcaption>Rock salt: every Na⁺ sits inside an octahedron of six Cl⁻</figcaption></figure>
</div>

### What's inside

- **61 crystals, 14 structure types:** BCC, FCC and HCP metals (including austenite), simple cubic polonium, diamond, silicon, germanium, grey tin and graphite; rock salt, CsCl, zinc blende (GaAs, InP, SiC, cubic BN…), wurtzite (ZnO, GaN, AlN, CdS), fluorite and antifluorite (CaF₂, UO₂, CeO₂, Li₂O), rutile (TiO₂, SnO₂, MgF₂), cubic perovskite SrTiO₃ and the ordered alloy Cu₃Au.
- **Your own crystal:** choose a cubic, tetragonal or hexagonal cell, put any element at any fractional position, move or delete it; “face centre” and “body centre” add shifted copies of every atom. You can also copy a catalogue crystal and edit it. Density, coordination and the diffraction pattern update instantly.
- **3D view and layers:** drag to rotate, scroll to zoom, 1–4 cells; cell edges, bonds, labels, coordination polyhedra (TiO₆ octahedra, ZnO₄ tetrahedra…), octahedral and tetrahedral voids, ABC layers, a set of planes and a direction arrow. The side panel lists the selected atom's neighbour shells and bond lengths.
- **Fifteen presets:** copper's ABC layers, BCC iron, magnesium's ABAB, polonium, Bragg's NaCl, CsCl, diamond's tetrahedra, graphite, the (100) plane of a silicon wafer, fluorite, perovskite, rutile, wurtzite, carbon in austenite and an empty cell.
- **Six tools:** **X-ray diffraction** (six tube anodes, Scherrer broadening, two crystals compared, a peak table and an “unknown powder” game); **planes and slip** (the atom pattern in a plane and the next layer, planar and linear densities, slip systems); **stacking sequences** (type an ABC sequence; Ramsdell and Jagodzinski notation, hexagonality, SiC polytypes); **radius ratio** (cross-sections of four coordination polyhedra, and whether the rule holds for fifteen compounds); **voids and steel** (void radii of ten metals compared with carbon, nitrogen, boron and hydrogen); **alloys** (Vegard's law, lattice mismatch with a substrate and the shift of a diffraction peak).
- **Reference:** the seven crystal systems and fourteen Bravais lattices, a table of structure types, a catalogue of all 61 crystals (computed and measured density), Shannon ionic radii, X-ray tubes, a glossary, a timeline from 1611 to 2019, seven common misconceptions, crystals from Türkiye (Tuz Gölü and Çankırı salt, boron minerals, Milas diaspore) and laboratory safety.
- **Eight sections of theory**, eight “try it yourself” questions, share codes, undo, CSV and image downloads.

### The model

Each crystal is defined by its cell vectors and the fractional positions of its atoms; wurtzite and rutile also have an internal parameter $u$. Density and packing fraction are

$$\rho = \frac{\sum M_j}{N_A V},\qquad \varphi = \frac{\sum \tfrac{4}{3}\pi r_j^3}{V},$$

and plane spacings come from the reciprocal lattice, $d_{hkl} = 1/|\mathbf G_{hkl}|$. Diffraction peaks follow Bragg's law $n\lambda = 2d\sin\theta$ and the structure factor $F_{hkl}=\sum_j f_j\,e^{2\pi i(hx_j+ky_j+lz_j)}$; peak widths follow the Scherrer relation $\beta = 0.9\lambda/(L\cos\theta)$. Void radii are computed numerically as the distance from the void centre to the nearest atomic surface.

### Validation

- **Packing:** 0.5236 / 0.6802 / 0.7405 / 0.3401 for simple cubic, BCC, FCC and diamond (π/6, √3π/8, π/(3√2), √3π/16). HCP with the ideal c/a gives 0.7405 and 12 neighbours.
- **Coordination:** textbook values in ten structures (6, 8, 12, 6, 8, 4, 4, 3, 4, 6); in fluorite Ca 8 and F 4, in perovskite Ti–O 6 and Sr–O 12.
- **Density:** density computed from the lattice constants alone agrees with all 61 measured values to within 2%; the largest difference is for calcium (1.6%). Iron's lattice constant and density give Avogadro's number as 6.0223×10²³.
- **Diffraction (Cu Kα):** Cu(111) 43.32°, Cu(200) 50.45°, Fe(110) 44.67°, Si(111) 28.44°, NaCl(200) 31.70°, graphite(002) 26.55°, ZnO(101) 36.25°, TiO₂(110) 27.44°, all within 0.02° of the standard cards. FCC(100), BCC(111) and diamond(200) are absent; $|F| = 36$ electrons for CsCl(100) and 8 for CaF₂(200).
- **Geometry:** ideal wurtzite has four equal bonds at 109.47°; rutile has 4 × 1.948 + 2 × 1.980 Å Ti–O bonds (measured 1.949 and 1.980). Radius-ratio limits 0.155 / 0.225 / 0.414 / 0.732; voids of 0.414 r and 0.225 r in FCC and 0.155 r and 0.291 r in BCC.
- **Stacking, planes, alloys:** the sequences ABC, AB, ABAC, ABCB and ABCACB have hexagonality 0 / 100 / 50 / 50 / 33% and all pack to 0.7405. In FCC the (111), (100) and (110) planes hold $4/\sqrt3$, 2 and $\sqrt2$ atoms per a². The Scherrer profile recovers 20 nm grains. Vegard's law gives x = 0.532 for InGaAs lattice-matched to InP (known value 0.53).

All 18 tests can also be run from inside the page.

References: R. W. G. Wyckoff, *Crystal Structures* (1963–1964); *CRC Handbook of Chemistry and Physics*; American Mineralogist Crystal Structure Database; R. D. Shannon, *Acta Cryst.* A32, 751 (1976); B. Cordero et al., *Dalton Trans.* 2832 (2008); ICDD powder diffraction files; W. L. Bragg, *Proc. R. Soc. A* 89, 248 (1913); L. Vegard, *Z. Phys.* 5, 17 (1921); L. Pauling, *J. Am. Chem. Soc.* 51, 1010 (1929); T. C. Hales et al., *Forum Math. Pi* 5, e2 (2017).

### Simplifications

Atoms are hard spheres; in metals and covalent crystals the radius is half the nearest-neighbour distance, in ionic crystals the Shannon ionic radius. The atomic scattering factor is a qualitative approximation, so peak positions are exact while intensities are approximate; there is no Kα₂ line, absorption or preferred orientation. Crystals are perfect, and lattice constants are at room temperature (austenite at 1000 °C). The radius-ratio rule treats ions as hard spheres and so fails for some compounds; the tool shows where.

This simulation was prepared with the help of AI (Claude). The whole series: [Bilim Lab](/en/posts/bilim-lab/).
