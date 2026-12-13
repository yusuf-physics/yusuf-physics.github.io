---
title: "Bilim Lab 04 · Fourier Series: Every Closed Shape Is Made of Rotating Circles"
date: 2026-12-14T00:30:00+03:00
summary: "A chain of circles, each turning on the tip of the one before; the pen at the end redraws a heart, a star, the coastline of Türkiye or a shape you draw yourself. A second section splits square, sawtooth and triangle waves into harmonics, shows the Gibbs phenomenon and lets you listen to the harmonics."
tags: ["Bilim Lab", "Mathematics", "Fourier analysis", "Signal processing", "Simulation"]
category: "App"
math: true
---

Write a point moving around a closed curve as a complex number $z(t)$, and the curve splits into a sum of arrows turning at different speeds: $z(t)=\sum_k c_k\,e^{2\pi i k t}$. Each $c_k$ is a circle with radius $|c_k|$, starting angle $\arg c_k$ and $k$ turns per cycle. In this simulation those circles really do turn on each other's tips, and the pen at the end draws the shape. The interface is in Turkish.

<div class="app-actions">
<a class="pdf-card" href="/bilim-lab/04/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/></svg></span>
  <span class="pdf-text"><strong>Open the simulation</strong><small>Runs in the browser · Turkish interface</small></span>
</a>
</div>

<div class="app-shots single">
  <figure><img src="/bilim-lab/ekran/04.jpg" alt="60 epicycles drawing the coastline of Türkiye" loading="lazy"><figcaption>Türkiye with 60 circles: rms distance to the shape 1.35%</figcaption></figure>
</div>

### What's inside

- **Epicycle drawing:** a heart, Türkiye (Natural Earth borders), a star, a square, a three-petal rose and a figure eight. The rose is drawn exactly with only two circles.
- **Draw your own:** sketch a closed shape with the mouse or a finger; its discrete Fourier transform is computed and the chain redraws it.
- **Controls:** number of circles, period, ordering by size or by speed, show circles and the original shape.
- **Charts:** the $|c_k|$ spectrum (log scale), error against number of circles (log–log) and the $x(t)$, $y(t)$ components.
- **Signal decomposition:** square, sawtooth, triangle, half-wave rectified and pulse train. Partial sums, individual harmonics, amplitude bars and the Gibbs overshoot. A "Listen" button plays the same harmonics as a 220 Hz tone.
- Coefficients as CSV and image export.

### Method and validation

The shape is resampled to 512 (1024 for Türkiye) points evenly spaced along its arc length, and $c_k=\frac1M\sum_n z_n e^{-2\pi i k n/M}$ is computed directly. The error from the circles left out follows exactly from Parseval's identity. Pre-release tests:

- with all coefficients the sample points are recovered to $3.8\times10^{-15}$; Parseval ratio 1.000;
- for the heart with 10 circles, ordering by size gives 2.9% rms error, ordering by frequency 3.9%;
- the analytic coefficients of all five signals match numerical integration to better than $10^{-4}$;
- the peak of the square-wave partial sum is 1.1790 at N = 101 and 401; theory gives $\frac{2}{\pi}\mathrm{Si}(\pi)=1.1790$ (Gibbs phenomenon);
- the log–log slope of rms error against N is −0.500 for the square wave and −1.500 for the triangle wave (theory −1/2 and −3/2);
- for the Türkiye coastline the rms error is 4.0%, 1.4% and 0.3% with 20, 60 and 200 circles.

### Simplifications

The shape must be a single closed curve: Anatolia and Thrace are joined at the Bosphorus and islands are left out. A hand-drawn shape is closed with a straight line. The browser's audio engine normalises the waveform, so loudness does not change with the number of harmonics.

This simulation was made with the help of AI (Claude). The whole series: [Bilim Lab](/en/posts/bilim-lab/).
