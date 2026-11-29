---
id: black-litterman-risk-parity
title: Black–Litterman & Risk Parity
summary: Blending equilibrium with views, allocating risk instead of capital, and hierarchical risk parity.
minutes: 24
xp: 80
tags: portfolio construction, black-litterman, risk parity, hrp
---

Raw mean–variance optimization is fragile. Two families of approaches dominate how professionals actually build portfolios: **Black–Litterman** stabilises expected returns, and **risk parity** sidesteps them by allocating risk.

## Black–Litterman (1992)

Start from what the market implies. If the market portfolio $w_{\text{mkt}}$ is mean–variance optimal for risk aversion $\delta$, the **implied equilibrium returns** are
$$\pi = \delta\,\Sigma\,w_{\text{mkt}}.$$
These are sensible, diversified expected returns — reverse-engineered rather than estimated.

Then express **views**: $P\mu = Q + \varepsilon$, $\varepsilon \sim N(0, \Omega)$. Each row of $P$ picks a portfolio (e.g. "tech outperforms utilities by 2%"); $\Omega$ encodes confidence. Combining prior and views by Bayes:
$$\mu_{BL} = \left[(\tau\Sigma)^{-1} + P^\top\Omega^{-1}P\right]^{-1}\left[(\tau\Sigma)^{-1}\pi + P^\top\Omega^{-1}Q\right].$$

The posterior tilts away from equilibrium only toward the views, in proportion to confidence. The resulting portfolios are intuitive: market weights plus deviations reflecting views — not the extreme corner solutions of naive optimization.

## Risk parity

Capital weights hide risk concentration. A 60/40 stock/bond portfolio gets roughly 90% of its *risk* from stocks. **Risk parity** equalises risk contributions instead.

The **risk contribution** of asset $i$ is
$$RC_i = w_i\,\frac{(\Sigma w)_i}{\sigma_p}, \qquad \sum_i RC_i = \sigma_p,$$
(Euler's theorem). Equal risk contribution (ERC) sets $RC_i = \sigma_p/N$ for all $i$.

- With zero correlations, ERC reduces to **inverse-volatility weighting**: $w_i \propto 1/\sigma_i$.
- In general it's solved numerically (it's a convex problem in a suitable form).

Since low-volatility assets (bonds) get large weights, risk parity portfolios have low volatility and are often **levered** to a target risk. Proponents argue they diversify across economic regimes; critics point to leverage and rate sensitivity (2022 was a painful year when stocks and bonds fell together).

## Hierarchical Risk Parity (HRP)

López de Prado (2016) proposed allocating with a **tree** instead of inverting the covariance matrix:

1. **Cluster** assets by correlation distance (hierarchical clustering).
2. **Quasi-diagonalise:** reorder the covariance matrix so similar assets sit together.
3. **Recursive bisection:** split the ordered list in half repeatedly, allocating between halves in inverse proportion to their variance.

HRP never inverts $\Sigma$, so it's robust to near-singular matrices, and out-of-sample it has shown lower variance than minimum-variance in many studies.

:::callout key Key idea
When expected returns are unreliable (almost always), anchor them to equilibrium (Black–Litterman) or avoid them (risk parity, HRP, minimum variance). Robustness beats theoretical optimality built on bad inputs.
:::

:::widget efficient-frontier
:::

:::quiz
Q: Two uncorrelated assets have volatilities 10% and 30%. What weight does inverse-volatility (equal risk) give the 10% asset?
= 0.75
E: Weights $\propto 1/\sigma$: $10 : 3.33$, i.e. $0.75$ and $0.25$.

Q: In Black–Litterman, what are the implied equilibrium returns?
+ $\pi = \delta\Sigma w_{\text{mkt}}$
- Historical average returns
- Analysts' forecasts
- The risk-free rate for every asset
E: They're the returns that make the market portfolio optimal.

Q: A view's uncertainty $\Omega$ grows very large. What happens to the Black–Litterman posterior?
+ It converges to the equilibrium returns $\pi$
- It converges to the view $Q$
- It becomes undefined
E: Infinite uncertainty means the view carries no weight.

Q: Why does a 60/40 portfolio concentrate risk in equities?
+ Equities are much more volatile, so they dominate the variance despite a 60% capital weight
- Bonds have negative returns
- Correlation is always 1
E: Risk contributions scale with volatility and covariance, not just capital weight.

Q: What step does HRP avoid that makes classic optimizers fragile?
+ Inverting the covariance matrix
- Estimating any covariances
- Clustering assets
E: Recursive bisection allocates without matrix inversion.
:::
