---
title: "Linear Algebra: The Story of Linearity"
date: 2026-12-30T10:00:00+03:00
lastmod: 2026-12-30T10:00:00+03:00
summary: "The fourth mathematics textbook of the Story of the Formula series: linear algebra from the counting boards of Han China to Cayley's matrices, from Euler's rotations to Heisenberg's tables, from the letters Markov counted in Pushkin to PageRank and quantum entanglement. A 389-page textbook with complete proofs, telling who answered which question and how, along with the historical impact and philosophical consequences. (Full text in Turkish.)"
tags: ["Mathematics", "Linear Algebra", "Matrices", "Eigenvalues", "Spectral Theorem", "Singular Value Decomposition", "History of Mathematics", "Book", "Story of the Formula"]
category: "Book"
pdf: "/Lineer_Cebir_Dogrusalligin_Hikayesi.pdf"
pdfPages: 389
math: true
---

This is the fourth mathematics textbook of the **Story of the Formula** (*Formülün Hikâyesi*) series, written for readers moving from popular science to serious study of mathematics ([the whole series](/en/posts/formulun-hikayesi-dizisi/)). It covers the full content of a university linear algebra course **with complete proofs** (273 in total, plus 127 worked examples, 45 figures and 241 exercises): linear systems and Gaussian elimination, matrix algebra and the LU factorization, determinants, vector spaces, bases and dimension, linear maps and the rank–nullity theorem, dual spaces, eigenvalues and diagonalization, the Cayley–Hamilton theorem and the Jordan normal form, inner product spaces and Gram–Schmidt, orthogonal maps and rotations, the spectral theorem and quadratic forms, and the singular value decomposition. The last part turns to linear algebra today: positive matrices, Markov chains and PageRank, numerical linear algebra and iterative methods, tensors, exterior algebra and quantum entanglement. The title comes from the book's central idea: whatever is linear can be taken apart and put back together, and linear algebra is the story of how that simple idea reached from equations to planets, from atoms to search engines.

It also tells the story behind each result: the Han-dynasty reckoners who priced grain by laying out rods on a counting board, and Liu Hui's commentary; Cayley and Sylvester, two lawyers talking mathematics in the courtyards of Lincoln's Inn; the samurai Seki Takakazu in Edo and Leibniz in Hanover finding the same formula at opposite ends of the world; Grassmann, the schoolteacher who turned to a Rigveda dictionary when nobody read his book; the 68-year-old, nearly blind Euler proving that every rotation has an axis; Heisenberg on Heligoland, escaping hay fever and unknowingly rediscovering matrix multiplication; Markov counting 20,000 letters of Pushkin's *Eugene Onegin* to settle a theological dispute; Gauss writing that the normal equations can be solved "half asleep"; von Neumann's fear that computers could never reliably invert large matrices, and Turing and Wilkinson, who understood where the errors really come from; and Kac asking whether one can hear the shape of a drum, answered "no" by two drums twenty-six years later.

> **How does it open?** Like every mathematics book in the series, with **Part 0 — How to Build a Mathematical Theory**, also published [as a separate PDF](/en/posts/matematiksel-kuram-nasil-kurulur/). The book builds on [Logic, Sets and Proof](/en/posts/mantik-kumeler-ve-kanit/) and [Analysis I](/en/posts/analiz-1-limitin-hikayesi/), and proves every fact that [Analysis II](/en/posts/analiz-2-akisin-hikayesi/) deferred to linear algebra. For readers of the physics series it connects with [Mechanics](/en/posts/fizik-1-mekanik/) (rotations, the inertia tensor), [Waves](/en/posts/fizik-3-dalgalar-optik/) (normal modes) and [Modern Physics](/en/posts/fizik-4-modern-fizik/) (Heisenberg's matrices, spin, entanglement).

### Contents

**Part I — From Equations to Matrices:** the *fangcheng* method of the *Nine Chapters*, Newton, Gauss and how "Gaussian elimination" got its name; row reduction, uniqueness of the reduced echelon form, interpolation and operation counts; Sylvester's word "matrix", Cayley's 1858 memoir, Heisenberg and Born–Jordan; the invertible matrix theorem, block multiplication, LU and $PA=LU$, Strassen's algorithm; determinants from Seki and Leibniz to Cramer, Laplace, Cauchy–Binet and Dodgson (and the apocryphal Queen Victoria story), with full proofs of uniqueness, $\det(AB)=\det A\det B$, Laplace expansion and Cramer's rule.

**Part II — Vector Spaces and Linear Maps:** Grassmann, Peano's axioms and Hamming's error-correcting codes; Steinitz exchange, dimension, Grassmann's formula, row rank = column rank, Hamel bases and Zorn's lemma; linear maps, rank–nullity, change of basis, dual and double dual spaces, quotient spaces and the Fredholm alternative.

**Part III — Eigenvalues and Structure:** Euler's principal axes, planetary stability, Cauchy and Sylvester; characteristic polynomials, diagonalization, the power method; the Cayley–Hamilton theorem, minimal polynomials, generalized eigenspaces and the Jordan normal form with its existence and uniqueness proofs, the Jordan–Kronecker quarrel, matrix exponentials.

**Part IV — Inner Products and Geometry:** Gram, Schmidt, Bessel and von Neumann; Cauchy–Schwarz, Gram–Schmidt and QR, orthogonal projection and least squares, adjoints and the four fundamental subspaces; Euler's rotation theorem, Rodrigues' formula, the crystallographic restriction, Cartan–Dieudonné, quaternions and gimbal lock on Apollo; the spectral theorem, Sylvester's law of inertia, Cholesky, Courant–Fischer and "can one hear the shape of a drum?"; the singular value decomposition from Beltrami and Jordan to Eckart–Young, Golub–Kahan, the Moore–Penrose inverse, principal component analysis and the Netflix Prize.

**Part V — Applications and Horizons:** Markov's chains and *Onegin*, the Perron and Perron–Frobenius theorems, Leontief's input–output model, Leslie matrices, Google's PageRank and the gambler's ruin; condition numbers, floating point, pivoting, Gershgorin discs, $A^k\to0\iff\rho(A)<1$, Jacobi and Gauss–Seidel iteration, the QR algorithm and conjugate gradients; tensor products, Kronecker products, Schmidt decomposition and entanglement, exterior powers and a basis-free determinant, Pauli matrices and why $[X,P]=i\hbar I$ is impossible in finite dimensions.

**Appendices:** summary of definitions, theorems and formulas; chronology; who's who; selected answers; and a bibliography of primary sources and standard textbooks.

The LaTeX source is in the `kitap-dizisi/` folder of the site's repository.

*This book was prepared with the help of AI (Claude).*
