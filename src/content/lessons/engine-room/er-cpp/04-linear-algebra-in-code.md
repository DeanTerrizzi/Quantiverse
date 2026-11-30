---
id: linear-algebra-code
title: Linear Algebra in Code
summary: Memory layouts, BLAS levels, Eigen, why you solve instead of invert, and the decompositions quants use every day — Cholesky, eigen, SVD and QR.
minutes: 28
xp: 90
tags: c++, linear algebra, eigen, blas, cholesky, numerical stability
added: 0.3.0
---

Covariance matrices, correlated simulations, regressions, PCA of yield curves, calibration Jacobians: quantitative finance runs on linear algebra. The [maths lesson](#/lesson/linear-algebra) covered what the operations mean. This one covers how to do them correctly and fast in code.

## Matrices in memory

Memory is one-dimensional, so a matrix is a flat buffer plus a **layout**:

- **Row-major** (C, C++, NumPy's default): element $(i, j)$ lives at `a[i * cols + j]`. Rows are contiguous.
- **Column-major** (Fortran, BLAS and LAPACK, and **Eigen's default**): element $(i, j)$ lives at `a[j * rows + i]`. Columns are contiguous.

Loop in the order that walks memory contiguously, or pay for cache misses (see [The Memory Hierarchy](#/lesson/memory-hierarchy)). Avoid `std::vector<std::vector<double>>` for numerical work: every row is a separate heap allocation, so walking the matrix means chasing pointers. Use one contiguous buffer and index it.

## Use the libraries: BLAS, LAPACK and Eigen

The **BLAS** (Basic Linear Algebra Subprograms) define three levels:

| Level | Operation | Work vs. data | Example |
|---|---|---|---|
| 1 | vector–vector | $O(n)$ on $O(n)$ data | dot product, `axpy` |
| 2 | matrix–vector | $O(n^2)$ on $O(n^2)$ data | covariance × weights |
| 3 | matrix–matrix | $O(n^3)$ on $O(n^2)$ data | covariance of many portfolios |

Level 3 does far more arithmetic per byte loaded, so tuned libraries (OpenBLAS, Intel MKL, Apple Accelerate) run it close to the processor's peak using blocking, SIMD and multiple threads. A naive triple loop can be 10–100× slower. **Never write your own matrix multiply for production.**

**Eigen** is the standard header-only C++ library. Its expression templates fuse operations, and it exposes every decomposition below: `A.llt()` for Cholesky, `A.partialPivLu()`, `A.householderQr()`, `Eigen::SelfAdjointEigenSolver`, `Eigen::JacobiSVD`.

## Solve, don't invert

To compute $x = A^{-1}b$, **never form $A^{-1}$**. Factorise $A$ once (LU, Cholesky or QR) and solve with triangular back-substitution. Forming the inverse costs about three times as much and loses accuracy. The factorisation can also be reused for many right-hand sides.

Accuracy is governed by the **condition number** $\kappa(A) = \|A\|\,\|A^{-1}\|$: expect to lose about $\log_{10}\kappa$ significant digits. Nearly collinear factors or highly correlated assets give huge $\kappa$, which is why raw sample covariance matrices make optimisers unstable and why shrinkage ([Covariance Shrinkage](#/lesson/covariance-shrinkage)) helps.

:::callout warning Normal equations square the condition number
Fitting a regression by solving $X^\top X\beta = X^\top y$ squares $\kappa$: a well-posed problem with $\kappa = 10^6$ becomes $10^{12}$, and half your digits vanish. Use a QR decomposition (or SVD) of $X$ instead. That is what good statistics libraries do.
:::

## The decompositions quants use

- **Cholesky** $A = LL^\top$ for symmetric positive definite $A$, at half the cost of LU. To simulate correlated normals, draw independent $z$ and set $x = Lz$, which gives $\text{Cov}(x) = LL^\top = A$. If the factorisation fails, the "correlation matrix" is not positive definite, a common result of estimating correlations pairwise or with missing data. The fix is to project to the **nearest correlation matrix** (Higham, 2002).
- **Eigen-decomposition** $A = Q\Lambda Q^\top$ for symmetric matrices. PCA of yield-curve changes famously finds three factors, **level, slope and curvature**, which explain most of the variance. Statistical risk models are built the same way.
- **SVD** $A = U\Sigma V^\top$ for any matrix: least squares, pseudo-inverses, low-rank approximation, and diagnosing near-collinearity through small singular values.
- **QR** $A = QR$: the numerically stable route to least squares.

:::exercise
id: cpp-cholesky
title: Cholesky factorisation for correlated paths
lang: cpp
--- prompt
Implement `cholesky(a, n)` for an `n × n` matrix stored **row-major in a flat vector** (element $(i, j)$ is `a[i * n + j]`). Return the lower-triangular factor $L$ in the same layout (zeros above the diagonal) with $A = LL^\top$. Return `std::nullopt` if the matrix is not symmetric, or not positive definite (a pivot $\le 0$).

$$L_{jj} = \sqrt{A_{jj} - \sum_{k<j} L_{jk}^2}, \qquad L_{ij} = \frac{1}{L_{jj}}\Big(A_{ij} - \sum_{k<j} L_{ik}L_{jk}\Big)\quad (i > j).$$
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

:::quiz
Q: In a row-major `n × n` matrix stored in a flat buffer, where is element $(i, j)$?
+ `a[i * n + j]`
- `a[j * n + i]`
- `a[i + j]`
- `a[i * j]`
E: Rows are contiguous; Eigen and BLAS default to column-major, `a[j * n + i]`.

Q: Why are BLAS Level 3 routines so much faster per flop than Levels 1 and 2?
+ They do $O(n^3)$ work on $O(n^2)$ data, so blocking keeps data in cache and the arithmetic units busy
- They use a different number format
- They skip half of the multiplications
- Level 3 routines run on the GPU automatically
E: High arithmetic intensity lets tuned libraries approach peak FLOPs.

Q: You need $x = A^{-1}b$. What should you do?
+ Factorise $A$ (LU, Cholesky or QR) and solve; never form the inverse explicitly
- Compute `inverse(A)` and multiply by $b$
- Use Gaussian elimination without pivoting
- Iterate $x \leftarrow Ax$ until convergence
E: Solving is cheaper and more accurate, and the factorisation can be reused.

Q: A matrix has condition number $10^8$. Roughly how many significant digits can you lose solving $Ax = b$ in double precision?
= 8
E: You lose about $\log_{10}\kappa$ digits of the roughly 16 that double precision provides.

Q: Your Cholesky factorisation of an estimated correlation matrix fails. What is the likely cause?
+ The estimated matrix is not positive definite (e.g. from pairwise or missing-data estimation)
- The matrix is too large
- Cholesky only works on diagonal matrices
- The matrix has ones on the diagonal
E: Repair it by projecting to the nearest correlation matrix, then factorise.

Q: Why avoid solving regressions through the normal equations $X^\top X\beta = X^\top y$?
+ Forming $X^\top X$ squares the condition number, losing accuracy
- It gives a biased estimator
- It only works with one regressor
- It requires an SVD anyway
E: QR or SVD of $X$ solves the same least-squares problem stably.
:::
