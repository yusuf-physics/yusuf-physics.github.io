---
title: "Density Functional Theory and Quantum ESPRESSO: From Theory to Superconductivity and Magneto-Ionics"
date: 2026-12-06
summary: "From the Kohn–Sham equations to electron–phonon coupling, from oxygen migration to magnetic anisotropy: a 144-page hands-on DFT textbook built on the original papers, with input files and Python code that were actually run. (Full text in Turkish.)"
tags: ["Physics", "DFT", "Quantum ESPRESSO", "Superconductivity", "Magneto-Ionics"]
category: "Textbook"
pdf: "/DFT_Quantum_ESPRESSO.pdf"
pdfPages: 144
math: true
---

The lattice constant of a solid, its band gap, magnetic moment, phonon frequencies, even its superconducting transition temperature are all, in principle, hidden in a single equation: the Schrödinger equation for its electrons and nuclei. The trouble is that its $3N_e$-dimensional wave function is far too large ever to store. Density functional theory (DFT) gets past this wall by working with the three-dimensional electron density $n(\mathbf{r})$ instead.

This book is for experimental or theoretical condensed-matter researchers meeting a DFT code for the first time. It has in mind readers who have worked on **superconductivity** and **magneto-ionic** systems and now want to model them from first principles. Every method is tied to its original paper, and every equation is linked to the Quantum ESPRESSO input parameter it corresponds to.

### Three parts

**I. Theoretical foundations.** From the many-body problem and Born–Oppenheimer to the Hohenberg–Kohn theorems and the Kohn–Sham scheme. LDA, GGA, meta-GGA, hybrid functionals, DFT+$U$ and van der Waals corrections; plane waves, pseudopotentials and PAW; the self-consistent loop, Hellmann–Feynman forces, lattice dynamics with DFPT, non-collinear magnetism and spin–orbit coupling. Along the way, a roughly 70-line Python program implements a **Kohn–Sham code from scratch** and computes the LDA total energies of He and Ne.

**II. Quantum ESPRESSO in practice.** Installation and parallel runs, a line-by-line annotated `pw.x` input, cutoff and $\mathbf{k}$-point convergence tests, band structures and densities of states, structural relaxation and elastic constants, and phonons with `ph.x`, `q2r.x` and `matdyn.x`. Automation with Python (ASE, pymatgen, AiiDA) and advanced methods: DFT+$U$ for AFM-II CoO, spin–orbit coupling and magnetic anisotropy, NEB for ion-migration barriers, Wannier functions, Bader analysis and Fermi surfaces.

**III. Research applications.** Electron–phonon superconductivity: from BCS to Migdal–Eliashberg theory, the McMillan and Allen–Dynes formulas, and the book's own Eliashberg solver, with Al, Nb, two-gap MgB$_2$ and high-pressure hydrides (H$_3$S, LaH$_{10}$) as examples. Magneto-ionic systems: how oxidation from Co to CoO changes the magnetic moment, oxygen on Co(0001), hydrogen loading, magnetic anisotropy at the Co/MgO interface, slabs in an electric field and migration barriers. The final chapter brings the two fields together: **tuning superconductivity by ionic gating.**

### Calculations that were actually run

Every table and figure in the book comes from running the inputs given in the text with Quantum ESPRESSO 7.6 and Python. A few examples:

- Si: $a_0 = 5.470$ Å, $B_0 = 88.6$ GPa and an indirect PBE gap of $0.572$ eV
- Al: phonon dispersion and electron–phonon coupling from DFPT, $\lambda \approx 0.39$–$0.40$, $T_c \approx 1.1$–$1.3$ K
- magnetic moments of bcc Fe and hcp Co; surface and bulk-like moments in a Co(0001) slab
- the Co moment in AFM-II CoO rising from $2.38$ to $2.61\,\mu_B$ as $U$ increases
- the $\sigma$ bands of MgB$_2$ and H$_3$S at 150 GPa

The failures met along the way (a crashing electron–phonon run, a pseudopotential that would not converge, a wrong band path) are shown openly too. That leads to the book's single most important lesson: **never copy a numerical parameter blindly**; every system needs its own convergence tests.

The book ends with **six step-by-step research projects**, from electron–phonon coupling in Nb under pressure to proton and oxygen migration in GdO$_x$, plus a quick-reference card, a unit table, a short glossary and hints for the exercises.

> **Note:** the calculations were run on a 2-core machine and kept small for teaching; they are not publication-grade converged values. The papers in the bibliography are well-known works in the field, but their DOIs were not automatically checked against a registry when the book was prepared, so please verify a citation before using it in your own work. *The full text is written in Turkish.*
