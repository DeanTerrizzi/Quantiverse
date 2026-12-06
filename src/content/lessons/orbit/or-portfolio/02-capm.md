---
id: capm
title: CAPM, Beta & Alpha
summary: The Capital Asset Pricing Model — which risks are rewarded, what beta really measures and what it means to have alpha.
minutes: 28
xp: 60
tags: capm, beta, alpha
requires: mean-variance, regression
---

The last lesson ended with two-fund separation: every investor holds the same risky portfolio, the tangency portfolio, mixed with cash. Now push that one step further. If *everyone* holds the same risky portfolio, then together they hold every asset in the market, so that portfolio must *be* the market.

That observation, developed by William Sharpe, John Lintner and Jan Mossin in the 1960s, produces the **Capital Asset Pricing Model** (CAPM, said "cap-em"): the first theory of which risks earn a reward. Its vocabulary of beta and alpha is used every day across the investment industry.

## The market portfolio

The **market portfolio** holds every risky asset in proportion to its total market value. In practice, a broad stock index such as the S&P 500 stands in for it. Its expected return minus the risk-free rate, $\E[R_m] - r_f$, is the **market risk premium** (or equity risk premium): the extra return investors demand for holding the market rather than cash, often assumed to be around 5% a year.

The model rests on simplifying assumptions: investors care only about expected return and variance, they all agree on the forecasts, they can borrow and lend at the risk-free rate, and there are no taxes or trading costs. None is literally true, but together they make the logic clean.

## The CAPM equation

$$\E[R_i] - r_f = \beta_i\left(\E[R_m] - r_f\right), \qquad \beta_i = \frac{\Cov(R_i, R_m)}{\Var(R_m)}$$

:::symbols
**In words:** an asset's expected return above cash equals its beta times the market's expected return above cash.
$\E[R_i]$ — the expected return of asset $i$
$r_f$ — the risk-free rate
$\E[R_m] - r_f$ — the market risk premium
$\beta_i$ — the asset's **beta**: how strongly it moves with the market
$\Cov(R_i, R_m), \Var(R_m)$ — the covariance of the asset with the market, and the market's variance
:::

Beta measures how much an asset tends to move when the market moves. A beta of 1.5 means that when the market rises 1%, the asset tends to rise 1.5%, and falls 1.5% when the market falls 1%. The market itself has beta 1 and cash has beta 0. Utilities and food companies often have betas around 0.5; fast-growing technology companies, 1.3 or more.

Beta is exactly the slope of a regression of the asset's returns on the market's, from *Correlation & Linear Regression*. Equivalently, $\beta_i = \rho_{im}\,\sigma_i/\sigma_m$: correlation with the market, times the asset's volatility relative to the market's.

The key claim: an asset's expected excess return is proportional to its **beta**, not to its total volatility.

## Why only beta?

A stock's total risk splits into two parts:

$$\sigma_i^2 = \beta_i^2\sigma_m^2 + \sigma_{\varepsilon,i}^2$$

:::symbols
**In words:** total variance = the part that comes from the market + the part that's specific to this stock.
$\sigma_i^2$ — the stock's total variance
$\beta_i^2\sigma_m^2$ — **systematic** variance: the market's variance, scaled by beta squared
$\sigma_{\varepsilon,i}^2$ — **idiosyncratic** variance: the stock's own, company-specific risk ($\varepsilon$, "epsilon", is the usual letter for noise)
:::

For example, a stock with 50% volatility and beta 1.5, when the market's volatility is 20%:
1. Systematic variance: $1.5^2 \times 0.20^2 = 2.25 \times 0.04 = 0.09$.
2. Total variance: $0.50^2 = 0.25$, so idiosyncratic variance is $0.25 - 0.09 = 0.16$, an idiosyncratic volatility of $\sqrt{0.16} = 40\%$.
3. Only $0.09/0.25 = 36\%$ of the stock's variance comes from the market.

As in *Mean–Variance & the Efficient Frontier*, **idiosyncratic risk** $\sigma_\varepsilon^2$ can be diversified away for free, by holding many stocks. If anyone can get rid of a risk at no cost, competition means nobody gets paid for bearing it. Only **systematic risk**, measured by beta, is priced. A wildly volatile biotech stock with a low beta should, according to CAPM, earn little more than cash.

:::reveal Going deeper: where the CAPM equation comes from
In the last lesson, the tangency portfolio's weights satisfied $\Sigma w \propto \mu - r_f\mathbf 1$: each asset's excess return is proportional to its covariance with the tangency portfolio. In CAPM the tangency portfolio is the market, so for every asset $i$,
$$\E[R_i] - r_f = k\,\Cov(R_i, R_m)$$
for some constant $k$. Apply this to the market itself, where $\Cov(R_m, R_m) = \Var(R_m)$, to find $k = (\E[R_m] - r_f)/\Var(R_m)$. Substitute it back and you get the CAPM equation. In words: in equilibrium, every asset must offer the same reward per unit of the risk it adds to the market portfolio.

Richard Roll pointed out in 1977 that the true market portfolio includes everything (property, private businesses, even people's future earnings), so it can never be observed. Tests of CAPM really test whether some stock index is mean–variance efficient. Fischer Black (1972) showed that if investors can't borrow freely, the line relating return to beta becomes *flatter* than CAPM predicts, which matches what the data show.
:::

## The security market line

Plot expected return against beta, and CAPM says every asset should sit on one straight line: the **security market line** (SML). It starts at the risk-free rate (beta 0), passes through the market (beta 1), and its slope is the market risk premium.

Assets above the line offer more return than their beta deserves: they're **underpriced**. Assets below it are overpriced. The vertical distance from the line is the asset's **alpha**: positive above the line, negative below. Don't confuse the SML with the capital market line from the last lesson: the capital market line plots only *efficient portfolios* against *volatility*; the SML plots *any asset* against *beta*.

:::callout example Worked example
$r_f = 3\%$, expected market return 8%, and a stock has $\beta = 1.4$. CAPM's required return:
$$3\% + 1.4(8\% - 3\%) = 10\%.$$
If analysts expect 12%, the stock has an expected alpha of 2% — it plots above the SML.
:::

## Alpha

To measure a stock's or a fund's beta and alpha from data, run the regression

$$R_i - r_f = \alpha_i + \beta_i(R_m - r_f) + \varepsilon_i$$

:::symbols
**In words:** the excess return splits into a constant, a part explained by the market, and noise.
$R_i - r_f, R_m - r_f$ — the excess returns of the asset and the market, period by period
$\alpha_i$ — "alpha": the average return left over after accounting for market exposure
$\varepsilon_i$ — the leftover noise each period, averaging zero
:::

CAPM predicts $\alpha_i = 0$. A fund manager with positive alpha has delivered returns beyond what their market exposure explains — the thing investors pay fees for.

For example, a fund returns 15% in a year when cash pays 4% and the market returns 11%, and its beta is 1.2. The market exposure alone explains $1.2 \times (11\% - 4\%) = 8.4\%$ of excess return. The fund's excess return was $15\% - 4\% = 11\%$, so its alpha was $11\% - 8.4\% = 2.6\%$.

**Beta is cheap**: anyone can buy market exposure through an index fund for a few basis points a year. **Alpha is expensive**, and rare.

Is a fund's alpha skill or luck? Use the square-root law from *Law of Large Numbers & the CLT*. Suppose the fund's idiosyncratic volatility, its **tracking error**, is 8% a year. After $T$ years, the standard error of its average alpha is $8\%/\sqrt{T}$. To make a 2.6% alpha two standard errors above zero, you need $8\%/\sqrt{T} \le 1.3\%$, so $T \ge (8/1.3)^2 \approx 38$ years. Most track records are far shorter.

## Hedging and beta-neutral portfolios

To isolate alpha, hedge out beta. A long position of \$1 million in a stock with $\beta = 1.4$ plus a short of \$1.4 million in index futures (contracts that move with the index, as in *Forwards, Futures & No-Arbitrage*) is approximately **market-neutral**: when the market moves, the stock's expected gain or loss is cancelled by the futures. What's left is $\alpha + \varepsilon$. This is how equity market-neutral funds work.

## Does CAPM work?

Empirically, not very well. The SML is **too flat**: low-beta stocks have earned more than CAPM predicts, and high-beta stocks less. Black, Jensen and Scholes saw this as early as 1972, and Frazzini and Pedersen turned it into a strategy in 2014: **betting against beta**, buying low-beta stocks with leverage and selling high-beta ones.

Other characteristics, such as a company's size, whether it looks cheap (value), its recent price trend (momentum) and its profitability, explain returns that beta misses. That's the starting point for **factor models**, next.

:::callout key Key idea
CAPM's lasting lesson isn't its exact predictions; it's the distinction between **diversifiable** and **systematic** risk, and the idea that only risk you can't diversify away should earn a premium.
:::

:::callout key Key takeaways
- CAPM: $\E[R_i] - r_f = \beta_i(\E[R_m] - r_f)$. Expected excess return is proportional to beta, not to total volatility.
- Beta, $\Cov(R_i, R_m)/\Var(R_m)$, measures how strongly an asset moves with the market: the slope of a regression on market returns.
- Total variance = systematic ($\beta^2\sigma_m^2$) + idiosyncratic ($\sigma_\varepsilon^2$). Only the systematic part is rewarded, because the rest diversifies away for free.
- Alpha is the return beyond what beta explains. Beta is cheap, alpha is rare, and proving alpha takes many years of data.
- Short beta × the position in index futures to make a position market-neutral.
- Empirically the SML is too flat, and other factors matter, which leads to factor models.
:::

:::quiz
Q: $r_f = 2\%$, $\E[R_m] = 9\%$ and $\beta = 0.8$. What is the CAPM expected return (in %)?
= 7.6
H: CAPM: $\E[R] = r_f + \beta\,(\E[R_m] - r_f)$. Start with the market risk premium, $9\% - 2\%$.
E: $2\% + 0.8 \times 7\% = 7.6\%$.

Q: A stock has volatility 40%, beta 1.2, and market volatility 20%. What is its idiosyncratic volatility in %? (1 decimal)
H: Total variance $= \beta^2\sigma_m^2 + \sigma_\varepsilon^2$.
= 100*sqrt(0.16 - 0.0576) ~ 0.5%
E: $\sigma_\varepsilon^2 = 0.16 - 1.44 \times 0.04 = 0.1024$, so $\sigma_\varepsilon = 32\%$.

Q: Under CAPM, why isn't idiosyncratic risk rewarded?
+ It can be eliminated through diversification at no cost
- It is too small to matter
- Investors enjoy idiosyncratic risk
- It is impossible to measure
H: Investors can remove stock-specific risk by holding many stocks, at almost no cost. Would the market pay anyone for a risk that is free to avoid?
E: The market only pays for risk that can't be diversified away.

Q: A fund returned 12% when $r_f = 2\%$ and the market returned 10%. Its beta is 1.1. What was its realized alpha (in %)?
= 1.2
H: Alpha = the fund's excess return − beta × the market's excess return. Excess means \"minus the risk-free rate\".
E: $\alpha = (12 - 2) - 1.1(10 - 2) = 10 - 8.8 = 1.2\%$.

Q: To hedge \$5 million of stock with beta 0.9, how much of the index should you short (in dollars)?
= 4500000 ~ 0
H: Short index exposure worth beta × the value of the stock position.
E: $0.9 \times 5{,}000{,}000 = 4{,}500{,}000$.
:::
