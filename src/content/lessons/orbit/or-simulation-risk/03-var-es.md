---
id: var-es
title: VaR & Expected Shortfall
summary: How banks and funds measure tail risk — historical, parametric and Monte Carlo VaR, expected shortfall and backtesting.
minutes: 22
xp: 65
tags: risk management, var, expected shortfall
---

"How much could we lose?" Risk managers answer with two numbers: **Value-at-Risk** and **Expected Shortfall**. Both are about the left tail of the P&L distribution — and both can mislead if you don't know their limits.

## Value-at-Risk

The $\alpha$-level VaR over a horizon is the loss threshold exceeded with probability $1 - \alpha$:
$$P(\text{Loss} > \text{VaR}_\alpha) = 1 - \alpha.$$

"1-day 99% VaR of \$5 million" means: on 99% of days we expect to lose less than \$5 million; on 1 day in 100 we lose more. VaR says **nothing about how much more**.

## Three ways to compute VaR

**1. Historical simulation.** Apply the last $n$ days of actual returns to today's portfolio and take the empirical quantile. Simple, captures fat tails and non-linearities — but only the ones that happened in your window.

**2. Parametric (variance–covariance).** Assume normal returns with volatility $\sigma$ (from a covariance matrix or GARCH):
$$\text{VaR}_\alpha = z_\alpha\,\sigma\,V - \mu V, \qquad z_{0.99} \approx 2.33,\; z_{0.95} \approx 1.645.$$
Fast and smooth, but it underestimates tails when returns are fat-tailed.

**3. Monte Carlo.** Simulate risk factors from a model (with fat tails, correlations, stochastic volatility), revalue the portfolio fully, and take the quantile. Flexible but only as good as the model.

## Expected Shortfall

ES (also called CVaR) is the average loss **beyond** VaR:
$$\text{ES}_\alpha = \E[\text{Loss} \mid \text{Loss} \ge \text{VaR}_\alpha].$$
For a normal distribution, $\text{ES}_\alpha = \sigma\,\frac{\varphi(z_\alpha)}{1 - \alpha}$ (with zero mean): at 97.5%, ES ≈ $2.34\sigma$, close to the 99% VaR of $2.33\sigma$.

:::widget var
{"confidence": 0.99}
:::

## Why ES replaced VaR in bank regulation

- **VaR ignores the tail's depth.** Two portfolios with the same VaR can have wildly different worst cases.
- **VaR is not subadditive.** Combining two portfolios can produce a VaR *larger* than the sum of their VaRs — penalising diversification. ES is **coherent**: it satisfies subadditivity.

The Basel Committee's Fundamental Review of the Trading Book moved market-risk capital from 99% VaR to 97.5% ES for these reasons.

## Scaling and backtesting

The square-root-of-time rule $\text{VaR}_{10d} \approx \sqrt{10}\,\text{VaR}_{1d}$ is common but assumes i.i.d. returns.

**VaR backtesting** counts exceptions: at 99% over 250 days you expect 2.5 days with losses above VaR. Far more suggests the model underestimates risk (the Kupiec test formalises this); exceptions bunched together suggest it reacts too slowly to volatility changes.

:::exercise
id: risk-var-es
title: Historical VaR and ES
--- prompt
Write `var_es(returns, alpha=0.99)` that returns a tuple `(var, es)` of **positive** loss numbers from historical returns: VaR is minus the $(1-\alpha)$ quantile of returns (use `np.quantile`), and ES is minus the mean of returns at or below that quantile.
--- starter
import numpy as np

def var_es(returns, alpha=0.99):
    r = np.asarray(returns, dtype=float)
    # your code here
    pass

rng = np.random.default_rng(0)
print(var_es(rng.normal(0, 0.01, 100_000)))
--- solution
import numpy as np

def var_es(returns, alpha=0.99):
    r = np.asarray(returns, dtype=float)
    q = np.quantile(r, 1 - alpha)
    var = -q
    es = -r[r <= q].mean()
    return var, es

rng = np.random.default_rng(0)
print(var_es(rng.normal(0, 0.01, 100_000)))
--- tests
import numpy as np
rng = np.random.default_rng(11)
x = rng.normal(0, 0.01, 400_000)
v, e = var_es(x, 0.99)
assert abs(v - 0.02326) < 0.0004, f"99% VaR of N(0, 1%) should be about 2.33%, got {v:.5f}"
assert abs(e - 0.02665) < 0.0005, f"99% ES of N(0, 1%) should be about 2.67%, got {e:.5f}"
assert e > v, "Expected shortfall must exceed VaR"
v95, _ = var_es(x, 0.95)
assert abs(v95 - 0.01645) < 0.0003, "95% VaR should be about 1.645%"
--- hint
`q = np.quantile(r, 1 - alpha)`; VaR is `-q`; ES is `-r[r <= q].mean()`.
:::

:::quiz
Q: A \$10 million portfolio has daily volatility 1.5% (zero mean, normal). What is its 1-day 99% VaR in dollars? (use z = 2.33)
= 2.33*0.015*10000000 ~ 0.1%
E: $2.33 \times 0.015 \times 10{,}000{,}000 = 349{,}500$ dollars.

Q: Using the square-root-of-time rule, what is the 10-day VaR if the 1-day VaR is \$1,000,000? (dollars)
= 1000000*sqrt(10) ~ 0.1%
E: $1{,}000{,}000 \times \sqrt{10} \approx 3{,}162{,}278$.

Q: Over 500 days, how many exceptions do you expect for a correct 99% VaR model?
= 5 ~ 0
E: $500 \times 0.01 = 5$.

Q: Which property does Expected Shortfall have that VaR lacks?
+ Subadditivity (coherence)
- Being a quantile of the loss distribution
- Being easy to backtest
- Ignoring the tail
E: ES never penalises diversification; VaR can violate subadditivity.

Q: Returns are fat-tailed. At the 99.5% level, normal (parametric) VaR is most likely…
+ Too low, underestimating risk
- Too high, overestimating risk
- Exactly right
E: Normal tails are too thin, so extreme quantiles are underestimated.
:::
