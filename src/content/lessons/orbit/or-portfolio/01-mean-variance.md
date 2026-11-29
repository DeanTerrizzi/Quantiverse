---
id: mean-variance
title: Mean–Variance & the Efficient Frontier
summary: Markowitz's insight — diversification as mathematics — and the portfolios no rational investor should beat.
minutes: 22
xp: 65
tags: portfolio theory, diversification, markowitz
---

In 1952 Harry Markowitz asked a deceptively simple question: if investors care about return and dislike risk, which portfolios should they hold? His answer created modern portfolio theory and earned a Nobel prize.

## Portfolio return and risk

With weights $w$, expected returns $\mu$ and covariance matrix $\Sigma$:
$$\mu_p = w^\top\mu, \qquad \sigma_p^2 = w^\top\Sigma\,w.$$

For two assets:
$$\sigma_p^2 = w_1^2\sigma_1^2 + w_2^2\sigma_2^2 + 2w_1w_2\rho_{12}\sigma_1\sigma_2.$$

Unless $\rho = 1$, the portfolio's volatility is **less** than the weighted average of the individual volatilities. That gap is the benefit of diversification.

## Diversification and its limit

With $N$ assets of equal volatility $\sigma$ and common pairwise correlation $\rho$, an equal-weighted portfolio has
$$\sigma_p^2 = \frac{\sigma^2}{N} + \left(1 - \frac1N\right)\rho\,\sigma^2 \;\xrightarrow{N \to \infty}\; \rho\,\sigma^2.$$

Idiosyncratic risk diversifies away, but **systematic risk** — the part driven by common factors — does not. With $\rho = 0.3$ and $\sigma = 30\%$, even infinitely many stocks leave about $\sqrt{0.3} \times 30\% \approx 16\%$ volatility.

## The efficient frontier

Plot every possible portfolio in (volatility, return) space. The upper-left boundary — the highest return for each level of risk — is the **efficient frontier**. Portfolios below it are dominated.

:::widget efficient-frontier
:::

Key portfolios:

- **Global minimum-variance:** $w = \frac{\Sigma^{-1}\mathbf 1}{\mathbf 1^\top\Sigma^{-1}\mathbf 1}$. It needs no return forecasts — a reason it's popular in practice.
- **Tangency (maximum Sharpe):** with a risk-free asset at rate $r_f$, the best risky portfolio is
$$w_{\tan} = \frac{\Sigma^{-1}(\mu - r_f\mathbf 1)}{\mathbf 1^\top\Sigma^{-1}(\mu - r_f\mathbf 1)}.$$

## The capital market line and two-fund separation

Combining the risk-free asset with the tangency portfolio traces a straight line — the **capital market line** — that dominates the curved frontier. Every investor should hold the same risky portfolio and choose only *how much* of it to hold, levering up or down with cash. This is **two-fund separation**.

:::callout warning Markowitz in the real world
Mean–variance optimization is notoriously sensitive to its inputs. Small changes in expected returns can swing the "optimal" portfolio from one corner to another, and estimation error in $\mu$ is huge (recall: a century of data pins down a mean only to a few percent). Practitioners use constraints, shrinkage, Black–Litterman, risk parity or simply minimum variance to tame it.
:::

## Mean–variance utility

Equivalently, investors maximise $\mu_p - \frac{\gamma}{2}\sigma_p^2$ for a risk aversion $\gamma$. The solution is $w^* = \frac{1}{\gamma}\Sigma^{-1}(\mu - r_f\mathbf{1})$ — the tangency direction scaled by appetite for risk.

:::quiz
Q: Two assets have volatilities 20% and 30%, correlation 0.5, and a 50/50 portfolio. What is the portfolio volatility in %? (1 decimal)
H: $\sigma_p^2 = 0.25(0.04) + 0.25(0.09) + 2(0.25)(0.5)(0.2)(0.3)$.
= 100*sqrt(0.0475) ~ 0.5%
E: $0.01 + 0.0225 + 0.015 = 0.0475$, so $\sigma_p \approx 21.8\%$ — below the 25% average.

Q: Many stocks each have 25% volatility and pairwise correlation 0.36. What volatility does a huge equal-weighted portfolio approach (in %)?
= 15 ~ 0.001
E: $\sqrt{\rho}\,\sigma = 0.6 \times 25\% = 15\%$.

Q: What is the main practical weakness of mean–variance optimization?
- It ignores correlations
+ It is extremely sensitive to estimation error in expected returns
- It cannot handle more than three assets
- It assumes no risk-free asset
E: Optimizers amplify input errors, especially in $\mu$, producing unstable, concentrated portfolios.

Q: Two-fund separation says that investors should…
+ All hold the same risky portfolio, mixed with cash according to their risk appetite
- Hold exactly two stocks
- Split money equally between stocks and bonds
- Never borrow
E: With a risk-free asset, the tangency portfolio is the only risky portfolio anyone needs.

Q: Which portfolio requires no estimates of expected returns?
- Tangency portfolio
+ Global minimum-variance portfolio
- Maximum-return portfolio
E: It depends only on the covariance matrix.
:::
