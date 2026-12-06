---
id: risk-metrics
title: Volatility, Sharpe & Drawdowns
summary: The scorecard of every strategy — volatility, annualisation, Sharpe and Sortino ratios, drawdowns and beta.
minutes: 25
xp: 55
tags: risk, sharpe ratio, drawdown
requires: returns, descriptive-stats, distributions
---

Two strategies both made 20% last year. One rose steadily, month after month. The other fell 60% in March and clawed its way back by December. Which would you rather have run? The return alone can't tell them apart: you also need to know **how bumpy the ride was** and **how bad it got**. Risk metrics measure exactly that. Together they form the scorecard every strategy, fund and trader is judged by.

## Volatility

**Volatility** is the standard deviation of returns: the typical size of the swings. A stock with a daily volatility of 1% typically moves about 1% up or down in a day. If its returns were roughly normal, about two days in three would land within ±1%.

Volatility is almost always quoted per year, or **annualised**, so that numbers measured on different timescales can be compared. That needs a rule for converting between timescales.

## The square-root-of-time rule

If each day's return is independent of the others, then, as you saw in *Law of Large Numbers & the CLT*, the variances of the days add up: over $n$ days the variance is $n$ times the daily variance. Take the square root to get back to a standard deviation:

$$\sigma_{n\text{ days}} = \sigma_d\sqrt{n}, \qquad \sigma_{\text{annual}} = \sigma_d\sqrt{252}$$

:::symbols
**In words:** volatility grows with the *square root* of time, not in proportion to it.
$\sigma_d$ — the daily volatility
$n$ — the number of days
$252$ — the number of trading days in a year (markets close at weekends and on holidays)
:::

Since $\sqrt{252} \approx 15.9$, a daily volatility of 1% becomes about 15.9% a year. For monthly data, multiply by $\sqrt{12} \approx 3.46$: a monthly volatility of 4% is about 13.9% a year.

The average return scales differently: it simply adds up, so $\mu_{\text{annual}} = 252\,\mu_d$. An average of 0.03% a day becomes $252 \times 0.03\% \approx 7.6\%$ a year.

That difference matters. On a single day, this stock's noise (1%) is 33 times its average gain (0.03%). Over a year, the noise (15.9%) is only about twice the average gain (7.6%). The longer you hold, the more the average shows through the noise, because ups and downs partly cancel while the average keeps accumulating.

:::callout warning When the rule breaks
The square-root rule assumes each day is independent of the last. Real markets bend that:
- **Trending** returns, where a rise tends to be followed by another rise (statisticians call this positive *autocorrelation*), make long-run risk *bigger* than $\sigma\sqrt{T}$.
- **Mean-reverting** returns, where rises tend to be followed by falls, make it smaller.
- **Volatility clustering**, stormy spells and calm spells, makes volatility measured over a short window unreliable: a calm month says little about next month.
:::

## The Sharpe ratio

You met the **Sharpe ratio** in *How Quants Make Money*: the extra return a strategy earns for each unit of volatility it puts you through.

$$SR = \frac{\E[R - r_f]}{\sigma(R - r_f)}$$

:::symbols
**In words:** the average excess return, divided by how much the excess return swings.
$R$ — the strategy's return over a period
$r_f$ — the risk-free rate over the same period: what cash in a safe government bill earns
$R - r_f$ — the **excess return**: what the strategy earned beyond cash
$\E[\ldots]$ — the expected (average) value
$\sigma(\ldots)$ — the standard deviation, here the volatility of the excess return
:::

:::callout example Worked example: a Sharpe ratio
A strategy averages 9% a year, cash pays 3%, and the strategy's volatility is 12%.
1. Average excess return: $9\% - 3\% = 6\%$.
2. Sharpe ratio: $6\% / 12\% = 0.5$.
:::

Two properties make the Sharpe ratio the industry's favourite number:
- **It ignores leverage.** Double your position, by borrowing at the risk-free rate, and you double both the excess return and the volatility, so the ratio doesn't change. It measures the *quality* of a strategy, not its size.
- **It annualises with a square root.** The mean grows by 252 and the volatility by $\sqrt{252}$, so a daily Sharpe ratio becomes a yearly one when multiplied by $252/\sqrt{252} = \sqrt{252}$. For example, a daily average excess return of 0.06% with a daily volatility of 1.5% gives a daily Sharpe of 0.04, or about $0.04 \times 15.9 \approx 0.63$ a year.

Rough guide to yearly Sharpe ratios:

| Sharpe | What it means |
|---|---|
| 0.3–0.5 | Typical of a broad stock market index over the long run |
| 1.0 | A very good long-term strategy |
| 2.0+ | Exceptional: usually high-frequency, trades very often, or can only handle a little money |

### How often does a good strategy lose?

If yearly returns are roughly normal, the Sharpe ratio tells you how often you'll have a **losing year**, one where the strategy earns less than cash:
1. A losing year means the excess return comes out below 0.
2. The average excess return is $SR$ standard deviations above 0, so a losing year means landing more than $SR$ standard deviations *below* the average.
3. For a normal distribution, that chance is $\Phi(-SR)$.

:::symbols
$\Phi(x)$ — the chance that a standard normal variable comes out below $x$, from *How to Read Math Notation*
:::

For a Sharpe ratio of 0.5 that's $\Phi(-0.5) \approx 31\%$: almost one year in three is a loser, even for a decent strategy. For a Sharpe ratio of 2 it's $\Phi(-2) \approx 2.3\%$.

The widget below simulates strategies that all have exactly the same Sharpe ratio, so any differences between their **equity curves** (the value of the account over time) are pure luck. Count the losing years, and look at how deep the falls get.

:::widget sharpe
{"sharpe": 1}
:::

:::reveal Going deeper: how precisely can you measure a Sharpe ratio?
A Sharpe ratio estimated from data is itself uncertain. With $n$ independent daily returns, the average daily return has a standard error of $\sigma/\sqrt{n}$ (the square-root law from the CLT lesson). Divide by $\sigma$ to get the daily Sharpe ratio's standard error, $1/\sqrt{n}$, then annualise by multiplying by $\sqrt{252}$. With $T$ years of data, $n = 252T$, so:
$$\text{SE}(\text{yearly Sharpe}) \approx \frac{\sqrt{252}}{\sqrt{252\,T}} = \frac{1}{\sqrt{T}}.$$
With 5 years of data, that's $1/\sqrt5 \approx 0.45$. A measured Sharpe ratio of 1 has a 95% confidence interval of roughly $1 \pm 0.9$: the true value could be anywhere from about 0.1 to 1.9. Halving the uncertainty takes four times as much data: 20 years.

It gets worse when you test many strategies and keep the best one: the winner's Sharpe ratio is inflated by luck. The **deflated Sharpe ratio**, covered in Deep Space, corrects for this.
:::

## Measuring the downside

Volatility treats a surprise gain as "risk" just as much as a surprise loss. Investors mostly mind the losses, so several measures focus on the downside:

- The **Sortino ratio** is the Sharpe ratio with volatility replaced by **downside deviation**: a volatility that only counts returns falling below a target, often zero.
- A **drawdown** is a fall from the highest value reached so far. The **maximum drawdown** (MDD) is the worst such fall over the whole history:

$$\text{MDD} = \max_t \left(1 - \frac{V_t}{\max_{s \le t} V_s}\right)$$

:::symbols
**In words:** at every moment, measure how far the account is below its best value so far; the maximum drawdown is the worst of those.
$V_t$ — the account's value at time $t$
$\max_{s \le t} V_s$ — the **running peak**: the highest value at any time $s$ up to $t$
$1 - V_t / \max_{s \le t} V_s$ — the drawdown at time $t$, as a fraction of the peak
$\max_t$ — the largest drawdown over all times $t$
:::

:::callout example Worked example: maximum drawdown
An account goes 100 → 120 → 90 → 150 → 135.
1. Running peaks: 100, 120, 120, 150, 150.
2. Drawdowns: 0, 0, $1 - 90/120 = 25\%$, 0, $1 - 135/150 = 10\%$.
3. Maximum drawdown: 25%. The 150 → 135 fall happens later but is smaller.
:::

- The **Calmar ratio** is the yearly return divided by the maximum drawdown. Earning 12% a year with a worst fall of 24% gives a Calmar ratio of 0.5.

Drawdowns matter enormously in practice. During a deep one, investors pull their money out, risk limits force the strategy to cut its positions, and careers end. And a strategy's backtested maximum drawdown is almost always *smaller* than the one you'll eventually live through: the future has more time for bad luck, and a backtest is usually flattered by having been tuned to the past.

## Beta, tracking error and information ratio

Many funds are judged against a **benchmark**, an index they're meant to beat, such as the S&P 500 (500 large US companies).

- **Beta** measures how much a strategy moves with its benchmark. A beta of 1.2 means that when the market moves 1%, the strategy tends to move 1.2%. It's the slope of a regression of the strategy's returns on the benchmark's, from *Correlation & Linear Regression*.
- **Tracking error** is the volatility of the *difference* between your return and the benchmark's: $\sigma(R - R_b)$.
- The **information ratio** is the average amount by which you beat the benchmark, divided by the tracking error: $\frac{\E[R - R_b]}{\sigma(R - R_b)}$. It's the Sharpe ratio of beating your benchmark. Beat it by 2% a year on average, with a tracking error of 4%, and the information ratio is 0.5.

:::callout interview Interview insight
"A strategy has a Sharpe ratio of 3 in a backtest. What questions do you ask?" Good answers cover:
- **Turnover and costs:** how often it trades, and whether realistic costs were included.
- **Capacity:** how much money it can handle before its own trades move prices.
- **Overfitting:** how many variations were tried before this one.
- **Look-ahead bias:** whether it used information that wasn't available at the time.
- **The time period:** whether it only worked in one kind of market.
- **Hidden tail risk:** selling options, for example, earns small steady profits that look like a high Sharpe ratio, until one crash wipes out years of gains.
:::

:::callout key Key takeaways
- Volatility is the standard deviation of returns. It grows with $\sqrt{\text{time}}$, so annualise daily figures with $\sqrt{252}$; averages grow with time itself.
- Sharpe ratio = average excess return ÷ volatility. Leverage doesn't change it; annualise it with $\sqrt{252}$.
- With normal returns, the chance of a losing year is $\Phi(-SR)$.
- Maximum drawdown is the worst fall from a running peak. Sortino and Calmar ratios focus on the downside.
- Beta measures exposure to a benchmark; the information ratio is the Sharpe ratio of beating it.
:::

:::quiz
Q: Daily volatility is 0.8%. What is the annualised volatility in % (1 decimal)?
= 0.8*sqrt(252) ~ 0.5%
H: Volatility grows with the square root of time. A year has about 252 trading days, so multiply the daily figure by $\sqrt{252}$.
E: $0.8\% \times \sqrt{252} \approx 12.7\%$.

Q: A strategy's daily mean excess return is 0.04% and daily volatility is 0.8%. What is its annualised Sharpe ratio? (2 decimals)
= 0.04/0.8*sqrt(252) ~ 0.5%
H: First compute the daily Sharpe ratio (mean excess return ÷ volatility), then annualise it by multiplying by $\sqrt{252}$.
E: Daily Sharpe $= 0.05$; annualised $= 0.05 \times \sqrt{252} \approx 0.79$.

Q: An equity curve goes 100 → 130 → 91 → 140 → 112. What is the maximum drawdown (in %)?
= 30 ~ 0.001
H: A drawdown is a fall from the highest value seen so far. Track the running peak, measure each fall from it in %, and take the largest.
E: From the peak of 130 to 91 is a 30% fall; from 140 to 112 is 20%. Maximum drawdown is 30%.

Q: You lever a strategy 2× (ignoring financing costs). What happens to its Sharpe ratio?
- It doubles
- It halves
+ It stays the same
- It squares
H: Leverage multiplies both the excess return and the volatility by 2. What happens to a ratio when its top and bottom are both doubled?
E: Excess return and volatility both double, so their ratio is unchanged.

Q: Assuming normal annual returns, roughly what is the probability that a Sharpe-1 strategy has a losing year?
+ About 16%
- About 5%
- About 31%
- About 50%
H: A Sharpe ratio of 1 means the average yearly return is one standard deviation above zero. How often does a normal variable land more than one standard deviation below its mean?
E: $P(\text{loss}) = \Phi(-1) \approx 15.9\%$.
:::
