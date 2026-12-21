---
title: "Bilim Lab 41 · Population and Demography: Pyramids, Generations and the Population of the Future"
date: 2026-12-22T01:10:00+03:00
summary: "Open the population pyramids of 17 countries and the world with United Nations data, change fertility, life expectancy and migration and run the years forward; add people to the pyramid, place a war, an epidemic or a baby boom. With tools for life tables, stable populations, replacement migration and the history of world population."
tags: ["Bilim Lab", "Geography", "Population", "Simulation"]
category: "App"
math: true
---

A country's population pyramid is a record of its history turned on its side. Baby booms remain as bulges, wars and famines as notches, and these marks climb up the pyramid over the years. In this lab you open the pyramids of Türkiye, 16 other countries and the world with the United Nations World Population Prospects 2024 data and move them forward year by year. You can set fertility, life expectancy and migration yourself or follow the UN medium scenario. The interface is in Turkish.

<div class="app-actions">
<a class="pdf-card" href="/bilim-lab/41/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/></svg></span>
  <span class="pdf-text"><strong>Open the simulation</strong><small>Runs in the browser · Turkish interface</small></span>
</a>
</div>

<div class="app-shots single">
  <figure><img src="/bilim-lab/ekran/41.jpg" alt="Projected population pyramid of Türkiye in 2054 with bars coloured by birth generation, the UN pyramid drawn dashed and the 2024 pyramid as a solid line; beside it population 91 million, median age 46.4 and 24.3 percent aged 65 and over" loading="lazy"><figcaption>Türkiye in 2054, UN medium scenario: the large generations Z and Alpha of 2024 have climbed up, the base has narrowed and the pyramid has become a beehive</figcaption></figure>
</div>

### What's inside

- **Population pyramid lab:** 17 countries and the world; any starting year from 1950 to 2024; play, step and scrub through a timeline. Fertility, life expectancy, the female–male gap, mean age at childbearing, net migration and its age pattern (young adults, families, workers, refugees, retirees), sex ratio at birth.
- **Sandbox:** a brush to add people to the pyramid or remove them; wars, epidemics, baby booms, a one-child policy, famine and migration waves placed on the timeline; undo.
- **Following a generation:** click a bar to select the people born in that year; see their age, their number, the change since the start and their remaining life expectancy.
- **Layers:** the UN pyramid, the starting pyramid, generation colours (Silent, Baby boom, X, Y, Z, Alpha, Beta), dependency bands, female or male surplus, a percentage view and comparison with another country.
- **14 preset scenarios:** Türkiye from today and from 1950, Japan, Niger, fertility of 0.72 in South Korea, China without the one-child policy, population momentum in Nigeria, the US baby boom, the marks of war in Russia, worker migration in the UAE, Germany without migration, India's window of opportunity and more.
- **Charts and indicators:** total population (compared with the UN), birth and death rates, dependency ratios, median age, the stage of the demographic transition; milestones such as the population peak and the start of natural decrease appear in the event log.
- **Tools:** a 1950–2100 bubble chart of fertility against life expectancy; two life tables side by side; Lotka's stable population and population momentum; replacement migration; 12,000 years of world population with exponential and logistic model fits.
- **Reference:** a sortable country table, the censuses of Türkiye 1927–2024, a formula card, common mistakes and a timeline from Graunt to the UN. A theory section, 8 "Try it yourself" questions, a code for sharing the state, CSV and image downloads.

### Model

The population is kept by single years of age (0–99 and 100+) and by sex, and moved forward in yearly steps (the cohort-component method). Every year everyone grows one year older and is multiplied by the survival ratio from the life table; births come from applying age-specific fertility to women aged 15–49; migrants are spread over ages with an age profile:

$$P_{x+1}(t+1) = P_x(t)\,\frac{L_{x+1}}{L_x},\qquad B(t) = \sum_{x=15}^{49} f(x)\,\frac{W_x(t) + W_x(t+1)}{2}$$

Mortality uses the Brass logit system: $\operatorname{logit}(1-l(x)) = \alpha + \beta\,\operatorname{logit}(1-l_s(x))$. The standard table is a Siler mortality model; α is found to give the required life expectancy, and β is set for each country so that deaths in 2024 match the UN. The stable population tool solves Lotka's equation, $\sum e^{-rx} f_{daughters}(x) L(x) = 1$, with Newton's method.

### Validation

- **UN projection:** with the UN medium-scenario inputs, Türkiye's population in 2050 comes out at 91.59 million (UN 91.25; a difference of 0.4%) and Japan's at 105.43 million (UN 105.12).
- **The past:** starting from Türkiye's 1990 pyramid gives 86.63 million in 2020 (UN estimate 86.09).
- **Balancing equation:** P(t+1) − P(t) = births − deaths + migration holds exactly every year.
- **Lotka's stable population:** the growth rate and the share aged 0–14 after a 400-year projection (1.0799% and 27.59%) match the solution of Lotka's equation.
- **Population momentum:** a stable population whose fertility drops at once to replacement grows by a factor of 1.503; Keyfitz's formula gives 1.503.
- **Life table:** the requested e₀ (45 and 85 years) is matched to four decimals; the fertility schedule reproduces the TFR and the mean age at childbearing exactly; replacement fertility at e₀ = 80 is 2.112.

### Simplifications

The UN projection uses detailed age- and sex-specific tables; here mortality, fertility and migration are represented by curves with a few parameters. The difference stays small until 2050 but grows towards the end of the century (about 5% for Türkiye in 2100). Since the age pattern of migration is unknown, most migrants are assumed to be young adults; for the UAE a circular flow of young arrivals who leave in middle age is added. War, epidemics and famine are represented by simple multipliers. The UN counts the refugees living in Türkiye, so its 2024 population is about 2 million higher than TurkStat's.

This simulation was made with the help of AI (Claude). The whole series: [Bilim Lab](/en/posts/bilim-lab/).
