---
title: "QCD Sum Rules and Exotic Hadrons"
date: 2026-12-06
summary: "A 44-page study note that builds SVZ sum rules from scratch and carries the mass calculation of a scalar [cq][c̄q̄] tetraquark all the way through: derivation, Borel window, uncertainty budget, and line-by-line Python and Mathematica code. (Full text in Turkish.)"
tags: ["Physics", "QCD", "Sum Rules", "Exotic Hadrons"]
category: "Research note"
pdf: "/QCD_Toplam_Kurallari_Egzotik_Hadronlar.pdf"
pdfPages: 44
math: true
---

The QCD Lagrangian fits in a few lines. But how do hadron masses come out of it? At low energy the coupling is strong and perturbation theory alone does not work. The 1979 idea of Shifman, Vainshtein and Zakharov builds an analytic bridge. The same correlation function is written once in the language of quarks and gluons and once in the language of hadrons, and a dispersion relation sets the two equal. This study note builds that bridge from scratch and actually computes the mass of an exotic hadron.

### The route

- **Foundations:** a short history from Gell-Mann to asymptotic freedom; the QCD Lagrangian, colour algebra, the quark propagator with condensates, and the vacuum condensates
- **Methods:** sum rules compared with lattice QCD, ChPT, HQET/NRQCD, Dyson–Schwinger, AdS/QCD and effective field theories
- **The engine room:** dispersion relations, the operator product expansion and the family of sum rules: Borel, FESR, moments, Gaussian, three-point, light-cone and in-medium
- **The recipe:** applying a sum rule to a particle in eight steps, worked through for the $\rho$ and $D$ mesons
- **Exotic hadrons:** $X(3872)$, $Z_c(3900)$, $T_{cc}^+$, the $P_c$ pentaquarks, hybrids, glueballs and the interpretation problem posed by Fierz rearrangement

### Worked example: the scalar $[cq][\bar c\bar q]$ tetraquark

The heart of the note derives the spectral density of a $J^{PC}=0^{++}$ diquark–antidiquark state from scratch. At leading order the correlator factorises into a diquark loop times an antidiquark loop, so the spectral density becomes a phase-space **convolution** of the two loops. The formula is checked three independent ways in the massless limit, agreeing to $10^{-8}$. The Borel-window analysis gives

$$m_X = 3.85 \pm 0.08\ \text{GeV},\qquad \lambda_X = (2.16 \pm 0.33)\times 10^{-2}\ \text{GeV}^5,$$

which falls in the region of $0^{++}$ candidates such as $X(3915)$ and $\chi_{c0}(3860)$. The note is open about the method's weak points. The quark condensate dominates, the Borel windows are narrow, and with the pole mass the window disappears altogether. It also discusses why a local current says little directly about internal structure.

### Code

The whole calculation runs in about 30 seconds with a NumPy-only Python script. The note explains it section by section and gives a parallel Mathematica version. Download the script: [qcd_tetrakuark_toplam_kurali.py](/qcd_tetrakuark_toplam_kurali.py).

> **Note:** this is a revised edition. Its mathematics and tables were re-typeset, and the GMOR relation was made consistent with the note's $f_\pi\approx130$ MeV normalisation. Every number was re-checked by re-running the code. The bibliography was compiled from memory, so verify any reference on INSPIRE-HEP before citing it. The Mathematica code has not been run; the Python output is the reference. *The full text is written in Turkish.*
