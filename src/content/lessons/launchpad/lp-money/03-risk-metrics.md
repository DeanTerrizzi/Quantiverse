---
id: risk-metrics
title: Volatility, Sharpe & Drawdowns
summary: The scorecard of every strategy — volatility, annualisation, Sharpe and Sortino ratios, drawdowns and beta.
minutes: 18
xp: 55
tags: risk, sharpe ratio, drawdown
---

Returns alone say little. A 20% return from a strategy that nearly went bankrupt along the way is very different from a steady 20%. Risk metrics put returns in context.

## Volatility and the square-root-of-time rule

Volatility is the standard deviation of returns. If daily returns are independent with standard deviation $\sigma_d$, the variance over $n$ days adds up, so
$$\sigma_{n\text{ days}} = \sigma_d\sqrt{n}, \qquad \sigma_{\text{annual}} = \sigma_d\sqrt{252}.$$

With roughly 252 trading days a year, $\sqrt{252} \approx 15.9$. Monthly to annual: multiply by $\sqrt{12} \approx 3.46$. Means scale linearly instead: $\mu_{\text{annual}} = 252\,\mu_d$.

:::callout warning When the rule breaks
Square-root-of-time assumes independent returns. Trending (positively autocorrelated) returns make long-horizon risk *larger* than $\sigma\sqrt{T}$; mean-reverting returns make it smaller. Volatility clustering also makes it unreliable over short windows.
:::

## The Sharpe ratio

$$SR = \frac{\E[R - r_f]}{\sigma(R - r_f)}.$$

It is the return earned per unit of risk taken, and it's invariant to leverage: doubling your position doubles both numerator and denominator. Annualise daily Sharpe by multiplying by $\sqrt{252}$ (mean scales by 252, volatility by $\sqrt{252}$).

Rough intuition for annual Sharpe ratios:

| Sharpe | Interpretation |
|---|---|
| 0.3–0.5 | A typical long-only equity index over the long run |
| 1.0 | A very good long-horizon strategy |
| 2.0+ | Exceptional — usually high-frequency, high-turnover or capacity-limited |

:::widget sharpe
{"sharpe": 1}
:::

Under normality, the probability of a losing year is $\Phi(-SR)$: about 31% for Sharpe 0.5, 16% for Sharpe 1, and 2% for Sharpe 2.

## Downside measures

Volatility penalises upside and downside equally. Alternatives:

- **Sortino ratio:** replace $\sigma$ with *downside deviation* (volatility of returns below a target).
- **Maximum drawdown:** the largest peak-to-trough fall in the equity curve,
$$\text{MDD} = \max_t \left(1 - \frac{V_t}{\max_{s \le t} V_s}\right).$$
- **Calmar ratio:** annual return divided by maximum drawdown.

Drawdowns matter enormously in practice: investors redeem, risk limits trigger and careers end in drawdowns. A strategy's backtested max drawdown is almost always *smaller* than the one you'll eventually live through.

## Beta, tracking error and information ratio

- **Beta** measures exposure to a benchmark (from the regression lesson).
- **Tracking error** is the volatility of returns relative to a benchmark, $\sigma(R - R_b)$.
- **Information ratio** is active return over tracking error, $\frac{\E[R - R_b]}{\sigma(R - R_b)}$ — the Sharpe ratio of beating your benchmark.

:::callout interview Interview insight
"A strategy has a Sharpe of 3 in backtest. What questions do you ask?" Turnover and costs, capacity, number of trials (overfitting), look-ahead bias, the time period and regime, and whether returns have hidden tail risk (e.g. selling options looks like high Sharpe until it doesn't).
:::

:::quiz
Q: Daily volatility is 0.8%. What is the annualised volatility in % (1 decimal)?
= 0.8*sqrt(252) ~ 0.5%
E: $0.8\% \times \sqrt{252} \approx 12.7\%$.

Q: A strategy's daily mean excess return is 0.04% and daily volatility is 0.8%. What is its annualised Sharpe ratio? (2 decimals)
= 0.04/0.8*sqrt(252) ~ 0.5%
E: Daily Sharpe $= 0.05$; annualised $= 0.05 \times \sqrt{252} \approx 0.79$.

Q: An equity curve goes 100 → 130 → 91 → 140 → 112. What is the maximum drawdown (in %)?
= 30 ~ 0.001
E: From the peak of 130 to 91 is a 30% fall; from 140 to 112 is 20%. Maximum drawdown is 30%.

Q: You lever a strategy 2× (ignoring financing costs). What happens to its Sharpe ratio?
- It doubles
- It halves
+ It stays the same
- It squares
E: Excess return and volatility both double, so their ratio is unchanged.

Q: Assuming normal annual returns, roughly what is the probability that a Sharpe-1 strategy has a losing year?
+ About 16%
- About 5%
- About 31%
- About 50%
E: $P(\text{loss}) = \Phi(-1) \approx 15.9\%$.
:::
