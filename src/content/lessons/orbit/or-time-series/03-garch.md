---
id: garch
title: "Volatility Modeling: ARCH & GARCH"
summary: Volatility is predictable even when returns aren't — EWMA, ARCH and GARCH, and how to forecast risk.
minutes: 22
xp: 65
tags: volatility, garch, risk
---

Direction is hard to forecast. **Volatility is not.** Big moves cluster together, so yesterday's turbulence predicts today's. Robert Engle's ARCH model (1982) captured this and won a Nobel prize; Bollerslev's GARCH (1986) became the industry standard.

## The model

Write returns as $r_t = \sigma_t z_t$ with $z_t \sim N(0, 1)$ i.i.d. The conditional variance evolves as
$$\text{ARCH(1)}: \quad \sigma_t^2 = \omega + \alpha r_{t-1}^2,$$
$$\text{GARCH(1,1)}: \quad \sigma_t^2 = \omega + \alpha r_{t-1}^2 + \beta\sigma_{t-1}^2.$$

- $\alpha$: how strongly variance reacts to yesterday's shock.
- $\beta$: how much variance persists.
- $\alpha + \beta$: **persistence**. Typical daily equity estimates: $\alpha \approx 0.05$–$0.10$, $\beta \approx 0.88$–$0.94$, so persistence around 0.97–0.99.

## Long-run variance and mean reversion

If $\alpha + \beta < 1$, variance reverts to
$$\bar\sigma^2 = \frac{\omega}{1 - \alpha - \beta},$$
and the forecast $h$ days ahead is
$$\E_t[\sigma_{t+h}^2] = \bar\sigma^2 + (\alpha + \beta)^{h-1}\left(\sigma_{t+1}^2 - \bar\sigma^2\right).$$

The half-life of a volatility shock is $\ln 0.5/\ln(\alpha + \beta)$: with persistence 0.98, about 34 days.

:::widget garch
{"alpha": 0.08, "beta": 0.9}
:::

## Fat tails from normal shocks

Even with normal $z_t$, GARCH returns have **fat tails**: the unconditional distribution is a mixture of normals with different variances, which has positive excess kurtosis. Compare the kurtosis statistics in the lab with and without clustering.

## EWMA: GARCH's simple cousin

RiskMetrics (J.P. Morgan, 1994) popularised the **exponentially weighted moving average**:
$$\sigma_t^2 = \lambda\sigma_{t-1}^2 + (1 - \lambda)r_{t-1}^2, \qquad \lambda \approx 0.94 \text{ (daily)}.$$
This is GARCH(1,1) with $\omega = 0$ and $\alpha + \beta = 1$ — so it does **not** mean-revert: forecasts stay flat at today's level.

## Asymmetry and extensions

Equity volatility rises more after drops than after rallies (the **leverage effect**). Models that capture it:

- **GJR-GARCH:** adds $\gamma\, r_{t-1}^2\mathbf{1}_{r_{t-1}<0}$.
- **EGARCH:** models $\ln\sigma_t^2$, guaranteeing positivity and allowing asymmetry.
- **Student-t innovations:** fatter tails in $z_t$ itself.

## Estimation

GARCH is fitted by **maximum likelihood**: given parameters, compute $\sigma_t^2$ recursively and maximise
$$\sum_t \left[-\tfrac12\ln(2\pi\sigma_t^2) - \frac{r_t^2}{2\sigma_t^2}\right].$$

## Uses

Volatility forecasts feed VaR and risk limits, position sizing (target a constant volatility), option pricing (GARCH option models), and volatility-targeting strategies that de-risk when markets get stormy.

:::callout interview Interview insight
"How would you forecast tomorrow's volatility?" Start simple — EWMA or GARCH(1,1) on daily returns — and mention improvements: intraday data (realised volatility), implied volatility from options, and asymmetric effects.
:::

:::quiz
Q: A GARCH(1,1) has $\omega = 0.000002$, $\alpha = 0.08$ and $\beta = 0.9$. What is the long-run daily variance?
= 0.000002/0.02 ~ 0.01%
E: $\bar\sigma^2 = \omega/(1 - \alpha - \beta) = 0.000002/0.02 = 0.0001$, i.e. 1% daily volatility.

Q: With $\alpha + \beta = 0.95$, what is the half-life of a volatility shock in days? (1 decimal)
= ln(0.5)/ln(0.95) ~ 0.5%
E: $\ln 0.5/\ln 0.95 \approx 13.5$ days.

Q: EWMA with $\lambda = 0.94$. Yesterday's variance estimate is 0.0001 and yesterday's return was 2%. What is today's variance estimate?
= 0.94*0.0001 + 0.06*0.0004
E: $0.94(0.0001) + 0.06(0.02^2) = 0.000094 + 0.000024 = 0.000118$.

Q: Why do GARCH returns have fat tails even with normal shocks?
+ Their unconditional distribution mixes normals with time-varying variance
- Because $\omega$ is negative
- Because the shocks are actually Student-t
- They don't — GARCH returns are normal
E: A mixture of normals with different variances has positive excess kurtosis.

Q: The leverage effect means equity volatility…
+ Rises more after price falls than after rises of the same size
- Rises with leverage ratios only
- Falls after price falls
- Is constant
E: Negative returns raise future volatility more than positive ones; GJR-GARCH and EGARCH capture it.
:::
