---
id: returns
title: "Returns: Simple, Log & Compounded"
summary: How to measure performance correctly — simple vs. log returns, aggregation rules and volatility drag.
minutes: 22
xp: 50
tags: finance, returns, volatility drag
requires: powers-and-logs, descriptive-stats
---

A **return** measures how much an investment gained or lost, as a fraction of what you put in. Buy a share at \$50, sell it at \$60, and you made \$10 on \$50: a 20% return. Returns let you compare investments of any size: a 20% gain is a 20% gain whether you invested \$50 or \$50 million.

"The stock returned 10%" sounds unambiguous, but it isn't. Quants use two different kinds of return, each with its own algebra, and mixing them up causes real errors. This lesson shows both, when to use which, and a surprising fact: ups and downs on their own make you poorer.

## Simple returns

The **simple return** is the everyday percentage change:

$$R = \frac{P_1 - P_0}{P_0} = \frac{P_1}{P_0} - 1$$

:::symbols
**In words:** the gain, divided by what you started with.
$R$ — the simple return, as a decimal (0.25 means 25%)
$P_0$ — the price at the start
$P_1$ — the price at the end, plus any dividend received along the way
$P_1 / P_0$ — the **growth factor**: what each dollar turned into
:::

From \$50 to \$60: $R = 10/50 = 0.2$, or 20%. The growth factor is $1 + R = 1.2$: each dollar became \$1.20.

## Log returns

The **log return** is the natural logarithm of the growth factor:

$$r = \ln\frac{P_1}{P_0} = \ln(1 + R)$$

:::symbols
**In words:** the log return is the continuously compounded rate that turns $P_0$ into $P_1$.
$r$ — the log return (lower-case $r$, to tell it apart from the simple return $R$)
$\ln$ — the natural logarithm, from *Powers, Roots & Logarithms*
:::

Why would anyone want this? Because $P_1 = P_0\,e^{r}$: the log return is the continuous growth rate from *The Time Value of Money*. From \$50 to \$60, $r = \ln 1.2 \approx 0.182$, or 18.2%.

For small moves the two returns are almost identical: a 1% simple return is a 0.995% log return. For big moves they differ a lot: a rise from \$100 to \$150 is $R = 50\%$ but $r = \ln 1.5 \approx 40.5\%$. The log return is always a bit lower than the simple return, because continuous compounding adds a little on top of it.

## Adding up returns over time

Say a stock gains 10% on Monday and loses 10% on Tuesday. You don't end where you started:
- **Simple returns compound.** Multiply the growth factors: $1.10 \times 0.90 = 0.99$, so over two days you lost 1%. You *can't* just add $+10\% - 10\% = 0$.
- **Log returns add.** $\ln 1.10 + \ln 0.90 = 0.0953 - 0.1054 = -0.0101$, which is exactly $\ln 0.99$. Same answer, found by simple addition.

In general, over $T$ periods:

$$1 + R_{0 \to T} = \prod_{t=1}^{T}(1 + R_t) \qquad\text{but}\qquad r_{0 \to T} = \sum_{t=1}^{T} r_t$$

:::symbols
**In words:** to combine simple returns, multiply their growth factors; to combine log returns, add them.
$R_t$, $r_t$ — the simple and log return in period $t$ (day $t$, month $t$, …)
$\prod$ — "multiply together", from *How to Read Math Notation*
$\sum$ — "add up"
:::

Log returns add because the logarithm turns multiplication into addition: $\ln(a \times b) = \ln a + \ln b$. Adding is far easier than multiplying, especially in statistics. The average of a sum, and the variance of a sum of independent pieces, follow the simple rules you've already learned.

## Adding up returns across a portfolio

A **portfolio** is a collection of investments. Its **weights** $w_i$ are the fractions of your money in each one, adding up to 1.

Put \$600 in stock A and \$400 in stock B, so the weights are 0.6 and 0.4. A gains 10% (\$60) and B loses 5% (\$20). You made \$40 on \$1,000, a 4% return, which is exactly the weighted average of the simple returns:

$$R_{\text{portfolio}} = \sum_i w_i R_i = 0.6 \times 10\% + 0.4 \times (-5\%) = 4\%$$

Log returns *don't* work this way. The weighted average of A's and B's log returns is $0.6 \times 9.53\% + 0.4 \times (-5.13\%) \approx 3.67\%$, but the portfolio's actual log return is $\ln 1.04 \approx 3.92\%$.

:::callout key Rule of thumb
Use **log returns** when you follow one investment through time: they add up over time, and they're easier to model statistically. Use **simple returns** when you combine investments in a portfolio, and for reporting **P&L** (profit and loss) in dollars.
:::

## Losses hurt more than gains help

Lose 50% and you need a gain of 100% to get back to where you started: \$100 falls to \$50, and \$50 has to *double* to reach \$100 again. In general, after a loss $L$ you need a gain of $L/(1 - L)$:

| Loss | Gain needed to recover |
|---|---|
| 10% | 11.1% |
| 50% | 100% |
| 90% | 900% |

Log returns restore the symmetry: halving is $\ln 0.5 = -0.693$ and doubling is $\ln 2 = +0.693$, the same size with opposite signs.

This asymmetry is why **drawdowns** (falls from a previous peak) are so painful, and why **leverage** (borrowing to invest more than you have, which magnifies gains and losses alike) is dangerous: a big enough loss is very hard to come back from.

## Two kinds of average

Suppose a fund returns +50% one year and −50% the next.
- The **arithmetic mean**, the ordinary average, is $(50\% - 50\%)/2 = 0\%$.
- But \$100 becomes $100 \times 1.5 \times 0.5 = 75$ dollars. You lost a quarter of your money.

The **geometric mean** is the steady yearly return that would give the same final amount:

$$\bar R_g = \left(\prod_{t=1}^{T}(1 + R_t)\right)^{1/T} - 1$$

:::symbols
**In words:** multiply all the growth factors, take the $T$-th root to get the "typical" yearly growth factor, and subtract 1.
$\bar R_g$ — the geometric mean return: the **compound growth rate**
$T$ — the number of periods
$(\ldots)^{1/T}$ — the $T$-th root: for two years, the square root
:::

Here: $\sqrt{1.5 \times 0.5} - 1 = \sqrt{0.75} - 1 \approx -13.4\%$ a year. Losing 13.4% twice in a row also turns \$100 into \$75. The geometric mean is what your wealth actually experiences. It's never higher than the arithmetic mean, and the gap grows with how much the returns swing.

## Volatility drag

The two averages are linked by an approximation every quant knows:

$$\text{geometric mean} \approx \text{arithmetic mean} - \frac{\sigma^2}{2}$$

:::symbols
**In words:** the more an investment swings around, the further its compound growth falls below its average return.
$\sigma$ — the **volatility**: the standard deviation of the returns, as a decimal
$\sigma^2 / 2$ — the **volatility drag**: half the variance
:::

Check it on the fund above: the returns +50% and −50% have mean 0 and standard deviation 0.5, so the drag is $0.5^2/2 = 0.125$. The formula predicts a geometric mean of about −12.5%; the exact answer was −13.4%. Close, and the approximation is far better for the smaller swings of real yearly returns.

:::callout example Worked example: a wild strategy
A strategy averages 10% a year, with a volatility of 40%.
1. Drag: $0.4^2/2 = 0.16/2 = 0.08$, or 8% a year.
2. Compound growth: about $10\% - 8\% = 2\%$ a year.
3. Over 20 years, the 10% average sounds like it should multiply your money by $1.1^{20} \approx 6.7$. The typical outcome is closer to $1.02^{20} \approx 1.5$.
:::

Volatility literally drags down compound growth. Cutting volatility in half, from 40% to 20%, cuts the drag from 8% to 2% a year. That's one reason diversification is so valuable.

The widget below simulates many possible 5-year price paths for exactly this strategy. Compare the **mean** final price, pulled up by a few huge winners, with the **median**, the typical outcome, which grows at only about 2% a year. Then try raising the volatility.

:::widget gbm
{"mu": 0.1, "sigma": 0.4, "T": 5}
:::

:::reveal Going deeper: where σ²/2 comes from
Your compound growth rate, measured as a log return, is the average of the log returns, $\overline{\ln(1 + R)}$. For moderate returns, $\ln(1 + R) \approx R - \tfrac{R^2}{2}$, a fact from calculus (a Taylor expansion). Average both sides:
$$\overline{\ln(1+R)} \approx \overline{R} - \tfrac12\,\overline{R^2}.$$
The average of $R^2$ is $\sigma^2 + \mu^2$, where $\mu$ is the mean return. For yearly returns $\mu^2$ is small (0.01 when $\mu = 10\%$), so the growth rate is about $\mu - \sigma^2/2$.

The same $-\sigma^2/2$ appears in the stock-price model called **geometric Brownian motion** and in **Itô's lemma**, the chain rule for random processes. You'll meet both in the Orbit track; this is your first sighting.
:::

## Total and excess returns

Two more versions you'll see everywhere:
- **Total return** includes the income an investment pays: **dividends** for stocks (a share of company profits paid to shareholders) and **coupons** for bonds (regular interest payments). Ignoring dividends understates stock returns by around 2% a year historically.
- **Excess return** subtracts the risk-free rate: $R - r_f$. It's the reward for taking risk, over and above what a safe investment pays. Sharpe ratios and the CAPM (the Capital Asset Pricing Model, coming in Orbit) are built on excess returns.

:::callout key Key takeaways
- Simple return: $R = P_1/P_0 - 1$. Log return: $r = \ln(P_1/P_0) = \ln(1 + R)$. Nearly equal for small moves.
- Over time, log returns add and simple returns compound (multiply growth factors).
- Across a portfolio, simple returns are a weighted average; log returns aren't.
- After a loss $L$ you need a gain of $L/(1-L)$ to recover.
- Compound growth ≈ average return − $\sigma^2/2$: volatility drags down growth.
:::

:::quiz
Q: A stock rises from \$80 to \$100. What is the log return? (4 decimals)
= ln(1.25) ~ 0.0001
H: Log return $= \ln(P_\text{end}/P_\text{start})$. Work out the ratio of the prices first.
E: $\ln(100/80) = \ln 1.25 \approx 0.2231$.

Q: Daily log returns over a week are 1%, −0.5%, 0.8%, 0.2% and −0.3%. What is the weekly log return (in %)?
= 1.2 ~ 0.0001
H: Log returns have a handy property: the log return over several periods is just the sum of the individual log returns.
E: Log returns add over time: $1 - 0.5 + 0.8 + 0.2 - 0.3 = 1.2\%$.

Q: A portfolio is 70% in asset A (return 10%) and 30% in asset B (return −5%). What is the portfolio's simple return (in %)?
= 5.5 ~ 0.0001
H: A portfolio's simple return is the weighted average of its assets' returns, using the portfolio weights.
E: $0.7 \times 10 + 0.3 \times (-5) = 7 - 1.5 = 5.5\%$.

Q: After a 20% loss, what gain (in %) is needed to break even?
= 25 ~ 0.0001
H: After a 20% loss you have 0.8 of your money left. By what percentage must 0.8 grow to get back to 1?
E: $0.8 \times (1 + g) = 1 \Rightarrow g = 25\%$.

Q: A strategy has arithmetic mean return 12% and volatility 30%. What is its approximate geometric (compound) growth rate in %?
= 7.5 ~ 0.001
H: Ups and downs drag compound growth below the average return: geometric growth $\approx$ arithmetic mean $-\ \sigma^2/2$. Use $\sigma = 0.30$.
E: $12\% - 0.3^2/2 = 12\% - 4.5\% = 7.5\%$.
:::
