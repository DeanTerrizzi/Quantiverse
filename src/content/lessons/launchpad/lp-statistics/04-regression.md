---
id: regression
title: Correlation & Linear Regression
summary: Covariance, correlation, OLS, beta and R² — the workhorse of empirical finance, plus the ways it misleads.
minutes: 25
xp: 60
tags: statistics, regression, beta
requires: random-variables, estimation
---

Plot a stock's daily returns against the market's daily returns and you get a cloud of points. **Linear regression** draws the straight line that best runs through that cloud. The line answers questions like: *when the market moves 1%, how much does this stock move, on average?*

Regression is the single most used tool in empirical finance. It estimates how sensitive stocks are to the market, tests theories of why some assets earn more than others, builds forecasts and works out hedges. Understanding it deeply, including the ways it fools people, is non-negotiable.

## Correlation

The **sample correlation** $r$ measures how closely two sets of numbers, $x$ and $y$, move together in a straight-line way:

$$r = \frac{\sum (x_i - \bar x)(y_i - \bar y)}{\sqrt{\sum (x_i - \bar x)^2 \sum (y_i - \bar y)^2}}$$

:::symbols
**In words:** for each pair, multiply how far $x$ is from its average by how far $y$ is from its average, add those up, then scale so the answer lies between −1 and +1.
$(x_i - \bar x)(y_i - \bar y)$ — positive when $x$ and $y$ are both above or both below their averages; negative when one is above and the other below
$\sqrt{\sum (x_i - \bar x)^2 \sum (y_i - \bar y)^2}$ — the denominator, which scales the result so that perfect lockstep gives exactly +1 (or −1)
:::

A correlation of +1 means the points lie exactly on a rising line, −1 exactly on a falling line, and 0 means no straight-line relationship. Daily returns of two large banks might correlate at 0.8; a stock and gold, perhaps around 0.

## Fitting the line: ordinary least squares

The model is a straight line plus noise:
$$y_i = \alpha + \beta x_i + \varepsilon_i.$$

Here $\alpha$ (alpha) is the line's **intercept** (its height where $x = 0$), $\beta$ (beta) is its **slope**, and $\varepsilon_i$ (epsilon) is the **residual**: the vertical miss between the point and the line. **Ordinary least squares** (OLS) chooses the line that makes the sum of the squared misses, $\sum \varepsilon_i^2$, as small as possible. (Squaring makes every miss count as positive, and punishes big misses most.) Calculus gives the answer directly:

$$\hat\beta = \frac{\sum (x_i - \bar x)(y_i - \bar y)}{\sum (x_i - \bar x)^2} = \frac{\widehat{\Cov}(x, y)}{\widehat{\Var}(x)}, \qquad \hat\alpha = \bar y - \hat\beta \bar x$$

:::symbols
**In words:** the slope is how much $x$ and $y$ move together, divided by how much $x$ moves on its own; the intercept puts the line through the point of averages.
$\hat\beta$ — the estimated slope: how much $y$ changes, on average, when $x$ rises by 1
$\widehat{\Cov}(x, y)$, $\widehat{\Var}(x)$ — the sample covariance of $x$ and $y$, and the sample variance of $x$
$\hat\alpha$ — the estimated intercept
:::

:::callout example Worked example: a three-point regression
Market returns $x$: −2%, 0%, 2%. Stock returns $y$: −2%, 1%, 4%.
1. Averages: $\bar x = 0$, $\bar y = 1$.
2. Distances from the averages: $x$: −2, 0, 2. $y$: −3, 0, 3.
3. Sum of products: $(-2)(-3) + 0 \cdot 0 + 2 \cdot 3 = 12$. Sum of squared $x$ distances: $4 + 0 + 4 = 8$.
4. Slope: $\hat\beta = 12 / 8 = 1.5$. Intercept: $\hat\alpha = 1 - 1.5 \times 0 = 1$.

The fitted line is $y = 1 + 1.5x$. (These three points happen to lie exactly on it, which keeps the arithmetic easy.)
:::

A useful identity links slope and correlation: $\hat\beta = r \cdot \frac{s_y}{s_x}$. The slope is the correlation, rescaled by how volatile $y$ is relative to $x$.

## Beta: the most famous regression in finance

Regress a stock's returns on the market's returns, and the slope is the stock's **beta**:
$$r_{\text{stock}} = \alpha + \beta\, r_{\text{market}} + \varepsilon.$$

- $\beta = 1.5$ means the stock tends to move 1.5% when the market moves 1%.
- $\alpha$ is the average return the market doesn't explain: the "alpha" every fund manager is chasing.
- $\varepsilon$ is the stock's own **idiosyncratic risk**: the part of its moves unrelated to the market. It largely cancels out across many stocks.

Beta tells you how to **hedge**. If you own \$1 million of a stock with beta 1.5 and want to remove its exposure to the market, sell short \$1.5 million of a market index: when the market drops 1%, the stock tends to drop 1.5% (−\$15,000) and the short index position gains 1% of \$1.5 million (+\$15,000).

Try it below: change the true beta and the number of data points, and watch how close the fitted line gets.

:::widget regression
{"beta": 1.2, "n": 120}
:::

## How good is the fit? R² and standard errors

$R^2$ (said "R squared") is the share of $y$'s ups and downs that the line explains:

$$R^2 = 1 - \frac{\sum \hat\varepsilon_i^2}{\sum (y_i - \bar y)^2}$$

:::symbols
**In words:** one minus the leftover scatter around the line, as a share of the total scatter around the average.
$\sum \hat\varepsilon_i^2$ — the squared misses that remain after fitting the line
$\sum (y_i - \bar y)^2$ — the total squared scatter of $y$ around its own average
:::

$R^2$ runs from 0 (the line explains nothing) to 1 (every point is on the line). In a regression with one predictor, $R^2 = r^2$. For individual stocks against the market, an $R^2$ of 0.2 to 0.5 is common. For *forecasting* returns, an $R^2$ of even 1% on new data can be valuable, because a tiny bit of predictability applied to thousands of bets adds up.

How precise is the slope? Its standard error is
$$\text{SE}(\hat\beta) = \frac{s_\varepsilon}{\sqrt{\sum (x_i - \bar x)^2}},$$
where $s_\varepsilon$ is the standard deviation of the residuals. The slope's t-statistic is $\hat\beta / \text{SE}(\hat\beta)$, exactly as in the last lesson. More data, more spread in $x$ and less noise all give sharper estimates.

## Multiple regression

Often several things drive $y$ at once: a stock might respond to the market, to interest rates and to oil prices. Stack the predictors into a table $X$ (one column each) and the model becomes $y = X\beta + \varepsilon$, where $\beta$ is now a list of slopes. The OLS solution is

$$\hat\beta = (X^\top X)^{-1} X^\top y,$$

which you'll learn to read in the Linear Algebra lesson. For now, the key point is the interpretation: each slope measures the effect of one predictor **holding the others fixed**.

When two predictors are themselves highly correlated (say, two oil companies' share prices), the regression can't tell which one deserves the credit. Their individual slopes become unstable, jumping around from sample to sample, even though the overall fit is fine. This is called **multicollinearity**.

## How regressions lie

:::callout warning Five classic traps
1. **Correlation is not causation.** Ice-cream sales and drownings rise and fall together, but summer causes both.
2. **Spurious regression.** Regressing one trending series on another (two prices that both drift upward, say) produces a high $R^2$ and huge t-statistics from pure coincidence. Use returns or changes instead of levels, or test for cointegration.
3. **Outliers.** One crash day can swing a beta estimate dramatically.
4. **Look-ahead.** Using information that wasn't available at the time, such as economic data that was revised later, makes the fit look better than it could have been.
5. **Data mining.** Try enough predictors and some will fit the past perfectly, by chance.
:::

:::callout key Key takeaways
- Correlation measures straight-line co-movement, from −1 to +1.
- OLS fits the line that minimises squared misses: slope $= \widehat{\Cov}(x,y)/\widehat{\Var}(x)$.
- A stock's beta is its slope on the market. Hedge by shorting beta times your position in the index.
- $R^2$ is the share of variation explained; in forecasting, small values can still be valuable.
- Beware causation claims, trending series, outliers, look-ahead and data mining.
:::

:::quiz
Q: $\Cov(r_s, r_m) = 0.00018$ and $\Var(r_m) = 0.0001$ (daily). What is the stock's beta?
= 1.8
H: Beta is the stock's covariance with the market divided by the market's variance.
E: $\beta = \Cov/\Var = 0.00018/0.0001 = 1.8$.

Q: The correlation between a stock and the market is 0.6. In a simple regression of the stock on the market, what is $R^2$?
= 0.36
H: In a regression with one explanatory variable, $R^2$ is the square of the correlation.
E: For simple regression $R^2 = r^2 = 0.36$.

Q: A portfolio worth \$2,000,000 has beta 1.3. How many dollars of the index should you short to be market-neutral?
= 2600000 ~ 0
H: To cancel the market exposure, short index exposure worth beta × the value of your position.
E: Hedge notional $= \beta \times$ position $= 1.3 \times 2{,}000{,}000 = 2{,}600{,}000$.

Q: Two random walks that are completely unrelated are regressed on each other in levels. What typically happens?
- $R^2$ is near zero, correctly
+ The regression often shows a high $R^2$ and significant t-stats — a spurious regression
- The regression cannot be computed
H: Random walks wander and drift for long stretches, so two unrelated ones can both trend for years. What does that do to the $R^2$ and t-stats of a regression in levels?
E: Non-stationary series wander, so unrelated trends appear correlated. Use returns (differences) or cointegration tests.

Q: $\sigma_y = 2\%$, $\sigma_x = 1\%$ and $r = 0.5$. What is the OLS slope of $y$ on $x$?
= 1
H: The OLS slope of $y$ on $x$ is $\hat\beta = r\,\sigma_y/\sigma_x$.
E: $\hat\beta = r\,\sigma_y/\sigma_x = 0.5 \times 2 = 1$.
:::
