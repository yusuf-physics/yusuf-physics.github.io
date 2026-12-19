---
title: "Bilim Lab 32 · Map Projections: The Price of Flattening a Sphere"
date: 2026-12-20T02:00:00+03:00
summary: "A sphere cannot be flattened without tearing or stretching; every world map sacrifices angles, areas or distances. Switch between fifteen projections, see the distortion in colour, drag Greenland to the equator and find out why a plane curves north."
tags: ["Bilim Lab", "Geography", "Cartography", "Simulation"]
category: "App"
math: true
---

You cannot spread an orange peel flat on a table without tearing or stretching it, and the Earth is no different: in 1827 Gauss proved that no part of a sphere can be flattened while keeping both its angles and its areas. So every world map is a choice. Mercator keeps angles and inflates areas; Gall–Peters keeps areas and squashes shapes; Robinson and the Winkel tripel distort both a little. In this simulation you can switch between fifteen projections, rotate the globe, see the distortion in colour, and drag countries around to compare their true sizes. The interface is in Turkish.

<div class="app-actions">
<a class="pdf-card" href="/bilim-lab/32/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/></svg></span>
  <span class="pdf-text"><strong>Open the simulation</strong><small>Runs in the browser · Turkish interface</small></span>
</a>
</div>

<div class="app-shots single">
  <figure><img src="/bilim-lab/ekran/32.jpg" alt="A Mercator world map: Greenland in orange in the north looks as big as Africa; a copy of the same Greenland moved to the equator is a small red patch west of Africa on the coast of Brazil; the side column says the copy appears 1.02 times its size and the original 16.5 times" loading="lazy"><figcaption>On Mercator, Greenland (orange) looks as large as Africa. Moved to the equator (red) it shrinks to its true size: 16.5 times at home, 1.02 at the equator</figcaption></figure>
</div>

### What's inside

- **15 projections:** Mercator, equirectangular, Miller, Lambert cylindrical equal-area, Gall–Peters, sinusoidal, Mollweide, Robinson, Equal Earth, Winkel tripel, azimuthal equidistant, Lambert azimuthal equal-area, stereographic, gnomonic and orthographic.
- **Rotation:** drag the map or use the sliders to change the central longitude, central latitude and axis; oblique and transverse aspects of every projection (for example the transverse Mercator behind UTM).
- **Distortion:** Tissot circles (equal circles on the globe as they appear on the map), heat maps of area and angular distortion; under the cursor the north–south and east–west scales, the area factor and the maximum angular distortion.
- **True size:** click any country and drag it elsewhere on the globe. Its area and shape on the sphere stay the same; you see how its size on the map changes.
- **Routes:** the great circle (shortest path) and the rhumb line (constant compass bearing) between two points, with distances and bearings.
- **Three charts:** scales along the central meridian; the average angular and area distortion of every projection over the globe (Goldberg–Gott measures); the apparent size of the selected country against latitude.
- **True sizes table:** large countries and Africa, their true areas and how many times larger they appear on the selected map.
- Ready-made scenarios, CSV and image download.

### Model

Each projection is written in closed form for the unit sphere; Mercator and Mollweide, for example:

$$x = \lambda,\quad y = \ln\tan\left(\frac{\pi}{4} + \frac{\varphi}{2}\right);\qquad x = \frac{2\sqrt2}{\pi}\lambda\cos\theta,\quad y = \sqrt2\sin\theta,\quad 2\theta + \sin 2\theta = \pi\sin\varphi$$

Distortion at a point comes from numerical derivatives of the projection:

$$h = \left|\frac{\partial(x,y)}{\partial\varphi}\right|,\quad k = \frac{1}{\cos\varphi}\left|\frac{\partial(x,y)}{\partial\lambda}\right|,\quad s = ab,\quad \sin\frac{\omega}{2} = \frac{a-b}{a+b}$$

The map is painted by inverting the projection for each pixel and looking it up in a 0.2° country mask; coastlines, routes and Tissot circles are drawn as vectors. Country borders are Natural Earth's 1:110 million data.

### Validation

- **Against PROJ:** all 15 projections agree with the PROJ 9.8 library at the same points to 10⁻⁹ (2.5·10⁻⁷ for Robinson, from interpolating its table). An azimuthal equidistant map centred on Istanbul and a transverse Mercator also match PROJ.
- **Inverse:** forward-then-inverse error below 10⁻¹¹ at 6000 random points (by Newton's method for the Winkel tripel).
- **Angles and areas:** zero angular distortion on Mercator and stereographic, area factor 1 on the six equal-area projections (to within 10⁻⁶). On Mercator at 60° the scale is 2 and the area 4.
- **Global distortion measures:** the angular (I) and area (A) distortion of eight projections match the table of Goldberg and Gott (2007) to two digits; for example Winkel tripel 0.49 / 0.22, Mollweide 0.77 / 0 (table: 0.76 / 0).
- **Distances:** Istanbul–New York great circle 8069.80 km, Istanbul–Tokyo 8944.49 km, the same as PROJ on the same sphere. The rhumb line is 8660.76 km; the formula and summing the path in 20,000 pieces agree.
- **Areas:** Türkiye 795,136, Greenland 2,186,624, Russia 16,926,386 km², identical to PROJ's areas for the same polygons.
- **Greenland and Africa:** Africa is really 13.7 times larger; on Mercator it looks 0.93 times the size of Greenland.

### Simplifications

The Earth is taken as a sphere; in reality it is an ellipsoid flattened at the poles and distances can differ by about 0.5% (Istanbul–New York is 8090 km on the WGS84 ellipsoid). Borders are coarse: there are no small islands and areas can differ from official figures by 1–2%. Lakes count as land, except the Caspian Sea. Conic and interrupted projections are not included.

This simulation was made with the help of AI (Claude). The full series: [Bilim Lab](/en/posts/bilim-lab/).
