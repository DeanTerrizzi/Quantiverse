---
id: portfolio-risk
title: Portfolios & Risk
description: Diversification, CAPM, factors, VaR and position sizing.
icon: ChartPie
---

Q: Portfolio variance
A: $\sigma_p^2 = w^\top\Sigma w$; for two assets $w_1^2\sigma_1^2 + w_2^2\sigma_2^2 + 2w_1w_2\rho\sigma_1\sigma_2$.

Q: Diversification limit with $N$ assets, equal vol $\sigma$, correlation $\rho$
A: $\sigma_p^2 = \frac{\sigma^2}{N} + (1 - \frac1N)\rho\sigma^2 \to \rho\sigma^2$.

Q: Global minimum-variance portfolio
A: $w = \dfrac{\Sigma^{-1}\mathbf{1}}{\mathbf{1}^\top\Sigma^{-1}\mathbf{1}}$.

Q: Tangency (max-Sharpe) portfolio
A: $w \propto \Sigma^{-1}(\mu - r_f\mathbf{1})$.

Q: CAPM
A: $\E[R_i] - r_f = \beta_i(\E[R_m] - r_f)$, with $\beta_i = \Cov(R_i, R_m)/\Var(R_m)$.

Q: Alpha
A: The intercept in $R_i - r_f = \alpha + \beta(R_m - r_f) + \varepsilon$ — return not explained by factor exposure.

Q: Fama–French factors
A: Market, size (SMB), value (HML); the five-factor model adds profitability (RMW) and investment (CMA). Momentum is often added separately.

Q: Fundamental law of active management
A: $IR \approx IC\times\sqrt{\text{breadth}}$ (times the transfer coefficient under constraints).

Q: Value-at-Risk (normal, zero mean)
A: $\text{VaR}_\alpha = z_\alpha\,\sigma\,V$; $z_{0.95} \approx 1.645$, $z_{0.99} \approx 2.33$.

Q: Expected shortfall
A: Average loss beyond VaR. Coherent (subadditive), unlike VaR.

Q: Kelly fraction for a bet paying $b$ with win probability $p$
A: $f^* = p - \dfrac{1-p}{b}$; even money: $2p - 1$.

Q: Continuous-time Kelly leverage
A: $f^* = \mu/\sigma^2$, with growth rate $SR^2/2$.

Q: Half-Kelly trade-off
A: About 75% of the growth rate with half the volatility.

Q: Risk contribution of asset $i$
A: $RC_i = w_i(\Sigma w)_i/\sigma_p$; they sum to $\sigma_p$.

Q: Ledoit–Wolf shrinkage
A: $\hat\Sigma = \delta F + (1 - \delta)S$ — blend the noisy sample covariance with a structured target.
