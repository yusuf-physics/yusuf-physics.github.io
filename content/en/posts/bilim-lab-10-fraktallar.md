---
title: "Bilim Lab 10 · Fractals: The Geometry of Endless Detail"
date: 2026-12-16T00:45:00+03:00
lastmod: 2026-12-27T02:50:00+03:00
summary: "Six fractal generators: the Mandelbrot set and its relatives, Julia sets, Newton basins, the chaos game and IFS, L-systems with your own rules, and the bifurcation diagram. Measure a coastline with dividers, catch the Feigenbaum constant, draw the period map, and measure fractional dimension live on every image. Checked by 26 tests."
tags: ["Bilim Lab", "Mathematics", "Fractal", "Chaos", "Simulation"]
category: "App"
math: true
---

> **Update (27 December 2026):** The simulation has been extended. The number of generators grew from 3 to 6: the Mandelbrot view gained the z³, z⁴, burning ship and tricorn formulas, and Newton basins (drag the roots, double-click to add one), the chaos game with ten IFS fractals (drag the vertices, change the ratio and the selection rule), L-systems where you write your own axiom and rules, and a bifurcation diagram you can zoom by dragging were added. The number of presets grew from 17 to 51. There are five new tools: the coastline paradox (divider method), similarity dimension and the Moran equation, infinite perimeter (snowflake, carpet, Menger sponge), a Feigenbaum calculator and a period map. Box counting now runs live on every image. Layers, an event log, a share code, undo, a dimension catalogue, a timeline and common misconceptions were also added. The validation tests grew from 14 to 26.

The shorter the ruler you measure a coastline with, the longer it gets. Every leaflet of a fern is a small copy of the whole frond. Fractals are shapes whose detail never runs out as you zoom in and whose dimension is not a whole number. In this simulation you can travel through the Mandelbrot set, born from a one-line rule ($z \to z^2 + c$), grow curves and plants from simple rewriting rules, and measure the fractional dimension of each. The interface is in Turkish.

<div class="app-actions">
<a class="pdf-card" href="/bilim-lab/10/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/></svg></span>
  <span class="pdf-text"><strong>Open the simulation</strong><small>Runs in the browser · Turkish interface</small></span>
</a>
</div>

<div class="app-shots single">
  <figure><img src="/bilim-lab/ekran/10.jpg" alt="The seahorse valley of the Mandelbrot set: orange and blue curling spirals; top right, the Julia set of the selected point; on the right, the dimension and selected-point panel" loading="lazy"><figcaption>Seahorse valley at 283× zoom, the on-screen box dimension of the boundary and the Julia set of the selected point</figcaption></figure>
</div>

### What's inside

**Six generators**

- **Mandelbrot and relatives:** $z^2+c$ plus $z^3+c$, $z^4+c$, the burning ship and the tricorn. Drag, zoom with the wheel or two fingers, move with the arrow keys. Click a point: its orbit is drawn, the period of the attracting cycle is found, and the Julia set of that $c$ appears in the top-right corner. Eleven presets, including the seahorse and elephant valleys, a mini Mandelbrot, the period-3 bulb, a spiral a billion times deep and the masts of the burning ship.
- **Julia sets:** pick $c$ by clicking or dragging on the small Mandelbrot map; watch the Julia set shatter into dust as soon as $c$ leaves the set. $c$ can also rotate by itself. Presets: basilica, Douady rabbit, dendrite, Siegel disc, San Marco and Cantor dust.
- **Newton basins:** drag the roots of a polynomial, double-click an empty spot to add one (up to 8). Colour shows which root is reached, brightness how many steps it takes. A relaxation factor $a$ lets you break the method.
- **IFS and the chaos game:** the chaos game for a triangle, square, pentagon and hexagon; drag vertices, add new ones, change the ratio and rules such as “the same vertex may not be chosen twice in a row”. Also the Barnsley fern, Sierpinski carpet, Vicsek fractal, Heighway dragon, Lévy C curve, a tree and a snow crystal.
- **L-systems:** eleven presets (including Gosper, Peano, the quadratic Koch island and a bush). Write the axiom, the rules and the drawing letters yourself; change the generation, angle and starting direction, and slow the drawing down to watch it.
- **Bifurcation diagram:** the real axis of $x \to x^2+c$. Drag to select a range and zoom into it; click a column to see its orbit and jump to the Julia set of that $c$. Superstable points are marked.

**Measured on every image:** box counting on the boundary pixels on screen (or on the IFS points and L-system segments), the log–log line and the dimension. Beside it: the orbit chart, the escape-time distribution, basin shares, map usage or segments per generation.

**Five tools**

- **Coastline paradox:** measure the Koch curve, a random Koch coast, a fractional Brownian coast (with adjustable Hurst exponent $H$), a circle and the quadratic Koch curve with dividers; $D = 1 - \text{slope}$ of $L(r)$.
- **Similarity dimension:** $N$ copies at scale $1/s$: $D = \log N/\log s$; the Moran equation $\sum r_i^D = 1$ for unequal ratios.
- **Infinite perimeter:** the Koch snowflake's perimeter diverges while its area settles at 8/5 of the first triangle; the Sierpinski carpet's area goes to zero; the Menger sponge's volume goes to zero and its surface to infinity. Generation-by-generation tables.
- **Feigenbaum:** find the superstable points $c_k$ with Newton's method and watch the ratios converge to 4.6692 and $c_\infty$ to −1.401155.
- **Period map:** colour every bulb of the Mandelbrot set by the period of its attracting cycle; measure the area of the set by counting pixels.

Also: a dimension catalogue (17 fractals from Cantor dust to the Menger sponge; click a row to open it in the simulation), fractals in nature (coastlines, lungs, broccoli), a timeline from 1872, common misconceptions, layers, an event log, undo, a share code, CSV and PNG download, and eight “Try it yourself” questions.

### Method and validation

Escape counts are smoothed. The period of the attracting cycle is found by warming the orbit up for a long time and then looking for a return. Newton basins use $z \leftarrow z - a\,f/f'$ with $f'/f = \sum 1/(z-r_i)$. Curve dimensions are measured with Richardson's divider method ($L(r) \propto r^{1-D}$); Julia boundaries, IFS fractals and plants with box counting ($N(\varepsilon) \propto \varepsilon^{-D}$). All 26 tests pass:

- **Koch curve:** 1.263 (exact $\log 4/\log 3 = 1.262$); at 30° and 80° the formula $\log 4/\log(2+2\cos\theta)$ gives 1.053 and 1.625, measured 1.053 and 1.644. Sierpinski triangle 1.564 (1.585).
- **Snowflake area:** 0.69280 at generation 12; exact $\tfrac{8}{5}\cdot\tfrac{\sqrt3}{4} = 0.69282$.
- **Basilica Julia set:** box counting 1.255 (published 1.26835). Area of the Mandelbrot set by grid counting 1.5080 (best estimate 1.50659).
- **Periods:** main cardioid 1, disc 2, two bulbs 3; the centre of the Douady rabbit by Newton's method $-0.122561 + 0.744862i$.
- **Newton basins:** for $z^3-1$, each of the three basins covers 33.3% of the disc $|z|<2$.
- **Moran equation** 1.357019; **chaos game** on a triangle 1.600 (exact 1.585); IFS Sierpinski carpet 1.895 (1.893); square with a rule 1.618 (the golden ratio, $\log \varphi$ growth).
- **Fractional Brownian graph:** 1.452 for $H = 0.5$ and 1.162 for $H = 0.8$ (expected $2-H$: 1.5 and 1.2).
- **Feigenbaum:** ratios converge to 4.6691 and the onset of chaos to −1.401155; the link to the logistic map $r = 2.9900$ holds. The $z^3+c$ set is symmetric at 400 of 400 points.

### Sources

- B. B. Mandelbrot, [“How long is the coast of Britain?”](https://doi.org/10.1126/science.156.3775.636), *Science* 156, 636 (1967); *The Fractal Geometry of Nature* (1982).
- K. Falconer, *Fractal Geometry: Mathematical Foundations and Applications* (2014). H.-O. Peitgen, H. Jürgens, D. Saupe, *Chaos and Fractals* (2004).
- M. F. Barnsley, *Fractals Everywhere* (1988). J. E. Hutchinson, [“Fractals and self-similarity”](https://doi.org/10.1512/iumj.1981.30.30055), *Indiana Univ. Math. J.* 30, 713 (1981).
- P. Prusinkiewicz, A. Lindenmayer, [*The Algorithmic Beauty of Plants*](http://algorithmicbotany.org/papers/#abop) (1990).
- M. Shishikura, [“The Hausdorff dimension of the boundary of the Mandelbrot set and Julia sets”](https://doi.org/10.2307/120987), *Ann. Math.* 147, 225 (1998).
- M. J. Feigenbaum, [“Quantitative universality for a class of nonlinear transformations”](https://doi.org/10.1007/BF01020332), *J. Stat. Phys.* 19, 25 (1978).

### Simplifications

Arithmetic is 64-bit floating point, so the picture breaks down beyond about $10^{13}$ magnification. The dimension measured on screen is an estimate limited by the screen resolution: it changes as you zoom and as the image changes. When the chaos game has a selection rule, the dimension is found numerically, not from an exact formula. Measured dimensions can differ from exact values by a few percent because of finite generations and finite resolution. The plant's branching rule is not a model of a real plant, only an example of self-similarity.

This simulation was made with the help of AI (Claude). The whole series: [Bilim Lab](/en/posts/bilim-lab/).
