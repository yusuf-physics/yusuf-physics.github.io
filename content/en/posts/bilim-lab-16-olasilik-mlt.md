---
title: "Bilim Lab 16 · Probability and the Central Limit Theorem: A Bell Curve Out of Chance"
date: 2026-12-18T00:50:00+03:00
lastmod: 2026-12-31T01:35:00+03:00
summary: "Balls fill the bins of a Galton board; click the pegs to build your own board and the exact distribution is computed row by row. Sample means from ten sources (including one you draw), with Pareto and Cauchy showing the theorem's limits. Monte Carlo π and Buffon's needle, the law of large numbers, a chi-square test on Rutherford–Geiger, Bortkiewicz and Mendel data, random walks and the arcsine law, gambler's ruin, the Monty Hall, birthday and Bayes paradoxes, and the true coverage of confidence intervals. Checked by 31 tests."
tags: ["Bilim Lab", "Mathematics", "Probability", "Simulation"]
category: "App"
math: true
---

> **Update (31 December 2026):** The simulation has been greatly extended. On the Galton board you can now click any peg to change its probability of bouncing right; the exact distribution is computed row by row, and five new preset boards (towards Poisson, centring pegs, repelling pegs, one broken peg, two channels) and a share code have been added. The central limit lab gained Pareto, log-normal, Poisson and a distribution you draw with the mouse. Five new sections: Poisson and historical data (Rutherford–Geiger, Bortkiewicz, Mendel; chi-square test), random walks and gambler's ruin, four probability paradoxes (Monty Hall, birthday, Bayes, Buffon's needle), the true coverage of confidence intervals (Wald and Wilson), and a reference section (a catalogue of 13 distributions, a timeline from 1564 to 2011, seven common misconceptions, handy numbers). The theory gained four sections and “try it yourself” four questions. Validation tests went from 19 to 31.

No one can say which bin a single ball on a Galton board will land in, or what a single die will show. But the sum of thousands of balls or dice is remarkably predictable: whatever the source, averages follow the bell-shaped normal distribution and the error shrinks like 1/√N. This result, the central limit theorem, underlies most of statistics, from measurement errors to election polls. In this simulation you can see it for yourself in four different experiments. The interface is in Turkish.

<div class="app-actions">
<a class="pdf-card" href="/bilim-lab/16/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/></svg></span>
  <span class="pdf-text"><strong>Open the simulation</strong><small>Runs in the browser · Turkish interface</small></span>
</a>
</div>

<div class="app-shots single">
  <figure><img src="/bilim-lab/ekran/16.jpg" alt="A 16-row Galton board; orange pegs in the left half push balls right and blue pegs in the right half push them left. The bins below hold a narrow bell-shaped histogram with the exact distribution and the normal curve on top; on the right, ball count, mean, variance and controls" loading="lazy"><figcaption>Your own board: 16 rows with centring pegs, about 2200 balls. The distribution is narrower than the binomial: variance 1.68 (4 for the same board with p = ½)</figcaption></figure>
</div>

### What's inside

- **Galton board:** 2–40 rows of pegs and a probability p of bouncing right. Balls fall live; the exact expectation and the normal curve sit above the bins. **Clicking a peg** changes its probability (0.5 → 0.75 → 0.9 → 1 → 0 → 0.1 → 0.25), and the exact distribution is recomputed row by row from every peg's probability. Ten preset boards: classic, skewed, few rows, many rows, very skewed, towards Poisson (40 rows, p = 0.05), centring pegs, repelling pegs, one broken peg, two channels. A board can be copied and loaded with a share code.
- **Charts:** the mean bin approaching the exact mean as balls accumulate (with a ±1.96 σ/√N band) and the histogram's distance from the exact distribution falling like 1/√N.
- **Central limit theorem lab:** ten sources: uniform, exponential, die, bimodal, very skewed, Cauchy, Pareto (α = 1.5, infinite variance), log-normal, Poisson and **your own distribution, drawn with the mouse**. Histogram of means of n = 1–100 draws, normal curve, Q-Q plot; mean, standard deviation (vs σ/√n), skewness (vs γ/√n) and Kolmogorov–Smirnov distance.
- **Monte Carlo π:** random points in the unit square; the error follows the 1/√N line on a log-log chart.
- **Law of large numbers:** running averages of six parallel coin, die or Cauchy series; a poll margin-of-error calculator.
- **Poisson and real data:** the alpha particles Rutherford and Geiger counted in 2608 intervals, Bortkiewicz's deaths by horse kick and Mendel's 7324 peas; the fitted distribution, variance-to-mean ratio, chi-square and p-value. You can type in your own counts. A “Binomial → Poisson” mode shows the binomial approaching the Poisson as n grows, with Le Cam's bound.
- **Random walks:** thousands of walks of 10–10,000 steps, the normal spread of their end points with width √n, the U-shaped arcsine law for the fraction of time spent above zero, and the return probability. **Gambler's ruin:** starting money, target and win probability are adjustable; five preset games (fair, American and European roulette, a long game, the odds in your favour); the exact formula next to a 2000-game simulation.
- **Probabilities that fool intuition:** Monty Hall with 3–10 doors, the birthday problem (curve and a 10,000-room simulation), Bayes and the base rate with a grid of 1000 people, and π from Buffon's needle.
- **Confidence intervals:** the same poll is taken 100 times and intervals that miss the true proportion turn red; the exact coverage curve of the Wald and Wilson methods for every proportion.
- **Reference:** a catalogue of 13 distributions (formula, mean, variance, where they appear), a timeline from 1564 to 2011, seven common misconceptions (the gambler's fallacy, “n = 30 is always enough”, reading a confidence interval…), handy numbers.
- **Ten theory sections**, ten “try it yourself” questions, CSV and image download; all 31 tests can be rerun in the browser.

### Model

Each ball goes right at each peg independently with probability p, so its bin is binomially distributed:

$$P(k) = \binom{n}{k} p^k (1-p)^{n-k},\qquad \mu = np,\qquad \sigma^2 = np(1-p)$$

By the central limit theorem, for the mean of independent numbers with mean μ and standard deviation σ,

$$\frac{\bar X_n - \mu}{\sigma/\sqrt{n}} \;\longrightarrow\; N(0,1)$$

The Berry–Esseen inequality bounds the speed: $\sup|F_n - \Phi| \le C\rho/(\sigma^3\sqrt{n})$ with $C \le 0.4748$. The error of the Monte Carlo π estimate is $4\sqrt{\tfrac{\pi}{4}(1-\tfrac{\pi}{4})}/\sqrt{N} \approx 1.64/\sqrt{N}$, and the poll margin of error is $\pm 1.96\sqrt{p(1-p)/n}$. All experiments use a seeded random number generator.

On your own board each peg has its own probability; the chance of landing in bin k is computed exactly by passing probabilities down row by row. The Poisson distribution is $P(k)=\lambda^k e^{-\lambda}/k!$; fit is measured with the chi-square statistic $\chi^2=\sum (O_i-E_i)^2/E_i$ and its tail probability is found from the incomplete gamma function. In gambler's ruin, with $r=(1-p)/p$, the chance of reaching the target is $(1-r^i)/(1-r^N)$. The Wilson interval solves a quadratic equation for $p$; the coverage of intervals is summed exactly over all values of $k$ using binomial probabilities.

### Validation

- **Exact binomial:** for n = 12, p = ½, P(6) = 0.2255859 = 924/4096.
- **Galton board:** with 100,000 balls the mean is 6.0045 (exact 6) and the variance 3.0095 (exact 3); for n = 20, p = 0.3 they are 6.001 and 4.219 (exact 6 and 4.2).
- **Normal approximation:** at n = 12 the largest gap between the distribution functions drops from 0.1128 to 0.0024 with the continuity correction; at n = 100 it is 0.00027.
- **Speed of the CLT:** for the exponential source, against the exact Gamma distribution, the gap is 0.0667, 0.0333 and 0.0166 for n = 4, 16 and 64: it halves exactly with every factor of four; the Berry–Esseen bound at n = 16 is 0.2866.
- **σ/√n and skewness:** for the uniform source with n = 12 the standard deviation of the means is 0.0834 (theory 0.0833); for the exponential with n = 16 the skewness is 0.537 (theory 0.5).
- **Cauchy:** the probability that |mean| > 1 is 50.6% at n = 1 and 49.8% at n = 1000; the mean never narrows.
- **Monte Carlo π:** over 200 independent runs the log-log slope of the error is −0.496 (theory −0.5); the RMS error at N = 10,000 is 0.0160 (theory 0.0164).
- **Polls:** 94.8% of 5000 simulated 1000-person polls fell within the ±3.10-point margin of error.
- **Your own board:** on a 10-row board with five pegs changed by hand, the exact distribution sums to 1; a 200,000-ball simulation agrees with it by a chi-square test (p = 0.13); on a uniform board the result matches the binomial to 10⁻¹².
- **Drawn distribution:** the mean and standard deviation of 20,000 samples from a bimodal drawing differ from the exact values by less than 0.003.
- **Buffon's needle:** with 10⁶ needles the crossing rate is 0.6365 (theory 2/π = 0.6366) and the estimate of π is 3.1423.
- **Confidence intervals (exact):** at n = 20 and a true proportion of 5%, the “95%” Wald interval covers only 64%, Wilson 92.5%.
- **Chi-square:** p = 0.05000 for χ² = 3.8415 at 1 degree of freedom and χ² = 18.307 at 10 (table values).
- **Historical data:** Rutherford–Geiger λ = 3.8715, chi-square p = 0.23; Bortkiewicz λ = 0.61, p = 0.80; Mendel 2.96 : 1, p = 0.61. All three agree with the model.
- **Law of rare events:** the total variation distance between Binomial(1000, 0.003) and Poisson(3) is 0.00075 (Le Cam bound 0.009).
- **Paradoxes:** the probability of a shared birthday among 23 people is exactly 0.5073, simulated 0.5064; over 100,000 Monty Hall games switching won 0.668 and staying 0.333; in the Bayes example (1% prevalence, 99% sensitivity, 95% specificity) the chance of being ill after a positive test is 16.67%.
- **Random walks:** over 40,000 walks P(S₂₀ = 0) = 0.172 (exact 0.176); the share spending less than 10% of the time above zero is 0.206 (arcsine law 0.205).
- **Gambler's ruin:** from 10 to 20 with p = 0.49, the simulation reaches the target 0.399 of the time in 99.0 hands on average; the formulas give 0.401 and 98.7.
- **Lotteries:** the chance of matching all six in 6/60 and 6/90 draws is exactly 1/50,063,860 and 1/622,614,630.

### Simplifications

On the Galton board balls do not collide and decide independently at each peg; the bounce animation is purely visual. On a real board a ball's speed can affect its next bounce. The normal distribution function uses an approximation (error < 1.5·10⁻⁷). The poll calculation covers only random sampling error; systematic errors such as an unrepresentative sample are not modelled.

This simulation was made with the help of AI (Claude). The whole series: [Bilim Lab](/en/posts/bilim-lab/).
