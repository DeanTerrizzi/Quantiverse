---
id: factor-models
title: Factor Models
summary: From one beta to many — Fama–French, momentum, APT and the risk models that run every quant fund.
minutes: 32
xp: 65
tags: factor models, fama-french, risk models
requires: capm, linear-algebra
---

CAPM says one factor, the market, explains expected returns. The data say otherwise. **Factor models** use several common drivers instead of one, and they're the backbone of modern quant equity investing and risk management.

A **factor** is a common force that pushes many stocks up or down together. The market is one. Others are whether a company is small or large, cheap or expensive, and whether its share price has been rising or falling. This lesson covers the classic factors, how to use them to test whether a fund manager has real skill, the theory behind them, and the factor risk models that every quant fund runs.

## The general form

$$R_i - r_f = \alpha_i + \sum_{k=1}^K \beta_{ik} F_k + \varepsilon_i$$

:::symbols
**In words:** a stock's excess return is a constant, plus its exposure to each factor times that factor's return, plus noise specific to the stock.
$R_i - r_f$ — the excess return of stock $i$: its return minus the risk-free rate
$F_k$ — the return of factor $k$ this period; there are $K$ factors
$\beta_{ik}$ — stock $i$'s **exposure** (or **loading**) to factor $k$: like a beta, but for that factor
$\alpha_i$ — the average return no factor explains
$\varepsilon_i$ — the **residual**: the stock's own news, assumed roughly unrelated across stocks
:::

CAPM is the special case with one factor, the market. Each factor return is usually measured with a **long–short portfolio**: buy the stocks with the most of some characteristic, short the ones with the least, and the factor's return is the difference. For example, if cheap stocks return 9% in a year and expensive ones 6%, the value factor returned 3%.

## The classic factors

The factors' names describe the two sides: SMB is "small minus big" and HML is "high minus low" book-to-market. A company's **book-to-market** ratio compares its accounting value (assets minus debts, from its balance sheet) with its stock market value. A high ratio means the market values the company cheaply relative to its books, so it's a **value** stock; a low ratio marks a **growth** stock.

| Factor | Long minus short | Usual explanation |
|---|---|---|
| Market (MKT) | The market minus cash | Equity risk premium |
| Size (SMB) | Small companies minus big ones | Small firms are riskier and harder to trade |
| Value (HML) | Cheap stocks (high book-to-market) minus expensive ones | Distress risk, or overreaction to bad news |
| Momentum (UMD or WML) | Recent winners minus recent losers | Investors underreact: news spreads slowly |
| Profitability (RMW) | Robust profits minus weak profits | Investors may underprice quality |
| Investment (CMA) | Conservative investment minus aggressive | Firms investing heavily earn less |
| Low beta (BAB) | Low-beta stocks (with leverage) minus high-beta stocks | Many investors can't borrow, so they overpay for high beta |

The **Fama–French three-factor model** (1993) adds size and value to the market. Mark Carhart (1997) added momentum, measured by each stock's return over the past 12 months, skipping the most recent month, when returns tend to reverse. The Fama–French five-factor model (2015) adds profitability and investment. Low beta is the "betting against beta" strategy from *CAPM, Beta & Alpha*.

Factors aren't free money. Each has had long losing stretches: value, for example, lost money for most of the 2010s, and momentum crashed in 2009 when beaten-down stocks rebounded sharply.

## Explaining returns vs. finding alpha

A manager's alpha against CAPM often turns out to be factor exposure, such as a tilt towards cheap small companies. Regress the fund's returns on a multi-factor model and the intercept, the alpha, frequently shrinks.

:::callout example Worked example: alpha that turns out to be factors
A fund earned 11% above cash in a year when the market earned 6% above cash, and its market beta is 1.1.
1. CAPM alpha: $11\% - 1.1 \times 6\% = 11\% - 6.6\% = 4.4\%$. Impressive.
2. But the fund also loads 0.6 on size and 0.5 on value, and this year SMB returned 3% and HML returned 4%. Those tilts explain $0.6 \times 3\% + 0.5 \times 4\% = 3.8\%$ more.
3. Three-factor alpha: $11\% - (6.6\% + 3.8\%) = 0.6\%$.

Most of the "skill" was exposure to well-known factors that anyone could buy.
:::

Investors increasingly buy factor exposure cheaply, through rules-based funds marketed as **smart beta**, and pay high fees only for true residual alpha.

## Arbitrage Pricing Theory

Stephen Ross's **Arbitrage Pricing Theory** (APT, 1976) gives factor models a theoretical footing without CAPM's assumptions about how everyone invests. If returns follow a factor structure and there's no arbitrage, expected returns must be approximately linear in factor exposures:

$$\E[R_i] - r_f \approx \sum_k \beta_{ik}\lambda_k$$

:::symbols
**In words:** a stock's expected excess return is the sum, over factors, of its exposure times the reward that factor pays.
$\lambda_k$ — "lambda": the **risk premium** of factor $k$, the expected return for one unit of exposure
$\beta_{ik}$ — stock $i$'s exposure to factor $k$
:::

Why? Combine many stocks so that their exposures to every factor cancel out. Because the residuals are unrelated, they diversify away too, leaving a portfolio with almost no risk. If it were expected to earn anything other than the risk-free rate, borrowing to buy it (or selling it to lend) would be a near-arbitrage: profit with almost no risk. Ruling that out forces the linear relationship.

For example, if the market, size and value factors carry premia of 5%, 2% and 3% a year, a stock with exposures 1.2, −0.3 and 0.8 should earn about $1.2 \times 5\% - 0.3 \times 2\% + 0.8 \times 3\% = 7.8\%$ above cash.

APT doesn't say *which* factors are priced, or how big their premia are. That's left to the data.

## Factor risk models

Funds use factor models to **decompose risk**. The model says that stocks are only connected through the factors; their residuals are independent. Then the whole covariance matrix can be built from a few pieces:

$$\Sigma = B\,\Sigma_F\,B^\top + D$$

:::symbols
**In words:** covariance between stocks comes only from shared factor exposures, plus each stock's own specific risk.
$\Sigma$ — the covariance matrix of all the stocks
$B$ — the **exposure matrix**: one row per stock, one column per factor
$\Sigma_F$ — the covariance matrix of the factor returns
$D$ — a diagonal matrix of **specific variances**, each stock's own risk, with zeros off the diagonal
:::

For example, take a single factor, the market, with 20% volatility. Stock A has beta 1.2 and specific volatility 25%; stock B has beta 0.8 and specific volatility 15%.
1. Their covariance comes only through the market: $1.2 \times 0.8 \times 0.20^2 = 0.0384$.
2. A's variance is $1.2^2 \times 0.04 + 0.25^2 = 0.1201$ (34.7% volatility); B's is $0.8^2 \times 0.04 + 0.15^2 = 0.0481$ (21.9%).
3. So their correlation is $0.0384/(0.347 \times 0.219) \approx 0.51$.

Why bother? A full covariance matrix of $N$ stocks has $N(N+1)/2$ distinct entries: over half a million for 1,000 stocks, far too many to estimate reliably. A model with 50 factors, with exposures taken from company data, needs only $50 \times 51/2 = 1{,}275$ factor covariances plus one specific variance per stock. Far fewer numbers means far less estimation noise. The model also answers questions like "how much of my risk is momentum?", and lets optimisers neutralise bets you don't want.

There are three ways to build the factors:

1. **Fundamental (characteristic) models.** Exposures come from company data: value, size, industry. Each day, a **cross-sectional regression** of that day's stock returns on their exposures gives that day's factor returns.
2. **Macroeconomic models.** The factors are observed economic series, such as inflation, interest rates and oil prices. A **time-series regression** of each stock's history on those series gives its exposures.
3. **Statistical models.** The factors are extracted from returns alone by principal component analysis (PCA), the eigenvector method from *Linear Algebra Essentials*.

:::callout warning The factor zoo
Academics have published hundreds of "factors". Many are the product of data mining and fail out of sample. A credible factor needs economic rationale, robustness across markets and periods, and significance well beyond the usual t > 2 hurdle.
:::

The usual hurdle, a t-statistic above 2, means a result would happen by luck only about 5% of the time. Test hundreds of ideas and dozens will clear it by luck alone. Harvey, Liu and Zhu (2016) argued that a new factor should clear a t-statistic of about 3.

:::reveal Going deeper: estimating factor premia
How do you measure $\lambda_k$ from data? The standard method is the **Fama–MacBeth** two-pass regression (1973):
1. For each stock, a time-series regression on the factor returns estimates its exposures $\beta_{ik}$.
2. Then, each month, a cross-sectional regression of that month's stock returns on those exposures gives a slope for each factor. Average the slopes over all months to estimate $\lambda_k$, and use their month-to-month variation for its standard error.

A long debate asks whether it's really the *exposures* that earn the premia, or the *characteristics* themselves: is a value stock rewarded because it moves with other value stocks, or simply because it's cheap? Daniel and Titman (1997) found evidence for characteristics, which matters for whether factor premia are payment for risk or the result of mispricing.
:::

:::callout key Key takeaways
- A factor model writes each excess return as $\alpha_i + \sum_k \beta_{ik}F_k + \varepsilon_i$: exposures to a few common factors, plus stock-specific noise.
- The classic factors are market, size, value, momentum, profitability, investment and low beta, each measured with a long–short portfolio.
- A multi-factor regression often shrinks a manager's CAPM alpha: much apparent skill is cheap factor exposure.
- APT: if returns have a factor structure and there's no arbitrage, expected returns are approximately linear in factor exposures.
- Risk models build the covariance matrix as $B\Sigma_F B^\top + D$, which needs far fewer numbers than a full covariance matrix and so is far more stable.
- Hundreds of published factors are data-mined: demand economic logic, out-of-sample evidence and a t-statistic well above 2.
:::

:::quiz
Q: A fund's returns regress on MKT, SMB and HML with loadings 1.0, 0.5, 0.4. Factor returns this year: MKT 8%, SMB 2%, HML −1%. The fund's excess return was 9.5%. What is its alpha (in %)?
= 9.5 - (8 + 1 - 0.4) ~ 0.0001
H: Explained return = sum of (loading × factor return). Alpha is what is left: the fund's excess return minus the explained part.
E: Explained return $= 8 + 0.5(2) + 0.4(-1) = 8.6\%$. Alpha $= 9.5 - 8.6 = 0.9\%$.

Q: The momentum factor is long…
+ Recent winners and short recent losers
- Cheap stocks and short expensive stocks
- Small stocks and short large stocks
- Low-beta stocks and short high-beta stocks
H: \"Momentum\" means that what has been moving tends to keep moving. Which option buys what has been going up?
E: Momentum buys stocks with strong past returns (typically over the prior 12 months, skipping the most recent one).

Q: How many distinct parameters does a full covariance matrix of 500 stocks have?
= 500*501/2 ~ 0
H: A covariance matrix is symmetric: count the $N$ variances on the diagonal plus the covariances above it, which comes to $N(N+1)/2$ numbers.
E: $N(N+1)/2 = 125{,}250$ — far too many to estimate reliably, which motivates factor models.

Q: What does APT conclude?
- The market portfolio is the only priced factor
+ Absent arbitrage, expected returns are approximately linear in factor exposures
- All factors have zero risk premium
- Idiosyncratic risk is always priced
H: APT = Arbitrage Pricing Theory. If returns are driven by a few factors and there's no free lunch, what simple relationship must link expected returns to factor exposures?
E: APT links factor structure and no-arbitrage to a linear pricing relationship.

Q: Why are factor risk models preferred to sample covariance matrices for large universes?
+ They need far fewer parameters, so estimates are more stable
- They are always more accurate in every sample
- They ignore correlations
- They require no data
H: A sample covariance matrix for 500 stocks has over 125,000 numbers to estimate. How many does a factor model need, and what does that do to the noise in the estimates?
E: Imposing structure ($B\Sigma_F B^\top + D$) reduces estimation noise dramatically.
:::
