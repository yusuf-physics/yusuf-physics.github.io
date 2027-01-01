---
title: "Bilim Lab 63 · Game Theory: The Prisoner’s Dilemma, Nash Equilibria and the Evolution of Cooperation"
date: 2027-01-02T01:10:00+03:00
summary: "Lay strategies out on a board and let every player copy its most successful neighbour each generation: the Nowak–May kaleidoscope, spatial chaos, clusters of tit-for-tat invading a sea of defectors. Twelve presets, fifteen strategies and six tools: an Axelrod-style tournament, a round-by-round match viewer, a 2 × 2 game solver, replicator dynamics, memory-one strategies and Press–Dyson extortion, and the Moran process. Checked by 19 tests."
tags: ["Bilim Lab", "Mathematics", "Game theory", "Simulation"]
category: "App"
math: true
---

Two accomplices are questioned in separate rooms. Whatever the other does, betraying is more profitable, yet if both betray, both lose. That is the prisoner’s dilemma: individual reason leads to collective disaster. Still, animals, firms and neighbours cooperate all the time. This lab shows why through three mechanisms: repetition (today’s betrayal is punished tomorrow), neighbourhoods (cooperators cluster and protect one another) and forgiveness (in a noisy world, the one who forgives mistakes wins). The interface is in Turkish.

<div class="app-actions">
<a class="pdf-card" href="/bilim-lab/63/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/></svg></span>
  <span class="pdf-text"><strong>Open the simulation</strong><small>Runs in the browser · nothing to install</small></span>
</a>
</div>

<div class="app-shots single">
  <figure><img src="/bilim-lab/ekran/63.jpg" alt="A 99 × 99 board of players at generation 62: a lace-like red, blue, yellow and green pattern with four-fold symmetry grown from a single defector in the centre; on the right, the temptation slider, the payoff table and the update-rule options" loading="lazy"><figcaption>The Nowak–May kaleidoscope: a symmetric pattern grown, without any randomness, from one defector placed in a sea of cooperators</figcaption></figure>
</div>

### What’s inside

- **Spatial game lab:** a board from 21 × 21 to 121 × 121. Each player plays its neighbours, then either copies the most successful neighbour (Nowak–May) or copies a random neighbour with a probability set by the payoff difference (Fermi rule). Eight or four neighbours, self-interaction, mutation.
- **Four games:** the one-shot prisoner’s dilemma (temptation b), snowdrift, stag hunt and the iterated prisoner’s dilemma (rounds, noise and T R P S payoffs adjustable).
- **Fifteen strategies:** always cooperate, always defect, tit-for-tat, tit-for-two-tats, suspicious tit-for-tat, grim trigger, win-stay lose-shift, generous tit-for-tat, random, Joss, alternator, prober, soft and hard majority, and a Press–Dyson extortioner.
- **With the mouse:** paint strategies (one cell, 3 × 3, disc) or select a player to see its score, its neighbours, its best neighbour and what it will become next generation. Undo, fill, random fill.
- **Layers and summaries:** the four Nowak–May colours (new defector yellow, new cooperator green), a payoff map, grid and neighbourhood; strategy shares and mean payoff / cooperation / change plots; an event log.
- **Twelve presets:** kaleidoscope, spatial chaos, frozen clusters, defectors win, tit-for-tat, cluster invasion, noisy world, war and peace, the whole catalogue, snowdrift, stag hunt and stochastic imitation.
- **Six tools:**
  - **Tournament:** an Axelrod-style round robin with your chosen strategies, a coloured payoff matrix, the ranking and Axelrod’s “ecological” simulation.
  - **Match viewer:** two strategies, move by move, with noise flips marked.
  - **2 × 2 game solver:** eight preset games or your own payoffs; best-response curves, pure and mixed Nash equilibria, dominant strategies, Pareto-efficient outcomes, the payoff space and a two-population replicator trajectory from any clicked point.
  - **Replicator dynamics:** flows on the simplex for rock-paper-scissors (plain and damped), ALLC–ALLD–TFT and hawk–dove–retaliator, with ESS corners and the interior equilibrium.
  - **Memory-one and extortion:** any memory-one strategy from four probabilities; long-run payoffs against the catalogue and against 300 random opponents; a generator for extortionate and generous zero-determinant strategies.
  - **Moran process:** the fixation probability of a single mutant, simulated and exact, and a single TFT in an ALLD population.
- **Reference:** the strategy catalogue, symmetric 2 × 2 games, formulas, a glossary, a timeline from 1713 to 2020, six misconceptions and nine everyday examples.
- Eight-part theory, eight try-it-yourself questions, a share code carrying the current board, CSV and image downloads.

### Model

In the one-shot prisoner’s dilemma $T > R > P > S$, so defection dominates. In the iterated game, memory-one strategies (cooperation probabilities after CC, CD, DC, DD) define a Markov chain, and match payoffs are computed exactly. At the population level the replicator equation is

$$\dot x_i = x_i\left[(Ax)_i - x^{\mathsf T}Ax\right],$$

and in a finite population the Moran fixation probability is

$$\rho = \frac{1 - 1/r}{1 - r^{-N}}.$$

A Press–Dyson extortioner enforces $s_X - P = \chi\,(s_Y - P)$ against every opponent.

### Validation

- **Hand-checkable matches:**
  - TFT against ALLD over 200 rounds scores 199 – 204.
  - TFT against itself scores 600.
  - WSLS against ALLD plays C, D, C, D…
- **Markov chain against simulation:** the exact long-run payoffs (WSLS – TFT with 5% noise, 2.25 / 2.25) match a 10 × 20 000-round simulation to within 0.003.
- **Extortioner (χ = 3):** $(s_X - P) - 3(s_Y - P)$ is zero against all 200 random memory-one opponents; the largest deviation is 10⁻¹⁴.
- **Nash equilibria:**
  - prisoner’s dilemma: only (D, D);
  - matching pennies: only (½, ½);
  - battle of the sexes: two pure equilibria plus (2/3, 1/3).
- **Replicator dynamics:**
  - hawk–dove: the hawk share goes to V/C = 0.5;
  - rock-paper-scissors: x·y·z is conserved to 10⁻⁴;
  - stag hunt: the threshold lies at 0.75.
- **Moran process:**
  - r = 1.1, N = 20: 0.105 from 20 000 runs against 0.107 exact;
  - neutral mutant: 1/N.
- **Spatial game:**
  - the kaleidoscope keeps its four-fold symmetry;
  - at b = 1.05 a single defector cannot spread;
  - for 1.8 < b < 2 the cooperator share fluctuates around 30% (Nowak & May 1992).

All tests can be re-run from the page.

Sources:
- J. F. Nash, *PNAS* 36, 48 (1950).
- J. Maynard Smith and G. R. Price, *Nature* 246, 15 (1973).
- R. Axelrod, *J. Conflict Resolut.* 24, 3 and 379 (1980).
- R. Axelrod and W. D. Hamilton, *Science* 211, 1390 (1981).
- M. A. Nowak and R. M. May, *Nature* 359, 826 (1992).
- M. Nowak and K. Sigmund, *Nature* 364, 56 (1993).
- W. H. Press and F. J. Dyson, *PNAS* 109, 10409 (2012).
- M. A. Nowak, *Evolutionary Dynamics* (2006).

### Simplifications

- Players on the board do not reason; they only imitate.
- Updates are synchronous.
- Payoffs of strategies that are not memory-one are averages over several matches, not exact values.
- Most of Axelrod’s programs are missing here: the “Axelrod-like field” keeps the spirit of his tournaments but does not reproduce their results.
- The replicator equation assumes an infinite, well-mixed population.

This simulation was prepared with the help of AI (Claude). The full series: [Bilim Lab](/en/posts/bilim-lab/).
