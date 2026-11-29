---
id: capm
title: CAPM, Beta & Alpha
summary: The Capital Asset Pricing Model — which risks are rewarded, what beta really measures and what it means to have alpha.
minutes: 18
xp: 60
tags: capm, beta, alpha
---

If everyone holds the tangency portfolio, then in equilibrium it must be the **market portfolio**. That one observation, developed by Sharpe, Lintner and Mossin in the 1960s, produces the **Capital Asset Pricing Model** — the first theory of which risks earn a reward.

## The CAPM equation

$$\E[R_i] - r_f = \beta_i\left(\E[R_m] - r_f\right), \qquad \beta_i = \frac{\Cov(R_i, R_m)}{\Var(R_m)}.$$

An asset's expected excess return is proportional to its **beta** — its sensitivity to the market — not to its total volatility.

## Why only beta?

Total risk splits into two parts:
$$\sigma_i^2 = \beta_i^2\sigma_m^2 + \sigma_{\varepsilon,i}^2.$$

**Idiosyncratic risk** $\sigma_\varepsilon^2$ can be diversified away for free, so the market won't pay you for bearing it. Only **systematic risk** (beta) is priced. A highly volatile biotech stock with low beta should, according to CAPM, earn little more than cash.

## The security market line

Plotting expected return against beta gives the **security market line** (SML). Assets above the line are underpriced (positive alpha), below the line overpriced.

## Alpha

Run the regression
$$R_i - r_f = \alpha_i + \beta_i(R_m - r_f) + \varepsilon_i.$$
CAPM predicts $\alpha_i = 0$. A fund manager with positive alpha has delivered returns beyond what their market exposure explains — the thing investors pay fees for. **Beta is cheap** (index funds cost a few basis points); **alpha is expensive** and rare.

:::callout example Worked example
$r_f = 3\%$, expected market return 8%, and a stock has $\beta = 1.4$. CAPM's required return:
$$3\% + 1.4(8\% - 3\%) = 10\%.$$
If analysts expect 12%, the stock has an expected alpha of 2% — it plots above the SML.
:::

## Hedging and beta-neutral portfolios

To isolate alpha, hedge out beta. A long position of \$1 million in a stock with $\beta = 1.4$ plus a short of \$1.4 million in index futures is (approximately) market-neutral: its return is $\alpha + \varepsilon$. This is how equity market-neutral funds work.

## Does CAPM work?

Empirically, not very well. The SML is **too flat**: low-beta stocks have earned more than CAPM predicts, and high-beta stocks less (the "betting against beta" anomaly). Other characteristics — size, value, momentum, profitability — explain returns that beta misses. That's the starting point for **factor models**, next.

:::callout key Key idea
CAPM's lasting lesson isn't its exact predictions; it's the distinction between **diversifiable** and **systematic** risk, and the idea that only risk you can't diversify away should earn a premium.
:::

:::quiz
Q: $r_f = 2\%$, $\E[R_m] = 9\%$ and $\beta = 0.8$. What is the CAPM expected return (in %)?
= 7.6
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
E: The market only pays for risk that can't be diversified away.

Q: A fund returned 12% when $r_f = 2\%$ and the market returned 10%. Its beta is 1.1. What was its realized alpha (in %)?
= 1.2
E: $\alpha = (12 - 2) - 1.1(10 - 2) = 10 - 8.8 = 1.2\%$.

Q: To hedge \$5 million of stock with beta 0.9, how much of the index should you short (in dollars)?
= 4500000 ~ 0
E: $0.9 \times 5{,}000{,}000 = 4{,}500{,}000$.
:::
