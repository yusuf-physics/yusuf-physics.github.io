---
title: "Bilim Lab 22 · Graph Theory: Four Questions, One Explodes"
date: 2026-12-19T14:00:00+03:00
summary: "Draw your own graph or paint walls into a maze; watch BFS, Dijkstra, A*, Prim, Kruskal, Euler (Hierholzer) and Hamilton algorithms step by step. The Königsberg bridges, the Petersen graph, the dodecahedron and a road network of 17 Turkish cities."
tags: ["Bilim Lab", "Mathematics", "Graph theory", "Simulation"]
category: "App"
math: true
---

Dots and the lines joining them: a graph. Four questions can be asked of the same picture: what is the shortest route between two cities, how do we connect all cities with the least road, can we cross every bridge once, can we visit every city once and return? The first three have fast algorithms; the fourth explodes as the number of nodes grows. In this simulation you can build the graph yourself and watch the algorithms spread over it step by step. The interface is in Turkish.

<div class="app-actions">
<a class="pdf-card" href="/bilim-lab/22/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/></svg></span>
  <span class="pdf-text"><strong>Open the simulation</strong><small>Runs in the browser · Turkish interface</small></span>
</a>
</div>

<div class="app-shots single">
  <figure><img src="/bilim-lab/ekran/22.jpg" alt="17 Turkish cities and 31 roads with kilometre labels on a latitude–longitude grid; the orange shortest path from İzmir to Erzurum runs through Afyonkarahisar, Ankara and Sivas, cities expanded by A* are purple and frontier cities have blue rings; on the right, path length 1,464 km and 11 expanded nodes" loading="lazy"><figcaption>Turkish roads, A* with a straight-line heuristic: İzmir → Erzurum 1,464 km, 11 of 17 cities expanded; Dijkstra expands all 17 for the same path</figcaption></figure>
</div>

### What's inside

- **Editable graph:** click empty space to add a node, drag from one node to another to draw an edge, change weights in the side panel, move or delete nodes.
- **Grid mode:** paint walls and mud (5 times more expensive to enter) with the mouse; the result updates instantly.
- **Algorithms:** BFS, Dijkstra, A* (Manhattan, Euclidean or straight-line; adjustable weight w), greedy best-first, Prim, Kruskal (union–find), Euler path and circuit (degree parity, Hierholzer), Hamilton path and cycle (backtracking). All play step by step with speed control.
- **Presets:** road network of 17 Turkish cities, Königsberg in 1736 and today, the house of Nikolaus, the Petersen graph, the dodecahedron (Hamilton's Icosian game), a random graph, a random Kruskal maze, a goal behind a wall, muddy terrain, an empty grid.
- **Charts:** a search race (nodes expanded and path found by each algorithm), frontier size, total weight curves of Prim and Kruskal, the Hierholzer stack, the backtracking sawtooth and the exponential blow-up of Hamilton search.
- **Königsberg map:** the river, two islands and seven bridges; click bridges to try the walk yourself and compare with today's five bridges.
- CSV and image download.

### Method

Dijkstra finalises the frontier node with the smallest tentative distance and updates its neighbours; with a binary heap the run time is $O((|V|+|E|)\log|V|)$:

$$d(v) \leftarrow \min\big(d(v),\ d(u) + w(u,v)\big)$$

A* adds an estimate of the remaining distance to the goal. If the estimate never exceeds the true distance ($h \le h^*$), the path found is still the shortest:

$$f(v) = g(v) + w\,h(v)$$

On the map the estimate is the straight-line distance. Prim and Kruskal rest on the cut property. An Euler path needs 0 or 2 odd-degree nodes, because the degrees sum to $\sum_v \deg v = 2|E|$. A Hamilton cycle has no such condition; the problem is NP-complete, and the backtracking on the page does no pruning.

### Validation

- **Dijkstra vs Floyd–Warshall:** identical distances for all 36,000 node pairs in 40 random graphs.
- **A*:** the same path length as Dijkstra in 197 pairs, expanding 8.0 nodes on average instead of 28.2. On grids with the Manhattan heuristic, the same cost in 142 searches; mean cells expanded: Dijkstra 353, Euclidean 173, Manhattan 119.
- **Weighted A* (w = 2):** on mazes the path is at most 22% longer (bound: 100%).
- **Spanning trees:** Prim and Kruskal give the same total weight in 100 random graphs; on K₆ the same lightest tree as brute force; spanning tree count 1,296 = 6⁴ (Cayley), 2,000 for the Petersen graph (Kirchhoff).
- **Euler:** Königsberg's degrees are 5, 3, 3, 3; with today's five bridges only the two islands are odd. Hierholzer uses every edge exactly once in 50 random even-degree graphs.
- **Hamilton:** no cycle in the Petersen graph (all possibilities tried in 274 calls), but a path exists; 30 distinct cycles on the dodecahedron; 60 and 2,520 cycles in K₆ and K₈, matching (n−1)!/2.
- **Turkey:** the shortest graph route Ankara → Diyarbakır goes via Kayseri and Malatya, 898 km; the direct road distance is 900 km (898 in the KGM table of 3 March 2026). On every edge the road is longer than the straight line (smallest ratio 1.071), so the heuristic is admissible.

### Simplifications

The Turkish graph has only 17 cities and 31 main roads; the true shortest route may pass through other cities. Distances come from a secondary source (malatyam.com) that states they are KGM (General Directorate of Highways) data; eight pairs were compared with a quotation of the KGM table and agree within 2 km. The KGM site itself could not be reached. City coordinates are approximate. The grid allows four-way moves only. Hamilton search stops at 500,000 calls.

This simulation was made with the help of AI (Claude). The whole series: [Bilim Lab](/en/posts/bilim-lab/).
