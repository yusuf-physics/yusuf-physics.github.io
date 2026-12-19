---
title: "Bilim Lab 24 · From DNA to Protein: What Does One Letter Change?"
date: 2026-12-19T14:20:00+03:00
summary: "A DNA fork opens, RNA polymerase writes mRNA, a ribosome knits a protein with tRNAs, all at real speeds. Change one base in real gene sequences (HBB, insulin, CFTR, GFP): sickle cell, β-thalassaemia, ΔF508. The standard genetic code, reading frames and mutation statistics."
tags: ["Bilim Lab", "Biology", "Molecular biology", "Simulation"]
category: "App"
math: true
---

A gene is a text written with the letters A, C, G and T. The cell reads it three times: it copies it before dividing (replication), makes a working copy (transcription) and translates that copy, three letters at a time, into amino acids (translation). In this simulation you can run all three machines at their real speeds in E. coli and in a human cell, and change a single letter in real gene sequences to see how the protein changes. The interface is in Turkish.

<div class="app-actions">
<a class="pdf-card" href="/bilim-lab/24/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/></svg></span>
  <span class="pdf-text"><strong>Open the simulation</strong><small>Runs in the browser · Turkish interface</small></span>
</a>
</div>

<div class="app-shots single">
  <figure><img src="/bilim-lab/ekran/24.jpg" alt="Translation view: a ribosome on an mRNA strip, a tRNA with anticodon UGA in the P site, an incoming tRNA with anticodon CGG, and a polypeptide chain of coloured beads M V H L T P V E K S A V T leaving the ribosome; on the right, biological time 0.61 s, protein 13/147 aa, A-site codon GCC and ribosome speed 20 aa/s" loading="lazy"><figcaption>Translation of the sickle-cell HBB sequence at E. coli speed, 0.61 s: the 7th amino acid of the chain is valine (V) instead of glutamic acid</figcaption></figure>
</div>

### What's inside

- **Molecular assembly line:** three tabs. In replication a helicase opens the fork; the leading strand is made continuously, the lagging strand as RNA-primed Okazaki fragments that ligase joins. In transcription RNA polymerase opens a bubble of about 13 base pairs, reads the template strand 3′→5′ and writes mRNA 5′→3′. In translation the ribosome's A, P and E sites, tRNAs with anticodons, peptide bond formation, translocation and the release factor appear step by step.
- **Real speeds:** E. coli or a human cell (replication fork 1000 vs 40 nt/s, RNA polymerase 50 vs 60 nt/s, ribosome 20 vs 6 aa/s). Biological clock and slow-down factor in the side panel.
- **Copying errors:** with an exaggerated error probability mismatches appear; proofreading and mismatch repair can be switched on and off separately.
- **Sequence lab:** each codon in a box (DNA, mRNA, amino acid). Click a base to substitute, delete or insert; the type of change (silent, missense, nonsense, frameshift, in-frame indel, start or stop loss), an HGVS-like name (e.g. c.20A>T, p.Glu7Val) and a comparison with the normal protein appear. You can also paste your own sequence.
- **Preset sequences:** real coding sequences from NCBI: β-globin (HBB), sickle cell, HbC, β-thalassaemia codon 39 and codon 8 (−AA), insulin (with its regions), a CFTR fragment and ΔF508, jellyfish GFP.
- **Genetic code:** interactive 64-codon table, the 9 single-base neighbours of the selected codon, a degeneracy chart, mutation effects by codon position and 10,000 random point mutations in the selected gene.
- **Charts:** product length vs time (with both cell types' speeds), GC content along the sequence, a logarithmic comparison of speeds. A three-reading-frame view.
- CSV (codon table and time series) and image download.

### Model

Translation uses NCBI's standard genetic code (table 1): 61 of the 64 codons specify the 20 amino acids and 3 (UAA, UAG, UGA) mean stop. A mutation is found by removing the common start and end of the normal and changed sequences; its class comes from comparing the two proteins translated from the same start. For $\Delta$ bases deleted or inserted

$$\Delta \bmod 3 \neq 0 \;\Rightarrow\; \text{frameshift}, \qquad \Delta \bmod 3 = 0 \;\Rightarrow\; \text{in frame}.$$

On the assembly line each machine advances with biological time: $x = v\,t$ for a polymerase, one codon every $1/v$ seconds for the ribosome. In replication the $j$-th Okazaki fragment starts when the fork passes the end of that fragment and grows backwards at the same speed. The error model follows the three stages of replication fidelity:

$$\varepsilon \approx 10^{-5}\ (\text{selectivity}) \times 10^{-2}\ (\text{proofreading}) \times 10^{-3}\ (\text{mismatch repair}) \approx 10^{-10}.$$

### Validation

- **Genetic code:** 64 codons, 61 sense, 3 stop, 20 amino acids; Leu, Ser, Arg have 6 codons, Met and Trp one.
- **Translation:** HBB, INS, GFP and the CFTR fragment match NCBI's own protein records (NP_000509.1, NP_000198.1, AAA27721.1, NP_000483.3) residue for residue: 147/147, 110/110, 238/238, 30/30.
- **Mass:** with average residue masses HBB 15,998, preproinsulin 11,981, GFP 26,886 Da, the same as UniProt.
- **Mutations:** sickle cell c.20A>T → p.Glu7Val, HbC c.19G>A → p.Glu7Lys, codon 39 c.118C>T → p.Gln40Ter, codon 8 c.25_26del → p.Lys9ValfsTer14, ΔF508 c.1521_1523del → p.Phe508del; all match the names in the ClinVar records.
- **Single-base changes:** of the 549 changes of the 61 sense codons, 134 are silent (24.4%), 392 missense (71.4%), 23 nonsense (4.2%). The silent share is 68.9% at the 3rd position and zero at the 2nd. A Monte Carlo run with 200,000 random changes gives 24.36 / 71.44 / 4.20%.
- **Replication time:** the E. coli genome (4,641,652 bp) with two forks at 1000 nt/s takes 38.7 minutes; the measured C period is about 40 minutes. Human chromosome 1 from a single origin at 40 nt/s would take 36 days, so thousands of origins are needed.
- **Process engine:** with random time steps, HBB translation yields the NCBI protein and finishes at 147/20 = 7.350 s; in replication the leading and lagging strands both reach 444/444 nt and all 36 joints are sealed by ligase.

### Simplifications

Molecules are drawn flat in 2-D: no helical twist, topoisomerases, nucleosomes, promoter and terminator sequences, introns or mRNA processing. Okazaki fragments are shrunk to a few nucleotides for display (real lengths are in the side panel) and the error probability is greatly exaggerated so that errors can be seen. In bacteria transcription and translation run at the same time; here they are shown separately. The start is chosen by the "first ATG" rule. Mutation names resemble HGVS but are not complete (e.g. repeat insertions are written "ins" instead of "dup"), and several separate changes are shown as a single "delins". Speeds are averages; in reality they vary with pausing, temperature and the gene.

This simulation was made with the help of AI (Claude). The whole series: [Bilim Lab](/en/posts/bilim-lab/).
