---
title: "Bilim Lab 36 · Ecosystems and Food Webs: What Happens to the Shrubs When the Wolves Leave?"
date: 2026-12-21T01:35:00+03:00
summary: "Draw the phase plane in which prey and predator chase each other in cycles, and see why enriching the habitat upsets the balance. Then remove a species from a seven-species food web and follow its effect down the chain to the plants."
tags: ["Bilim Lab", "Biology", "Ecology", "Simulation"]
category: "App"
math: true
---

When predators multiply, prey decline; when prey decline, predators go hungry. The two populations chase each other in cycles, and a few numbers set the shape of the cycle: how fast the prey breed, how easily the predator catches them, how long it takes to eat one. When more species are linked, effects spread up and down the web. This simulation has two views: the phase plane of a two-species predator–prey system, and a seven-species food web from grass to wolves. The interface is in Turkish.

<div class="app-actions">
<a class="pdf-card" href="/bilim-lab/36/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/></svg></span>
  <span class="pdf-text"><strong>Open the simulation</strong><small>Runs in the browser · Turkish interface</small></span>
</a>
</div>

<div class="app-shots single">
  <figure><img src="/bilim-lab/ekran/36.jpg" alt="Seven-species food web: grasses and shrubs at the bottom, grasshoppers, rabbits and roe deer in the middle, foxes and the removed wolves (dashed) at the top; the deer circle has grown and the shrub circle has shrunk; the side panel says deer are at 1.91 times and shrubs at 0.38 times their starting level" loading="lazy"><figcaption>Thirty-two years after the wolves were removed: roe deer have nearly doubled and shrubs have fallen to just over a third. The effect reaches two steps down from a predator, all the way to the plants</figcaption></figure>
</div>

### What's inside

- **Predator and prey:** direction field on the phase plane, the curves where each species stays constant, the equilibrium and the trajectory; click to pick a new starting point.
- **Six controls:** carrying capacity (can be unlimited), prey growth rate, attack rate, handling time, conversion efficiency, predator death rate.
- **Four presets:** the closed cycles of Lotka–Volterra, a stable equilibrium, the paradox of enrichment, and a predator that cannot persist.
- **Food web:** grasses, shrubs, grasshoppers, rabbits, roe deer, foxes and wolves; node size shows biomass, line width and moving dots show the amount eaten; the trophic level of each species.
- **Interventions:** remove and restore species, plant productivity, deer and fox hunting; five presets.
- **Charts:** populations over time, the long-run minimum and maximum of the prey against K, and the predator's feeding curve; in the food web, biomass relative to equilibrium, the energy pyramid and May's stability limit.
- In-browser tests, CSV and image download.

### Model

Predator and prey follow the Rosenzweig–MacArthur equations:

$$\frac{dx}{dt} = r x\Big(1-\frac{x}{K}\Big) - \frac{a x y}{1 + a h x},\qquad \frac{dy}{dt} = \frac{e\,a x y}{1 + a h x} - m y$$

With h = 0 and unlimited K this is the Lotka–Volterra model. The equilibrium becomes unstable once K passes the threshold:

$$K_H = 2x^* + \frac{1}{ah},\qquad x^* = \frac{m}{a(e - mh)}$$

In the food web plants grow logistically, and herbivores and carnivores feed with the same type of response on several prey. The web's parameters were not measured from a real ecosystem; they were searched numerically until an equilibrium with all seven species was found.

### Validation

- **Lotka–Volterra:** the conserved quantity changes by only 2 × 10⁻¹¹ over 400 time units; small cycles last 8.1116, the same as the formula 2π/√(rm).
- **Equilibrium:** the simulation settles on the formula's equilibrium (42.857, 51.020) to every digit shown.
- **Hopf threshold:** the K at which the trace of the Jacobian vanishes is 185.7143 numerically, the same value as Rosenzweig's formula.
- **Paradox of enrichment:** at 0.9 times the threshold the prey stays at 42.9; at 1.5 times it swings between 1.7 and 204, at 3 times between 0.0006 and 531.
- **Competitive exclusion:** of two predators on the same prey, the one with the smaller R* (30.3) wins and pulls the prey down to exactly that level; the other dies out.
- **Food web:** all seven species coexist after 600 years; without wolves, deer rise to 1.43 times and rabbits to 1.54 times, while shrubs fall to 0.55 times.
- **May's limit:** in random 60-species communities, all are stable at σ√(SC) = 0.5, 95% at 0.9, 35% at 1.1 and none at 1.5.

### Simplifications

Populations are continuous numbers with no chance events and no space: everyone can meet everyone. The names in the food web only suggest roles; its numbers do not come from real species. There are no seasons, age structure, diseases or decomposers. The model's energy transfer efficiencies (about 42% to herbivores and about 3% to carnivores) do not follow the rough 10% rule seen in nature.

This simulation was made with the help of AI (Claude). The whole series: [Bilim Lab](/en/posts/bilim-lab/).
