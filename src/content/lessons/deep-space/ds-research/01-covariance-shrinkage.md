---
id: covariance-shrinkage
title: Covariance Estimation & Shrinkage
summary: Why sample covariance matrices lie, what random matrix theory says about their eigenvalues, and how Ledoit–Wolf fixes them.
minutes: 24
xp: 80
tags: covariance, shrinkage, random matrix theory
---

Every portfolio optimizer, risk model and hedge depends on a covariance matrix. With many assets and limited history, the sample covariance matrix is dangerously noisy — and optimizers amplify exactly the noise. Fixing it is one of the highest-leverage skills in quant portfolio management.

## The problem of dimensionality

With $N$ assets and $T$ observations, the sample covariance matrix $S$ estimates $N(N+1)/2$ parameters. When $N$ is comparable to $T$ — 500 stocks, 2 years of daily data ($T \approx 500$) — the estimates are mostly noise. If $N > T$, $S$ is singular and can't even be inverted.

Noise doesn't spread evenly. The **eigenvalues** of $S$ are systematically distorted: the largest are too large and the smallest too small. Since mean–variance optimizers invert $S$, they load heavily on the directions with the smallest (most underestimated) variances — portfolios that look low-risk in-sample but aren't.

## Random matrix theory: the Marchenko–Pastur law

If returns were pure noise with variance $\sigma^2$, the eigenvalues of the sample correlation matrix would follow the **Marchenko–Pastur** distribution as $N, T \to \infty$ with $q = N/T$ fixed, spread over
$$\lambda_\pm = \sigma^2\left(1 \pm \sqrt{q}\right)^2.$$
With $q = 0.5$, pure-noise eigenvalues range from about 0.09 to 2.91 even though every true eigenvalue is 1.

Empirical correlation matrices of stocks show a few eigenvalues far above $\lambda_+$ (the market and sectors) and a bulk that looks like noise. **Eigenvalue clipping** replaces the bulk eigenvalues with their average while keeping the informative ones.

## Ledoit–Wolf shrinkage

Shrink the sample covariance toward a structured **target** $F$:
$$\hat\Sigma = \delta F + (1 - \delta)S, \qquad 0 \le \delta \le 1.$$
Common targets: a scaled identity, constant correlation, or a single-factor (market) model. Ledoit and Wolf (2004) derived the optimal intensity $\delta^*$ — minimising expected estimation error — in closed form from the data. It's cheap, always well-conditioned, and a standard first step in practice (`sklearn.covariance.LedoitWolf`).

This is the bias–variance trade-off again: $F$ is biased but stable, $S$ unbiased but noisy; a blend beats both.

:::exercise
id: shrink-cov
title: Shrink a covariance matrix
--- prompt
Write `shrink(S, delta)` that shrinks a covariance matrix toward a **scaled identity target** $F = \bar\sigma^2 I$, where $\bar\sigma^2$ is the average of the diagonal of $S$. Return $\delta F + (1 - \delta)S$. The tests check that shrinkage improves the **condition number** (largest / smallest eigenvalue).
--- starter
import numpy as np

def shrink(S, delta):
    S = np.asarray(S, dtype=float)
    # target = average variance times the identity
    pass

rng = np.random.default_rng(0)
R = rng.standard_normal((60, 40))      # T=60 observations of N=40 assets
S = np.cov(R, rowvar=False)
print(np.linalg.cond(S), np.linalg.cond(shrink(S, 0.3)))
--- solution
import numpy as np

def shrink(S, delta):
    S = np.asarray(S, dtype=float)
    target = np.mean(np.diag(S)) * np.eye(S.shape[0])
    return delta * target + (1 - delta) * S

rng = np.random.default_rng(0)
R = rng.standard_normal((60, 40))
S = np.cov(R, rowvar=False)
print(np.linalg.cond(S), np.linalg.cond(shrink(S, 0.3)))
--- tests
import numpy as np
rng = np.random.default_rng(9)
R = rng.standard_normal((50, 40))
S = np.cov(R, rowvar=False)
H = shrink(S, 0.4)
assert H is not None and H.shape == S.shape, "Return a matrix with the same shape"
assert np.allclose(H, H.T), "The result must stay symmetric"
assert np.allclose(shrink(S, 0.0), S), "delta = 0 should return S unchanged"
assert np.allclose(np.diag(shrink(S, 1.0)), np.mean(np.diag(S))), "delta = 1 should return the scaled identity"
assert np.linalg.cond(H) < np.linalg.cond(S) / 5, "Shrinkage should dramatically improve the condition number"
--- hint
`target = np.mean(np.diag(S)) * np.eye(S.shape[0])`, then `delta * target + (1 - delta) * S`.
:::

## Other structure

- **Factor models** ($B\Sigma_FB^\top + D$) impose low-rank-plus-diagonal structure — the industry standard for equity risk.
- **Exponential weighting** emphasises recent data when volatilities and correlations drift.
- **Separate volatility and correlation** estimation (e.g. GARCH volatilities with a slow-moving correlation matrix, as in DCC).
- **Nonlinear shrinkage** (Ledoit–Wolf 2017+) shrinks each eigenvalue individually, improving on linear shrinkage when $N$ is large.

:::callout key Key idea
A covariance estimate is only as good as the decisions it supports. Judge estimators by **out-of-sample portfolio risk**, not in-sample fit — and expect structured, shrunk estimates to win.
:::

:::quiz
Q: For $q = N/T = 0.25$ and unit variance, what is the upper Marchenko–Pastur edge $\lambda_+$?
= (1 + 0.5)^2
E: $\lambda_+ = (1 + \sqrt{0.25})^2 = 1.5^2 = 2.25$.

Q: Why do mean–variance optimizers amplify covariance estimation error?
+ They invert the covariance matrix, loading on the smallest (most underestimated) eigenvalue directions
- They ignore the covariance matrix
- They only use the diagonal
E: Inversion turns small, noisy eigenvalues into huge weights.

Q: With $\delta = 0.3$, a sample variance of 0.04 and a target variance of 0.02, what is the shrunk variance?
= 0.3*0.02 + 0.7*0.04
E: $0.3 \times 0.02 + 0.7 \times 0.04 = 0.006 + 0.028 = 0.034$.

Q: What happens to the sample covariance matrix when $N > T$?
+ It becomes singular (not invertible)
- It becomes diagonal
- Its eigenvalues all equal 1
E: Its rank is at most $T - 1$, so with more assets than observations it can't be inverted.

Q: Ledoit–Wolf shrinkage is an example of…
+ Trading a little bias for a large reduction in variance
- An unbiased estimator
- A maximum likelihood estimator
E: The target is biased but stable; blending reduces total estimation error.
:::
