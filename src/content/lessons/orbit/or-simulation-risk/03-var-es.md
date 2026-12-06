---
id: var-es
title: VaR & Expected Shortfall
summary: How banks and funds measure tail risk — historical, parametric and Monte Carlo VaR, expected shortfall and backtesting.
minutes: 32
xp: 65
tags: risk management, var, expected shortfall
requires: distributions, monte-carlo
---

"How much could we lose?" Every bank and fund has to answer this question every day, for its own managers and for its regulators. Risk managers answer with two numbers: **Value-at-Risk** and **Expected Shortfall**.

Both describe the **left tail** of the **P&L distribution**: the full range of possible profits and losses over the next day or week, and how likely each is. The left tail is where the big losses live. Both numbers are useful, and both can mislead if you don't know their limits.

## Value-at-Risk

The $\alpha$-level **VaR** over a given horizon is the loss that is exceeded only with probability $1 - \alpha$:

$$P(\text{Loss} > \text{VaR}_\alpha) = 1 - \alpha$$

:::symbols
**In words:** VaR is the loss you'll exceed only on the worst $1 - \alpha$ fraction of days.
$\alpha$ — the **confidence level**, such as 99% or 95%
$\text{Loss}$ — minus the P&L over the horizon, so that losses are positive numbers
$\text{VaR}_\alpha$ — the loss threshold: a quantile of the loss distribution
:::

"1-day 99% VaR of \$5 million" means: on 99% of days we expect to lose less than \$5 million; on 1 day in 100 we lose more. VaR says **nothing about how much more**.

## Three ways to compute VaR

**1. Historical simulation.** Apply the last $n$ days of actual market moves to today's portfolio and take the empirical quantile. For example, with 1,000 days of history, the 99% VaR is roughly the 10th-worst of those 1,000 simulated daily losses. It's simple, and it captures fat tails and options' non-linear payoffs, but only the ones that happened inside your window.

**2. Parametric (variance–covariance).** Assume normal returns with volatility $\sigma$, from a covariance matrix as in *Mean–Variance & the Efficient Frontier* or from a GARCH forecast:

$$\text{VaR}_\alpha = z_\alpha\,\sigma\,V - \mu V, \qquad z_{0.99} \approx 2.33,\; z_{0.95} \approx 1.645$$

:::symbols
**In words:** VaR is a fixed number of standard deviations of loss, minus the expected gain, in dollars.
$z_\alpha$ — the standard normal quantile: the number of standard deviations below the mean that leaves a fraction $1 - \alpha$ in the tail, as in *The Distribution Zoo*
$\sigma$ — the portfolio's volatility over the horizon
$V$ — the portfolio's value
$\mu$ — the expected return over the horizon, usually close to zero for one day
:::

For example, a \$50 million portfolio with 0.8% daily volatility and zero mean has a 1-day 99% VaR of $2.33 \times 0.008 \times 50{,}000{,}000 = 932{,}000$ dollars. It's fast and smooth, but it underestimates the tails when returns are fat-tailed, as real returns are.

**3. Monte Carlo.** Simulate the risk factors (prices, rates, volatilities) from a model, which can include fat tails, correlations and changing volatility, as in *Monte Carlo Methods*. Then **fully revalue** the portfolio in each scenario, repricing every option rather than using a linear approximation, and take the quantile. It's flexible, but only as good as the model.

## Expected Shortfall

**Expected Shortfall** (ES, also called CVaR, conditional VaR) is the average loss on the days that are **worse** than VaR:

$$\text{ES}_\alpha = \E[\text{Loss} \mid \text{Loss} \ge \text{VaR}_\alpha]$$

:::symbols
**In words:** when a bad day beyond VaR does come, how much do you lose on average?
$\E[\ldots \mid \ldots]$ — a conditional expectation: the average, counting only the days where the condition holds
:::

For a normal distribution with zero mean, there's a formula:

$$\text{ES}_\alpha = \sigma\,\frac{\varphi(z_\alpha)}{1 - \alpha}$$

:::symbols
**In words:** the normal density at the VaR point, divided by the tail's probability, in units of volatility.
$\varphi$ — "phi": the standard normal density, the height of the bell curve
$1 - \alpha$ — the probability of landing in the tail
:::

At 97.5%, ES ≈ $2.34\sigma$, close to the 99% VaR of $2.33\sigma$. At 99%, ES is about $2.67\sigma$: for the \$50 million portfolio above, about \$1.07 million.

The lab draws thousands of daily returns and measures their left tail three ways: historical, normal (parametric), and the true value from the model. Switch to fat-tailed returns and see which method becomes too optimistic; then push the confidence level from 95% towards 99.9% and watch the estimates pull apart.

:::widget var
{"confidence": 0.99}
:::

## Why ES replaced VaR in bank regulation

- **VaR ignores the tail's depth.** Two portfolios with the same VaR can have wildly different worst cases.
- **VaR is not subadditive.** Combining two portfolios can produce a VaR *larger* than the sum of their VaRs, penalising diversification. ES is **coherent**: among other properties, it's always **subadditive**, so the risk of a combination is never more than the sum of the risks.

:::callout example Worked example: VaR punishes diversification
Two independent bonds each lose \$100 if they default, with probability 4%, and nothing otherwise.
1. Alone, each bond's 95% VaR is \$0: the chance of any loss, 4%, is below 5%.
2. Together, the chance that at least one defaults is $1 - 0.96^2 = 7.84\%$, above 5%, so the pair's 95% VaR is \$100.
3. VaR says the diversified pair (\$100) is riskier than the two bonds' risks added up (\$0 + \$0).

ES doesn't fall into this trap. Each bond's 95% ES is \$80: its worst 5% of outcomes are 4% at \$100 and 1% at \$0. The pair's is about \$103, well below \$80 + \$80 = \$160.
:::

The Basel Committee, which sets international banking rules, moved market-risk capital from 99% VaR to 97.5% ES in its Fundamental Review of the Trading Book, for these reasons.

## Scaling and backtesting

The **square-root-of-time rule**, $\text{VaR}_{10d} \approx \sqrt{10}\,\text{VaR}_{1d}$, is common, but it assumes returns are i.i.d.: no autocorrelation and constant volatility. For the portfolio above, it turns the 1-day VaR of \$932,000 into a 10-day VaR of about \$2.95 million.

**VaR backtesting** checks the model against reality by counting **exceptions**: days when the loss exceeded VaR. At 99% over 250 days you expect 2.5. Far more suggests the model underestimates risk (the Kupiec test, 1995, turns this into a formal test). Exceptions bunched together suggest it reacts too slowly when volatility changes. Under the Basel "traffic light" rules, 0–4 exceptions in 250 days is green, 5–9 is yellow, and 10 or more is red, bringing higher capital charges.

:::reveal Going deeper: coherence and backtesting ES
- **Coherent risk measures** (Artzner, Delbaen, Eber and Heath, 1999) satisfy four properties: *monotonicity* (a portfolio that always loses more is riskier), *subadditivity*, *positive homogeneity* (doubling a position doubles its risk) and *translation invariance* (adding \$1 of cash reduces risk by \$1). ES satisfies all four; VaR fails subadditivity.
- **Independence of exceptions.** Christoffersen (1998) added a test of whether exceptions cluster, since a good model's exceptions should arrive at random.
- **ES is harder to backtest.** VaR is *elicitable*: there's a scoring rule that a correct VaR forecast minimises, so forecasts can be compared directly. Gneiting (2011) showed that ES isn't, which is why regulators still check exceptions at VaR levels even under ES-based capital rules. Later work showed ES is elicitable *jointly* with VaR.
:::

Now compute historical VaR and ES from a series of returns.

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

:::callout key Key takeaways
- VaR is a loss quantile: the loss exceeded only on the worst $1 - \alpha$ of days. It says nothing about how bad those days are.
- Compute it by historical simulation, parametrically ($z_\alpha\sigma V$, too optimistic under fat tails) or by Monte Carlo with full revaluation.
- Expected Shortfall is the average loss beyond VaR. It's coherent and subadditive, which is why bank regulation moved to 97.5% ES.
- VaR can punish diversification, as two defaultable bonds show.
- Scale with $\sqrt{\text{time}}$ only for i.i.d. returns, and backtest by counting exceptions and checking that they don't cluster.
:::

:::quiz
Q: A \$10 million portfolio has daily volatility 1.5% (zero mean, normal). What is its 1-day 99% VaR in dollars? (use z = 2.33)
= 2.33*0.015*10000000 ~ 0.1%
H: Normal VaR = $z \times \sigma \times$ portfolio value, with $z = 2.33$ for 99% and $\sigma = 1.5\%$ per day.
E: $2.33 \times 0.015 \times 10{,}000{,}000 = 349{,}500$ dollars.

Q: Using the square-root-of-time rule, what is the 10-day VaR if the 1-day VaR is \$1,000,000? (dollars)
= 1000000*sqrt(10) ~ 0.1%
H: The square-root-of-time rule: $\text{VaR}_{10\text{-day}} = \text{VaR}_{1\text{-day}} \times \sqrt{10}$.
E: $1{,}000{,}000 \times \sqrt{10} \approx 3{,}162{,}278$.

Q: Over 500 days, how many exceptions do you expect for a correct 99% VaR model?
= 5 ~ 0
H: A 99% VaR should be beaten on 1% of days. How many days is 1% of 500?
E: $500 \times 0.01 = 5$.

Q: Which property does Expected Shortfall have that VaR lacks?
+ Subadditivity (coherence)
- Being a quantile of the loss distribution
- Being easy to backtest
- Ignoring the tail
H: A good risk measure should never say that combining two portfolios is riskier than the two separately, because diversification shouldn't be punished. Which measure always respects that?
E: ES never penalises diversification; VaR can violate subadditivity.

Q: Returns are fat-tailed. At the 99.5% level, normal (parametric) VaR is most likely…
+ Too low, underestimating risk
- Too high, overestimating risk
- Exactly right
H: Fat tails mean extreme losses happen more often than a normal distribution says. So, far out in the tail, does a normal model put the loss threshold too close or too far?
E: Normal tails are too thin, so extreme quantiles are underestimated.
:::
