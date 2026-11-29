---
id: regression
title: Correlation & Linear Regression
summary: Covariance, correlation, OLS, beta and R² — the workhorse of empirical finance, plus the ways it misleads.
minutes: 20
xp: 60
tags: statistics, regression, beta
---

Linear regression is the single most used tool in empirical finance. It estimates betas, tests factor models, builds forecasts and hedges positions. Understanding it deeply — including its failure modes — is non-negotiable.

## Correlation

The **sample correlation** between $x$ and $y$ is
$$r = \frac{\sum (x_i - \bar x)(y_i - \bar y)}{\sqrt{\sum (x_i - \bar x)^2 \sum (y_i - \bar y)^2}} \in [-1, 1].$$
It measures the strength of a **linear** relationship. Daily returns of two large banks might correlate at 0.8; a stock and gold perhaps near 0.

## Ordinary least squares

We model $y_i = \alpha + \beta x_i + \varepsilon_i$ and choose $\alpha, \beta$ to minimise the sum of squared residuals $\sum \varepsilon_i^2$. Setting derivatives to zero gives:

$$\hat\beta = \frac{\sum (x_i - \bar x)(y_i - \bar y)}{\sum (x_i - \bar x)^2} = \frac{\widehat{\Cov}(x, y)}{\widehat{\Var}(x)}, \qquad \hat\alpha = \bar y - \hat\beta \bar x.$$

Note that $\hat\beta = r \cdot \frac{s_y}{s_x}$: the slope is the correlation rescaled by relative volatility.

## Beta: the most famous regression in finance

Regress a stock's returns on the market's returns and the slope is the stock's **beta**:
$$r_{\text{stock}} = \alpha + \beta\, r_{\text{market}} + \varepsilon.$$

- $\beta = 1.5$: the stock tends to move 1.5% when the market moves 1%.
- $\alpha$: the average return not explained by market exposure — the holy grail.
- $\varepsilon$: idiosyncratic risk, diversifiable across many stocks.

To **hedge** the market exposure of \$1 million of this stock, short \$1.5 million of the index.

:::widget regression
{"beta": 1.2, "n": 120}
:::

## R² and standard errors

$R^2 = 1 - \frac{\sum \hat\varepsilon_i^2}{\sum (y_i - \bar y)^2}$ is the fraction of variance explained. In a simple regression $R^2 = r^2$. For individual stocks against the market, $R^2$ of 0.2–0.5 is common; for return *forecasts*, an out-of-sample $R^2$ of even 1% can be valuable.

The standard error of $\hat\beta$ is
$$\text{SE}(\hat\beta) = \frac{s_\varepsilon}{\sqrt{\sum (x_i - \bar x)^2}},$$
so the slope's t-statistic is $\hat\beta/\text{SE}(\hat\beta)$. More data and more spread in $x$ give sharper estimates.

## Multiple regression

With several predictors, $y = X\beta + \varepsilon$ and the OLS solution is
$$\hat\beta = (X^\top X)^{-1} X^\top y.$$
Each coefficient measures the effect of one variable **holding the others fixed**. When predictors are highly correlated (**multicollinearity**), individual coefficients become unstable even if the overall fit is fine.

## How regressions lie

:::callout warning Five classic traps
1. **Correlation is not causation.** Ice-cream sales and drownings correlate; summer causes both.
2. **Spurious regression.** Regressing one trending (non-stationary) series on another produces high $R^2$ and huge t-stats from pure noise. Use returns or differences, or test for cointegration.
3. **Outliers.** One crash day can swing a beta estimate dramatically.
4. **Look-ahead.** Using information that wasn't available at the time (e.g. revised data) inflates fit.
5. **Data mining.** Try enough predictors and some will fit the past perfectly.
:::

:::quiz
Q: $\Cov(r_s, r_m) = 0.00018$ and $\Var(r_m) = 0.0001$ (daily). What is the stock's beta?
= 1.8
E: $\beta = \Cov/\Var = 0.00018/0.0001 = 1.8$.

Q: The correlation between a stock and the market is 0.6. In a simple regression of the stock on the market, what is $R^2$?
= 0.36
E: For simple regression $R^2 = r^2 = 0.36$.

Q: A portfolio worth \$2,000,000 has beta 1.3. How many dollars of the index should you short to be market-neutral?
= 2600000 ~ 0
E: Hedge notional $= \beta \times$ position $= 1.3 \times 2{,}000{,}000 = 2{,}600{,}000$.

Q: Two random walks that are completely unrelated are regressed on each other in levels. What typically happens?
- $R^2$ is near zero, correctly
+ The regression often shows a high $R^2$ and significant t-stats — a spurious regression
- The regression cannot be computed
E: Non-stationary series wander, so unrelated trends appear correlated. Use returns (differences) or cointegration tests.

Q: $\sigma_y = 2\%$, $\sigma_x = 1\%$ and $r = 0.5$. What is the OLS slope of $y$ on $x$?
= 1
E: $\hat\beta = r\,\sigma_y/\sigma_x = 0.5 \times 2 = 1$.
:::
