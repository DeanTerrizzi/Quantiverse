---
id: linear-algebra
title: Linear Algebra Essentials
summary: Vectors, matrices, covariance matrices, eigenvalues and PCA — the language of portfolios and factor models.
minutes: 20
xp: 55
tags: math, linear algebra, pca
---

The moment you hold more than one asset, you need linear algebra. Portfolios are vectors, risk is a matrix, and the hidden factors that drive markets are eigenvectors.

## Vectors and dot products

A portfolio of $n$ assets is a **weight vector** $w = (w_1, \dots, w_n)^\top$. With expected returns $\mu = (\mu_1, \dots, \mu_n)^\top$, the portfolio's expected return is the **dot product**
$$\mu_p = w^\top \mu = \sum_{i} w_i \mu_i.$$

Weights of 60% stocks and 40% bonds with expected returns 8% and 3% give $0.6(8\%) + 0.4(3\%) = 6\%$.

## Matrices and multiplication

A matrix $A$ ($m \times n$) maps vectors in $\R^n$ to $\R^m$. Entry $(i,j)$ of the product $AB$ is the dot product of row $i$ of $A$ with column $j$ of $B$ — so $AB$ needs the inner dimensions to match, and in general $AB \ne BA$.

Key objects:

- **Transpose** $A^\top$: flip rows and columns. $(AB)^\top = B^\top A^\top$.
- **Identity** $I$: $AI = IA = A$.
- **Inverse** $A^{-1}$: $AA^{-1} = I$, exists only if $A$ is square and non-singular (determinant $\ne 0$). Solving $Ax = b$ gives $x = A^{-1}b$ — though numerically you should *solve*, not invert.

## The covariance matrix

For $n$ assets, the **covariance matrix** $\Sigma$ has variances on the diagonal and covariances off it: $\Sigma_{ij} = \Cov(r_i, r_j) = \rho_{ij}\sigma_i\sigma_j$. The variance of a portfolio is the **quadratic form**
$$\sigma_p^2 = w^\top \Sigma\, w = \sum_i \sum_j w_i w_j \Sigma_{ij}.$$

For two assets this is $w_1^2\sigma_1^2 + w_2^2\sigma_2^2 + 2w_1w_2\rho\sigma_1\sigma_2$ — the formula behind diversification.

Covariance matrices are **symmetric** and **positive semi-definite** ($w^\top\Sigma w \ge 0$ for all $w$; variance can't be negative). Not every symmetric matrix of "correlations" you write down is valid — try the Efficient Frontier lab and set three inconsistent correlations.

:::callout example Worked example
Two assets with $\sigma_1 = 20\%$, $\sigma_2 = 10\%$, $\rho = 0.25$ and weights $w = (0.5, 0.5)$:
$$\sigma_p^2 = 0.25(0.04) + 0.25(0.01) + 2(0.25)(0.25)(0.2)(0.1) = 0.01 + 0.0025 + 0.0025 = 0.015,$$
so $\sigma_p \approx 12.2\%$ — less than the 15% average of the two volatilities.
:::

## Eigenvalues and eigenvectors

An eigenvector $v$ of $A$ is a direction that $A$ only stretches: $Av = \lambda v$, with eigenvalue $\lambda$. A symmetric matrix like $\Sigma$ has real eigenvalues and orthogonal eigenvectors, so
$$\Sigma = V \Lambda V^\top,$$
where the columns of $V$ are eigenvectors and $\Lambda$ is diagonal. Positive semi-definite means all eigenvalues are $\ge 0$.

## PCA: finding the hidden drivers

**Principal component analysis** applies this decomposition to a covariance matrix of returns. Each eigenvector is a portfolio ("principal component") and its eigenvalue is that portfolio's variance.

- For a universe of stocks, the **first component** is roughly "the market": every stock loads positively, and it often explains 30–50% of total variance.
- For a yield curve, the first three components famously look like **level, slope and curvature** and explain around 95–99% of daily moves.

:::callout key Key idea
PCA compresses many correlated assets into a few independent risk factors. It powers risk models, hedging of yield curves and statistical-arbitrage strategies that trade the residuals after removing the top factors.
:::

## Numerical linear algebra in practice

Real covariance matrices are estimated from noisy data. With many assets and few observations, the smallest eigenvalues are underestimated and inverting $\Sigma$ amplifies noise — which is why the Deep Space track covers **shrinkage**. In code, use `numpy.linalg.solve` rather than computing an inverse explicitly.

:::quiz
Q: Weights are $(0.2, 0.3, 0.5)$ and expected returns are $(5\%, 10\%, 4\%)$. What is the portfolio's expected return in %?
= 6 ~ 0.0001
E: $0.2(5) + 0.3(10) + 0.5(4) = 1 + 3 + 2 = 6\%$.

Q: Two assets each have 20% volatility and correlation $-1$. What portfolio volatility does a 50/50 mix have (in %)?
= 0 ~ 0.0001
E: $\sigma_p^2 = 0.25(0.04) + 0.25(0.04) + 2(0.25)(-1)(0.04) = 0$. Perfectly negatively correlated assets can cancel completely.

Q: $A$ is $3\times 4$ and $B$ is $4 \times 2$. What shape is $AB$?
- $4 \times 4$
+ $3 \times 2$
- $2 \times 3$
- Undefined
E: The inner dimensions (4) match, and the result takes the outer ones: $3\times2$.

Q: A covariance matrix has eigenvalues 0.05, 0.01 and $-0.002$. What can you conclude?
- It describes three uncorrelated assets
+ It is not a valid covariance matrix, since a portfolio would have negative variance
- The assets are perfectly correlated
E: Valid covariance matrices are positive semi-definite — all eigenvalues must be non-negative.

Q: In a PCA of US Treasury yield changes, the first principal component typically represents…
+ A parallel shift in the level of the curve
- A change in the slope only
- Idiosyncratic noise
- Changes in credit spreads
E: Level, slope and curvature are the first three components; level dominates.
:::
