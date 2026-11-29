---
id: trading-ml
title: Microstructure, Execution & ML
description: Spreads, impact, market making, backtesting and ML hygiene.
icon: ChartCandlestick
---

Q: Three components of the bid–ask spread
A: Order-processing costs, inventory risk and adverse selection.

Q: Roll's spread estimator
A: $s = 2\sqrt{-\Cov(\Delta p_t, \Delta p_{t-1})}$.

Q: Microprice (imbalance-weighted)
A: $I\cdot P_{\text{ask}} + (1 - I)\cdot P_{\text{bid}}$ with $I = Q_b/(Q_b + Q_a)$.

Q: Kyle's lambda (one period)
A: $\lambda = \dfrac{\sqrt{\Sigma_0}}{2\sigma_u}$ — price impact per unit of order flow.

Q: Avellaneda–Stoikov reservation price
A: $r = s - q\gamma\sigma^2(T - t)$.

Q: Avellaneda–Stoikov optimal total spread
A: $\gamma\sigma^2(T - t) + \frac{2}{\gamma}\ln\!\left(1 + \frac{\gamma}{k}\right)$.

Q: Square-root impact law
A: $\Delta P \approx Y\sigma_{\text{daily}}\sqrt{Q/V_{\text{daily}}}$, with $Y \sim 1$.

Q: Almgren–Chriss optimal holdings
A: $x(t) = X\dfrac{\sinh(\kappa(T - t))}{\sinh(\kappa T)}$, $\kappa \approx \sqrt{\lambda\sigma^2/\eta}$; $\lambda = 0$ gives TWAP.

Q: Implementation shortfall
A: Execution cost measured against the arrival (decision) price, including unfilled quantity.

Q: Look-ahead bias
A: Using information not available at decision time (same-bar signals, restated data, full-sample normalisation).

Q: Survivorship bias
A: Testing only on assets that survived to today, excluding failures.

Q: Expected maximum Sharpe of $N$ zero-skill strategies over $T$ years
A: $\approx \E[\max_N Z]/\sqrt{T}$, growing like $\sqrt{2\ln N}$.

Q: Purged k-fold cross-validation
A: Remove training samples whose label windows overlap the test fold, plus an embargo after it, to prevent leakage.

Q: Triple-barrier labeling
A: Label each event by which barrier is hit first: profit-take, stop-loss, or the time limit.

Q: Ridge vs. lasso
A: Ridge (L2) shrinks coefficients; lasso (L1) can set them exactly to zero (feature selection).
