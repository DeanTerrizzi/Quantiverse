---
id: returns
title: "Returns: Simple, Log & Compounded"
summary: How to measure performance correctly — simple vs. log returns, aggregation rules and volatility drag.
minutes: 16
xp: 50
tags: finance, returns, volatility drag
---

"The stock returned 10%" sounds unambiguous. It isn't. Quants use two kinds of return, each with different algebra, and mixing them up causes real errors.

## Simple and log returns

For a price moving from $P_0$ to $P_1$ (including any dividend):

$$R = \frac{P_1 - P_0}{P_0} \quad(\text{simple return}), \qquad r = \ln\frac{P_1}{P_0} = \ln(1 + R) \quad(\text{log return}).$$

For small moves they're nearly equal, since $\ln(1 + R) \approx R - R^2/2$. For big moves they differ a lot: a rise from 100 to 150 is $R = 50\%$ but $r = 40.5\%$.

## Aggregation rules

**Across time, log returns add:**
$$r_{0 \to T} = r_1 + r_2 + \dots + r_T,$$
because $\ln\frac{P_T}{P_0} = \sum \ln\frac{P_t}{P_{t-1}}$. Simple returns *compound* instead: $1 + R_{0\to T} = \prod (1 + R_t)$.

**Across assets, simple returns add (weighted):**
$$R_{\text{portfolio}} = \sum_i w_i R_i.$$
Log returns don't aggregate this way across assets.

:::callout key Rule of thumb
Use **log returns** for time-series modelling (they add over time and are closer to normal), and **simple returns** for portfolio aggregation and reporting P&L.
:::

## The asymmetry of losses

Lose 50% and you need +100% to get back to even. In log terms the symmetry is restored: $\ln(0.5) = -0.693$ and $\ln(2) = +0.693$. This asymmetry is why drawdowns are so painful and why leverage is dangerous.

## Arithmetic vs. geometric average

Suppose a fund returns +50% then −50%. The **arithmetic** mean return is 0%, yet \$100 becomes $100 \times 1.5 \times 0.5 = 75$. The **geometric** mean — the constant return giving the same final wealth — is
$$\left(\prod(1 + R_t)\right)^{1/T} - 1 = \sqrt{0.75} - 1 \approx -13.4\%.$$

## Volatility drag

The two averages are linked by an approximation every quant should know:
$$\text{geometric mean} \approx \text{arithmetic mean} - \frac{\sigma^2}{2}.$$

Volatility literally drags down compound growth. A strategy with 10% arithmetic mean return and 40% volatility compounds at only about $10\% - 0.4^2/2 = 2\%$ per year. This is the same $-\sigma^2/2$ that appears in geometric Brownian motion and Itô's lemma.

:::widget gbm
{"mu": 0.1, "sigma": 0.4, "T": 5}
:::

## Excess returns and total returns

- **Total return** includes dividends or coupons, not just price changes. Ignoring dividends understates equity returns by around 2% per year historically.
- **Excess return** subtracts the risk-free rate: $R - r_f$. Sharpe ratios and CAPM are built on excess returns.

:::quiz
Q: A stock rises from \$80 to \$100. What is the log return? (4 decimals)
= ln(1.25) ~ 0.0001
E: $\ln(100/80) = \ln 1.25 \approx 0.2231$.

Q: Daily log returns over a week are 1%, −0.5%, 0.8%, 0.2% and −0.3%. What is the weekly log return (in %)?
= 1.2 ~ 0.0001
E: Log returns add over time: $1 - 0.5 + 0.8 + 0.2 - 0.3 = 1.2\%$.

Q: A portfolio is 70% in asset A (return 10%) and 30% in asset B (return −5%). What is the portfolio's simple return (in %)?
= 5.5 ~ 0.0001
E: $0.7 \times 10 + 0.3 \times (-5) = 7 - 1.5 = 5.5\%$.

Q: After a 20% loss, what gain (in %) is needed to break even?
= 25 ~ 0.0001
E: $0.8 \times (1 + g) = 1 \Rightarrow g = 25\%$.

Q: A strategy has arithmetic mean return 12% and volatility 30%. What is its approximate geometric (compound) growth rate in %?
= 7.5 ~ 0.001
E: $12\% - 0.3^2/2 = 12\% - 4.5\% = 7.5\%$.
:::
