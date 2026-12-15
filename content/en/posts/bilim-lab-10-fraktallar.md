---
title: "Bilim Lab 10 · Fractals: The Geometry of Endless Detail"
date: 2026-12-16T00:45:00+03:00
summary: "Zoom a billion times into the Mandelbrot and Julia sets, follow the orbit of a point, grow the Koch curve, the Sierpinski triangle and a fractal plant with L-systems, and measure fractional dimension yourself with box counting and the ruler method."
tags: ["Bilim Lab", "Mathematics", "Fractal", "Chaos", "Simulation"]
category: "App"
math: true
---

The shorter the ruler you measure a coastline with, the longer it gets. Every leaflet of a fern is a small copy of the whole frond. Fractals are shapes whose detail never runs out as you zoom in and whose dimension is not a whole number. In this simulation you can travel through the Mandelbrot set, born from a one-line rule ($z \to z^2 + c$), grow curves and plants from simple rewriting rules, and measure the fractional dimension of each. The interface is in Turkish.

<div class="app-actions">
<a class="pdf-card" href="/bilim-lab/10/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/></svg></span>
  <span class="pdf-text"><strong>Open the simulation</strong><small>Runs in the browser · Turkish interface</small></span>
</a>
</div>

<div class="app-shots single">
  <figure><img src="/bilim-lab/ekran/10.jpg" alt="The Mandelbrot set in blue and orange, with a small Julia set for the selected c value in the top right" loading="lazy"><figcaption>The Mandelbrot set and the Julia set for the selected point</figcaption></figure>
</div>

### What's inside

- **Mandelbrot set:** zoom with the wheel, a double click, dragging or two fingers. Seahorse valley, elephant valley, a mini Mandelbrot and a spiral a billion times deep are ready-made views. The “journey” button zooms in on its own.
- **Orbit and Julia inset:** click a point to see the path $z$ takes, its fate (does it escape, or settle into a cycle, and of what period?) and the Julia set for that $c$.
- **Julia sets:** basilica, Douady rabbit, dendrite, Siegel disk and Cantor dust; move $c$ with sliders and the boundary dimension is measured live.
- **Seven L-systems:** Koch curve, Koch snowflake, Sierpinski triangle, dragon curve, Hilbert curve, Lévy C curve and a fractal plant. Change the generation and turning angle and watch the drawing step by step.
- **Charts:** segment count per generation, the log–log line of box counting or the ruler method, and the Feigenbaum bifurcation diagram on the real axis.
- CSV and PNG downloads, a theory section and five “try it yourself” questions.

### Method and validation

The escape count is smoothed (bailout $|z|^2 > 256$). The dimension of curves is measured with Richardson's ruler method ($L(r) \propto r^{1-D}$); that of Julia boundaries and the plant with box counting ($N(\varepsilon) \propto \varepsilon^{-D}$).

- **Koch curve:** measured $D = 1.263$, exact $\log 4/\log 3 = 1.262$. At an 80° angle the measurement gives 1.644 and the formula $\log 4/\log(2+2\cos\theta)$ gives 1.625.
- **Sierpinski triangle:** 1.564 (exact 1.585). **Basilica Julia set:** 1.255 (published value 1.2684). As a check, a circle gives 1.019.
- **Area of the Mandelbrot set:** 1.5080 by grid counting; the best published estimate is 1.50659.
- **Feigenbaum constant:** superstable points are found with Newton's method; successive ratios converge to 4.6691 (exact 4.6692). Chaos begins at −1.401155.

### Simplifications

Arithmetic is 64-bit floating point, so the picture breaks down beyond about $10^{13}$ magnification. Measured dimensions can differ from exact values by a few percent because of finite generations and finite resolution. The plant's branching rule is not a model of a real plant, only an example of self-similarity.

This simulation was made with the help of AI (Claude). The whole series: [Bilim Lab](/en/posts/bilim-lab/).
