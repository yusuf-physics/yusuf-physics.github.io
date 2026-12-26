---
title: "Bilim Lab 50 · Sorting and Searching Algorithms: How Many Steps Does a Computer Need to Put Things in Order?"
date: 2026-12-27T00:50:00+03:00
summary: "Race thirteen sorting algorithms (bubble, cocktail, comb, selection, insertion, Shell, merge, quick, three-way quick, heap, counting, radix, Timsort) on the same array in four lanes; count every comparison, swap and write, and draw your own array with the mouse. Five search methods and a guessing game, a Big-O calculator, a 13 × 9 tournament matrix, a growth-exponent scanner, the quicksort distribution, and a balance game that lets you feel the log₂ n! lower bound. Checked with 23 tests."
tags: ["Bilim Lab", "Computer Science", "Algorithms", "Simulation"]
category: "App"
math: true
---

The contacts on a phone, the results of a search engine, the order book of a stock exchange: behind all of them are sorted lists and algorithms that search them. An algorithm's speed is measured not in seconds but in the work it does: how many times did it compare two elements, how many times did it move one? In this lab you can race thirteen sorting algorithms side by side on the same array and count every operation, draw your own array, see how a number is found in a thousand-element list in ten steps, and try on a balance why no comparison sort can beat n log n. The interface is in Turkish.

<div class="app-actions">
<a class="pdf-card" href="/bilim-lab/50/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/></svg></span>
  <span class="pdf-text"><strong>Open the simulation</strong><small>Runs in the browser · Turkish interface</small></span>
</a>
</div>

<div class="app-shots single">
  <figure><img src="/bilim-lab/ekran/50.jpg" alt="Four lanes sort the same shuffled 64-element array: bubble sort is 13 percent done, insertion 17, merge sort 61 and quicksort 78. Bars are grey, compared ones amber, settled ones green; the side panel shows the lane algorithms, 1,158 inversions and the log₂ 64! = 296 lower bound" loading="lazy"><figcaption>The “classic race”: after 420 elementary operations quicksort has placed most of the array, bubble sort only the three largest elements</figcaption></figure>
</div>

### What is in it

- **Race track:** one to four lanes, each with an algorithm of your choice; all sort the same array and advance by the same number of elementary operations per frame. Each lane has comparison, swap and write counters, a progress line and its finishing place. Quicksort's pivot rule (random, median of three, last element) and the radix (2, 4, 10, 16) can be chosen.
- **Free setup:** nine input types (random, nearly sorted, reversed, sorted, few unique values, mountain, sawtooth, bell curve, clusters), 8–512 elements, a seed; “Draw the array” lets you draw the bars with the mouse. Click a bar to follow that element in every lane (its current position, how often it was compared and moved). Undo, a share code and an event log.
- **Views and layers:** bars, dots, a colour strip and an “identity colour” view that shows stability; highlights for comparisons, the active range, settled elements, the pivot, a write heat map and optional sound.
- **Twelve presets:** classic race, three slow sorts, the n log n trio, nearly sorted data, bad pivot, repeated keys, non-comparison sorting, Shell and comb, turtles and rabbits, stability, Timsort runs, mountain.
- **Live charts:** sortedness (share of inversions removed) against operations for every lane; measured growth of the chosen algorithms for n = 8–2048 (log-log, with n²/4, n log₂ n and n guides); an operation breakdown.
- **Tools:** five search methods (linear, binary, jump, interpolation, exponential) step by step on three data distributions, with a table of average and worst probes and a guessing game up to 1,000,000; a Big-O calculator that turns nine growth classes into real time; a tournament matrix of 13 algorithms × 9 inputs; growth-exponent measurement for n = 8–8192 and a 400-run quicksort distribution; a balance game where you weigh boxes of hidden mass and order them while the number of orderings still possible is shown after each weighing.
- **Reference:** a card for each of the thirteen algorithms (best, average and worst case, memory, stability, operations measured at n = 1000; click a row to load it into a lane), what Python, Java, V8, C++ and Rust actually use, a timeline from 1890 to 2021, a table of magnitudes and six common misconceptions.
- **Ten theory sections** (cost model, O/Ω/Θ, inversions, divide and conquer, the probability of quicksort, heaps, the decision-tree lower bound, non-comparison sorting, searching, Timsort and caches) and “Inside the simulation”; eight “Try it yourself” questions; CSV and image download.

### Model

Every algorithm touches the array only through a “tracer” object, which counts every comparison, swap and write and records them for playback; the identities given to elements at the start are used to check stability. The player applies the same number of counted operations to every lane per frame; sortedness is computed each frame from an O(n log n) merge-based inversion count.

The expected number of comparisons of quicksort with a random pivot is

$$E[C] = 2(n+1)H_n - 4n \approx 1.39\, n \log_2 n,$$

while every comparison sort is bounded below by the decision tree:

$$h \ge \log_2 n! \approx n\log_2 n - 1.443\,n.$$

Shell sort uses Ciura's (2001) gaps; Timsort uses minrun, natural runs, binary insertion and pairwise merging.

### Validation

- **Correctness:** 13 algorithms × 5 input types × 7 sizes (0 to 100) × 3 seeds = 1,365 sorts, all correct; exactly bubble, cocktail, insertion, merge, counting, radix and Timsort come out stable.
- **Exact counts:** on 200 reversed elements bubble and insertion make 19,900 = n(n − 1)/2 comparisons, insertion on a sorted array 199 = n − 1; selection makes 19,900 on any input. On a random 500-element array the swaps of bubble sort and the shifts of insertion sort both equal the number of inversions (65,883) exactly.
- **Average case:** over 200 random trials at n = 1000 quicksort averages 11,016 comparisons against the theoretical 10,986 (0.3 %). Merge sort's 8,694 lies between the log₂ 1000! = 8,529 lower bound and the 8,977 worst-case bound. Heapsort makes 1.69 n log₂ n.
- **Edge cases:** on 1000 sorted elements the last-element pivot needs 499,500 = n(n − 1)/2 comparisons and the median of three 9,451. With four distinct values in 1000 elements two-way quicksort makes 127,092, three-way 3,744. Timsort needs 999 on sorted and on reversed input. Counting sort makes 0 comparisons and 1,000 writes, radix-10 sort 4,000 writes.
- **Growth exponent:** between n = 128 and 2048 the log-log slope is 2.00 for insertion, 1.19 for merge (the n log n curve itself has slope 1.16 there) and 1.22 for Shell sort.
- **Searching:** in 1000 elements binary search needs at most 10 = ⌊log₂ n⌋ + 1 probes and 8.99 on average (theory ≈ 8.97); interpolation search needs 1.50 on uniform data and 121.9 on exponentially spread values (13 times binary); all five methods return correct results. All 23 tests can be rerun from inside the page.

Sources: D. E. Knuth, *The Art of Computer Programming*, Vol. 3 (1998); R. Sedgewick and K. Wayne, *Algorithms* (2011); T. H. Cormen et al., *Introduction to Algorithms* (2009); C. A. R. Hoare, “Quicksort” (1962); J. W. J. Williams, “Heapsort” (1964); M. Ciura, “Best increments for the average case of Shellsort” (2001); O. Astrachan, [Bubble sort: an archaeological algorithmic analysis](https://users.cs.duke.edu/~ola/papers/bubble.pdf) (2003); J. I. Munro and S. Wild, [Nearly-optimal mergesorts](https://arxiv.org/abs/1805.04154) (2018) and [its adoption in Python](https://www.python.org/pipermail/python-checkins/2021-September/172195.html); [V8's stable sort](https://v8.dev/features/stable-sort); the Rust standard library ([driftsort](https://doc.rust-lang.org/src/core/slice/sort/stable/mod.rs.html), [ipnsort](https://doc.rust-lang.org/stable/src/core/slice/sort/unstable/mod.rs.html)).

### Simplifications

Cost is measured by operation counts only; hardware effects such as caches, branch prediction and memory allocation are ignored, so the ranking by “total operations” need not match the ranking by real time. Copies into an auxiliary array are not counted as writes. Timsort is the plain version (no galloping mode or stack invariants); quicksort uses Lomuto partitioning, not the introsort, pdqsort or dual-pivot versions found in libraries. The worst case of Shell sort with Ciura's gaps is unknown. Values are integers from 1 to n, which counting and radix sort rely on.

This simulation was prepared with the help of AI (Claude). The whole series: [Bilim Lab](/en/posts/bilim-lab/).
