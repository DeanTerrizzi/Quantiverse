---
id: mean-variance
title: Mean–Variance & the Efficient Frontier
summary: Markowitz's insight — diversification as mathematics — and the portfolios no rational investor should beat.
minutes: 32
xp: 65
tags: portfolio theory, diversification, markowitz
requires: risk-metrics, regression, linear-algebra
---

In 1952 Harry Markowitz asked a deceptively simple question: if investors want high returns but dislike risk, which portfolios should they hold? His answer, worked out as a PhD student, created modern portfolio theory and later won him a Nobel prize.

The big idea: you can't judge an investment on its own. What matters is how it moves *together with* everything else you own. This lesson turns that idea into formulas, then uses them to find the best possible portfolios.

## Portfolio return and risk

A **portfolio** is a collection of investments. Its **weights** say what fraction of your money is in each one, and they add up to 1. A negative weight means a **short** position: borrowing an asset and selling it, so you profit if it falls.

The portfolio's expected return is simply the weighted average of the assets' expected returns. Its risk is *not* the weighted average of their risks, because it depends on how the assets move together, measured by their **covariance**. The covariance of two assets is their correlation times both volatilities, $\rho_{12}\sigma_1\sigma_2$: positive when they tend to rise and fall together, negative when one tends to rise as the other falls.

For two assets, the portfolio's variance is

$$\sigma_p^2 = w_1^2\sigma_1^2 + w_2^2\sigma_2^2 + 2w_1w_2\rho_{12}\sigma_1\sigma_2$$

:::symbols
**In words:** each asset's own risk, scaled by its weight squared, plus a term for how the two move together.
$\sigma_p$ — the portfolio's volatility (so $\sigma_p^2$ is its variance)
$w_1, w_2$ — the weights of the two assets
$\sigma_1, \sigma_2$ — their volatilities
$\rho_{12}$ — the correlation between them, from $-1$ to $+1$
:::

For example, put 60% in an asset with 15% volatility and 40% in one with 25% volatility, with correlation 0.2:
1. Own-risk terms: $0.6^2 \times 0.15^2 + 0.4^2 \times 0.25^2 = 0.0081 + 0.0100 = 0.0181$.
2. Together term: $2 \times 0.6 \times 0.4 \times 0.2 \times 0.15 \times 0.25 = 0.0036$.
3. Variance $0.0217$, so volatility $\sqrt{0.0217} \approx 14.7\%$.

The weighted average of the two volatilities is 19%, yet the portfolio's is 14.7%: lower even than the safer asset on its own. Unless $\rho = 1$, the portfolio's volatility is **less** than the weighted average of the individual volatilities, because when one asset zigs the other often zags, and their swings partly cancel. That gap is the benefit of **diversification**.

With many assets, writing out every pair gets long, so we use the matrix notation from *Linear Algebra Essentials*:

$$\mu_p = w^\top\mu, \qquad \sigma_p^2 = w^\top\Sigma\,w$$

:::symbols
**In words:** the portfolio's expected return is the weighted sum of expected returns; its variance adds up weight × weight × covariance over every pair of assets.
$w$ — the column of weights, one per asset
$\mu$ — the column of expected returns ($\mu_p$ is the portfolio's)
$\Sigma$ — the **covariance matrix**: a table whose row $i$, column $j$ holds the covariance of assets $i$ and $j$, with each asset's variance on the diagonal
$w^\top$ — "w transposed": the weights written as a row, so that $w^\top\mu = w_1\mu_1 + w_2\mu_2 + \cdots$
:::

## Diversification and its limit

How far can diversification go? Take $N$ assets, all with the same volatility $\sigma$ and the same correlation $\rho$ between every pair, and put $1/N$ of your money in each. There are $N$ own-risk terms worth $\sigma^2/N^2$ each, and $N(N-1)$ pair terms worth $\rho\,\sigma^2/N^2$ each, so

$$\sigma_p^2 = \frac{\sigma^2}{N} + \left(1 - \frac1N\right)\rho\,\sigma^2 \;\xrightarrow{N \to \infty}\; \rho\,\sigma^2$$

:::symbols
**In words:** the first term, each asset's own risk, shrinks away as you add assets; the second, the risk they share, never does.
$N$ — the number of assets
$\xrightarrow{N \to \infty}$ — "gets closer and closer to, as $N$ grows without limit"
:::

Every stock's risk has two parts. **Idiosyncratic risk** is specific to one company: a product flops, a CEO quits, a factory burns down. It diversifies away. **Systematic risk** is driven by things that hit everyone at once, such as recessions, interest rates and panics, and it does not.

For example, with $\sigma = 30\%$ and $\rho = 0.3$, one stock has 30% volatility, ten stocks have about 18.2%, thirty have about 17.1%, and even infinitely many stocks leave about $\sqrt{0.3} \times 30\% \approx 16.4\%$. Most of the benefit comes from the first few dozen holdings.

## The efficient frontier

Now plot every possible portfolio as a dot, with volatility across and expected return up. The upper-left edge of the cloud, the highest return for each level of risk, is the **efficient frontier**. Any portfolio below it is **dominated**: some other portfolio has the same risk and a higher expected return, so no sensible investor would hold it. Diversification is why the frontier curves out to the left: mixtures are less risky than the assets in them.

The widget mixes three assets: bonds, stocks and crypto. Each dot is a random portfolio, and the curve is the efficient frontier. Lower the correlations and watch the frontier bulge to the left; set one correlation to −1 and look for a nearly riskless mix.

:::widget efficient-frontier
:::

Two portfolios on the frontier matter most.

### The global minimum-variance portfolio

This is the least risky mix of the risky assets, the leftmost point of the frontier:

$$w = \frac{\Sigma^{-1}\mathbf 1}{\mathbf 1^\top\Sigma^{-1}\mathbf 1}$$

:::symbols
**In words:** weight the assets by the inverse of the covariance matrix, then rescale so that the weights add up to 1.
$\Sigma^{-1}$ — the inverse of the covariance matrix, which undoes multiplying by $\Sigma$
$\mathbf 1$ — a column of ones
$\mathbf 1^\top\Sigma^{-1}\mathbf 1$ — adds up the entries of $\Sigma^{-1}\mathbf 1$; dividing by it makes the weights add up to 1
:::

It needs no forecasts of expected returns, only the covariance matrix, which is one reason it's popular in practice. For the two assets above (15% and 25% volatility, correlation 0.2), it works out at about 79% and 21%, with volatility 13.9%: adding a slice of the riskier asset makes the portfolio *safer* than holding the safer asset alone.

### The tangency portfolio

Now add a **risk-free asset**, such as cash in Treasury bills, earning a rate $r_f$ with no volatility. Draw a straight line from the risk-free point that just touches the frontier. The touching point is the **tangency portfolio**: the risky portfolio with the highest Sharpe ratio, from *Volatility, Sharpe & Drawdowns*.

$$w_{\tan} = \frac{\Sigma^{-1}(\mu - r_f\mathbf 1)}{\mathbf 1^\top\Sigma^{-1}(\mu - r_f\mathbf 1)}$$

:::symbols
**In words:** the same recipe as the minimum-variance portfolio, but each asset is first scored by how much it's expected to beat cash.
$\mu - r_f\mathbf 1$ — each asset's expected return minus the risk-free rate: its **excess return**
$w_{\tan}$ — the tangency weights, rescaled to add up to 1
:::

## The capital market line and two-fund separation

Mixing cash with the tangency portfolio traces out a straight line, the **capital market line**, that lies above the curved frontier everywhere except where it touches it. Its slope is the tangency portfolio's Sharpe ratio.

For example, say the tangency portfolio is expected to return 9% with 15% volatility, and cash pays 3%. A cautious investor puts half in each: volatility 7.5%, expected return 6%. A bolder one borrows half as much again to invest 150%: volatility 22.5%, expected return $3\% + 1.5 \times 6\% = 12\%$. Both sit on the same line.

So every investor should hold the *same* risky portfolio and choose only *how much* of it to hold, mixing in cash or borrowing (**leverage**) to set their own level of risk. This is **two-fund separation**: two funds, cash and the tangency portfolio, are all anyone needs.

:::callout warning Markowitz in the real world
Mean–variance optimisation is notoriously sensitive to its inputs. Small changes in expected returns can swing the "optimal" portfolio from one corner to another, and estimation error in $\mu$ is huge (recall: a century of data pins down a mean only to a few percent). Practitioners use constraints, shrinkage, Black–Litterman, risk parity or simply minimum variance to tame it (more in the Going deeper box below).
:::

Here's how sensitive it is. Take two assets, each with 20% volatility and correlation 0.9, and set the risk-free rate to zero. Forecast 6% for the first and 5% for the second, and the tangency portfolio is about 136% in the first and −36% in the second. Swap the forecasts and it flips to −36% and 136%. A 1-percentage-point disagreement, far smaller than the real uncertainty in any forecast, turns the portfolio inside out. Optimisers treat their inputs as exact, so they pile into whichever estimates happen to be too optimistic.

## Mean–variance utility

Another way to reach the same portfolios: give each investor a score, called a **utility**, that rewards expected return and penalises variance,

$$\mu_p - \frac{\gamma}{2}\,\sigma_p^2$$

and let them pick the weights with the highest score.

:::symbols
**In words:** expected return, minus a penalty for risk that grows with the investor's dislike of risk.
$\gamma$ — "gamma": the **risk aversion**; bigger means more cautious
$\mu_p, \sigma_p^2$ — the portfolio's expected return and variance
:::

With a risk-free asset, the best weights in the risky assets are

$$w^* = \frac{1}{\gamma}\,\Sigma^{-1}(\mu - r_f\mathbf{1})$$

with the rest in cash. That's the tangency direction, scaled by appetite for risk: two-fund separation again. For example, with one risky asset expected to beat cash by 6% with 20% volatility, an investor with $\gamma = 3$ holds $0.06/(3 \times 0.04) = 50\%$ in the risky asset and 50% in cash.

:::reveal Going deeper: taming the optimiser
- **Too many inputs.** With $N$ assets you need $N$ expected returns and $N(N+1)/2$ variances and covariances: 500,500 of them for 1,000 stocks. With fewer days of data than stocks, the sample covariance matrix can't even be inverted.
- **Shrinkage.** Pull noisy estimates towards a simple, stable target. Ledoit and Wolf (2004) shrink the sample covariance matrix towards a structured one, with the amount chosen from the data.
- **Black–Litterman.** Start from the expected returns that would make today's market weights optimal, then tilt them towards your own views in proportion to your confidence (Black and Litterman, 1992). The result is much better behaved than raw forecasts.
- **Risk parity.** Ignore expected returns entirely and size each asset so that it contributes the same amount of risk.
- **The 1/N benchmark.** DeMiguel, Garlappi and Uppal (2009) found that simply splitting money equally often beat optimised portfolios out of sample, because estimation error swamped the gains from optimising. Richard Michaud called mean–variance optimisers "error maximisers" for this reason.
:::

:::callout key Key takeaways
- A portfolio's expected return is the weighted average of its assets'; its variance, $w^\top\Sigma w$, depends on how they move together.
- Unless correlation is 1, a mix is less risky than the average of its parts. Idiosyncratic risk diversifies away; systematic risk, worth about $\sqrt{\rho}\,\sigma$, remains.
- The efficient frontier is the best return for each level of risk. The minimum-variance portfolio needs only covariances; the tangency portfolio has the highest Sharpe ratio.
- With a risk-free asset, everyone holds the tangency portfolio mixed with cash or leverage: two-fund separation.
- Optimisers amplify errors in expected returns, so practitioners constrain, shrink or skip forecasts altogether.
:::

:::quiz
Q: Two assets have volatilities 20% and 30%, correlation 0.5, and a 50/50 portfolio. What is the portfolio volatility in %? (1 decimal)
H: $\sigma_p^2 = 0.25(0.04) + 0.25(0.09) + 2(0.25)(0.5)(0.2)(0.3)$.
= 100*sqrt(0.0475) ~ 0.5%
E: $0.01 + 0.0225 + 0.015 = 0.0475$, so $\sigma_p \approx 21.8\%$ — below the 25% average.

Q: Many stocks each have 25% volatility and pairwise correlation 0.36. What volatility does a huge equal-weighted portfolio approach (in %)?
= 15 ~ 0.001
H: In a huge equal-weighted portfolio the individual risks average away and only the shared part is left: variance $\to \rho\,\sigma^2$. Take the square root.
E: $\sqrt{\rho}\,\sigma = 0.6 \times 25\% = 15\%$.

Q: What is the main practical weakness of mean–variance optimization?
- It ignores correlations
+ It is extremely sensitive to estimation error in expected returns
- It cannot handle more than three assets
- It assumes no risk-free asset
H: The optimiser treats its inputs as exact. Which input is hardest to estimate from data, and what does an optimiser do with small errors in it?
E: Optimizers amplify input errors, especially in $\mu$, producing unstable, concentrated portfolios.

Q: Two-fund separation says that investors should…
+ All hold the same risky portfolio, mixed with cash according to their risk appetite
- Hold exactly two stocks
- Split money equally between stocks and bonds
- Never borrow
H: With a risk-free asset, every investor's best portfolio lies on one straight line from cash through a single risky portfolio. What changes from one investor to the next?
E: With a risk-free asset, the tangency portfolio is the only risky portfolio anyone needs.

Q: Which portfolio requires no estimates of expected returns?
- Tangency portfolio
+ Global minimum-variance portfolio
- Maximum-return portfolio
H: One of these portfolios is chosen purely to have the lowest risk. What is the only input it needs?
E: It depends only on the covariance matrix.
:::
