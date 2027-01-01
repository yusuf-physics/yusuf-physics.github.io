---
title: "Bilim Lab 62 · The Immune System: Battle in the Tissue, Antibodies, Vaccines and Herd Immunity"
date: 2027-01-02T00:50:00+03:00
summary: "Seed bacteria and viruses into a patch of tissue under the microscope and watch macrophages raise the alarm, neutrophils climb the chemokine gradient, interferon protect neighbouring cells, and NK and T cells hunt infected ones. Twelve presets (small cut, neutropenia, antibiotics, evolution of resistance, influenza, a vaccinated person…) and six tools: an influenza model fitted to volunteer data, vaccine schedules and antibody levels, herd immunity, antibody binding and affinity maturation, V(D)J diversity and a quiz. Checked by 20 tests."
tags: ["Bilim Lab", "Biology", "Immunology", "Simulation"]
category: "App"
math: true
---

Bacteria entering through a cut divide every forty minutes. The body answers in layers: first fast cells that attack any microbe, then, days later, antibodies and T cells aimed at a single enemy. A vaccine lets the body rehearse that second answer in advance. In this lab you seed microbes into a patch of tissue and follow the defence cell by cell. The tools then take you up to the scale of the whole body (viral load, antibody levels) and of the population (herd immunity). The interface is in Turkish.

<div class="app-actions">
<a class="pdf-card" href="/bilim-lab/62/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/></svg></span>
  <span class="pdf-text"><strong>Open the simulation</strong><small>Runs in the browser · nothing to install</small></span>
</a>
</div>

<div class="app-shots single">
  <figure><img src="/bilim-lab/ekran/62.jpg" alt="Tissue lab, minute 75 of a mixed infection: blue neutrophils leave the capillary at the top edge and move, with their trails, towards a cluster of bacteria on the left; on the right, orange virus-infected cells and pale green interferon-protected cells, with purple macrophages and a green NK cell among them" loading="lazy"><figcaption>Mixed infection: neutrophils follow the chemokine gradient to the bacteria; on the right, interferon slows the spread of the virus</figcaption></figure>
</div>

### What’s inside

- **Tissue lab:** a 0.8 × 0.48 mm patch of epithelium.
  - Click to add a cluster of bacteria, a drop of virus, a neutrophil, a macrophage, an NK cell or a T cell. An eraser removes cells.
  - Select a cell to see its type, age, the number of bacteria it has eaten and its speed; you can follow, copy or delete it.
  - Undo and clear all.
- **Live processes:**
  - Chemokine, virus and interferon diffuse and decay in the tissue.
  - Immune cells move as persistent random walkers and climb the chemokine gradient. Neutrophils leave the blood once the chemokine reaches the capillary, and die when full.
  - Infected cells produce virus after an eclipse phase. Neighbours that receive interferon become protected.
  - Antibiotics kill susceptible bacteria and select resistant mutants.
  - Antibody opsonises bacteria and neutralises virus.
- **Layers and summaries:** chemokine, virus, interferon, cell trails, labels and a scale bar can be switched on and off. A log-scale plot tracks the counts over time, and a second plot shows the phase portrait: bacteria against neutrophils, or infected cells against killer cells. There is also an event log and a live summary.
- **Twelve presets:** small cut, neutropenia, antibiotics, evolution of resistance, opsonisation in a vaccinated person, influenza, no interferon, virus in a vaccinated person, NK cells, chemotaxis, random walk and mixed infection.
- **Six tools:**
  - **Infection in the body:** the influenza model of Baccam et al., fitted to volunteer data. You can add interferon, T cells and antibody, a vaccinated start, cell regeneration and an antiviral with adjustable timing. The volunteer data are plotted for comparison.
  - **Vaccine schedule:** four vaccine types; click to add doses. It shows IgM, IgG and memory cells, and counts the days spent above a protective level.
  - **Herd immunity:** a Reed–Frost epidemic in 3600 people, R₀ ranges for ten diseases, coverage and efficacy, and the exact SIR final-size curve.
  - **Antibody and affinity:** monovalent and bivalent binding, and affinity maturation in a germinal centre, generation by generation.
  - **Diversity calculator:** V(D)J combinations from IMGT gene counts, and clonal expansion.
  - **Quiz:** eight questions.
- **Reference:**
  - immune cells, antibody classes and vaccine types;
  - R₀ values and herd-immunity thresholds;
  - a glossary;
  - a timeline from variolation in Istanbul (1717) to mRNA vaccines;
  - six common misconceptions, and the immune system in everyday life.
- **Also on the page:** an eight-part theory with a “how the simulation works” section, eight try-it-yourself questions, a share code that replays the experiment from the same seed, and CSV and image downloads.

### Model

**Tissue.** Chemokine, virus and interferon evolve on a 20 µm grid:

$$\frac{\partial C}{\partial t} = D\,\nabla^2 C - k\,C + \text{sources}.$$

**Influenza in the body:**

$$\dot T = -\beta T V,\quad \dot I = \beta T V - \delta I,\quad \dot V = pI - cV,\qquad R_0 = \frac{\beta p T_0}{c\,\delta}.$$

**Herd immunity:**
- The threshold is $1 - 1/R_0$.
- With a vaccine of efficacy $E$, the required coverage is $(1-1/R_0)/E$.
- The final size of the epidemic solves $z = s_0(1-e^{-R_0 z})$.

### Validation

- **Baccam parameters:** $R_0 = 10.8$. The paper’s geometric mean of the individual R₀ values is 11.1.
- **Peak:** the virus peaks on day 2.3; the volunteer averages peak on days 2–3.
- **Final size:** $2.04\times10^{-5}$, the same in the simulation and in the exact solution.
- **Early growth rate:** 7.89 per day in the simulation, 7.90 from the analytic formula.
- **Antiviral timing:** starting the antiviral on day 1 rather than day 3 reduces the area under the viral load curve about 5000-fold.
- **Vaccine response:**
  - IgM peaks on day 7.6 and IgG on day 14.8.
  - After the second dose, IgG peaks about 9 times higher and earlier.
  - The apparent IgG half-life is 40 days, longer than the 21 days of free IgG, because long-lived plasma cells keep producing antibody.
- **Herd immunity:** the measles threshold is 91.7–94.4%. At R₀ = 2.5 the SIR final size is 0.8926, and the mean of 20 Reed–Frost runs is 0.894.
- **Affinity maturation:** the mean log₁₀ Kd falls from −6.0 to −9.5 in 25 generations.
- **V(D)J combinations:** 2 949 750 heavy × light pairings.
- **Clonal expansion:** 2²¹ = 2 097 152 cells in one week.
- **Cell walks:** the mean squared displacement of persistent random walkers is within 1% of theory.
- **Diffusion:** mass is conserved, and the spreading is within 3% of 4Dt.

All 20 tests can be re-run from the page.

Sources:
- P. Baccam et al., *J. Virol.* 80, 7590 (2006).
- I. J. Amanna, N. E. Carlson, M. K. Slifka, *N. Engl. J. Med.* 357, 1903 (2007).
- W. D. Morell, W. D. Terry, T. A. Waldmann, *J. Clin. Invest.* 49, 673 (1970).
- F. M. Guerra et al., *Lancet Infect. Dis.* 17, e420 (2017).
- IMGT gene tables.
- K. Murphy, C. Weaver, *Janeway’s Immunobiology* (2016).
- R. M. Anderson, R. M. May, *Infectious Diseases of Humans* (1991).

### Simplifications

- **Tissue:** it is two-dimensional and tiny. Cells do not push one another, and the blood supply is a single edge.
- **Lymph node:** events there are not shown. The arrival of T cells and antibody is added as a delay, shortened to hours for display; a real primary response takes 5–7 days.
- **Parameters:** the tissue-lab parameters are chosen to give the right qualitative behaviour. In the within-host model only the virus and target-cell parameters come from measurements.
- **Vaccine model:** it is phenomenological and uses relative units.
- **Herd-immunity tool:** it assumes random mixing.
- **Purpose:** this is a learning tool, not for diagnosis or treatment.

This simulation was prepared with the help of AI (Claude). The full series: [Bilim Lab](/en/posts/bilim-lab/).
