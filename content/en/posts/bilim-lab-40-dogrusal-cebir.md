---
title: "Bilim Lab 40 · Linear Algebra: Seeing What Matrices Do"
date: 2026-12-22T00:45:00+03:00
summary: "A lab for watching a matrix bend, rotate and squash the plane: drag the basis vectors, see the determinant as an area and eigenvectors as lines that stay put; with a matrix calculator, an equation solver, 3D transforms, least squares and Markov–Fibonacci iterations."
tags: ["Bilim Lab", "Mathematics", "Linear algebra", "Simulation"]
category: "App"
math: true
---

A matrix is less a table of numbers than a motion: it sends every point of the plane to another point. To see which motion it is, two things are enough: where the unit vector î of the x axis goes and where the unit vector ĵ of the y axis goes. The columns of the matrix are exactly these two images. In this lab you build the matrix yourself by dragging î and ĵ with the mouse; the grid, shapes and vectors bend at once, and the determinant, eigenvalues and singular values update with them. The interface is in Turkish.

<div class="app-actions">
<a class="pdf-card" href="/bilim-lab/40/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/></svg></span>
  <span class="pdf-text"><strong>Open the simulation</strong><small>Runs in the browser · Turkish interface</small></span>
</a>
</div>

<div class="app-shots single">
  <figure><img src="/bilim-lab/ekran/40.jpg" alt="A green star stretched over a skewed grid, orange and blue basis vectors and two dashed eigenvector lines; beside it the matrix A = [2 1; 1 3], determinant 5, eigenvalues 3.62 and 1.38" loading="lazy"><figcaption>Symmetric A = [2 1; 1 3]: the unit square becomes a parallelogram five times larger; the two eigenvector lines are perpendicular and only their lengths change</figcaption></figure>
</div>

### What's inside

- **Transformation lab:** build the matrix by dragging î and ĵ or typing numbers; layers for the grid, a ghost (untransformed) grid, the determinant parallelogram, the ellipse image of the unit circle, eigenvector lines, a vector field and shapes.
- **13 preset transformations:** rotation, reflection, shear, scaling, projection, a singular matrix, a symmetric matrix, a spiral, Fibonacci, an inverse, a Lorentz (hyperbolic) rotation and a Markov matrix.
- **Shapes and vectors:** the letter F, a house, a face, a star, a circle or a shape you draw; add as many vectors as you like, select them, snap them to an eigenvector. For the selected vector: Av, the length ratio, the angle and A⁻¹v.
- **Composite transformations:** push transformations onto a stack, play them in order, reverse the order and see AB ≠ BA for yourself.
- **Charts:** the trace–determinant map (equilibrium types of x' = Ax; click to pick a matrix), |Av| around the unit circle with the singular values, and the growth of Aⁿv with the slope of the dominant eigenvalue.
- **Matrix calculator:** for 2×2 up to 4×4, determinant, inverse, transpose, products, trace, rank, eigenvalues (complex ones included), the characteristic polynomial and Gauss–Jordan steps row by row.
- **Linear systems:** the intersection of two lines in 2×2, singular and ill-conditioned systems; 3×3 solutions.
- **3D transformations:** the image of the unit cube, the determinant as a volume factor, rotation about an axis, projection, a rank-1 matrix.
- **Least squares and PCA:** click to add points or drag them; vertical residuals versus perpendicular distances, the normal equations AᵀA x = Aᵀy. Kepler's third law with real planetary data.
- **Iterated systems:** Fibonacci rabbits, two- and three-state weather (Markov), city–country migration, a Leslie population matrix; the dominant eigenvalue and the stationary distribution.
- **Reference:** a catalogue of transformations, a formula card, common mistakes, a timeline from Cayley to Google's PageRank and applications. A theory section, 8 "Try it yourself" questions, a code for sharing the state, undo, an event log, CSV and image downloads.

### Model

A 2×2 matrix $A = \begin{pmatrix} a & b \\ c & d \end{pmatrix}$ sends a vector $\mathbf v$ to $A\mathbf v$. The determinant is the factor by which areas grow and the trace is the sum of the eigenvalues:

$$\det A = ad - bc = \lambda_1\lambda_2,\qquad \operatorname{tr} A = a + d = \lambda_1 + \lambda_2,\qquad \lambda = \frac{\operatorname{tr}}{2} \pm \sqrt{\frac{\operatorname{tr}^2}{4} - \det A}$$

If the square root is of a negative number the eigenvalues are complex and the transformation contains a rotation. Every matrix splits as $A = U\Sigma V^{\mathsf T}$: a rotation, a stretch along the axes and another rotation (the singular value decomposition); σ₁ and σ₂ are the semi-axes of the ellipse that the unit circle becomes. For larger matrices the characteristic polynomial comes from the Faddeev–LeVerrier method and its roots from the Durand–Kerner iteration; inverses and linear systems use Gauss–Jordan elimination with partial pivoting.

### Validation

- **det(AB) = det A · det B:** relative difference 1.8×10⁻¹⁶ for random 4×4 matrices.
- **Inverse:** for the ill-conditioned 4×4 Hilbert matrix ‖HH⁻¹ − I‖ = 3.4×10⁻¹³ and the corner entry is exactly 2800.
- **Eigenvalues:** 3.618034 and 1.381966 = (5 ± √5)/2 for [2 1; 1 3]; for a 3×3 symmetric matrix the polynomial roots match Jacobi rotations (6.66908, 3.47602, 1.85490).
- **Cayley–Hamilton:** the matrix leaves a residual of 1×10⁻¹⁷ in its own characteristic polynomial.
- **Singular value decomposition:** ‖UΣVᵀ − A‖ = 2.2×10⁻¹⁶ and σ₁σ₂ = |det A| = 1.67.
- **Fibonacci:** [1 1; 1 0]⁵⁰ gives F₅₀ = 12,586,269,025 (the same as Binet's formula) and the ratio φ.
- **Power iteration:** dominant eigenvalue 3.618033989, with the error shrinking by 0.3822 per step (theory λ₂/λ₁ = 0.3820).
- The **least squares, area ratio, Markov and Gauss = Cramer** tests also match closed-form results.

### Simplifications

The lab works with 2×2 matrices and the tools with matrices up to 4×4. Arithmetic is in floating point; rounding errors can grow for badly conditioned matrices, and the page shows this with the condition number. Repeated eigenvalues are clustered and polished, yet two close but different eigenvalues may still look like one on screen. "Play the transformation" draws (1 − t)I + tA in between: a linear blend, so during a rotation the shape seems to shrink a little half-way. The rates in the Markov, migration and Leslie examples are for teaching; the planetary data in the Kepler example are from NASA.

This simulation was made with the help of AI (Claude). The whole series: [Bilim Lab](/en/posts/bilim-lab/).
