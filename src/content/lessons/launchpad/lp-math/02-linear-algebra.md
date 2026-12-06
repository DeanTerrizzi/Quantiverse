---
id: linear-algebra
title: Linear Algebra Essentials
summary: Vectors, matrices, covariance matrices, eigenvalues and PCA — the language of portfolios and factor models.
minutes: 28
xp: 55
tags: math, linear algebra, pca
requires: reading-math, random-variables
---

The moment you hold more than one investment, you're juggling lists and tables of numbers: a list of how much you hold in each, a list of their expected returns, a table of how each pair moves together. **Linear algebra** is the toolkit for working with such lists and tables as single objects.

In this language, a portfolio is a **vector**, risk is a **matrix**, and the hidden forces that move whole markets turn out to be **eigenvectors**. This lesson explains each of those words from scratch.

## Vectors and dot products

A **vector** is a list of numbers treated as one object. A portfolio of $n$ assets can be written as a **weight vector** $w = (w_1, \dots, w_n)^\top$, where $w_i$ is the share of your money in asset $i$. (The little $\top$, "transpose", means the list is written as a column; more on that below.)

To combine two vectors of the same length, multiply their matching entries and add up the results. That's the **dot product**. If $\mu = (\mu_1, \dots, \mu_n)^\top$ lists the assets' expected returns, the portfolio's expected return is:

$$\mu_p = w^\top \mu = \sum_{i} w_i \mu_i$$

:::symbols
**In words:** the portfolio's expected return is each weight times its asset's expected return, added up.
$w$ — the weights: the share of the portfolio in each asset
$\mu$ — the expected returns of the assets
$w^\top \mu$ — the dot product of the two lists
:::

With 60% in stocks expected to return 8% and 40% in bonds expected to return 3%: $0.6 \times 8\% + 0.4 \times 3\% = 6\%$.

## Matrices

A **matrix** is a rectangular grid of numbers. An $m \times n$ matrix has $m$ rows and $n$ columns.

To multiply a matrix by a vector, take the dot product of each row with the vector:
$$\begin{pmatrix} 1 & 2 \\ 3 & 4 \end{pmatrix}\begin{pmatrix} 1 \\ 1 \end{pmatrix} = \begin{pmatrix} 1 \cdot 1 + 2 \cdot 1 \\ 3 \cdot 1 + 4 \cdot 1 \end{pmatrix} = \begin{pmatrix} 3 \\ 7 \end{pmatrix}.$$

Multiplying two matrices works the same way: the entry in row $i$, column $j$ of $AB$ is the dot product of row $i$ of $A$ with column $j$ of $B$. So the rows of $A$ must be as long as the columns of $B$. Order matters: in general $AB \ne BA$, unlike ordinary numbers.

A few special matrices and operations:

- The **transpose** $A^\top$ swaps rows and columns: the first row becomes the first column. One rule to remember: $(AB)^\top = B^\top A^\top$.
- The **identity matrix** $I$ has 1s down its diagonal and 0s elsewhere. Multiplying by it changes nothing, like multiplying a number by 1.
- The **inverse matrix** $A^{-1}$ undoes $A$, like dividing: $AA^{-1} = I$. It exists only for square matrices whose **determinant** isn't zero.

The inverse is how you solve several equations at once. The pair $x + y = 3$ and $x - y = 1$ is the matrix equation
$$\begin{pmatrix} 1 & 1 \\ 1 & -1 \end{pmatrix}\begin{pmatrix} x \\ y \end{pmatrix} = \begin{pmatrix} 3 \\ 1 \end{pmatrix},$$
written $Ax = b$, with the solution $x = A^{-1}b$: here $x = 2$, $y = 1$. A zero determinant means the equations repeat or contradict each other, so there's no single answer. In code, ask the computer to *solve* $Ax = b$ directly rather than computing $A^{-1}$ and multiplying: it's faster and more accurate.

## The covariance matrix

For $n$ assets, the **covariance matrix** $\Sigma$ (capital sigma) collects every variance and covariance in one table: asset $i$'s variance sits on the diagonal at position $(i, i)$, and the covariance of assets $i$ and $j$ sits at $(i, j)$:
$$\Sigma_{ij} = \Cov(r_i, r_j) = \rho_{ij}\,\sigma_i\,\sigma_j.$$

The variance of a whole portfolio is then:

$$\sigma_p^2 = w^\top \Sigma\, w = \sum_i \sum_j w_i w_j \Sigma_{ij}$$

:::symbols
**In words:** add up every pair of weights times the covariance of that pair of assets.
$\sigma_p^2$ — the variance of the portfolio's return; its square root is the portfolio's volatility
$\Sigma_{ij}$ — the covariance of assets $i$ and $j$ (or the variance of asset $i$ when $i = j$)
$w^\top \Sigma\, w$ — the same sum in matrix shorthand, called a **quadratic form**
:::

For two assets it's $w_1^2\sigma_1^2 + w_2^2\sigma_2^2 + 2w_1w_2\rho\sigma_1\sigma_2$, the formula behind diversification from *Random Variables & Expectation*.

:::callout example Worked example
Two assets with volatilities $\sigma_1 = 20\%$ and $\sigma_2 = 10\%$, correlation $\rho = 0.25$, and half your money in each:
1. First asset's own part: $0.5^2 \times 0.2^2 = 0.25 \times 0.04 = 0.01$.
2. Second asset's own part: $0.5^2 \times 0.1^2 = 0.25 \times 0.01 = 0.0025$.
3. The pair's covariance part: $2 \times 0.5 \times 0.5 \times 0.25 \times 0.2 \times 0.1 = 0.0025$.
4. Total variance $0.015$, so the portfolio's volatility is $\sqrt{0.015} \approx 12.2\%$: less than 15%, the average of the two volatilities.
:::

Covariance matrices always have two properties. They're **symmetric** ($\Sigma_{ij} = \Sigma_{ji}$, since $A$ moves with $B$ exactly as $B$ moves with $A$), and they're **positive semi-definite**: $w^\top \Sigma\, w \ge 0$ for every possible portfolio $w$, because no portfolio can have negative variance.

That second property means you can't write down just any table of correlations. Suppose A and B are correlated +0.9, B and C +0.9, but A and C −0.9. If A moves almost exactly with B, and B almost exactly with C, then A must move almost exactly with C too, so the table is impossible. Some portfolio would come out with negative variance. Try entering inconsistent correlations in the Efficient Frontier lab and see what happens.

## Eigenvalues and eigenvectors

A matrix transforms vectors: it stretches, squashes and turns them. An **eigenvector** of $A$ is a special direction that the matrix only stretches, without turning:

$$Av = \lambda v$$

:::symbols
**In words:** multiplying the eigenvector by the matrix gives back the same vector, just scaled by a number.
$v$ — the eigenvector: a direction the matrix doesn't turn
$\lambda$ — the eigenvalue: how much that direction gets stretched
:::

For example, $A = \begin{pmatrix} 2 & 0 \\ 0 & 3 \end{pmatrix}$ stretches the horizontal direction by 2 and the vertical direction by 3, so those are its eigenvectors, with eigenvalues 2 and 3.

Symmetric matrices like $\Sigma$ are especially well behaved: their eigenvalues are real numbers, and their eigenvectors are at right angles to each other. So a covariance matrix can always be split up as
$$\Sigma = V \Lambda V^\top,$$
where the columns of $V$ are the eigenvectors and $\Lambda$ (capital lambda) is a diagonal matrix holding the eigenvalues. "Positive semi-definite" turns out to mean exactly that every eigenvalue is zero or more.

## PCA: finding the hidden drivers

**Principal component analysis** (PCA) applies that split to the covariance matrix of many assets' returns. Each eigenvector is a portfolio, called a **principal component**, and its eigenvalue is that portfolio's variance. Sorted from largest eigenvalue to smallest, the components are the directions in which the market moves most, then second most, and so on, each unrelated to the ones before.

- For a set of stocks, the **first component** is roughly "the market": every stock has a positive weight in it, and it often explains 30–50% of all the variation.
- For a **yield curve** (interest rates for different lengths of loan), the first three components famously look like **level** (all rates move together), **slope** (short and long rates move apart) and **curvature** (the middle moves against the ends). Together they explain around 95–99% of daily moves.

:::callout key Key idea
PCA boils many correlated assets down to a few independent risk factors. It powers risk models, the hedging of interest-rate positions, and statistical-arbitrage strategies that trade whatever is left after the biggest factors are removed.
:::

## Linear algebra on real data

Real covariance matrices are estimated from noisy data. With many assets and few observations, the smallest eigenvalues come out too small, and inverting $\Sigma$ blows that noise up into wild portfolio weights. That's why the Deep Space track covers **shrinkage**, a way of cleaning up such estimates. In code, use `numpy.linalg.solve` rather than computing an inverse explicitly.

:::callout key Key takeaways
- A vector is a list of numbers; the dot product multiplies matching entries and adds. Portfolio return is $w^\top\mu$.
- Matrix products are rows times columns, and order matters. The inverse solves systems of equations.
- The covariance matrix holds every variance and covariance; portfolio variance is $w^\top \Sigma w$.
- Eigenvectors are directions a matrix only stretches; eigenvalues are the stretch factors.
- PCA finds the main independent drivers of many assets: the market for stocks; level, slope and curvature for rates.
:::

:::quiz
Q: Weights are $(0.2, 0.3, 0.5)$ and expected returns are $(5\%, 10\%, 4\%)$. What is the portfolio's expected return in %?
= 6 ~ 0.0001
H: A portfolio's expected return is a weighted sum: multiply each weight by its asset's expected return, then add the results.
E: $0.2(5) + 0.3(10) + 0.5(4) = 1 + 3 + 2 = 6\%$.

Q: Two assets each have 20% volatility and correlation $-1$. What portfolio volatility does a 50/50 mix have (in %)?
= 0 ~ 0.0001
H: Portfolio variance is $w_1^2\sigma_1^2 + w_2^2\sigma_2^2 + 2w_1w_2\rho\,\sigma_1\sigma_2$. With $\rho = -1$, see what the last term does to the first two.
E: $\sigma_p^2 = 0.25(0.04) + 0.25(0.04) + 2(0.25)(-1)(0.04) = 0$. Perfectly negatively correlated assets can cancel completely.

Q: $A$ is $3\times 4$ and $B$ is $4 \times 2$. What shape is $AB$?
- $4 \times 4$
+ $3 \times 2$
- $2 \times 3$
- Undefined
H: To multiply matrices, the inner sizes must match (columns of $A$ = rows of $B$). The result has the rows of $A$ and the columns of $B$.
E: The inner dimensions (4) match, and the result takes the outer ones: $3\times2$.

Q: A covariance matrix has eigenvalues 0.05, 0.01 and $-0.002$. What can you conclude?
- It describes three uncorrelated assets
+ It is not a valid covariance matrix, since a portfolio would have negative variance
- The assets are perfectly correlated
H: Any portfolio's variance is $w^\top \Sigma w$, and a variance can never be negative. What would a negative eigenvalue mean for a portfolio built along its eigenvector?
E: Valid covariance matrices are positive semi-definite — all eigenvalues must be non-negative.

Q: In a PCA of US Treasury yield changes, the first principal component typically represents…
+ A parallel shift in the level of the curve
- A change in the slope only
- Idiosyncratic noise
- Changes in credit spreads
H: On most days, yields of all maturities rise or fall together. The first principal component is the single biggest move they share.
E: Level, slope and curvature are the first three components; level dominates.
:::
