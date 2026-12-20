---
title: "Bilim Lab 34 · Cellular Automata: Gliders, Chaos and a Highway from a Few Rules"
date: 2026-12-21T00:45:00+03:00
summary: "Each cell lives or dies by looking only at its neighbours. Build a glider gun in Conway's Game of Life, try Wolfram's 256 one-dimensional rules one by one, and watch Langton's ant build a highway after 10,000 steps of chaos."
tags: ["Bilim Lab", "Mathematics", "Cellular automaton", "Simulation"]
category: "App"
math: true
---

Picture a grid where every square is either filled or empty. At each step all squares choose their next state at the same time, looking only at their eight neighbours. The rule is a few lines long, yet it produces gliding shapes, guns that fire them, patterns as irregular as coin tosses and even a complete computer. This simulation has three worlds: Conway's Game of Life and its relatives, Wolfram's one-dimensional rules, and Langton's ant. The interface is in Turkish.

<div class="app-actions">
<a class="pdf-card" href="/bilim-lab/34/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/></svg></span>
  <span class="pdf-text"><strong>Open the simulation</strong><small>Runs in the browser · Turkish interface</small></span>
</a>
</div>

<div class="app-shots single">
  <figure><img src="/bilim-lab/ekran/34.jpg" alt="Langton's ant after 11,839 steps: an irregular black blob in the middle, a regular diagonal strip running from it to the lower left with the red ant at its tip; the side panel says the highway began at step 9977" loading="lazy"><figcaption>Langton's ant grows a chaotic blob for about 10,000 steps, then falls into a 104-step cycle and builds a diagonal highway. The simulation finds the step where the highway begins: 9977</figcaption></figure>
</div>

### What's inside

- **Game of Life:** draw cells with the mouse; glider, spaceship, Gosper glider gun, R-pentomino, diehard, acorn, pulsar and pentadecathlon patterns; random soup; three grid sizes.
- **Six Life-like rules:** Conway (B3/S23), HighLife, Seeds, Day & Night, Maze, Life without Death; type any B/S rule.
- **One-dimensional rules:** rule numbers 0–255, build a rule by clicking its eight-box table, start from one cell or at random; Wolfram class.
- **Langton's ant and turmites:** RL, RLR, LLRR, LRRRRRLLR and RRLLLRLLLRRR; the step where the highway starts is detected automatically.
- **Measurements:** live cells, births and deaths per generation, the generation at which a pattern becomes still or periodic; the fraction of 1s in Rule 30's centre column; the ant's distance from the start.
- **Three charts:** population; births and deaths (or the centre column, or the distance); and the ash left by random soups against their starting density.
- Presets, CSV and image download.

### Model

In the Game of Life a dead cell is born if it has exactly 3 live neighbours, and a live cell survives with 2 or 3; in every other case the cell dies or stays dead. The rule is written B3/S23. In one-dimensional rules a cell's new value depends on itself and its two neighbours. Three cells have 8 states, so a rule is an 8-bit number:

$$a_i^{t+1} = \left\lfloor \frac{R}{2^{\,4a_{i-1}^t + 2a_i^t + a_{i+1}^t}} \right\rfloor \bmod 2,\qquad R = 0,\dots,255$$

Langton's ant turns right on a white square and left on a black one, flips the square's colour and moves forward one square. The on-screen grids wrap around at the edges; the tests run on an unbounded plane.

### Validation

- **Basic patterns:** the block is still; the blinker, pulsar and pentadecathlon repeat every 2, 3 and 15 generations; the glider moves one cell diagonally in 4 generations.
- **Gosper gun:** starts with 36 cells; at generations 30, 60, 120 and 240 the population is 41, 46, 56 and 76, one 5-cell glider every 30 generations.
- **Long-lived patterns:** the R-pentomino settles at generation 1103 with 116 cells and the diehard dies at generation 130 (matching LifeWiki).
- **Ash density:** soups of density 0.375 on a 256 × 256 grid settle at 0.0301 on average; the value measured on very large grids is 0.0287.
- **One-dimensional rules:** the first 58 bits of Rule 30's centre column match OEIS A051023. The number of 1s in each row of Rule 90 matches Gould's sequence (OEIS A001316) in all 64 rows. In Rule 184 the number of cars is conserved and the flow equals the density (0.322).
- **Langton's ant:** the black-cell counts for the first 40 steps match OEIS A255938; the highway begins at step 9977 and shifts 2 squares in both directions every 104 steps.

### Simplifications

The on-screen grids are finite and wrap around. Gliders that would escape on an unbounded plane come back here and hit other patterns, so the R-pentomino can settle at a different generation and population on screen. Wolfram's classes are not a precise mathematical definition, so only well-known rules show a class. Rule 184 is the crudest traffic model: there is no acceleration or braking.

This simulation was made with the help of AI (Claude). The full series: [Bilim Lab](/en/posts/bilim-lab/).
