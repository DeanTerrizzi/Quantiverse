---
id: garch
title: "Volatility Modeling: ARCH & GARCH"
summary: Volatility is predictable even when returns aren't — EWMA, ARCH and GARCH, and how to forecast risk.
minutes: 32
xp: 65
tags: volatility, garch, risk
requires: arma, estimation
---

Which way the market moves tomorrow is hard to forecast. **How much it moves is not.** Big moves cluster together, so yesterday's turbulence predicts today's: the volatility clustering from *Stationarity & Autocorrelation*.

Robert Engle's ARCH model (1982) captured this, and helped win him a Nobel prize. Tim Bollerslev's extension, GARCH (1986), became the industry standard. This lesson builds both, shows how they forecast risk, and covers the simpler EWMA method that many risk systems use.

## The model

Write each day's return as a volatility times a standard normal surprise:

$$r_t = \sigma_t z_t, \qquad z_t \sim N(0, 1) \text{ i.i.d.}$$

:::symbols
**In words:** today's return is today's volatility times a fresh random number from the standard bell curve.
$r_t$ — the return on day $t$ (with any average return removed)
$\sigma_t$ — the **conditional volatility**: the volatility for day $t$, given everything known by the end of day $t-1$
$z_t$ — the surprise: independent from day to day, standard normal
:::

The new idea is that $\sigma_t$ changes from day to day, and it's predictable from the past. The simplest version, **ARCH(1)** (autoregressive conditional heteroskedasticity, where *heteroskedasticity* just means "changing variance"), lets yesterday's squared return set today's variance. **GARCH(1,1)**, the generalised version, also adds a memory of yesterday's variance:

$$\text{ARCH(1)}: \quad \sigma_t^2 = \omega + \alpha r_{t-1}^2$$

$$\text{GARCH(1,1)}: \quad \sigma_t^2 = \omega + \alpha r_{t-1}^2 + \beta\sigma_{t-1}^2$$

:::symbols
**In words:** today's variance = a small baseline + a reaction to yesterday's surprise + a carry-over of yesterday's variance.
$\omega$ — "omega": a small positive baseline
$\alpha$ — "alpha": how strongly variance reacts to yesterday's squared return
$\beta$ — "beta": how much of yesterday's variance persists
$\alpha + \beta$ — the **persistence**: how slowly a volatility shock fades
:::

Typical daily estimates for stocks are $\alpha \approx 0.05$–$0.10$ and $\beta \approx 0.88$–$0.94$, so persistence is around 0.97–0.99.

For example, take $\omega = 0.000003$, $\alpha = 0.06$ and $\beta = 0.92$. Yesterday's variance was 0.0001 (a 1% daily volatility), and then the stock fell 4%. Today's variance is

$$\begin{aligned} &0.000003 + 0.06 \times 0.04^2 + 0.92 \times 0.0001 \\ &= 0.000003 + 0.000096 + 0.000092 \\ &= 0.000191 \end{aligned}$$

a daily volatility of $\sqrt{0.000191} \approx 1.38\%$. One big move has raised tomorrow's expected turbulence by more than a third.

## Long-run variance and mean reversion

If $\alpha + \beta < 1$, variance is pulled back towards a long-run level:

$$\bar\sigma^2 = \frac{\omega}{1 - \alpha - \beta}$$

and the forecast $h$ days ahead closes the gap at the rate set by persistence:

$$\E_t[\sigma_{t+h}^2] = \bar\sigma^2 + (\alpha + \beta)^{h-1}\left(\sigma_{t+1}^2 - \bar\sigma^2\right)$$

:::symbols
**In words:** the forecast starts at tomorrow's variance and decays towards the long-run level, shrinking the gap by a factor $\alpha + \beta$ each day.
$\bar\sigma^2$ — the long-run (unconditional) variance
$\E_t[\sigma_{t+h}^2]$ — today's forecast of the variance $h$ days ahead
$\sigma_{t+1}^2$ — tomorrow's variance, known today from the GARCH formula
:::

It's the AR(1) forecast from *AR, MA & ARMA Models*, applied to variance. In the example above, the long-run variance is $0.000003/0.02 = 0.00015$: a daily volatility of 1.22%, or about $1.22\% \times \sqrt{252} \approx 19\%$ a year. Starting from 0.000191, the forecast for ten days ahead is $0.00015 + 0.98^9 \times 0.000041 \approx 0.000184$, still a 1.36% daily volatility. Shocks fade slowly.

The half-life of a volatility shock is $\ln 0.5/\ln(\alpha + \beta)$: with persistence 0.98, about 34 days.

The lab simulates GARCH(1,1) returns. Push $\alpha + \beta$ towards 1 and volatility shocks linger for months; set $\alpha = 0$ and the clustering disappears, leaving constant volatility.

:::widget garch
{"alpha": 0.08, "beta": 0.9}
:::

## Fat tails from normal shocks

Even with normal $z_t$, GARCH returns have **fat tails**: more extreme days than a normal distribution allows. Each day's return is normal, but with a different variance, and a mixture of normals with different variances has positive **excess kurtosis**, from *Describing Data: Moments & Fat Tails*.

For example, suppose half of all days have 1% volatility and half have 3%. For a normal mixture, kurtosis is $3\,\E[\sigma^4]/\E[\sigma^2]^2$. In units of %, $\E[\sigma^4] = (1 + 81)/2 = 41$ and $\E[\sigma^2] = (1 + 9)/2 = 5$, so the kurtosis is $3 \times 41/25 = 4.92$: an excess kurtosis of 1.92, though every single day is perfectly normal. Compare the kurtosis statistics in the lab with and without clustering.

## EWMA: GARCH's simple cousin

RiskMetrics, a risk system from J.P. Morgan (1994), popularised the **exponentially weighted moving average** (EWMA):

$$\sigma_t^2 = \lambda\sigma_{t-1}^2 + (1 - \lambda)r_{t-1}^2, \qquad \lambda \approx 0.94 \text{ (daily)}$$

:::symbols
**In words:** today's variance is mostly yesterday's estimate, nudged towards yesterday's squared return.
$\lambda$ — "lambda": the decay factor; 0.94 is the classic daily choice
$1 - \lambda$ — the weight on the newest squared return
:::

Unrolling the formula, a squared return from $k$ days ago gets weight $(1 - \lambda)\lambda^k$: the weights fade away exponentially, hence the name. With $\lambda = 0.94$, the most recent 11 days carry about half the total weight.

For example, if yesterday's estimate was 0.0002 (about 1.41% daily volatility) and yesterday's return was −3%, today's estimate is $0.94 \times 0.0002 + 0.06 \times 0.0009 = 0.000242$, a volatility of about 1.56%.

EWMA is GARCH(1,1) with $\omega = 0$ and $\alpha + \beta = 1$, so it does **not** mean-revert: its forecasts for every future day stay flat at today's level. It's simple and has nothing to estimate, which is why risk systems like it, but it overstates long-horizon risk after a shock and understates it after a calm spell.

## Asymmetry and extensions

Equity volatility rises more after drops than after rallies of the same size: the **leverage effect**. When a company's share price falls, its debt becomes a bigger part of its value, which makes the shares riskier; falling markets also make investors nervous. Models that capture it:

- **GJR-GARCH** (Glosten, Jagannathan and Runkle, 1993) adds a term $\gamma\, r_{t-1}^2\mathbf{1}_{r_{t-1}<0}$, where $\mathbf{1}_{r_{t-1}<0}$ is 1 if yesterday's return was negative and 0 otherwise. Bad news then has impact $\alpha + \gamma$, good news only $\alpha$.
- **EGARCH** (Nelson, 1991) models $\ln\sigma_t^2$ instead of $\sigma_t^2$. Whatever value the model gives for $\ln\sigma_t^2$, exponentiating it gives a positive variance, so the model can never produce an impossible negative one. It also allows asymmetry.
- **Student-t innovations** give the surprises $z_t$ themselves fatter tails, because even GARCH with normal shocks doesn't produce as many extreme days as real markets do.

## Estimation

GARCH is fitted by **maximum likelihood**, from *Estimation & Confidence Intervals*. Guess the parameters, compute $\sigma_t^2$ day by day with the GARCH formula, then score the guess by the log-likelihood

$$\sum_t \left[-\tfrac12\ln(2\pi\sigma_t^2) - \frac{r_t^2}{2\sigma_t^2}\right]$$

:::symbols
**In words:** for each day, the log of the normal density of that day's return, using that day's variance; add them up. Higher means the parameters explain the data better.
$\sigma_t^2$ — the model's variance for day $t$, built from the parameters being tested
$r_t^2 / (2\sigma_t^2)$ — penalises big returns on days the model expected to be calm
$\tfrac12\ln(2\pi\sigma_t^2)$ — penalises predicting high variance when it isn't needed
:::

An optimiser adjusts the parameters to make the sum as large as possible, keeping $\omega > 0$, $\alpha, \beta \ge 0$ and $\alpha + \beta < 1$. The recursion needs a starting variance, usually the sample variance.

## Uses

Volatility forecasts feed **VaR** and risk limits (next module), option pricing, and **position sizing**. A **volatility-targeting** strategy scales its exposure by target volatility divided by forecast volatility: aiming for 10% a year when the forecast is 20%, it holds half its normal position, so it automatically cuts risk when markets get stormy.

:::callout interview Interview insight
"How would you forecast tomorrow's volatility?" Start simple — EWMA or GARCH(1,1) on daily returns — and mention improvements: intraday data (realised volatility), implied volatility from options, and asymmetric effects.
:::

:::reveal Going deeper: realised volatility and HAR
- **Realised variance.** With intraday data, add up the squared 5-minute returns over a day. That measures the day's variance far more precisely than one daily return can, while staying clear of the noise from bid–ask bounce at shorter intervals.
- **HAR** (Corsi, 2009). Forecast tomorrow's realised variance by regressing it on the average realised variance over the past day, week and month. This simple regression mimics long memory and often beats GARCH.
- **GARCH's own kurtosis.** With normal shocks, GARCH(1,1) has kurtosis $3\,\frac{1 - (\alpha + \beta)^2}{1 - (\alpha + \beta)^2 - 2\alpha^2}$ when the denominator is positive. With $\alpha = 0.08$ and $\beta = 0.9$, that's about 4.4.
- **Variance targeting.** Fix $\omega = \hat\sigma^2(1 - \alpha - \beta)$ using the sample variance $\hat\sigma^2$, so the model's long-run variance matches the data, and estimate only $\alpha$ and $\beta$. Estimates become much more stable.
:::

:::callout key Key takeaways
- Returns are hard to predict, but their size isn't: volatility clusters.
- GARCH(1,1): $\sigma_t^2 = \omega + \alpha r_{t-1}^2 + \beta\sigma_{t-1}^2$. Persistence $\alpha + \beta$ is typically 0.97–0.99 for stocks.
- Variance mean-reverts to $\omega/(1 - \alpha - \beta)$; shocks have a half-life of $\ln 0.5/\ln(\alpha + \beta)$.
- Changing variance makes returns fat-tailed even when every day's surprise is normal.
- EWMA is GARCH with no mean reversion: simple, but its forecasts stay flat.
- GJR-GARCH and EGARCH capture the leverage effect; GARCH is fitted by maximum likelihood.
:::

:::quiz
Q: A GARCH(1,1) has $\omega = 0.000002$, $\alpha = 0.08$ and $\beta = 0.9$. What is the long-run daily variance?
= 0.000002/0.02 ~ 0.01%
H: GARCH(1,1) long-run variance: $\bar\sigma^2 = \omega/(1 - \alpha - \beta)$.
E: $\bar\sigma^2 = \omega/(1 - \alpha - \beta) = 0.000002/0.02 = 0.0001$, i.e. 1% daily volatility.

Q: With $\alpha + \beta = 0.95$, what is the half-life of a volatility shock in days? (1 decimal)
= ln(0.5)/ln(0.95) ~ 0.5%
H: A volatility shock decays by a factor $\alpha + \beta$ each day. The half-life is $\ln 0.5/\ln(\alpha + \beta)$.
E: $\ln 0.5/\ln 0.95 \approx 13.5$ days.

Q: EWMA with $\lambda = 0.94$. Yesterday's variance estimate is 0.0001 and yesterday's return was 2%. What is today's variance estimate?
= 0.94*0.0001 + 0.06*0.0004
H: EWMA: today's variance = $\lambda$ × yesterday's variance + $(1 - \lambda)$ × yesterday's squared return. Remember $2\% = 0.02$.
E: $0.94(0.0001) + 0.06(0.02^2) = 0.000094 + 0.000024 = 0.000118$.

Q: Why do GARCH returns have fat tails even with normal shocks?
+ Their unconditional distribution mixes normals with time-varying variance
- Because $\omega$ is negative
- Because the shocks are actually Student-t
- They don't — GARCH returns are normal
H: Every day's return is normal, but with a variance that keeps changing. What does a mixture of calm normal days and wild normal days look like overall?
E: A mixture of normals with different variances has positive excess kurtosis.

Q: The leverage effect means equity volatility…
+ Rises more after price falls than after rises of the same size
- Rises with leverage ratios only
- Falls after price falls
- Is constant
H: For stocks, a falling price makes the company more leveraged and makes investors nervous. Does that push volatility up more after falls or after rises?
E: Negative returns raise future volatility more than positive ones; GJR-GARCH and EGARCH capture it.
:::
