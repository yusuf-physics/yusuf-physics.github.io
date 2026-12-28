---
title: "Bilim Lab 54 · Molecular Geometry: VSEPR, Symmetry, Polarity and Hybridisation"
date: 2026-12-29T01:00:00+03:00
summary: "Build the molecule yourself: choose the central atom, the ligands, the bond orders and the charge, and let the electron pairs push each other apart on a sphere. AXE notation, 13 VSEPR shapes, lone pairs squeezing bond angles, Schoenflies point groups with animated symmetry operations, bond dipoles and polar molecules turning in an electric field, hybridisation from Coulson's relation. A 49-species catalogue compared with NIST CCCBDB experimental geometries, a guessing game and a calculator. Checked with 17 tests."
tags: ["Bilim Lab", "Chemistry", "Simulation"]
category: "App"
math: true
---

Why is water bent and carbon dioxide straight? Why is ammonia a pyramid and xenon tetrafluoride a square? The answer is one idea: the electron pairs around the central atom repel each other and spread out over a sphere as far as they can. Lone pairs take up more room and squeeze the bonds. Once the shape is known, so are the molecule's symmetry, whether it is polar, and how the central atom mixes its orbitals. In this lab you build the molecule, watch the electron pairs settle, and compare the result with NIST's experimental measurements. The interface is in Turkish.

<div class="app-actions">
<a class="pdf-card" href="/bilim-lab/54/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/></svg></span>
  <span class="pdf-text"><strong>Open the simulation</strong><small>Runs in the browser · Turkish interface</small></span>
</a>
</div>

<div class="app-shots single">
  <figure><img src="/bilim-lab/ekran/54.jpg" alt="Three-dimensional view of sulfur tetrafluoride: a yellow sulfur atom, four green fluorine atoms, a purple lone-pair lobe on top and orange angle arcs (85.6°, 126.3°, 160.3°). On the right the AX₄E notation, seesaw shape, sp³d hybrid, C₂v point group, electron count and ligand list" loading="lazy"><figcaption>SF₄: the lone pair takes an equatorial position and the molecule becomes a seesaw</figcaption></figure>
</div>

### What's inside

- **Structure and VSEPR scene:** a ball-and-stick molecule you drag to rotate and zoom; lone pairs as purple lobes, a single electron as a small lobe. Choose the central atom (22 elements), up to seven ligands, the bond order (single, double, triple, and 1⅓, 1½, 1¾ for resonance) and the ionic charge. The electron count is shown step by step: total valence electrons, those used by bonds and ligands, lone pairs left on the centre, steric number, octet status and formal charges. Press Start and the electron domains relax from random positions; charts show the energy falling and every bond angle changing. Layers: bond angles, electron domains, ideal VSEPR positions, dipole arrows, symmetry elements.
- **Repulsion model settings:** lone-pair size and distance from the centre, growth of multiple bonds and the effect of ligand electronegativity. Change them and the molecule relaxes again.
- **Symmetry scene:** point group, group order, all symmetry elements (Cₙ axes, mirror planes, inversion centre, Sₙ), the path through the flowchart and a view down the principal axis. Pick an operation and press Start: numbered atoms move and the molecule lands on itself. Besides the lab molecule: staggered and eclipsed ethane, benzene, hydrogen peroxide, trans-N₂F₂ and chiral CHFClBr.
- **Polarity scene:** bond dipoles, the net dipole arrow and partial charges (δ+ / δ−). An electric field points left to right: a polar molecule turns its dipole into the field, thermal agitation disturbs it, a non-polar molecule does not turn. A separate slider adds a lone-pair dipole contribution, which is how the NH₃ / NF₃ difference shows up. Model and experimental dipoles of the catalogue in one chart.
- **Sixteen ready molecules:** H₂O, NH₃, CH₄, CO₂, BF₃, SO₂, NO₂, CH₂O, PCl₅, SF₄, ClF₃, XeF₂, SF₆, BrF₅, XeF₄, IF₇.
- **Tools:** **angle compression** (how the angle narrows with lone-pair size, for the tetrahedral family with H and F ligands); **model versus experiment** for 24 angles, ideal VSEPR angle and model; **Coulson hybridisation** from angle to s and p character; a **guessing game** (lone pairs, shape and polarity from the formula); a **calculator** for electron counting, bond length, ionic character, formal charge and Coulson's relation.
- **Reference:** a **VSEPR table** with small 3D drawings (2–7 domains, 0–3 lone pairs); a **49-species catalogue** with experimental and model values and the source of each value; electronegativity and covalent radius table; where lone pairs go; a history from van 't Hoff and Le Bel (1874) to Pyykkö (2009) and six common misconceptions.
- **Nine theory sections**, eight “Try it yourself” questions, share code, undo, CSV and image download.

### Model

**Electron counting.** The valence electrons of all atoms are added and the charge subtracted; ligands are completed to an octet (hydrogen to a duet) and the remaining electrons stay on the centre as lone pairs. An odd electron left over forms a single-electron domain (NO₂, ClO₂).

**Shape.** Each electron domain is a direction $\mathbf u_i$ on the unit sphere with a size $s_i$ and a distance $r_i$ from the centre. The energy

$$E=\sum_{i<j}\frac{s_i s_j}{\lvert r_i\mathbf u_i-r_j\mathbf u_j\rvert^{3}}$$

is minimised by steepest descent with an adaptive step, keeping the directions on the sphere. Bond domain $s=(1+0.4(n-1))(1-0.1\,\Delta\chi)$, $r=1$; lone pair $s=1$, $r=0.7$; single electron $s=0.45$. The parameters were chosen by looking at the experimental angles of nine molecules.

**Point group.** Candidate axes are generated from the atom positions; each rotation, reflection, inversion and improper rotation is tested for mapping every atom onto an atom of the same element within 0.06 Å, and the Schoenflies flowchart is applied.

**Dipole and hybridisation.** Each bond dipole is the Pauling ionic character $1-e^{-\Delta\chi^2/4}$ times bond length times the elementary charge; the molecular dipole is their vector sum. The angle between two equivalent spⁿ hybrids obeys $\cos\theta=-1/n$ (Coulson). Bond lengths are sums of Pyykkö covalent radii.

### Validation

- **VSEPR shapes:** for all 13 AXₙEₘ types the model's point group matches the table. CH₄ angle 109.471° (arccos(−1/3)); SF₆ 90°/180°, PCl₅ 90°/120°/180°.
- **Angle compression:** CH₄ 109.5° > NH₃ 106.2° > H₂O 104.7° (experiment 109.47 / 106.67 / 104.48). Electronegative ligands narrow the angle: NF₃ 104.2° < NH₃, OF₂ 101.8° < H₂O. SF₄ axial angle 160.3°, ClF₃ 85.1°, BrF₅ 85.8°: all bend away from the lone pair as in experiment.
- **Electron counting and formal charge:** centre lone pairs correct for NO₂, ClO₂, XeF₄, I₃⁻, SO₄²⁻, NH₄⁺ and SO₂; for all 49 catalogue species the formal charges add up to the ionic charge.
- **Point groups:** all 21 catalogue molecules and six free structures (D₃d, D₃h, D₆h, C₂, C₂ₕ, C₁) correct. Orders of Td, Oh and D₃h: 24, 48, 12.
- **Polarity:** bond dipoles cancel exactly for CO₂, BF₃, CH₄, SF₆, XeF₄, PCl₅, CCl₄, SO₃, XeF₂ and IF₇; for 45 species with known dipole the polar/non-polar prediction from symmetry agrees with experiment.
- **Coulson:** n = 3, 2, 1 for 109.47°, 120° and 180°; n ≈ 4 (20 % s) for the O–H bonds of water.
- **Bond lengths:** median error 0.027 Å over 31 CCCBDB lengths. The largest deviations are instructive: Be–Cl +0.26 Å and B–F +0.18 Å (ionic shortening and π back-donation).
- **Model versus experiment:** over 24 angles not fixed by symmetry the root-mean-square error is 6.7° for the model and 8.7° for the ideal VSEPR angle. The largest errors are known VSEPR limits: the equatorial angle of SF₄ (+24.7°), PH₃ and H₂S (+12°, heavy central atom).
- **Seven domains:** for IF₇ the energy difference between the pentagonal bipyramid and arrangements found from random starts is below one part in a thousand; seven-domain molecules are floppy.

All 17 tests can also be run from inside the page. Experimental angles and lengths were read one by one from the NIST CCCBDB experimental geometry pages; dipoles are not listed there, so they come from Wikipedia articles, and textbook values are flagged separately in the catalogue.

Sources: NIST Computational Chemistry Comparison and Benchmark Database, Release 22 (2022); P. Pyykkö and M. Atsumi, *Chem. Eur. J.* 15, 186 and 12770 (2009); P. Pyykkö, S. Riedel and M. Patzschke, *Chem. Eur. J.* 11, 3511 (2005); G. N. Lewis, *J. Am. Chem. Soc.* 38, 762 (1916); N. V. Sidgwick and H. M. Powell, *Proc. R. Soc. A* 176, 153 (1940); R. J. Gillespie and R. S. Nyholm, *Q. Rev. Chem. Soc.* 11, 339 (1957); L. Pauling, *J. Am. Chem. Soc.* 53, 1367 (1931); C. A. Coulson, *Valence* (1952); H. A. Bent, *Chem. Rev.* 61, 275 (1961); K. O. Christe et al., *J. Am. Chem. Soc.* 113, 3351 (1991).

### Simplifications

The lab has one central atom with ligands bonded to it; ethane, benzene and hydrogen peroxide appear in the symmetry scene with hand-entered coordinates. The repulsion model is VSEPR in numbers, not quantum mechanics: it errs for heavy central atoms and for the equatorial angle of the seesaw. Bond lengths are only sums of radii. The dipole magnitude is a rough estimate; whether a molecule is polar follows exactly from symmetry. Alignment in the electric field is a qualitative animation.

This simulation was prepared with the help of AI (Claude). The whole series: [Bilim Lab](/en/posts/bilim-lab/).
