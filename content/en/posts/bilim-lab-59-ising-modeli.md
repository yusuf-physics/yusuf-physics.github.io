---
title: "Bilim Lab 59 · The Ising Model: A Magnet's Phase Transition, the Critical Point and Onsager's Exact Solution"
date: 2026-12-31T01:10:00+03:00
summary: "Heat, cool and push with a field a magnet of 256 × 256 spins. When cold the lattice locks into one direction, when hot it falls apart, and at exactly Tc = 2.269 islands of every size nest inside each other. Metropolis, heat-bath, Wolff cluster and Kawasaki algorithms; the magnetisation, energy and heat capacity you measure land on Onsager's exact solution. Coarsening, nucleation, phase separation, the antiferromagnet. Temperature scans and the Binder crossing, mean-field theory against the exact solution, hysteresis, critical slowing down, memory made of spins (the Hopfield network) and an exact count of all 65,536 states of a 4 × 4 lattice. Checked by 17 tests."
tags: ["Bilim Lab", "Physics", "Simulation"]
category: "App"
math: true
---

Heat a piece of iron above 770 °C and it loses its magnetism; cool it and the magnetism returns. At this Curie temperature the material passes from one phase to another, just as water turns to ice. In 1920 Wilhelm Lenz proposed the simplest imaginable model of this transition. Each lattice site holds a spin that can only point up or down, neighbouring spins want to point the same way, and temperature scrambles them. His student Ernst Ising found that in one dimension the model has no transition at all, and was disappointed. Twenty years later Lars Onsager solved the two-dimensional model exactly: there is a transition, and it happens at exactly $T_c = 2/\ln(1+\sqrt2)$. That lattice is in front of you in this lab. You heat it, cool it, push it with a field, and compare every number you measure with Onsager's formulas.

<div class="app-actions">
<a class="pdf-card" href="/bilim-lab/59/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/></svg></span>
  <span class="pdf-text"><strong>Open the simulation</strong><small>Runs in the browser · nothing to install</small></span>
</a>
</div>

<div class="app-shots single">
  <figure><img src="/bilim-lab/ekran/59.jpg" alt="A 256 × 256 square lattice of spins at the critical temperature: amber (up) islands of every size in a navy (down) sea, with small lakes inside the large islands. On the right, the temperature, field, interaction and algorithm settings" loading="lazy"><figcaption>The lattice at the critical point: small islands inside large ones, and smaller ones inside those</figcaption></figure>
</div>

### What's inside

- **Lattice:** a periodic square lattice from 16 × 16 up to 256 × 256, one spin per pixel. Paint spins up or down with the mouse, or scramble a region. Four views: spins, domain walls, the last cluster Wolff flipped, and a “staggered” view for the antiferromagnet.
- **Settings:** temperature, external field, ferro- or antiferromagnetic coupling; four algorithms: **Metropolis**, **heat bath** (Glauber), **Wolff cluster** and magnetisation-conserving **Kawasaki**; eight starting states (random, all up, half and half, droplet, checkerboard, 50:50 and 70:30 mixtures).
- **Measurements:** magnetisation and energy every sweep; once equilibrated, the mean $|m|$, energy, heat capacity $C$, susceptibility $\chi$, Binder cumulant $U_4$, domain size and acceptance rate or mean cluster size. Onsager's exact values sit next to them.
- **Charts:** time series of magnetisation and energy (exact values dashed), the histogram of $m$ (one peak when hot, two when cold), the correlation function $G(r)$ (with the exact correlation length, or $r^{-1/4}$ at the critical point), and the points you collect with “Add measurement to chart” on Onsager's curve.
- **Twelve presets:** hot, critical point, cold magnet, sudden quench, slow cooling, shrinking droplet, nucleation, two domain walls, antiferromagnet, 50:50 phase separation, 70:30 droplets, small lattice.
- **Six tools:** **temperature scan** ($|m|$, $e$, $C$, $\chi$ and $U_4$ on 8, 16 and 32 lattices; growing peaks and $T_c$ from the Binder crossing); **mean field** (graphical solution of $m=\tanh((zJm+h)/T)$ on chain, honeycomb, square and triangular lattices, with mean-field, Bethe and exact $T_c$); **hysteresis** (the magnetisation loop as the field is swept, remanence and coercive field, with a small lattice beside it); **critical slowing down** (autocorrelation times of Metropolis and Wolff, and the dynamic exponent from several sizes); **Hopfield memory** (store patterns in a 400-spin network, recall them from a corrupted cue, capacity curve); **exact enumeration** (the energy levels of a 4 × 4 lattice, and the exact heat capacity, susceptibility and Binder cumulant of 3 × 3 and 4 × 4).
- **Reference:** transition temperatures of eleven materials from iron to the critical point of water, critical exponents of mean field, 2D and 3D Ising and experiments, a glossary, a timeline from 1895 to 2024, six common misconceptions.
- **One model, many systems:** lattice gas, alloys, neural networks, opinion dynamics, image denoising and optimisation.
- **Ten theory sections**, eight “try it yourself” questions, share codes, undo, and CSV and image downloads.

### Model

**Energy.** Each site of the square lattice holds $s_i=\pm1$. Only nearest-neighbour pairs and the external field count:

$$E = -J\sum_{\langle ij\rangle} s_i s_j - h\sum_i s_i .$$

At temperature $T$ each state has probability proportional to $e^{-E/T}$ (units $k_B=1$, $J=1$).

**Exact results.** Onsager's solution gives the critical temperature from $\sinh(2J/T_c)=1$ and the spontaneous magnetisation as

$$m = \left[1-\sinh^{-4}(2J/T)\right]^{1/8}\qquad (T<T_c).$$

The internal energy contains the complete elliptic integral of the first kind, computed with the arithmetic–geometric mean. Above $T_c$ the correlation length is $1/\xi = 2(K^*-K)$, with $K=J/T$ and $K^* = -\tfrac12\ln\tanh K$.

**Algorithms.** Metropolis proposes flipping a spin and accepts with probability $\min(1,e^{-\Delta E/T})$. The heat bath redraws the spin with its equilibrium probability in the field of its neighbours. The Wolff algorithm adds aligned neighbours to a cluster with probability $1-e^{-2J/T}$ and flips the whole cluster; with a field, the flip is also accepted with $e^{-\Delta E_h/T}$. Kawasaki dynamics swaps two neighbouring opposite spins.

**Measurements.** Heat capacity and susceptibility come from fluctuations: $C = N(\langle e^2\rangle-\langle e\rangle^2)/T^2$, $\chi = N(\langle m^2\rangle-\langle|m|\rangle^2)/T$. The Binder cumulant $U_4 = 1-\langle m^4\rangle/3\langle m^2\rangle^2$ is independent of lattice size at $T_c$.

### Validation

- **Bookkeeping:** after running all four algorithms mixed, the incrementally tracked energy and magnetisation are identical to a recount from scratch.
- **Exact enumeration:** all 65,536 states of a 4 × 4 lattice are counted: the ground state is doubly degenerate, the single-flip level 32-fold, and at high temperature $\ln Z = 16\ln 2$.
- **Four algorithms against enumeration:** Metropolis at $T=2.5$ gives $\langle e\rangle = -1.381$ (exact $-1.379$) and $C=0.806$ (exact $0.813$); heat bath with a field; Wolff at the critical point gives $\langle|m|\rangle = 0.845$ (exact $0.844$); Kawasaki in the fixed-magnetisation sector. This comparison caught a subtle sampling error in the first version of the Wolff sweep.
- **Onsager:** on a 64 × 64 lattice the energy at $T=2.0$ is $-1.7450$ (exact $-1.7456$) and at $T=3.0$ $-0.8176$ (exact $-0.8173$); the magnetisation is $0.9109$ (exact $0.9113$).
- **Critical point:** the Binder curves of 8 and 16 lattices cross at $T=2.255$ (exact 2.269). At $T_c$ the ratio of $|m|$ between 32 and 8 lattices is 0.84 and of the susceptibility 11.6; theory predicts $4^{-1/8}=0.841$ and $4^{7/4}=11.3$.
- **Antiferromagnet:** it maps exactly onto the ferromagnet by the checkerboard transformation; two simulations with the same random numbers pass through the same states step by step.
- **Mean field and one dimension:** mean-field $T_c = 4$; the magnetisation of a 4000-spin chain matches the transfer-matrix solution (0.83).
- **Critical slowing down:** on a 16 × 16 lattice at $T_c$ the autocorrelation time is 29 sweeps for Metropolis and 1.2 for Wolff.
- **Coarsening:** on a quenched 128 × 128 lattice the domain size grows as $t^{0.53}$; theory says $t^{1/2}$.
- **Hysteresis:** at $T=1.5$ the remanent magnetisation is 0.988 (Onsager 0.986) and the coercive field about ±0.5.
- **Hopfield:** a 400-neuron network recalls a pattern perfectly at load $\alpha=0.05$ and fails at $\alpha=0.25$ (above the 0.138 capacity).

All 17 tests can also be run from inside the page.

References: E. Ising, *Z. Phys.* 31, 253 (1925); R. Peierls, *Proc. Camb. Phil. Soc.* 32, 477 (1936); H. A. Kramers, G. H. Wannier, *Phys. Rev.* 60, 252 (1941); L. Onsager, *Phys. Rev.* 65, 117 (1944); C. N. Yang, *Phys. Rev.* 85, 808 (1952); N. Metropolis et al., *J. Chem. Phys.* 21, 1087 (1953); R. J. Glauber, *J. Math. Phys.* 4, 294 (1963); K. Kawasaki, *Phys. Rev.* 145, 224 (1966); H. Ikeda, K. Hirakawa, *Solid State Commun.* 14, 529 (1974); K. Binder, *Z. Phys. B* 43, 119 (1981); J. J. Hopfield, *PNAS* 79, 2554 (1982); D. J. Amit, H. Gutfreund, H. Sompolinsky, *Phys. Rev. Lett.* 55, 1530 (1985); R. H. Swendsen, J.-S. Wang, *Phys. Rev. Lett.* 58, 86 (1987); U. Wolff, *Phys. Rev. Lett.* 62, 361 (1989); S. Istrail, *Proc. STOC* (2000); S. El-Showk et al., *Phys. Rev. D* 86, 025022 (2012); M. E. J. Newman, G. T. Barkema, *Monte Carlo Methods in Statistical Physics* (1999).

### Simplifications

Spins take only two values; in real magnetic atoms the spin can point in any direction and obeys quantum mechanics. Interactions are nearest-neighbour only; there are no long-range dipole interactions. The lattice is periodic and holds at most 256 × 256 spins. Algorithm steps do not correspond to real time: Metropolis and Glauber dynamics capture effects such as coarsening qualitatively, while the Wolff cluster corresponds to no physical dynamics at all. The Hopfield network is fully connected and all patterns but the first are random.

This simulation was prepared with the help of AI (Claude). The whole series: [Bilim Lab](/en/posts/bilim-lab/).
