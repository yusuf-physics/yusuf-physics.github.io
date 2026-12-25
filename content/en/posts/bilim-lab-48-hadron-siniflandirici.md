---
title: "Bilim Lab 48 · Hadron Classifier: From the Particle Zoo to Quarks"
date: 2026-12-26T00:50:00+03:00
summary: "Gell-Mann's eightfold way, interactive: meson nonets, the baryon octet and decuplet, the Ω⁻ prediction; 3D SU(4) pyramids with charmed hadrons; colour charge and confinement on a quark bench; the Gell-Mann–Okubo formula, quark-model masses and magnetic moments, a decay and conservation-law checker, Regge trajectories, quarkonium in the Cornell potential; X(3872), T_cc⁺ and the LHCb pentaquarks. A 102-entry hadron catalogue, checked with 26 tests."
tags: ["Bilim Lab", "Physics", "Particle physics", "Simulation"]
category: "App"
math: true
---

By the 1960s accelerators had found hundreds of new particles: pions, kaons, Λ, Σ, Ξ, Δ and dozens of short-lived resonances. When Gell-Mann and Ne'eman placed them on a plane of isospin and strangeness, hexagons and triangles appeared. One empty corner of a pattern announced the Ω⁻, not yet discovered, together with its mass; it was found two years later. The patterns come from three light quarks, and colour charge decides which combinations can exist. In this lab you can place hadrons in their multiplets, build and colour your own hadron from quarks, compute masses, check decays, and go from charmed hadrons all the way to tetraquarks and pentaquarks. The interface is in Turkish.

<div class="app-actions">
<a class="pdf-card" href="/bilim-lab/48/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/></svg></span>
  <span class="pdf-text"><strong>Open the simulation</strong><small>Runs in the browser · Turkish interface</small></span>
</a>
</div>

<div class="app-shots single">
  <figure><img src="/bilim-lab/ekran/48.jpg" alt="The SU(4) 1/2⁺ baryon pyramid in 3D: the yellow baryon octet (p, n, Λ, Σ, Ξ) at the bottom, green charmed baryons (Λ_c, Σ_c, Ξ_c, Ω_c) in the middle, and the doubly charmed layer on top; Ξ_cc⁺⁺ is selected, Ξ_cc⁺ and Ω_cc⁺ are dashed rings marking states not yet observed. The side panel shows the Ξ_cc⁺⁺ mass of 3621.6 MeV, a lifetime of 2.56 × 10⁻¹³ s and a quark-model estimate of 3700 MeV" loading="lazy"><figcaption>SU(4) 1/2⁺ baryons: the Ξ_cc⁺⁺ (ucc) seen by LHCb in 2017 is the only filled place in the doubly charmed layer</figcaption></figure>
</div>

### What is in it

- **Ten views:** the 0⁻ and 1⁻ meson nonets, the 1/2⁺ baryon octet and 3/2⁺ decuplet (in the I₃–Y plane); four rotatable 3D SU(4) multiplets with a charm axis (16 mesons, 20 baryons; unobserved states dashed); a logarithmic mass ladder of all hadrons; line shapes and nearest two-hadron thresholds for eight exotic candidates and the unconfirmed Θ⁺(1540).
- **Layers:** axes and grid, lines of equal charge, quark content, colour by mass, isospin multiplets, lifetime or width. The selected-particle panel gives quark content, Jᴾ, I, I₃, Q, B, S, C, B′, mass, lifetime, main decay, discovery, magnetic moment and the quark-model estimate.
- **Quark bench:** put up to six quarks and antiquarks of all six flavours into a bag and click them to change colour. The page shows whether the combination can be colourless, its type (meson, baryon, tetraquark, pentaquark…), quantum numbers, allowed Jᴾ, the Pauli constraint, a mass estimate and matches in the catalogue.
- **Twelve presets:** the eightfold way (1961), the Ω⁻ prediction (1962) and its reveal, the meson nonet, Δ⁺⁺ and colour, φ and the OZI rule, the November Revolution (J/ψ, 1974), the Υ (1977), X(3872), pentaquarks, T_cc⁺, Ξ_cc⁺⁺ and the mass of the proton.
- **Charts:** quark-model versus measured masses; a mass–lifetime map with strong, electromagnetic and weak regions; the proton's mass budget with current and constituent quark masses.
- **Tools:** a Gell-Mann–Okubo calculator (edit masses, predict the Ω⁻ from 1962 values, the η–η′ mixing angle); a quark model with sliders and best fit; a decay and conservation-law checker with 20 examples (Q value, daughter momentum, lifetime scale); ρ, N and Δ Regge trajectories with string tension and a rotating string; c c̄ and b b̄ levels and wave functions in the Cornell potential.
- **Reference:** a sortable, filterable 102-entry catalogue (96 observed hadrons and 6 awaited states; PDG 2024); a quark table; which interaction conserves what; units and constants; a timeline; common misconceptions; Türkiye and CERN. A ten-part theory section, eight “try it yourself” questions, a share code, CSV and image download.

### Model

Quantum numbers are summed from the quark content and the charge follows from the Gell-Mann–Nishijima formula:

$$Q = I_3 + \frac{Y}{2},\qquad Y = B + S + C + B' + T.$$

The SU(3) multiplets come from $3\otimes\bar3 = 8\oplus1$ and $3\otimes3\otimes3 = 10\oplus8\oplus8\oplus1$. The mass formulas are

$$2(m_N+m_\Xi)=3m_\Lambda+m_\Sigma,\qquad m_\Omega \approx 2m_{\Xi^*}-m_{\Sigma^*}.$$

In the quark model (De Rújula, Georgi and Glashow, 1975) a hadron's mass is the sum of constituent quark masses and the colour-magnetic spin interaction:

$$M=\sum_i m_i + A\sum_{i<j}\frac{\langle \mathbf{s}_i\cdot\mathbf{s}_j\rangle}{m_i m_j}.$$

The parameters are found by coordinate descent on the sum of squared relative errors. Magnetic moments use SU(6) formulas such as $\mu_p=(4\mu_u-\mu_d)/3$. Regge trajectories are fitted to $J=\alpha_0+\alpha' M^2$; for a rotating string $\sigma = 1/(2\pi\alpha')$. For quarkonium the radial Schrödinger equation is solved with the Numerov method in the Cornell potential (Eichten et al., 1980: $m_c$ = 1.84 GeV, κ = 0.52, σ = 0.183 GeV²):

$$u''(r)=\Big[2\mu\big(V(r)-E\big)+\frac{L(L+1)}{r^2}\Big]u(r),\qquad V(r)=-\frac{\kappa}{r}+\sigma r.$$

### Validation

- **Symmetry:** all 102 catalogue entries satisfy $Q=I_3+Y/2$; 10 of the 27 states of 3⊗3⊗3 are fully symmetric.
- **Mass formulas:** the Gell-Mann–Okubo octet relation holds to 0.57%; the equal-spacing rule puts the Ω⁻ at 1682.2 MeV (measured 1672.45; 0.58%); η₈ = 566.7 MeV, η–η′ mixing angle −10.6°.
- **Quark model:** 13 baryons fitted with 5 parameters to 1.08%; Δ − N = 300 MeV (measured 293), Σ − Λ = 62 MeV (77.5); 15 mesons fitted to 2.5%, but the pion comes out at 212 MeV (measured 138): the pion is a Goldstone boson. μ_p/μ_n = −3/2 (measured −1.46), μ_p = 2.792 and μ_Λ = −0.613 μ_N.
- **Regge:** ρ trajectory slope 0.915 GeV⁻², string tension 0.174 GeV² = 0.88 GeV/fm.
- **Numerov solver:** pure Coulomb 1S energy −0.062500 (analytic −1/16), pure linear potential 2.33811 (Airy zero 2.33811). Charmonium 2S − 1S = 591 MeV (ψ(2S) − J/ψ = 589), bottomonium 592 MeV (Υ(2S) − Υ(1S) = 563).
- **Decays:** Λ → pπ⁻ weak, Δ⁺⁺ → pπ⁺ strong, Σ⁰ → Λγ electromagnetic, p → e⁺π⁰ forbidden; Q = 0.782 MeV for n → p e⁻ ν̄; p* = 100.6 MeV/c for Λ → pπ⁻ (PDG 101); Q = 63.1 MeV for Ω⁻ → ΛK⁻; τ = ħ/Γ = 5.63 × 10⁻²⁴ s for the Δ(1232). All 26 tests can also be run from inside the page.

Sources: Particle Data Group, [Review of Particle Physics](https://pdg.lbl.gov/) (2024); compared with Wikipedia's [List of baryons](https://en.wikipedia.org/wiki/List_of_baryons) and [List of mesons](https://en.wikipedia.org/wiki/List_of_mesons); LHCb, [P_c states (2019)](https://arxiv.org/abs/1904.03947), [T_cc⁺ (2021)](https://arxiv.org/abs/2109.01038), [Ξ_cc⁺⁺ (2017)](https://arxiv.org/abs/1707.01621); [Türkiye's CERN associate membership](https://home.cern/news/news/cern/turkey-becomes-associate-member-state-cern).

### Simplifications

The quark model is non-relativistic: binding energy and quark motion are absorbed into the constituent masses; it is off by about 2.5% for mesons and 1% for baryons and cannot explain the pion. The quarkonium calculation leaves out spin–spin, spin–orbit and relativistic corrections; it is compared with spin-averaged levels, and a constant energy shift per flavour is fixed to the 1S level (only the level spacings are predictions). With heavy quarks the SU(4) patterns are a rough ordering, not a real symmetry. The inner structure of the exotics (compact multiquark or hadronic molecule) is debated; only the minimal quark content is shown. The decay checker does not test angular momentum, parity or C-parity. Hyperon magnetic moments, P-wave quarkonium and η_c(2S) masses were taken from memory and not checked against a source.

This simulation was prepared with the help of AI (Claude). The whole series: [Bilim Lab](/en/posts/bilim-lab/).
