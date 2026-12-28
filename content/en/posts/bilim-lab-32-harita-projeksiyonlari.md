---
title: "Bilim Lab 32 · Map Projections: The Price of Flattening a Sphere"
date: 2026-12-20T02:00:00+03:00
lastmod: 2026-12-29T01:50:00+03:00
summary: "A sphere cannot be flattened without tearing or stretching; every world map sacrifices angles, areas or distances. Twenty-five projections including conics, polygons you draw on the map with their true areas, the best conic for Türkiye, UTM and ellipsoidal calculations, side-by-side comparison and a guessing game. Drag Greenland to the equator and find out why a plane curves north. Compared with PROJ and checked with 18 tests."
tags: ["Bilim Lab", "Geography", "Cartography", "Simulation"]
category: "App"
math: true
---

> **Update (29 December 2026):** The simulation has been extended. Ten new projections (Lambert conformal conic, Albers equal-area conic, equidistant conic, Bonne, Eckert IV, Natural Earth, Kavrayskiy VII, Hammer, Aitoff, Van der Grinten), pins for measuring paths and polygons on the map, a 46-city catalogue, nine new scenarios, five tools (side-by-side comparison, conic tuning, a guessing game, UTM and ellipsoidal distance, a calculator), a reference section, an event log, undo and a share code. The tests went from 13 to 18.

You cannot spread an orange peel flat on a table without tearing or stretching it, and the Earth is no different: in 1827 Gauss proved that no part of a sphere can be flattened while keeping both its angles and its areas. So every world map is a choice. Mercator keeps angles and inflates areas; Gall–Peters keeps areas and squashes shapes; Robinson and the Winkel tripel distort both a little. In this simulation you can switch between twenty-five projections, rotate the globe, see the distortion in colour, and drag countries around to compare their true sizes. The interface is in Turkish.

<div class="app-actions">
<a class="pdf-card" href="/bilim-lab/32/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/></svg></span>
  <span class="pdf-text"><strong>Open the simulation</strong><small>Runs in the browser · Turkish interface</small></span>
</a>
</div>

<div class="app-shots single">
  <figure><img src="/bilim-lab/ekran/32.jpg" alt="Heart-shaped world map in the Bonne projection: angular distortion in shades of purple darkening towards the edges; Tissot circles round in the middle and long ellipses at the edges; Greenland in orange in the north; the side column shows Greenland appearing 1.000 times its size, the central longitude and settings" loading="lazy"><figcaption>Bonne projection: areas are correct everywhere (Greenland × 1.000), but angles distort quickly towards the edges</figcaption></figure>
</div>

### What's inside

- **25 projections in four families:** cylindrical (Mercator, equirectangular, Miller, Lambert cylindrical equal-area, Gall–Peters); pseudocylindrical and compromise (sinusoidal, Mollweide, Robinson, Equal Earth, Winkel tripel, Eckert IV, Natural Earth, Kavrayskiy VII); conic (Lambert conformal, Albers equal-area, equidistant conic, Bonne); azimuthal and others (azimuthal equidistant, Lambert azimuthal, stereographic, gnomonic, orthographic, Hammer, Aitoff, Van der Grinten).
- **Rotation and conics:** central longitude, central latitude and axis angle; two standard-parallel sliders for the conic projections. Oblique and transverse aspects of every projection (for example the transverse Mercator behind UTM).
- **Distortion:** Tissot circles, heat maps of area and angular distortion; north–south and east–west scales, area factor and maximum angular distortion under the cursor.
- **True size:** click a country and drag it elsewhere on the globe; its area and shape on the sphere stay the same while its size on the map changes.
- **Pins and measurement:** put as many pins on the map as you like, drag or delete them. Two pins make a path (great-circle length), three or more a polygon: its true area on the sphere, the area it appears to have on the map and how many Türkiyes it holds. The distortion and UTM coordinate of the selected pin.
- **Routes:** great circle and rhumb line; drag the end points on the map or pick them from a 46-city catalogue (15 in Türkiye).
- **19 scenarios:** Greenland and Africa, the Istanbul–New York flight, gnomonic, transverse Mercator, a Lambert conic for Türkiye, the US Albers map, the European statistical map (LAEA), the UN emblem, the heart-shaped Bonne, Van der Grinten, the true area of the Bermuda Triangle, the New York–Tokyo polar route and more.
- **Five tools:** **side by side** comparison of two projections with the same centre and Tissot circles; **conic tuning** that finds the best standard parallels for a country's latitude band (Türkiye, USA, Europe, Russia, China, Argentina); a **guessing game** that hides the projection's name; **UTM and distance** giving the UTM and Turkish 3° TM coordinates of a point and the ellipsoidal distance between two cities; a **calculator** for map scale, Mercator enlargement, distortion at a point and great circles.
- **Charts and table:** scales along the central meridian, the Goldberg–Gott distortion measures of every projection, the apparent size of the selected country against latitude; true and apparent sizes of large countries.
- **Reference:** year, author, family and present-day use of all 25 projections; a timeline from 550 BC to 2018; coordinate systems in Türkiye (TUREF, 3° TM, UTM, ED50); six common misconceptions.
- Event log, undo, share code, eight “try it yourself” questions, CSV and image download.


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

- **Version 2 projections:** all ten new projections agree with PROJ 9.8 (pyproj 3.8) to 10⁻⁹ (conics with φ₁ = 30°, φ₂ = 60°). Forward and inverse transforms of all 25 projections agree to better than 10⁻¹¹ at 10,000 points.
- **Conics:** zero angular distortion for the Lambert conformal conic; area factor 1.000000 for Albers, Eckert IV, Hammer and Bonne; the scale of all three conics is exactly 1 on the standard parallels.
- **Best parallels:** for Türkiye's band (36°–42°) the parallels that minimise the largest scale error are 36.89° and 41.13°, with an error of ±0.069%, close to the 37° and 41° of the one-sixth rule.
- **UTM and TM:** UTM and Turkish 3° TM coordinates of Galata, Ankara, Van, Hatay, Sydney and Reykjavik agree with PROJ within 0.05 mm, the scale factor within 3·10⁻⁹.
- **Ellipsoidal distance:** Vincenty's method agrees with PROJ's Geod within 0.05 mm for five city pairs. Istanbul–New York is 20.27 km shorter on the sphere than on the ellipsoid.
- **Polygon area:** one eighth of the sphere gives exactly 0.125; the Istanbul–Ankara–İzmir triangle gives 56,429 km² by two different methods.

### Simplifications

The Earth is taken as a sphere; in reality it is an ellipsoid flattened at the poles and distances can differ by about 0.5% (Istanbul–New York is 8090 km on the WGS84 ellipsoid). Borders are coarse: there are no small islands and areas can differ from official figures by 1–2%. Lakes count as land, except the Caspian Sea. Interrupted projections (Goode, Dymaxion) are not included. UTM, TM and Vincenty calculations use the ellipsoid; drawing, areas and other distances use the sphere. No datum transformation (ED50 → TUREF) is done.

This simulation was made with the help of AI (Claude). The full series: [Bilim Lab](/en/posts/bilim-lab/).
