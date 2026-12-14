---
title: "Bilim Lab 08 · Natural Selection: How Does a Population Evolve?"
date: 2026-12-15T00:55:00+03:00
summary: "Peppered moths on soot-blackened bark and the birds that hunt them. Selection, genetic drift, mutation and migration in up to 40 parallel Wright–Fisher populations; Hardy–Weinberg equilibrium, heterozygote advantage in sickle cell and the 30% selection Haldane calculated in 1924."
tags: ["Bilim Lab", "Biology", "Evolution", "Population genetics", "Simulation"]
category: "App"
math: true
---

When factory soot blackened tree bark in 19th-century Manchester, pale peppered moths became easy prey for birds. The dark form, rare in 1848, took over almost the whole population within half a century. Evolution is the change in gene frequencies from one generation to the next. This simulation shows, in dozens of populations at once, how selection, chance (genetic drift), mutation and migration change those frequencies. The interface is in Turkish.

<div class="app-actions">
<a class="pdf-card" href="/bilim-lab/08/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/></svg></span>
  <span class="pdf-text"><strong>Open the simulation</strong><small>Runs in the browser · Turkish interface</small></span>
</a>
</div>

<div class="app-shots single">
  <figure><img src="/bilim-lab/ekran/08.jpg" alt="Mostly dark and some pale moths on dark, soot-covered bark" loading="lazy"><figcaption>Industrial melanism, generation 17: the dark phenotype has reached 81%</figcaption></figure>
</div>

### What's inside

- **Bark and moths:** a sample from the first population in each generation. Change the bark from pale to sooty; birds catch the moths that stand out.
- **Two fitness models:** camouflage (bark colour, predation strength and dominance of the dark colour) or fitnesses entered by hand for the three genotypes.
- **Controls:** population size (10–10,000), starting frequency, mutation rate, migration, number of parallel populations (1–40) and speed.
- **Scenarios:** industrial melanism, after the clean-air acts, pure drift, sickle cell and malaria, drift against selection on a small island, a harmful recessive allele.
- **Charts:** allele frequency in every population with the drift-free expectation; newborn genotypes with the Hardy–Weinberg expectation and a χ² test; mean heterozygosity and the decline expected from drift alone.

### Method and validation

The model is Wright–Fisher: each generation has random mating, selection by genotype ($p' = (p^2w_{AA}+pq\,w_{Aa})/\bar w$), two-way mutation, migration from a fixed source and drift by binomial sampling of 2N alleles.

- **Drift:** with N = 50, the mean heterozygosity of 4000 populations after 60 generations is 0.2778; theory, $H_0(1-1/2N)^t$, gives 0.2736.
- **Neutral fixation:** a new single-copy mutation fixed with probability 0.0204 in 40,000 trials; theory gives 1/2N = 0.0200.
- **Fixation with selection:** for N = 50, s = 0.02 and p₀ = 0.05 the simulation gives 0.178 and Kimura's (1962) diffusion formula 0.185.
- **Hardy–Weinberg:** 4.8% of 4000 random-mating samples are rejected by a χ² test at the 5% level, as expected.
- **Sickle cell:** with West African fitnesses (AA 0.90, AS 1, SS 0.20) iteration settles the S allele at 0.1133, matching s/(s+t) = 0.1133. The observed frequency is about 0.09.
- **Mutation–selection balance:** for μ = 10⁻⁵ and s = 0.1 a recessive harmful allele settles at 0.0100, matching √(μ/s) = 0.0100.
- **Peppered moth:** a dominant dark phenotype rising from 1% to 99% in 50 generations needs s = 0.299 against the pale form. That means the dark form is about 1.43 times as fit; Haldane's 1924 estimate was also an advantage of about 30%.

The sickle-cell fitnesses are values computed in a course answer key from Cavalli-Sforza and Bodmer's data; they were not checked against the original book.

### Simplifications

One gene with two alleles; constant population size and discrete generations; no sex, age or spatial structure. Selection acts on survival only. In large populations the binomial sampling uses a normal approximation. The moth picture is a sample of at most 140 individuals from the first population, and the share caught comes from the fitnesses.

This simulation was prepared with the help of AI (Claude). The whole series: [Bilim Lab](/en/posts/bilim-lab/).
