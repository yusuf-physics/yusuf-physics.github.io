---
title: "Bilim Lab 47 · Prime Numbers: Random One by One, Lawful in Bulk"
date: 2026-12-25T01:40:00+03:00
summary: "Primes sieved up to ten million: the sieve of Eratosthenes, Ulam and Sacks spirals, the polar plot and Gaussian integers. π(x) against li(x) and R(x), prime gaps, Chebyshev's bias. The prime staircase rebuilt from 1000 zeta zeros with Riemann's explicit formula, Fermat and Miller–Rabin tests, Pollard rho factoring, a toy RSA, Goldbach's comet and twin primes. Checked with 21 tests."
tags: ["Bilim Lab", "Mathematics", "Number theory", "Simulation"]
category: "App"
math: true
---

Primes are the numbers whose only divisors are 1 and themselves; every whole number is a product of them. One by one they look irregular: no simple formula tells you where the next one is. Counted by the million, though, they obey surprisingly precise laws: a number near x is prime with probability about 1/ln x, primes spread evenly over the allowed residue classes, and every deviation is explained by waves coming from the zeros of the Riemann zeta function. In this lab you can sieve out primes, arrange them on spirals, count and predict them, rebuild them from Riemann's formula, factor large numbers, and generate an RSA key and try to break it. The interface is in Turkish.

<div class="app-actions">
<a class="pdf-card" href="/bilim-lab/47/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/></svg></span>
  <span class="pdf-text"><strong>Open the simulation</strong><small>Runs in the browser · Turkish interface</small></span>
</a>
</div>

<div class="app-shots single">
  <figure><img src="/bilim-lab/ekran/47.jpg" alt="The Ulam spiral: 40,000 numbers arranged in a spiral from the centre, primes as purple dots with clear diagonal lines. The side panel shows 4203 primes, a prime density of 10.51 percent and the factoring box" loading="lazy"><figcaption>The Ulam spiral (1963): primes cluster on diagonals that correspond to certain quadratic polynomials</figcaption></figure>
</div>

### What is in it

- **Number field:** a grid (adjustable column count: with 6 or 30 columns the primes sit in only a few columns), the Ulam spiral, the Sacks spiral, the polar plot (44- and 280-armed spirals) and Gaussian integers. Highlights: primes, twin primes, 4k+1 versus 4k+3, Euler's polynomial n² + n + 41, multiples of the selected number and the number of divisors. The sieve of Eratosthenes can be played step by step.
- **Number info:** hover to see the factorisation; click for the divisor count, σ(n), φ(n), μ(n), perfect, abundant or deficient, previous and next prime, sum of two squares.
- **Factoriser:** numbers up to 80 digits (forms like 2^67-1 also work), with Miller–Rabin and Pollard rho; Cole's 2⁶⁷ − 1 and Euler's 2³² + 1.
- **"Prime or not?" game:** two-, three- and four-digit numbers, with divisibility hints.
- **Charts:** π(x) against x/ln x, li(x) and R(x); gaps between consecutive primes and record gaps; Chebyshev's race.
- **Tools:** Riemann's explicit formula (ψ(x) and π(x) from 0 to 1000 zeta zeros); Fermat and Miller–Rabin tests, Carmichael numbers and pseudoprimes up to 10⁵; a race between trial division and Pollard rho; a 32–1024-bit toy RSA with a break attempt; Goldbach's comet with Hardy–Littlewood curves, twin prime counts and Brun's sum; races mod 3, 4 and 10 and a table of record gaps.
- **Reference:** π(10ⁿ) to 10²⁴ with the errors of li and R; divisibility rules; Mersenne primes; prime families and records; history; common misconceptions. Eleven theory sections, 9 "try it yourself" questions, a share code, CSV and image download.

### Model

When the page opens, a sieve of Eratosthenes over the odd numbers runs up to 10⁷ (about 0.1 s). The approximations of the Prime Number Theorem are the logarithmic integral and Riemann's R function:

$$\pi(x)\sim\frac{x}{\ln x},\qquad \mathrm{li}(x)=\int_0^x\frac{dt}{\ln t},\qquad R(x)=\sum_{n\ge1}\frac{\mu(n)}{n}\,\mathrm{li}\!\left(x^{1/n}\right).$$

li is computed with Ramanujan's series and R with the Gram series. The Riemann–von Mangoldt explicit formula uses the first 1000 zeta zeros (precomputed with mpmath to 6 decimals):

$$\psi(x)=x-\sum_{\rho}\frac{x^{\rho}}{\rho}-\ln 2\pi-\tfrac12\ln\!\left(1-x^{-2}\right),\qquad \rho=\tfrac12+i\gamma.$$

Large numbers use JavaScript BigInt. Miller–Rabin with the first 13 prime bases is deterministic up to 3.3 × 10²⁴ and probabilistic with 20 random bases above. Factors come from trial division and Brent's version of Pollard rho. RSA uses $c=m^e \bmod n$, $m=c^d \bmod n$, $ed\equiv1 \pmod{(p-1)(q-1)}$.

### Validation

- **Prime counting:** π(10ᵏ) for k = 1…7 matches OEIS A006880 (π(10⁷) = 664,579); li(10⁶) = 78,627.549; R(10⁶) = 78,527.40; ζ(2) = π²/6 to ten digits.
- **Explicit formula:** with 1000 zeros ψ(100.5) = 94.17 (94.05 from the primes); π(1000.5) = 167.99 (true value 168).
- **Tests and factors:** 3,215,031,751 passes Miller–Rabin for bases 2, 3, 5 and 7 and is caught by base 11 (Jaeschke 1993); 561 fools Fermat; Lucas–Lehmer finds the 12 Mersenne primes with p ≤ 127; 2⁶⁷ − 1 = 193,707,721 · 761,838,257,287 (Cole 1903); 2³² + 1 = 641 · 6,700,417 (Euler); a 256-bit RSA round trip.
- **Distribution:** g(100) = 6 and g(1000) = 28 Goldbach partitions; 8169 twin pairs below 10⁶ (OEIS A007508); the largest gap below 10⁶ is 114, after 492,113 (A002386); primes 4k+1 first take the lead at 26,861 (Leech 1957); n² + n + 41 is first composite at n = 40; Mertens' constants 0.26151 and 0.56145; Dirichlet: shares of last digits 1, 3, 7, 9 up to 10⁷ are 24.98–25.01%; every prime 4k+1 below 10⁵ is a sum of two squares. All 21 tests can also be run from inside the page.

Sources: [OEIS A006880](https://oeis.org/A006880), [LMFDB zeta zeros](https://www.lmfdb.org/zeros/zeta/), [GIMPS: the 2¹³⁶²⁷⁹⁸⁴¹ − 1 announcement](https://www.mersenne.org/primes/press/M136279841.html), [The Prime Pages](https://t5k.org/).

### Simplifications

The sieve stops at 10⁷; larger values of π(x) come from published tables. Above 3.3 × 10²⁴ primality results are probabilistic (error probability below 4⁻²⁰). Pollard rho gives up after about 3 million steps, so numbers longer than 40 digits with two large prime factors may not be split. The explicit formula is limited to 1000 zeros, so the steps are sharp only for x below about 2000. The toy RSA has no padding, uses non-cryptographic random numbers and keys of at most 1024 bits: it must not be used for real secrets.

This simulation was prepared with the help of AI (Claude). The whole series: [Bilim Lab](/en/posts/bilim-lab/).
