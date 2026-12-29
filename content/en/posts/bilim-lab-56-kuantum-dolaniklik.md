---
title: "Bilim Lab 56 · Quantum Entanglement and Bell's Inequality: CHSH, the Tsirelson Bound and Loopholes"
date: 2026-12-30T00:55:00+03:00
summary: "A crystal gives birth to two photons and sends them in opposite directions; at the two ends Alice and Bob turn their polarisers without knowing what the other does. Each result alone is random, yet together they agree in a way no pre-agreed set of instructions can explain. Run the Bell test yourself: Bell states, noise and decoherence, distance, fibre loss, detector efficiency, light cones. Measure S and catch local hidden-variable models, a detection-loophole cheat and a signalling model. The CHSH game, the GHZ test, E91 quantum key distribution and a loophole hunter. Compared with real experiments from Aspect 1982 to ETH 2023 and checked with 18 tests."
tags: ["Bilim Lab", "Physics", "Simulation"]
category: "App"
math: true
---

In 1935 Einstein thought quantum mechanics was incomplete: if the results of measuring two particles born together are perfectly correlated, the results must have been fixed from the start. In 1964 Bell turned that idea into a number that can be tested. In any local and realistic world $S\le 2$; in quantum mechanics $S$ goes up to $2\sqrt2\approx 2.83$. This lab is a Bell-test bench. Change the source, the angles, the distance, the detectors and even the law of nature, and measure $S$ yourself. Open and close the loopholes and see exactly where the classical models break. The interface is in Turkish.

<div class="app-actions">
<a class="pdf-card" href="/bilim-lab/56/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/></svg></span>
  <span class="pdf-text"><strong>Open the simulation</strong><small>Runs in the browser · Turkish interface</small></span>
</a>
</div>

<div class="app-shots single">
  <figure><img src="/bilim-lab/ekran/56.jpg" alt="Bell-test bench: a crystal source in the middle, Alice on the left and Bob on the right; each station has a random setting switch, a polariser with two handles, a beam splitter and + and − detectors. Below, a space-time diagram with light cones. On the right the measured |S| = 2.813 ± 0.040, 20.5σ above the classical bound" loading="lazy"><figcaption>Φ⁺ pairs at the best angles: after a few thousand coincidences S is far above the classical bound 2</figcaption></figure>
</div>

### What's inside

- **Bell-test bench:** a source of entangled pairs in the middle, Alice and Bob on either side. Each station has a polariser or Stern–Gerlach magnet with two settings (a, a′ or b, b′), a random setting switch, a beam splitter and two detectors. Drag the handles to change the angles and the stations to change the distance (1 m to 1500 km). Pairs fly one at a time or arrive millions per second. $E$, $S$ and error bars are computed live from the counts for the four setting pairs; the largest of the eight CHSH forms is shown.
- **Source:** photon (polarisation) or spin ½; the four Bell states Φ⁺, Φ⁻, Ψ⁺, Ψ⁻ and a product state; entanglement angle θ, phase φ, visibility p (white noise) and decoherence γ. The side panel shows purity, concurrence, negativity, the largest $S$ from the Horodecki criterion and the expected coincidence rate. “Best angles” finds the angles for any state from its density matrix.
- **Law of nature:** five options besides quantum mechanics. Bell's 1964 hidden-variable model ($S=2$), the Malus model ($S=\sqrt2$), a local cheat that exploits the detection loophole, a model that tells Bob Alice's setting by a signal, and the PR box ($S=4$).
- **Channel, detectors and locality:** lab, 1550 nm and 810 nm fibre; extra loss, detector efficiency for each side, dark counts, the timing of the setting choice and the measurement time. The space-time diagram shows the two setting choices, the two measurements and their light cones, and tells whether a signal could carry a setting in time. “Count the no-clicks too” closes the detection loophole. Selecting a station shows, through conditional probabilities, that no signal can be sent.
- **Charts:** measured correlation points together with the quantum curve, Bell's linear model and the Malus model; $S$ with its 1σ band against the number of coincidences; the ++, +−, −+, −− fractions and their expected values for the four setting pairs.
- **Tools:** a **state analyser** (separable, entangled-but-not-violating and violating regions on a p–θ map; density matrix, T matrix, best angles); the **CHSH game** (pick a classical strategy, you cannot beat 75%; quantum gets 85.4%); **GHZ and Mermin** (three particles; pick a set of instructions: at most three of the four conditions hold); **E91 quantum key** (raise the fraction Eve intercepts and resends: $S$ drops and up to 25% errors appear in the key); a **loophole hunter** ($S$ against detector efficiency, with the 82.8% and Eberhard 66.7% thresholds); a 6-formula **calculator**.
- **Reference:** eleven landmark Bell experiments from Freedman–Clauser 1972 to Storz et al. 2023 (system, distance, result, loopholes closed); one click recreates them in the lab. A catalogue of states, a timeline from 1935 to 2023 and six common misconceptions.
- **A ten-section theory part**, nine “try it yourself” questions, share code, undo, CSV and image downloads.

### Model

**State.** The source produces a 4 × 4 complex density matrix:

$$\rho = p\left[(1-\gamma)\lvert\psi\rangle\langle\psi\rvert + \gamma\,\mathrm{diag}\right] + (1-p)\,\frac{I}{4},\qquad \lvert\psi\rangle=\cos\theta\,\lvert a\rangle + e^{i\varphi}\sin\theta\,\lvert b\rangle .$$

**Measurement.** A polariser at angle α is a projection along $(\sin2\alpha,0,\cos2\alpha)$ on the Bloch sphere. The probabilities of the four outcomes are computed exactly, $P=\mathrm{Tr}[\rho\,\Pi_A\otimes\Pi_B]$. For Φ⁺ this gives $E(\alpha,\beta)=\cos2(\alpha-\beta)$, for the singlet $E=-\cos(a-b)$.

$$S = E(a,b)+E(a,b')+E(a',b)-E(a',b')\le 2 \quad(\text{local}),\qquad S_{\max}=2\sqrt{u_1+u_2}\le 2\sqrt2 .$$

Here $u_1,u_2$ are the two largest eigenvalues of $T^{\mathsf T}T$ with $T_{ij}=\mathrm{Tr}[\rho\,\sigma_i\otimes\sigma_j]$ (Horodecki). **Loss:** each photon is caught with probability $\eta$ = (channel transmission $10^{-\alpha L/10}$) × (detector efficiency). If not, it gives a random result with the dark-count probability, otherwise “∅”. This gives a 9-outcome distribution for each setting pair, from which the counts are drawn. **Locality:** the time between the setting choice on one side and the end of the measurement on the other is compared with the light time between the stations. **Statistics:** $\sigma_E=\sqrt{(1-E^2)/N}$; $\sigma_S$ adds the four terms in quadrature.

### Verification

- **Quantum predictions:** over 200 random angle pairs $E=\cos2(\alpha-\beta)$ for Φ⁺ and $E=-\cos(a-b)$ for the singlet, to better than $10^{-12}$. At the best angles $S=2.828427125=2\sqrt2$.
- **Horodecki:** for 300 random states, $S$ at the angles found equals $2\sqrt{u_1+u_2}$ ($10^{-9}$); none exceeds $2\sqrt2$.
- **Werner and partially entangled states:** $S=2\sqrt2\,p$, $C=(3p-1)/2$, $N=(3p-1)/4$; for pure states $S=2\sqrt{1+\sin^2 2\theta}$, $C=\sin2\theta$.
- **Local models:** the best of 256 deterministic strategies and of Bell's model is 2, of the Malus model $\sqrt2$; none of 2000 random angle sets goes above 2.
- **Loopholes:** the cheat model gives $2\sqrt2$ from coincidences alone at 63% efficiency and 1.63 when no-clicks are counted. The signalling model gives $2\sqrt2$ inside the light cone and at most 1.75 when spacelike separated.
- **No signalling:** over 200 states Alice's marginal does not depend on Bob's setting ($10^{-12}$). PR box: 4.
- **Games and protocols:** CHSH game classical 75%, quantum $\cos^2(\pi/8)$. GHZ: ⟨XXX⟩ = 1, ⟨XYY⟩ = ⟨YXY⟩ = ⟨YYX⟩ = −1, Mermin $M=4$, local maximum 2. E91 without Eve $S=2\sqrt2$ and no errors; with Eve on every pair $S=\sqrt2$ and 25% errors.
- **Statistics and realism:** sampling 80,000 pairs lands within 3σ; over 150 repetitions the observed spread matches the σ formula. The Innsbruck and Delft layouts are spacelike separated, a slow setting choice in one room is not. Dark counts lower $S$ over 2 × 100 km of fibre.

All 18 tests can also be run from inside the page. Experimental results are taken from the published papers.

Sources: A. Einstein, B. Podolsky, N. Rosen, *Phys. Rev.* 47, 777 (1935); J. S. Bell, *Physics* 1, 195 (1964); J. F. Clauser, M. A. Horne, A. Shimony, R. A. Holt, *Phys. Rev. Lett.* 23, 880 (1969); S. J. Freedman, J. F. Clauser, *Phys. Rev. Lett.* 28, 938 (1972); B. S. Cirel'son, *Lett. Math. Phys.* 4, 93 (1980); A. Aspect, P. Grangier, G. Roger, *Phys. Rev. Lett.* 49, 91 (1982); A. Aspect, J. Dalibard, G. Roger, *Phys. Rev. Lett.* 49, 1804 (1982); N. D. Mermin, *Phys. Rev. Lett.* 65, 1838 (1990); A. K. Ekert, *Phys. Rev. Lett.* 67, 661 (1991); N. Gisin, *Phys. Lett. A* 154, 201 (1991); P. H. Eberhard, *Phys. Rev. A* 47, R747 (1993); S. Popescu, D. Rohrlich, *Found. Phys.* 24, 379 (1994); R. Horodecki, P. Horodecki, M. Horodecki, *Phys. Lett. A* 200, 340 (1995); W. K. Wootters, *Phys. Rev. Lett.* 80, 2245 (1998); G. Weihs et al., *Phys. Rev. Lett.* 81, 5039 (1998); M. A. Rowe et al., *Nature* 409, 791 (2001); B. Hensen et al., *Nature* 526, 682 (2015); M. Giustina et al., *Phys. Rev. Lett.* 115, 250401 (2015); L. K. Shalm et al., *Phys. Rev. Lett.* 115, 250402 (2015); J. Yin et al., *Science* 356, 1140 (2017); The BIG Bell Test Collaboration, *Nature* 557, 212 (2018); S. Storz et al., *Nature* 617, 265 (2023).

### Simplifications

Measurement directions turn on a single great circle of the Bloch sphere; with a non-zero phase part of the correlation moves out of that plane (the analyser also shows the three-dimensional maximum $S$). Double-pair emission and the timing window are represented only through dark counts. Experiment presets are built with a visibility that reproduces the published $S$; loss, rates and efficiencies are approximate. The cheat and signalling models are for teaching: they are built for the four CHSH settings and do not mimic the quantum curve at arbitrary angles.

This simulation was prepared with the help of AI (Claude). The whole series: [Bilim Lab](/en/posts/bilim-lab/).
