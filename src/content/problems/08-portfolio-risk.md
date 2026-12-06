---
topic: portfolio-risk
---

:::problem
id: two-asset-vol
title: Two-Asset Portfolio Volatility
difficulty: 1
tags: diversification, covariance
answer: 100*sqrt(0.0145)
tolerance: 0.01
source: Interview
--- prompt
A 50/50 portfolio holds two assets with volatilities 10% and 20% and correlation 0.2. What is the portfolio's volatility, in %? (2 decimals)
--- hint
Portfolio variance is $\sigma_p^2 = w_1^2\sigma_1^2 + w_2^2\sigma_2^2 + 2w_1w_2\rho\sigma_1\sigma_2$. Take the square root at the end.
--- solution
$\sigma_p^2 = 0.25(0.01) + 0.25(0.04) + 2(0.25)(0.2)(0.1)(0.2) = 0.0025 + 0.01 + 0.002 = 0.0145$, so $\sigma_p \approx 12.04\%$.
:::

:::problem
id: min-var-two
title: Minimum-Variance Weight
difficulty: 2
tags: optimization, portfolios
answer: 0.8
source: Interview
--- prompt
Two uncorrelated assets have volatilities 10% and 20%. What weight does the minimum-variance portfolio put on the **10%** asset?
--- hint
With zero correlation, minimum-variance weights are proportional to $1/\sigma^2$, one over each variance.
--- hint
Compute $1/0.01$ and $1/0.04$, then divide the first by their sum.
--- solution
With zero correlation, weights are proportional to $1/\sigma^2$: $\frac{1/0.01}{1/0.01 + 1/0.04} = \frac{100}{125} = 0.8$.
:::

:::problem
id: one-day-var
title: One-Day 99% VaR
difficulty: 1
tags: var, risk
answer: 2.33*0.02*5000000
tolerance: 0.1%
source: Interview
--- prompt
A \$5 million position has normally distributed daily returns with zero mean and 2% volatility. What is its 1-day 99% VaR in dollars? (use $z = 2.33$)
--- hint
For normal returns with zero mean, 99% VaR is $z \times \sigma \times$ position size, with $z = 2.33$.
--- solution
$2.33 \times 0.02 \times 5{,}000{,}000 = 233{,}000$ dollars.
:::

:::problem
id: continuous-kelly
title: Kelly Leverage
difficulty: 2
tags: kelly criterion
answer: 2
tolerance: 0.0001
source: Interview
--- prompt
A strategy has expected excess return 8% and volatility 20% per year. What is its continuous-time Kelly leverage?
--- hint
In continuous time, Kelly leverage is the expected excess return divided by the variance: $f^* = \mu/\sigma^2$.
--- hint
Remember to square the volatility: $0.20^2 = 0.04$.
--- solution
$f^* = \mu/\sigma^2 = 0.08/0.04 = 2$. Most practitioners would run a fraction of this.
:::

:::problem
id: diversification-floor
title: The Diversification Floor
difficulty: 2
tags: diversification, correlation
answer: 20
tolerance: 0.001
source: Interview
--- prompt
Each of a huge number of stocks has volatility 40%, and every pair has correlation 0.25. What volatility (in %) does an equal-weighted portfolio of all of them approach?
--- hint
For an equal-weighted portfolio of $N$ such stocks, the variance is $\frac1N\sigma^2 + \left(1 - \frac1N\right)\rho\sigma^2$. What happens as $N$ becomes huge?
--- hint
Only $\rho\sigma^2$ survives. Take its square root.
--- solution
$\sigma_p^2 \to \rho\sigma^2$, so $\sigma_p \to \sqrt{0.25} \times 40\% = 20\%$. Systematic risk can't be diversified away.
:::

:::problem
id: combine-sharpes
title: Combining Two Strategies
difficulty: 2
tags: sharpe ratio, diversification
answer: sqrt(2)
tolerance: 0.001
source: Research interview
--- prompt
Two **uncorrelated** strategies each have Sharpe ratio 1. You combine them with equal risk allocation. What is the combined Sharpe ratio?
--- hint
With equal risk, each strategy has the same mean $\mu$ and volatility $\sigma$, with $\mu/\sigma = 1$. Means add, and for uncorrelated strategies the variances add.
--- hint
The combined Sharpe ratio is $\frac{2\mu}{\sqrt{2\sigma^2}}$.
--- solution
Means add while uncorrelated volatilities add in quadrature: $\frac{\mu + \mu}{\sqrt{\sigma^2 + \sigma^2}} = \frac{2\mu}{\sqrt2\,\sigma} = \sqrt2 \times 1 \approx 1.41$. With $N$ uncorrelated equal-Sharpe strategies, the combined Sharpe is $\sqrt N$ times larger.
:::

:::problem
id: capm-required
title: CAPM Required Return
difficulty: 1
tags: capm, beta
answer: 2 + 1.5*6
tolerance: 0.0001
source: Interview
--- prompt
The risk-free rate is 2%, the market risk premium is 6%, and a stock has beta 1.5. What is its CAPM expected return, in %?
--- hint
CAPM: expected return = risk-free rate + beta × market risk premium.
--- solution
$2\% + 1.5 \times 6\% = 11\%$.
:::

:::problem
id: fundamental-law-ir
title: The Fundamental Law
difficulty: 1
tags: information ratio, active management
answer: 0.04*30
tolerance: 0.0001
source: Research interview
--- prompt
A signal has information coefficient 0.04 and generates 900 independent bets per year. What information ratio does the fundamental law predict?
--- hint
The fundamental law says $IR \approx IC \times \sqrt{\text{breadth}}$, where breadth is the number of independent bets per year.
--- solution
$IR \approx IC\sqrt{BR} = 0.04 \times 30 = 1.2$.
:::

:::problem
id: es-vs-var
title: Expected Shortfall vs VaR
difficulty: 2
tags: expected shortfall, coherence
source: Risk interview
--- prompt
Why did bank regulators move market-risk capital from Value-at-Risk to Expected Shortfall?
--- choices
+ ES captures the size of losses beyond the threshold and is subadditive (coherent); VaR is neither
- ES is easier to backtest than VaR
- VaR requires normal returns
- ES ignores tail losses, making capital lower
--- hint
VaR gives the loss you exceed only 1% of the time, but says nothing about *how big* the losses beyond it are. Expected Shortfall averages those tail losses.
--- hint
A sensible risk measure should never say that combining two portfolios is riskier than holding them separately (this is called subadditivity). Which measure can break that rule?
--- solution
VaR is only a quantile: it ignores how bad the tail is and can violate subadditivity, so merging portfolios might *increase* measured risk. ES averages losses beyond the quantile and is a coherent risk measure. (ES is, however, harder to backtest.)
:::
