---
id: advanced-models
title: Advanced Models & Frontiers
description: Heston, Fourier pricing, jumps, rough volatility, XVA, AMMs, RL and NLP signals.
icon: Mountain
---

Q: Heston variance dynamics
A: $dv = \kappa(\theta - v)\,dt + \xi\sqrt v\,dW^2$, with $dW^1dW^2 = \rho\,dt$.

Q: What each Heston parameter does to the smile
A: $v_0$: short-end level. $\theta$: long-end level. $\kappa$: term-structure speed. $\xi$: curvature. $\rho$: skew.

Q: Feller condition
A: $2\kappa\theta \ge \xi^2$ keeps variance strictly positive. It is often violated by calibrations.

Q: Lewis call-pricing formula
A: $C = e^{-rT}\left[F - \frac{\sqrt{FK}}{\pi}\int_0^\infty \text{Re}\left[e^{iuk}\varphi(u - \tfrac i2)\right]\frac{du}{u^2 + 1/4}\right]$, with $k = \ln(F/K)$.

Q: The "little Heston trap"
A: The textbook Heston CF jumps across the complex log's branch cut at long maturities. Gatheral's equivalent form avoids it.

Q: Merton jump-diffusion price
A: A Poisson-weighted sum of Black–Scholes prices with adjusted volatility and rate for each number of jumps.

Q: Lévy–Khintchine triplet
A: Drift $\gamma$, Brownian variance $\sigma^2$ and Lévy measure $\nu$ (the intensity of jumps of each size).

Q: Variance Gamma construction
A: Brownian motion with drift, evaluated at a gamma-distributed random clock.

Q: Fractional Brownian motion increments
A: $E[(W^H_{t+\Delta} - W^H_t)^2] = \Delta^{2H}$. $H < \tfrac12$ is rough, with negatively correlated increments.

Q: "Volatility is rough": the key estimate
A: Log realised volatility behaves like fBM with $H \approx 0.1$ (Gatheral, Jaisson and Rosenbaum).

Q: ATM skew term structure under rough volatility
A: $\psi(\tau) \propto \tau^{H - 1/2} \approx \tau^{-0.4}$, matching equity indices. Heston's skew flattens at the short end.

Q: CVA formula (discrete)
A: $(1 - R)\sum_i DF(t_i)\,EE(t_i)\,[S(t_{i-1}) - S(t_i)]$, with survival $S(t) = e^{-\lambda t}$.

Q: Credit triangle
A: $\lambda \approx s/(1 - R)$: hazard rate from the credit spread and recovery.

Q: Wrong-way risk
A: Exposure rises exactly when the counterparty becomes more likely to default.

Q: Constant-product AMM cost to buy $\Delta x$
A: $\Delta y = y\,\Delta x/(x - \Delta x)$, before fees. Impact is convex.

Q: Impermanent loss
A: $\text{IL}(r) = 2\sqrt r/(1 + r) - 1$: −5.7% for a doubling or a halving.

Q: Q-learning update
A: $Q(s,a) \leftarrow Q(s,a) + \alpha[r + \gamma\max_{a'}Q(s',a') - Q(s,a)]$.

Q: Biggest obstacle to RL in trading
A: There is no faithful simulator: limited, non-stationary data, and your own trades move the market.

Q: LLM look-ahead bias
A: A model trained after your backtest period may already "know" the outcomes. Test after its training cutoff.
