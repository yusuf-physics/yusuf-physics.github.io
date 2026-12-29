---
title: "In Search of the Source of Exchange Bias"
date: 2026-12-29
translationKey: "exchange-bias-source"
summary: "Could exchange bias come from the Zeeman, Stark, fine or hyperfine interactions? A 23-page research note with proofs, simulations and sources. Hyperfine structure is ruled out at ordinary temperatures. The strongest remaining candidate is not new, but it passes the test: a small, frozen excess of spins. (Full text in Turkish.)"
tags: ["Physics", "Magnetism", "Exchange Bias", "Spintronics"]
category: "Research note"
pdf: "/Exchange_Bias_Kaynagi.pdf"
pdfPages: 23
math: true
---

Put a ferromagnet next to an antiferromagnet and cool the pair in a magnetic field. The hysteresis loop shifts away from zero: the material now prefers a *direction*, not just an axis. Meiklejohn and Bean found this in 1956, and today hard-disk read heads and MRAM rely on it. Yet in a given film it is often unknown exactly which atoms carry the shift.

This note began with a question: could the answer lie in atomic physics, in the Zeeman, Stark, fine and hyperfine interactions?

> **Short answer:** not on their own. A shift needs frozen magnetic order. Hyperfine structure is ruled out at ordinary temperatures, while fine structure is not the source but is indispensable. The strongest general candidate is the small, frozen spin excess left because up and down spins at an antiferromagnet's surface never balance exactly. This is not a proof; it is the most consistent explanation available.

### What is proved

Time reversal flips spins. The spin–orbit, crystal-field, Stark and hyperfine terms do not change under it. Without frozen magnetic order, therefore,

$$F(\mathbf m)=F(-\mathbf m)$$

and the loop cannot shift. The proof takes half a page. A single counterexample would break it: 1,500 random models were tried and none did.

<figure><img src="/exchange-bias/simetri-sinamasi.png" alt="Left: energy difference between two opposite directions for eight cases. All atomic terms stay at rounding error; adding a frozen spin or frozen orbital moment raises the difference above one meV. Right: the effect of the frozen orbital moment vanishes when the spin–orbit constant is zero." loading="lazy"><figcaption>Even together, the atomic terms create no difference between opposite directions. It appears once a frozen moment is added. (Figure labels are in Turkish.)</figcaption></figure>

### What each of the four effects does

- **Zeeman:** a selector, not a source. The cooling field sets the direction that freezes, and so the sign of the shift.
- **Stark:** the crystal field is the Stark effect inside the material, and it shapes the orbitals. An external electric field can reverse the shift when combined with a magnetic field, as measured in Cr₂O₃.
- **Fine structure:** not a source but a necessary helper. It locks the antiferromagnet to the crystal. In the simulation, removing that lock removed the shift.
- **Hyperfine structure:** ruled out. The largest shift cobalt nuclei could give at 300 K is 1.6 µT, while typical films shift by 10–60 mT. The only door left open is at millikelvin temperatures.

### What could the source be?

In a grain of $N$ atoms, up and down spins do not come out exactly equal. The leftover fraction is on average

$$\rho=\sqrt{\frac{2}{\pi N}}$$

For a grain of about 10 nm this gives 3–4%. In 2003 Ohldag and co-workers measured a frozen fraction of 3–4% with X-rays. The match is not perfect: their grains were around 20 nm, where the formula gives 1.7%.

**The idea is not new.** The random-field picture is Malozemoff's (1987), and in 1997 Takano and co-workers explained the size of the shift in CoO this way. What the note does is hold this candidate to the same standard as the others: the Dzyaloshinskii–Moriya field, bulk defects, spin glasses, antiferromagnetic domain walls, boundary magnetization and frozen orbital moments.

<figure><img src="/exchange-bias/arayuz-modelleri.png" alt="Left: hysteresis loops of three interface models. Right: loop shifts of nine models; the uncompensated interface, the compensated surface with DM interaction and the spin glass give clear shifts." loading="lazy"><figcaption>Nine interface models. Filled circles mark shifts larger than three standard errors.</figcaption></figure>

<figure><img src="/exchange-bias/seyreltme-ve-sicaklik.png" alt="Left: the shift grows as atoms are removed from the antiferromagnet, peaks at 40 percent and then falls. Right: on heating, the shift drops suddenly to zero while the coercivity peaks at the same point." loading="lazy"><figcaption>Removing atoms from inside the antiferromagnet creates a shift. On heating, the shift ends where the coercivity peaks.</figcaption></figure>

### Open ledger: what holds and what does not

| Status | Statement |
|---|---|
| **Proved** | No shift without frozen magnetic order. The effect of frozen nuclei has a strict upper bound. |
| **Seen in experiments** | Only a few percent of interface spins are frozen. A large cooling field can reverse the sign of the shift. |
| **Simulated here** | An uncompensated interface, a DM field, a spin glass and a diluted antiferromagnet all give a shift. |
| **Estimate only** | The 1–6 meV per atom criterion; a nuclear contribution at millikelvin; that frozen orbital moments could supply enough energy. |
| **Unknown** | Which candidate dominates in a given film; how much of the frozen part is orbital. |
| **Does not match** | The best dilution is 40% in the simulation but around 10% in experiment. The expected training effect did not appear in the simulation. |
| **Not new** | Every candidate is already in the literature. This is a comparison, not a discovery. |

### Errors found before publication

- The magnetostatic coupling formula mixed CGS and SI units and came out $4\pi$ times too large: 0.6 mT, not 7 mT. It has been derived again in SI.
- The first draft did not credit Takano and co-workers for the counting explanation.
- The diluted antiferromagnet was inconclusive in the first run. With the right conditions and six times as many samples, the shift appeared.

### Which experiment would decide?

The most telling experiment is to measure the shift of many individual domains in a film that was *not* field-cooled. If counting is the source, the shifts form a Gaussian centred on zero whose width grows as the inverse of the domain size. If the source is a DM field or boundary magnetization, two separate peaks are expected. What Scholl and co-workers saw in Co/LaFeO₃ in 2004 was the first form. The note proposes five more experiments.

### Files

- [Full text in Turkish (PDF, 23 pages)](/Exchange_Bias_Kaynagi.pdf) · [Code and results (ZIP)](/Exchange_Bias_kod_ve_veri.zip)

> **Note on method:** The question and direction are mine. The literature search, derivations, simulations, figures and text were prepared by an AI assistant (Claude, Anthropic). The work has not been peer reviewed, and no expert in the field has yet checked the derivations. Bibliographic details were compared with Crossref, but most papers were read through automatic summaries; those not read in full are marked † in the PDF. Please verify any number in the original paper before using it. If you spot an error, you can [email me](mailto:aktass.yumufus@gmail.com).
