---
id: linear-algebra-code
title: Linear Algebra in Code
summary: Memory layouts, BLAS levels, Eigen, why you solve instead of invert, and the decompositions quants use every day — Cholesky, eigen, SVD and QR.
minutes: 38
xp: 90
tags: c++, linear algebra, eigen, blas, cholesky, numerical stability
added: 0.3.0
requires: cpp-modern-essentials, linear-algebra
---

Covariance matrices, correlated simulations, regressions, PCA of yield curves, calibration: quantitative finance runs on linear algebra. [Linear Algebra Essentials](#/lesson/linear-algebra) covered what the operations mean. This lesson covers how to do them correctly and fast in code, where the traps are speed (how the data sits in memory) and accuracy (how rounding errors grow).

## Matrices in memory

Memory is one long row of numbers, so a matrix is stored as a flat buffer plus a **layout** that says where each element goes:

- **Row-major** (C, C++, NumPy's default): element $(i, j)$ lives at `a[i * cols + j]`. Each row is stored in one piece.
- **Column-major** (Fortran, the BLAS and LAPACK libraries, and **Eigen's default**): element $(i, j)$ lives at `a[j * rows + i]`. Each column is stored in one piece.

For example, the matrix with rows (1, 2, 3) and (4, 5, 6) is stored as `1 2 3 4 5 6` in row-major order, and `1 4 2 5 3 6` in column-major order.

The processor fetches memory in small chunks called **cache lines**, typically 64 bytes, or eight doubles. Walking through memory in order uses every number in each chunk; jumping around wastes most of it and causes **cache misses**, which can make the same arithmetic many times slower (see [The Memory Hierarchy](#/lesson/memory-hierarchy)). So loop in the order that walks memory contiguously.

Avoid `std::vector<std::vector<double>>` for numerical work: every row is a separate heap allocation, so walking the matrix means chasing pointers all over memory. Use one contiguous buffer and index it.

## Use the libraries: BLAS, LAPACK and Eigen

The **BLAS** (Basic Linear Algebra Subprograms) are a standard set of routines, organised in three levels:

| Level | Operation | Work vs. data | Example |
|---|---|---|---|
| 1 | vector–vector | $O(n)$ on $O(n)$ data | dot product, `axpy` ($y \leftarrow ax + y$) |
| 2 | matrix–vector | $O(n^2)$ on $O(n^2)$ data | covariance × weights |
| 3 | matrix–matrix | $O(n^3)$ on $O(n^2)$ data | covariance of many portfolios |

Level 3 does far more arithmetic per number loaded from memory, so tuned libraries (OpenBLAS, Intel MKL, Apple Accelerate) run it close to the processor's peak speed. They use **blocking** (working on small tiles that fit in cache), **SIMD** instructions (one instruction processing several numbers at once) and multiple threads. A naive triple loop can be 10–100× slower. Multiplying two $1{,}000 \times 1{,}000$ matrices takes about $2 \times 10^9$ floating-point operations: a few hundredths of a second for a tuned library on a modern processor, and often over a second for a naive loop. **Never write your own matrix multiply for production.** **LAPACK** builds the decompositions below on top of the BLAS.

**Eigen** is the standard C++ linear algebra library. It's header-only (nothing to build or link separately), its expression templates fuse operations, as in [Generic Programming & Automatic Differentiation](#/lesson/generic-numerics), and it exposes every decomposition below: `A.llt()` for Cholesky, `A.partialPivLu()`, `A.householderQr()`, `Eigen::SelfAdjointEigenSolver`, `Eigen::JacobiSVD`.

```cpp
#include <Eigen/Dense>

Eigen::MatrixXd cov(n, n);                         // covariance matrix, filled elsewhere
Eigen::VectorXd w(n), b(n);                        // portfolio weights, a right-hand side
double variance = w.dot(cov * w);                  // w'Σw: portfolio variance
Eigen::VectorXd x = cov.llt().solve(b);            // solve Σx = b with a Cholesky factorisation
```

## Solve, don't invert

To compute $x = A^{-1}b$, **never form $A^{-1}$**. Instead, **factorise** $A$ once, writing it as a product of simpler matrices: LU (lower triangular × upper triangular), Cholesky or QR. Then solve with **back-substitution**: a triangular system can be solved one unknown at a time, starting from one end. Forming the inverse costs about three times as much and loses accuracy, and the factorisation can be reused for many right-hand sides.

How accurate can the answer be? That's governed by the **condition number**,

$$\kappa(A) = \|A\|\,\|A^{-1}\|$$

:::symbols
**In words:** how much the matrix can stretch a vector, times how much its inverse can: a measure of how sensitive the solution is to tiny errors in the inputs.
$\|A\|$ — the norm of $A$: the most it can stretch any vector
$\kappa(A)$ — the condition number: 1 is perfect; huge means trouble
:::

Expect to lose about $\log_{10}\kappa$ significant digits from the roughly 16 that double precision provides. For example, with $\kappa = 10^5$, only about 11 digits of the answer can be trusted.

Nearly collinear factors or highly correlated assets give huge $\kappa$. Two assets with correlation 0.999 have a correlation matrix whose eigenvalues are 1.999 and 0.001, so $\kappa \approx 2{,}000$. That's why raw sample covariance matrices make optimisers unstable, and why shrinkage ([Covariance Estimation & Shrinkage](#/lesson/covariance-shrinkage)) helps.

:::callout warning Normal equations square the condition number
Fitting a regression by solving $X^\top X\beta = X^\top y$ squares $\kappa$: a well-posed problem with $\kappa = 10^6$ becomes $10^{12}$, and half your digits vanish. Use a QR decomposition (or SVD) of $X$ instead. That is what good statistics libraries do.
:::

## The decompositions quants use

- **Cholesky**, $A = LL^\top$ with $L$ lower triangular, for symmetric positive definite $A$, at half the cost of LU. Its main use in finance is simulating correlated normal numbers: draw independent standard normals $z$ and set $x = Lz$, which gives $\Cov(x) = LL^\top = A$. If the factorisation fails, the "correlation matrix" isn't positive definite, a common result of estimating correlations pairwise or with missing data. The fix is to project it to the **nearest correlation matrix** (Higham, 2002).
- **Eigen-decomposition**, $A = Q\Lambda Q^\top$, for symmetric matrices: $Q$ holds the eigenvectors and $\Lambda$ the eigenvalues on its diagonal. PCA of yield-curve changes famously finds three factors, **level, slope and curvature**, which explain most of the variance. Statistical risk models are built the same way.
- **SVD** (singular value decomposition), $A = U\Sigma V^\top$, for any matrix, even a non-square one: least squares, pseudo-inverses, low-rank approximation, and diagnosing near-collinearity through small singular values.
- **QR**, $A = QR$, with $Q$ orthogonal and $R$ upper triangular: the numerically stable route to least squares.

For example, for two standard normals with correlation 0.5, the Cholesky factor of $\begin{pmatrix}1 & 0.5\\ 0.5 & 1\end{pmatrix}$ is $L = \begin{pmatrix}1 & 0\\ 0.5 & \sqrt{0.75}\end{pmatrix}$. So set $x_1 = z_1$ and $x_2 = 0.5z_1 + 0.866z_2$. Check: $\Var(x_2) = 0.25 + 0.75 = 1$, and $\Cov(x_1, x_2) = 0.5$.

:::reveal Going deeper: floating point, pivoting and very large systems
- **Machine epsilon.** A double has a relative precision of about $2.2 \times 10^{-16}$. A **backward-stable** algorithm, such as QR or LU with pivoting, gives the exact answer to a problem within rounding of the one you posed; the condition number then sets how far that can be from the true answer.
- **Pivoting.** LU without row swaps can divide by tiny numbers and blow up rounding errors. **Partial pivoting** swaps rows to use the largest available divisor, which is why Eigen's routine is called `partialPivLu`.
- **Huge sparse systems.** PDE grids and large networks produce matrices with millions of rows but few non-zero entries. Iterative methods such as **conjugate gradients** solve them without ever factorising, using only matrix–vector products.
- **GPUs.** Level-3 operations map perfectly onto graphics processors; cuBLAS and similar libraries run large matrix products many times faster than a CPU.
:::

Now implement a Cholesky factorisation in a flat, row-major buffer.

:::exercise
id: cpp-cholesky
title: Cholesky factorisation for correlated paths
lang: cpp
--- prompt
Implement `cholesky(a, n)` for an `n × n` matrix stored **row-major in a flat vector** (element $(i, j)$ is `a[i * n + j]`). Return the lower-triangular factor $L$ in the same layout (zeros above the diagonal) with $A = LL^\top$. Return `std::nullopt` if the matrix is not symmetric, or not positive definite (a pivot $\le 0$).

$$\begin{aligned} L_{jj} &= \sqrt{A_{jj} - \sum_{k<j} L_{jk}^2}, \\[4pt] L_{ij} &= \frac{1}{L_{jj}}\Big(A_{ij} - \sum_{k<j} L_{ik}L_{jk}\Big)\quad (i > j). \end{aligned}$$
--- starter
#include <cmath>
#include <optional>
#include <vector>

std::optional<std::vector<double>> cholesky(const std::vector<double>& a, int n) {
    // check symmetry, then fill L column by column
    return std::nullopt;
}
--- solution
#include <cmath>
#include <optional>
#include <vector>

std::optional<std::vector<double>> cholesky(const std::vector<double>& a, int n) {
    for (int i = 0; i < n; ++i)
        for (int j = 0; j < i; ++j)
            if (std::fabs(a[i * n + j] - a[j * n + i]) > 1e-12) return std::nullopt;

    std::vector<double> L(static_cast<std::size_t>(n) * n, 0.0);
    for (int j = 0; j < n; ++j) {
        double diag = a[j * n + j];
        for (int k = 0; k < j; ++k) diag -= L[j * n + k] * L[j * n + k];
        if (!(diag > 0)) return std::nullopt;
        const double ljj = std::sqrt(diag);
        L[j * n + j] = ljj;
        for (int i = j + 1; i < n; ++i) {
            double s = a[i * n + j];
            for (int k = 0; k < j; ++k) s -= L[i * n + k] * L[j * n + k];
            L[i * n + j] = s / ljj;
        }
    }
    return L;
}
--- tests
    const std::vector<double> corr{1.0, 0.6, 0.3,
                                   0.6, 1.0, 0.5,
                                   0.3, 0.5, 1.0};
    auto L = cholesky(corr, 3);
    QV_CHECK(L.has_value(), "a valid correlation matrix has a Cholesky factor");
    const std::vector<double>& l = *L;
    QV_CLOSE(l[0], 1.0, 1e-12, "L(0,0) should be 1");
    QV_CLOSE(l[3], 0.6, 1e-12, "L(1,0) should equal the correlation 0.6");
    QV_CLOSE(l[4], 0.8, 1e-12, "L(1,1) should be sqrt(1 - 0.36) = 0.8");
    QV_CHECK(l[1] == 0 && l[2] == 0 && l[5] == 0, "entries above the diagonal must be zero");
    for (int i = 0; i < 3; ++i)
        for (int j = 0; j < 3; ++j) {
            double s = 0;
            for (int k = 0; k < 3; ++k) s += l[i * 3 + k] * l[j * 3 + k];
            QV_CLOSE(s, corr[i * 3 + j], 1e-12, "L times L-transpose must reproduce A");
        }
    const std::vector<double> bad{1.0, 0.9, 0.9, 0.9, 1.0, -0.9, 0.9, -0.9, 1.0};
    QV_CHECK(!cholesky(bad, 3).has_value(), "this 'correlation' matrix is not positive definite");
    const std::vector<double> asym{1.0, 0.5, 0.2, 1.0};
    QV_CHECK(!cholesky(asym, 2).has_value(), "a non-symmetric matrix should be rejected");
--- hint
Work column by column. For column `j`, compute the diagonal first (return `std::nullopt` if it is not positive), then fill the entries below it using the formula. Element `(i, k)` is `L[i * n + k]`.
:::

:::callout key Key takeaways
- A matrix is a flat buffer plus a layout: row-major `a[i * cols + j]` or column-major `a[j * rows + i]`. Loop in memory order, and use one contiguous buffer.
- Use tuned BLAS, LAPACK and Eigen: level-3 routines do lots of arithmetic per number loaded and run near peak speed.
- Solve, don't invert: factorise once and back-substitute.
- You lose about $\log_{10}\kappa$ digits; normal equations square $\kappa$, so fit regressions with QR or SVD.
- Cholesky simulates correlated normals and fails on matrices that aren't positive definite; eigen-decomposition gives PCA; SVD diagnoses near-collinearity.
:::

:::quiz
Q: In a row-major `n × n` matrix stored in a flat buffer, where is element $(i, j)$?
+ `a[i * n + j]`
- `a[j * n + i]`
- `a[i + j]`
- `a[i * j]`
H: In row-major order a whole row is stored before the next one starts. How many elements come before row $i$, and how far along that row is column $j$?
E: Rows are contiguous; Eigen and BLAS default to column-major, `a[j * n + i]`.

Q: Why are BLAS Level 3 routines so much faster per flop than Levels 1 and 2?
+ They do $O(n^3)$ work on $O(n^2)$ data, so blocking keeps data in cache and the arithmetic units busy
- They use a different number format
- They skip half of the multiplications
- Level 3 routines run on the GPU automatically
H: Compare the work with the data: a matrix–matrix multiply does about $n^3$ operations on about $n^2$ numbers. What does doing lots of work per number loaded allow?
E: High arithmetic intensity lets tuned libraries approach peak FLOPs.

Q: You need $x = A^{-1}b$. What should you do?
+ Factorise $A$ (LU, Cholesky or QR) and solve; never form the inverse explicitly
- Compute `inverse(A)` and multiply by $b$
- Use Gaussian elimination without pivoting
- Iterate $x \leftarrow Ax$ until convergence
H: Computing a full inverse is more work and loses more accuracy than you need. Which option solves for $x$ directly from a factorisation of $A$?
E: Solving is cheaper and more accurate, and the factorisation can be reused.

Q: A matrix has condition number $10^8$. Roughly how many significant digits can you lose solving $Ax = b$ in double precision?
= 8
H: A rule of thumb: you lose about $\log_{10}$ of the condition number in significant digits.
E: You lose about $\log_{10}\kappa$ digits of the roughly 16 that double precision provides.

Q: Your Cholesky factorisation of an estimated correlation matrix fails. What is the likely cause?
+ The estimated matrix is not positive definite (e.g. from pairwise or missing-data estimation)
- The matrix is too large
- Cholesky only works on diagonal matrices
- The matrix has ones on the diagonal
H: Cholesky only works on positive definite matrices. Estimating correlations pairwise or with missing data can break which property?
E: Repair it by projecting to the nearest correlation matrix, then factorise.

Q: Why avoid solving regressions through the normal equations $X^\top X\beta = X^\top y$?
+ Forming $X^\top X$ squares the condition number, losing accuracy
- It gives a biased estimator
- It only works with one regressor
- It requires an SVD anyway
H: The condition number of $X^\top X$ is the *square* of that of $X$. What does squaring a large condition number do to accuracy?
E: QR or SVD of $X$ solves the same least-squares problem stably.
:::
