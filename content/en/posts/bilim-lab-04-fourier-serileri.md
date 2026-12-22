---
title: "Bilim Lab 04 · Fourier Series: Every Closed Shape Is Made of Rotating Circles"
date: 2026-12-14T00:30:00+03:00
summary: "A chain of circles, each turning on the tip of the one before; the pen at the end redraws a heart, a star, the coastline of Türkiye or a shape you draw yourself. A second section splits square, sawtooth and triangle waves into harmonics, shows the Gibbs phenomenon and lets you listen to the harmonics."
tags: ["Bilim Lab", "Mathematics", "Fourier analysis", "Signal processing", "Simulation"]
category: "App"
math: true
lastmod: 2026-12-23T01:45:00+03:00
---

> **Update (23 December 2026):** The simulation has been expanded. Four new tools: a windowed FFT spectrum analyser (aliasing, leakage, listening), 2D Fourier image compression, the heat equation (Fourier's own problem, nine materials) and a vibrating string with its timbre. Reference tables, a second eight-part theory section and six new "Try it yourself" questions were added as well. Validation tests went from 13 to 25.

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
- **Four tools:**
  - *Spectrum analyser:* build a signal from up to five sine components plus Gaussian noise, choose the sampling rate (200 Hz–48 kHz) and number of samples, and switch between four windows (rectangular, Hann, Hamming, Blackman). Nine presets: a C major chord, telephone key "5" (770 + 1336 Hz), a 440/444 Hz beat, 900 Hz folding to 100 Hz at 1000 Hz sampling, leakage from an off-bin frequency, a −50 dB tone next to a strong one, a tone buried in noise, and amplitude modulation. Peak frequencies are interpolated; "Listen" plays the sampled signal, so aliasing is audible too.
  - *Image compression:* the 2D Fourier spectrum of a 64 × 64 image (seven presets or your own drawing). Keep the largest coefficients or only the low frequencies and rebuild the image; retained energy, rms error and PSNR update live.
  - *Heat equation:* a rod with both ends held at 0 °C. The initial temperature (six presets or your own drawing) is split into sines and each decays as $e^{-\alpha(k\pi/L)^2t}$. Nine materials from copper to glass, air and oak; the slowest-mode time $\tau_1=L^2/(\pi^2\alpha)$ and diffusion length $\sqrt{\alpha t}$ are shown.
  - *Vibrating string:* a 65 cm guitar string, plucked or struck by a hammer. Harmonic amplitudes follow $\sin(k\pi p/L)/k^2$; harmonics with a node at the plucking point are marked in red. The six guitar strings and A 440 Hz can be played.
- **Reference:** nine common series and their decay rates, Fourier transform pairs, transform properties, famous sums (Leibniz, Basel, $\pi^4/90$), a timeline from Hipparchus to JPEG, and common misconceptions.
- **Theory:** orthogonality, smoothness and coefficient decay, Gibbs and Fejér, the uncertainty principle, Nyquist sampling, the FFT, the heat equation and the timbre of a string.
- Coefficients as CSV and image export.

### Method and validation

The shape is resampled to 512 (1024 for Türkiye) points evenly spaced along its arc length, and $c_k=\frac1M\sum_n z_n e^{-2\pi i k n/M}$ is computed directly. The error from the circles left out follows exactly from Parseval's identity. Pre-release tests:

- with all coefficients the sample points are recovered to $3.8\times10^{-15}$; Parseval ratio 1.000;
- for the heart with 10 circles, ordering by size gives 2.9% rms error, ordering by frequency 3.9%;
- the analytic coefficients of all five signals match numerical integration to better than $10^{-4}$;
- the peak of the square-wave partial sum is 1.1790 at N = 101 and 401; theory gives $\frac{2}{\pi}\mathrm{Si}(\pi)=1.1790$ (Gibbs phenomenon);
- the log–log slope of rms error against N is −0.500 for the square wave and −1.500 for the triangle wave (theory −1/2 and −3/2);
- for the Türkiye coastline the rms error is 4.0%, 1.4% and 0.3% with 20, 60 and 200 circles.

Tests added in version 2:

- the fast Fourier transform agrees with the direct DFT to $2\times10^{-16}$;
- a 900 Hz sine sampled at 1000 Hz peaks at 100 Hz (aliasing);
- highest sidelobe −13.3 / −31.5 / −58.1 dB and scalloping loss −3.9 / −1.4 / −1.1 dB (rectangular / Hann / Blackman; the textbook values); two on-bin sines come out at 0.7000 and 0.3000 with every window;
- for a Gaussian pulse $\sigma_t\sigma_f=0.07958=1/(4\pi)$, the lower bound of the uncertainty principle;
- the Fourier-series solution of the heat equation agrees with a finite-difference solution to $5\times10^{-6}$; the first mode falls to exactly $1/e$ after $\tau_1$;
- for a string plucked at L/3 the analytic and numerical coefficients agree to $10^{-12}$ and the 3rd harmonic is zero;
- in 2D, Parseval ratio 1.000 and forward–inverse error $2\times10^{-15}$;
- the Fejér mean of the square wave peaks at 0.994: no Gibbs overshoot;
- $\sqrt{6\sum 1/k^2}=3.142$ (Basel) and the square wave at $x=\pi/2$ equals 1.000 (Leibniz).

### Simplifications

The shape must be a single closed curve: Anatolia and Thrace are joined at the Bosphorus and islands are left out. A hand-drawn shape is closed with a straight line. The browser's audio engine normalises the waveform, so loudness does not change with the number of harmonics. The string tool ignores stiffness (slight inharmonicity) and body resonance, and damping is a simple $k^2$ law. The heat equation is one-dimensional with no surface losses. The image tool applies one Fourier transform to the whole image, whereas JPEG uses a cosine transform with quantisation on 8 × 8 blocks.

This simulation was made with the help of AI (Claude). The whole series: [Bilim Lab](/en/posts/bilim-lab/).
