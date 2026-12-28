---
title: "Bilim Lab 55 · Topology: Möbius Strip, Klein Bottle, Knots and the Euler Characteristic"
date: 2026-12-29T01:30:00+03:00
summary: "Surfaces and strings that bend as if made of rubber: without tearing or gluing, what can you not change? An ant walking on a Möbius strip, a Klein bottle or Boy's surface comes back as its mirror image. Cut polyhedra up and V − E + F stays put; the number of holes reads off from χ = 2 − 2g. Rotate and relax knots: the diagram changes, the Alexander polynomial and the colouring counts do not. Strip cutting, fundamental polygons, Gauss–Bonnet, the bridges of Königsberg and a calculator. Compared with the Knot Atlas table and checked with 17 tests."
tags: ["Bilim Lab", "Mathematics", "Simulation"]
category: "App"
math: true
---

In topology surfaces behave as if made of rubber: you may stretch, bend and inflate them, but not tear or glue. After that much freedom, what is left? A surprising amount. How many holes a surface has, whether it has two sides, whether a loop of string is knotted. Each is measured by a computable number: $V-E+F$, orientability, the Alexander polynomial. In this lab you watch an ant on a Möbius strip turn into its mirror image, cut polyhedra up to see why $V-E+F$ never changes, and rotate and relax knots: the diagram changes, the invariants do not. The interface is in Turkish.

<div class="app-actions">
<a class="pdf-card" href="/bilim-lab/55/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/></svg></span>
  <span class="pdf-text"><strong>Open the simulation</strong><small>Runs in the browser · Turkish interface</small></span>
</a>
</div>

<div class="app-shots single">
  <figure><img src="/bilim-lab/ekran/55.jpg" alt="A three-dimensional Möbius strip: the front of the chart green, the back orange; a black ant with a red flag on the strip and a faded starting ant. On the right χ = 0, non-orientable (one-sided), one boundary component, one cross-cap; ant controls and the square model" loading="lazy"><figcaption>Möbius strip: the two colours are the two sides of the chart, but the strip itself has only one side</figcaption></figure>
</div>

### What's inside

- **Surfaces scene:** disc, sphere, cylinder, Möbius strip, torus, Klein bottle (bottle and figure-eight forms) and Boy's surface for the projective plane, rotated by dragging. Every surface is built from a square with identified edges; glued edges are drawn as coloured lines. An ant walks with a red flag on its left hand: crossing a reversed edge on a Möbius strip or Klein bottle turns it into its mirror image, and a second crossing turns it back. Three colourings: the two sides of the chart, Gauss curvature (red sphere-like, blue saddle-like) and paint spreading from the ant; on one-sided surfaces the paint covers everything. The square model shows the ant's path, V, E and F growing as the grid is refined while $\chi$ stays fixed, and the numerical Gauss–Bonnet sum.
- **Euler characteristic scene:** tetrahedron, cube, octahedron, dodecahedron, icosahedron, pentagonal prism, cuboctahedron, a cup built from cubes, solids with one, two and three holes, and a torus net. Click a face and split an edge, split the face, add a pyramid or truncate a vertex: V, E and F change with every operation, $V-E+F$ does not; the changes go to the event log. Start makes random operations. Angle defects at the vertices (red positive, blue negative) and their sum; a chart of $\chi=2-2g$ against the number of holes.
- **Knots scene:** the unknot, two tangled unknot diagrams, trefoil (3₁), figure-eight (4₁), cinquefoil (5₁), 5₂, stevedore (6₁), 7₁, 7₄, T(3,4) = 8₁₉, the Hopf link, Solomon's link, the Borromean rings and two separate rings. Rotating changes the number of crossings in the diagram; the Alexander polynomial, determinant, 3-, 5- and 7-colouring counts, writhe and linking number are computed live and matched against the table. A 3-colouring layer paints the arcs, crossing signs are shown. Start relaxes the knot: the string repels itself, keeps its length and never takes a step large enough to pass through itself. A tangled unknot relaxes into a circle, a trefoil does not untie. The distribution of crossing numbers over 40 random views.
- **Tools:** **strip cutting** (cut a strip with n half-twists down the middle or a third of the way in and pull the pieces apart: number of pieces, linking number, knot type); **fundamental polygon** (build a surface from a word: abAB torus, abaB Klein bottle, aa projective plane); **Gauss–Bonnet** (change the shape of a torus or an ellipsoid and watch the total curvature stay fixed); **bridges of Königsberg** (close and add bridges, with an animated walk); a **calculator** for χ, classification of surfaces, torus knots, strip cutting and Descartes' angle defect.
- **Reference:** a table of eight surfaces (word, χ, orientability, boundary, class, example); a knot table from 0₁ to 10₁₂₄ (crossing number, Alexander polynomial, determinant, unknotting number, symmetry); a timeline from Descartes (c. 1630) to Perelman (2003) and six common misconceptions.
- **A nine-section theory part**, eight “try it yourself” questions, share code, undo, CSV and image downloads.

### Model

**Surfaces.** Every surface is a map from the unit square $[0,1]^2$ into three dimensions; the edge identification of the square (left–right and bottom–top, same or reversed direction) fixes the topology. The ant walks straight in the square; crossing a reversed edge reflects the chart and its “left hand” moves to the other side. Gauss curvature $K=(LN-M^2)/(EG-F^2)$ comes from numerical derivatives of the map; on surfaces with boundary the geodesic curvature is added along the edge:

$$\iint_S K\,dA+\oint_{\partial S}k_g\,ds=2\pi\chi(S).$$

**Polyhedra.** A mesh is a list of vertices, edges and faces; $\chi=V-E+F$, orientability from whether the faces can be oriented consistently, and the number of holes from $g=(2-\chi)/2$. The angle defect at a vertex is $2\pi$ minus the sum of face angles there; Descartes' theorem says the total is $2\pi\chi$.

**Knots.** A closed space curve is projected onto a plane; the crossings and which strand passes over are found and the diagram is split into arcs. The Alexander polynomial is the determinant of a minor of an $n\times n$ matrix with one row per crossing (over polynomials in $t$ with integer coefficients, using big integers and fraction-free Bareiss elimination):

$$\text{over-arc } k,\ \text{under-arcs } i,j:\quad (1-t)\,x_k+t\,x_i-x_j=0.$$

The determinant is $\lvert\Delta(-1)\rvert$. The number of $p$-colourings is $p^{\,\text{nullity}}$ of the system $2x_k\equiv x_i+x_j \pmod p$ at every crossing. The linking number is computed both from signed crossings and from the Gauss integral. Relaxation: $1/d^2$ repulsion between points, springs between neighbours and a bending stiffness; every step is limited to a fraction of the smallest distance between two strands, so the string cannot pass through itself.

### Verification

- **Euler's formula:** $V-E+F=2$ for all eight convex polyhedra; $\chi=2,0,-2,-4$ for cube solids with 0, 1, 2, 3 holes, 2 for the cup.
- **Invariance:** five successive operations on a cube (split edge, split face, pyramid, truncate): $\chi=2$ at every step; the angle defects sum to 720.000000°.
- **Descartes:** the angle defects sum to $4\pi$ for $\chi=2$, and to $0$, $-4\pi$, $-8\pi$ for 1, 2, 3 holes.
- **Square model:** $\chi$ and orientability correct for seven surfaces on a 10 × 10 grid; identified edges coincide in 3D (largest gap $6\times10^{-4}$, at the pole of Boy's surface).
- **Gauss–Bonnet:** total curvature / $2\pi$ on 160 × 160 cells: sphere 2.000, disc 1.000, torus 0.000, Boy's surface 1.002, cylinder, Möbius strip and Klein bottles 0.
- **Ant and paint:** after one lap the ant is mirrored on the Möbius strip and on the vertical lap of the Klein bottle, not on the torus or the sphere, and restored after two laps of the Möbius strip; paint covers half of an orientable surface and all of a one-sided one.
- **Alexander polynomial:** 3₁, 4₁, 5₁, 5₂, 6₁, 7₁, 7₄ and 8₁₉ each give the tabulated polynomial in 12 random views (Rolfsen table, checked against the Knot Atlas).
- **Colourings and torus knots:** determinants 3, 5, 9, 15, 5; 3-colouring counts 9, 3, 9, 9, 3. The polynomials of the torus knots T(2,3), T(2,5), T(3,4), T(2,7), T(3,5) match $(t^{pq}-1)(t-1)/((t^p-1)(t^q-1))$.
- **Linking number:** Hopf 1, Solomon 2, every pair of Borromean rings 0, yet the 3-colouring count is 3 (three separate rings would give 27); crossing count and Gauss integral agree.
- **Relaxation:** a tangled unknot goes from 5 crossings to 0; while a trefoil relaxes its Alexander polynomial never changes.
- **Strip cutting:** a Möbius strip cut down the middle gives 1 piece whose edges link twice; cut a third of the way in, 2 linked pieces; a strip with 3 half-twists cut down the middle gives a trefoil, one with 5 a cinquefoil.
- **Fundamental polygon and Königsberg:** $\chi$ and name correct for eight words; in Königsberg all four land masses have odd degree (5, 3, 3, 3); removing one bridge leaves two odd vertices and a 6-bridge walk is found.

All 17 tests can also be run from inside the page. Knot invariants were read one by one from The Knot Atlas.

Sources: L. Euler, “Solutio problematis ad geometriam situs pertinentis”, *Comment. Acad. Sci. Petrop.* 8, 128 (1741); L. Euler, “Elementa doctrinae solidorum”, *Novi Comment. Acad. Sci. Petrop.* 4, 109 (1758); A. F. Möbius, *Ber. Sächs. Ges. Wiss.* 17, 31 (1865); J. B. Listing, *Vorstudien zur Topologie* (1847); F. Klein, *Über Riemanns Theorie der algebraischen Funktionen* (1882); K. Reidemeister, *Abh. Math. Sem. Hamburg* 5, 24 (1927); J. W. Alexander, *Trans. AMS* 30, 275 (1928); R. H. Fox, “A quick trip through knot theory” (1962); C. C. Adams, *The Knot Book* (1994); D. Rolfsen, *Knots and Links* (1976); The Knot Atlas, katlas.org; R. Kusner, *Bull. AMS* 17, 291 (1987); M. Bogle et al., *J. Knot Theory Ramif.* 3, 121 (1994); J. O'Hara, *Topology* 30, 241 (1991); D. S. Richeson, *Euler's Gem* (2008).

### Simplifications

The Klein bottle and Boy's surface are drawn self-intersecting in three dimensions; the real surfaces do not intersect themselves, this is only a limit of drawing. Surfaces are finite grids and curvature uses numerical derivatives. Knots are polygons with finitely many points. The Alexander polynomial is strong but not perfect: different knots can share a polynomial and it does not tell a knot from its mirror image; no such coincidence occurs among the knots in the lab. Relaxation never passes the string through itself but does not search for the shortest way to untie; a very tangled unknot can get stuck.

This simulation was prepared with the help of AI (Claude). The whole series: [Bilim Lab](/en/posts/bilim-lab/).
