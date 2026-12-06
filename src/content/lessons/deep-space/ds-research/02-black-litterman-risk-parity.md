---
id: black-litterman-risk-parity
title: Black–Litterman & Risk Parity
summary: Blending equilibrium with views, allocating risk instead of capital, and hierarchical risk parity.
minutes: 38
xp: 80
tags: portfolio construction, black-litterman, risk parity, hrp
requires: covariance-shrinkage, capm
---

Raw mean–variance optimisation is fragile ([Mean–Variance & the Efficient Frontier](#/lesson/mean-variance)). Its weights depend heavily on expected returns, which are the hardest inputs of all to estimate, and small changes in them produce wildly different portfolios. Two families of approaches dominate how professionals actually build portfolios: **Black–Litterman** stabilises the expected returns, and **risk parity** sidesteps them by allocating risk.

## Black–Litterman (1992)

Black and Litterman's starting point is what the market implies. Suppose the market portfolio, with weights $w_{\text{mkt}}$, is the mean–variance optimal portfolio for an investor with risk aversion $\delta$, as in the CAPM ([CAPM, Beta & Alpha](#/lesson/capm)). Running the optimisation backwards gives the expected returns that would make it optimal, the **implied equilibrium returns**:

$$\pi = \delta\,\Sigma\,w_{\text{mkt}}$$

:::symbols
**In words:** the excess returns at which investors holding the market portfolio would be content: each asset's return compensates for its contribution to the market's risk.
$\pi$ — the implied excess returns, one per asset
$\delta$ — the market's risk aversion, typically 2 to 3
$\Sigma$ — the covariance matrix of returns
$w_{\text{mkt}}$ — the market-capitalisation weights
:::

For example, with two assets weighted 60% and 40%, variances 0.04 and 0.0225, covariance 0.012 and $\delta = 2.5$, the implied excess returns are $2.5 \times (0.6 \times 0.04 + 0.4 \times 0.012) = 7.2\%$ and $2.5 \times (0.6 \times 0.012 + 0.4 \times 0.0225) \approx 4.05\%$. These are sensible, diversified expected returns, reverse-engineered rather than estimated.

Next, express **views**: $P\mu = Q + \varepsilon$, with $\varepsilon \sim N(0, \Omega)$. Each row of $P$ picks out a portfolio, such as "tech outperforms utilities", and the matching entry of $Q$ says by how much, such as 2% a year. $\Omega$ encodes how confident you are. Combining the equilibrium prior with the views by Bayes' rule gives the **posterior** expected returns:

$$\mu_{BL} = \left[(\tau\Sigma)^{-1} + P^\top\Omega^{-1}P\right]^{-1}\left[(\tau\Sigma)^{-1}\pi + P^\top\Omega^{-1}Q\right]$$

:::symbols
**In words:** a precision-weighted average of the equilibrium returns and the views, where each side's weight is how certain it is.
$\tau\Sigma$ — the uncertainty of the equilibrium returns; $\tau$ is a small number such as 0.05
$P, Q$ — the views: which portfolios, and what returns you expect from them
$\Omega$ — the uncertainty of the views: small for confident views
$\mu_{BL}$ — the blended expected returns, fed into an ordinary optimiser
:::

With a single asset and a single view, the formula is just a weighted average, with weights one over each variance. If equilibrium says 5% with variance 0.0004, and your view says 8% with the same variance, the posterior is halfway, 6.5%. If you're less sure, with a view variance of 0.0012, the posterior moves only a quarter of the way, to 5.75%.

The posterior tilts away from equilibrium only towards the views, and only in proportion to confidence. The resulting portfolios are intuitive: market weights plus deviations that reflect the views, not the extreme corner solutions of naive optimisation.

## Risk parity

Capital weights hide where the risk is. Take a 60/40 portfolio of stocks with 15% volatility and bonds with 5%, correlated at 0.2. Its volatility is about 9.6%, and stocks provide about 92% of it.

**Risk parity** equalises the risk contributions instead. The **risk contribution** of asset $i$ is

$$RC_i = w_i\,\frac{(\Sigma w)_i}{\sigma_p}, \qquad \sum_i RC_i = \sigma_p$$

:::symbols
**In words:** each asset's share of portfolio volatility is its weight times how much its returns move with the portfolio's; the shares add up exactly to the total.
$w_i$ — asset $i$'s weight
$(\Sigma w)_i$ — the covariance of asset $i$ with the whole portfolio
$\sigma_p$ — the portfolio's volatility
:::

The contributions add up to the total because volatility scales in proportion to the weights: doubling every weight doubles $\sigma_p$, and **Euler's theorem** for such functions says the total equals the sum of each weight times its marginal effect. **Equal risk contribution** (ERC) sets $RC_i = \sigma_p/N$ for every asset.

- With zero correlations, ERC reduces to **inverse-volatility weighting**, $w_i \propto 1/\sigma_i$. For example, two uncorrelated assets with volatilities of 8% and 12% get weights of 60% and 40%.
- In general it's solved numerically; it's a convex problem when written in a suitable form.

Because low-volatility assets such as bonds get large weights, risk parity portfolios have low volatility, and are often **levered**, with borrowed money, up to a target level of risk. Proponents argue that they diversify across economic regimes; critics point to the leverage and the sensitivity to interest rates. 2022 was a painful year, when stocks and bonds fell together.

## Hierarchical risk parity (HRP)

López de Prado (2016) proposed allocating down a **tree** instead of inverting the covariance matrix:

1. **Cluster** the assets by correlation distance, with hierarchical clustering, so that similar assets end up on nearby branches.
2. **Quasi-diagonalise:** reorder the covariance matrix so that similar assets sit next to each other.
3. **Recursive bisection:** split the ordered list in half, again and again, allocating capital between the two halves in inverse proportion to their variances.

HRP never inverts $\Sigma$, so it's robust to near-singular matrices ([Covariance Estimation & Shrinkage](#/lesson/covariance-shrinkage)), and out of sample it has shown lower variance than minimum-variance portfolios in many studies.

:::callout key Key idea
When expected returns are unreliable (almost always), anchor them to equilibrium (Black–Litterman) or avoid them (risk parity, HRP, minimum variance). Robustness beats theoretical optimality built on bad inputs.
:::

The lab below shows the fragility these methods fix. Move the **Expected return** slider under Stocks from 10% to 11%: the stock weight in **Tangency weights**, the maximum-Sharpe portfolio, jumps from about 31% to 38%, a big shift for a one-point change in a number nobody knows to within several points. The **Min-var weights** don't move at all, because the minimum-variance portfolio ignores expected returns entirely. Then, with Stocks still at 11%, raise **Correlation Bonds–Stocks** towards 0.9. As the two assets become closer substitutes, the tangency weights turn extreme: a huge short position in one funds a huge long in the other.

:::widget efficient-frontier
:::

:::reveal Going deeper: choosing τ and Ω, risk budgeting and the critics of HRP
- **Choosing $\tau$ and $\Omega$.** $\tau$ is often set to about $1/T$, the precision with which $T$ years of data pin down means, or simply to 0.025–0.05. He and Litterman proposed setting $\Omega$ proportional to $P\,\tau\Sigma\,P^\top$, so that each view is as uncertain as the portfolio it describes. Idzorek (2005) instead let users state confidence as a percentage, from 0% to 100%, and solved for the matching $\Omega$.
- **Risk budgeting.** ERC is a special case of **risk budgeting**, which targets $RC_i = b_i\,\sigma_p$ for chosen budgets $b_i$ adding up to 1. A neat convex formulation (Spinu, 2013) minimises $\tfrac12 w^\top\Sigma w - \sum_i b_i \ln w_i$ and then rescales the weights to add up to 1.
- **Critics of HRP.** HRP's tree depends on the clustering method and the ordering, and its bisection can split natural clusters. Several studies find that it beats unconstrained minimum variance mainly because minimum variance with a noisy matrix is a weak benchmark; against shrunk, constrained minimum-variance portfolios, the advantage is smaller.
- **Views from models.** Black–Litterman views needn't be opinions. A quant can feed in model forecasts, with $\Omega$ set from each model's historical forecast errors, which turns the framework into a disciplined way to combine signals with the market's prior.
:::

:::callout key Key takeaways
- Mean–variance weights swing wildly with expected returns, the inputs that are hardest to estimate.
- Black–Litterman starts from implied equilibrium returns $\pi = \delta\Sigma w_{\text{mkt}}$ and tilts them towards views in proportion to confidence, giving intuitive portfolios.
- Risk contributions $RC_i = w_i(\Sigma w)_i/\sigma_p$ add up to portfolio volatility; risk parity equalises them, which is inverse-volatility weighting when correlations are zero.
- Risk parity portfolios are low-volatility and often levered, and suffer when stocks and bonds fall together.
- HRP allocates down a correlation tree without inverting the covariance matrix.
:::

:::quiz
Q: Two uncorrelated assets have volatilities 10% and 30%. What weight does inverse-volatility (equal risk) give the 10% asset?
= 0.75
H: Inverse-volatility gives each asset a weight proportional to $1/\sigma$. Work out $1/0.10$ and $1/0.30$, then divide each by their sum so the weights add up to 1.
E: Weights $\propto 1/\sigma$: $10 : 3.33$, i.e. $0.75$ and $0.25$.

Q: In Black–Litterman, what are the implied equilibrium returns?
+ $\pi = \delta\Sigma w_{\text{mkt}}$
- Historical average returns
- Analysts' forecasts
- The risk-free rate for every asset
H: Black–Litterman starts by assuming the market portfolio is already the best one. Run mean–variance optimisation backwards: which expected returns would make today's market weights the optimal choice?
E: They're the returns that make the market portfolio optimal.

Q: A view's uncertainty $\Omega$ grows very large. What happens to the Black–Litterman posterior?
+ It converges to the equilibrium returns $\pi$
- It converges to the view $Q$
- It becomes undefined
H: $\Omega$ measures how unsure you are about your view. If you are completely unsure, how far should the view pull you away from the starting point?
E: Infinite uncertainty means the view carries no weight.

Q: Why does a 60/40 portfolio concentrate risk in equities?
+ Equities are much more volatile, so they dominate the variance despite a 60% capital weight
- Bonds have negative returns
- Correlation is always 1
H: Stocks swing about three times as much as bonds. A holding's share of the portfolio's risk depends on its weight *times* its volatility, not on its weight alone.
E: Risk contributions scale with volatility and covariance, not just capital weight.

Q: What step does HRP avoid that makes classic optimizers fragile?
+ Inverting the covariance matrix
- Estimating any covariances
- Clustering assets
H: Mean–variance weights are built from $\Sigma^{-1}\mu$. Which operation in that formula blows up small estimation errors when assets are highly correlated?
E: Recursive bisection allocates without matrix inversion.
:::
