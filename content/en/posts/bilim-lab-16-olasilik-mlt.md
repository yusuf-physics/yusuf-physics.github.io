---
title: "Bilim Lab 16 · Probability and the Central Limit Theorem: A Bell Curve Out of Chance"
date: 2026-12-18T00:50:00+03:00
summary: "Balls fill the bins of a Galton board while the binomial distribution and the normal curve line up on top. Sample means from six different sources, π from random darts, the law of large numbers with coin flips, and the margin of error of polls; plus the Cauchy case where the theorem fails."
tags: ["Bilim Lab", "Mathematics", "Probability", "Simulation"]
category: "App"
math: true
---

No one can say which bin a single ball on a Galton board will land in, or what a single die will show. But the sum of thousands of balls or dice is remarkably predictable: whatever the source, averages follow the bell-shaped normal distribution and the error shrinks like 1/√N. This result, the central limit theorem, underlies most of statistics, from measurement errors to election polls. In this simulation you can see it for yourself in four different experiments. The interface is in Turkish.

<div class="app-actions">
<a class="pdf-card" href="/bilim-lab/16/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/></svg></span>
  <span class="pdf-text"><strong>Open the simulation</strong><small>Runs in the browser · Turkish interface</small></span>
</a>
</div>

<div class="app-shots single">
  <figure><img src="/bilim-lab/ekran/16.jpg" alt="A Galton board with 24 rows of pegs; purple balls bounce down off the pegs, the 25 bins below hold a bell-shaped histogram with the exact binomial expectation as black marks and the normal curve in orange; on the right, ball count, mean, variance and control sliders" loading="lazy"><figcaption>A 24-row board, p = 0.5, about 2200 balls: mean bin 12.07 (exact 12), variance 5.87 (exact 6)</figcaption></figure>
</div>

### What's inside

- **Galton board:** 2–24 rows of pegs and an adjustable probability p of bouncing right. Balls fall live; the exact binomial expectation and the normal curve sit above the bins. Mean and variance are compared with np and np(1−p). Five preset boards: classic, skewed, few rows, many rows, very skewed.
- **Charts:** the mean bin approaching np as balls accumulate (with a ±1.96 σ/√N band) and the histogram's distance from the binomial falling like 1/√N.
- **Central limit theorem lab:** means of n = 1–100 draws from uniform, exponential, die, bimodal, very skewed and Cauchy sources. Histogram, normal curve, Q-Q plot; mean, standard deviation (vs σ/√n), skewness (vs γ/√n) and Kolmogorov–Smirnov distance.
- **Monte Carlo π:** random points in the unit square; the error follows the 1/√N line on a log-log chart.
- **Law of large numbers:** running averages of six parallel coin, die or Cauchy series; a poll margin-of-error calculator.
- CSV and image download; the tests can be rerun in the browser.

### Model

Each ball goes right at each peg independently with probability p, so its bin is binomially distributed:

$$P(k) = \binom{n}{k} p^k (1-p)^{n-k},\qquad \mu = np,\qquad \sigma^2 = np(1-p)$$

By the central limit theorem, for the mean of independent numbers with mean μ and standard deviation σ,

$$\frac{\bar X_n - \mu}{\sigma/\sqrt{n}} \;\longrightarrow\; N(0,1)$$

The Berry–Esseen inequality bounds the speed: $\sup|F_n - \Phi| \le C\rho/(\sigma^3\sqrt{n})$ with $C \le 0.4748$. The error of the Monte Carlo π estimate is $4\sqrt{\tfrac{\pi}{4}(1-\tfrac{\pi}{4})}/\sqrt{N} \approx 1.64/\sqrt{N}$, and the poll margin of error is $\pm 1.96\sqrt{p(1-p)/n}$. All experiments use a seeded random number generator.

### Validation

- **Exact binomial:** for n = 12, p = ½, P(6) = 0.2255859 = 924/4096.
- **Galton board:** with 100,000 balls the mean is 6.0045 (exact 6) and the variance 3.0095 (exact 3); for n = 20, p = 0.3 they are 6.001 and 4.219 (exact 6 and 4.2).
- **Normal approximation:** at n = 12 the largest gap between the distribution functions drops from 0.1128 to 0.0024 with the continuity correction; at n = 100 it is 0.00027.
- **Speed of the CLT:** for the exponential source, against the exact Gamma distribution, the gap is 0.0667, 0.0333 and 0.0166 for n = 4, 16 and 64: it halves exactly with every factor of four; the Berry–Esseen bound at n = 16 is 0.2866.
- **σ/√n and skewness:** for the uniform source with n = 12 the standard deviation of the means is 0.0834 (theory 0.0833); for the exponential with n = 16 the skewness is 0.537 (theory 0.5).
- **Cauchy:** the probability that |mean| > 1 is 50.6% at n = 1 and 49.8% at n = 1000; the mean never narrows.
- **Monte Carlo π:** over 200 independent runs the log-log slope of the error is −0.496 (theory −0.5); the RMS error at N = 10,000 is 0.0160 (theory 0.0164).
- **Polls:** 94.8% of 5000 simulated 1000-person polls fell within the ±3.10-point margin of error.

### Simplifications

On the Galton board balls do not collide and decide independently at each peg; the bounce animation is purely visual. On a real board a ball's speed can affect its next bounce. The normal distribution function uses an approximation (error < 1.5·10⁻⁷). The poll calculation covers only random sampling error; systematic errors such as an unrepresentative sample are not modelled.

This simulation was made with the help of AI (Claude). The whole series: [Bilim Lab](/en/posts/bilim-lab/).
