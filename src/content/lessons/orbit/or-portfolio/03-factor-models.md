---
id: factor-models
title: Factor Models
summary: From one beta to many — Fama–French, momentum, APT and the risk models that run every quant fund.
minutes: 22
xp: 65
tags: factor models, fama-french, risk models
---

CAPM says one factor — the market — explains expected returns. Data say otherwise. **Factor models** use several common drivers, and they are the backbone of modern quant equity investing and risk management.

## The general form

$$R_i - r_f = \alpha_i + \sum_{k=1}^K \beta_{ik} F_k + \varepsilon_i.$$

Each $F_k$ is a **factor return** (often a long–short portfolio) and $\beta_{ik}$ is asset $i$'s **exposure** (loading) to it. Residuals $\varepsilon_i$ are assumed roughly uncorrelated across stocks.

## The classic factors

| Factor | Long | Short | Typical rationale |
|---|---|---|---|
| Market (MKT) | The market | Cash | Equity risk premium |
| Size (SMB) | Small caps | Large caps | Small firms are riskier/less liquid |
| Value (HML) | Cheap (high book-to-market) | Expensive | Distress risk, or overreaction |
| Momentum (UMD/WML) | Recent winners | Recent losers | Underreaction, slow information diffusion |
| Profitability (RMW) | Robust profitability | Weak profitability | Quality |
| Investment (CMA) | Conservative investment | Aggressive investment | Firms investing heavily earn less |
| Low beta (BAB) | Low-beta stocks (levered) | High-beta stocks | Leverage constraints |

The **Fama–French three-factor model** (1993) adds size and value to the market; the five-factor model (2015) adds profitability and investment; Carhart (1997) added momentum.

## Explaining returns vs. finding alpha

A manager's "alpha" against CAPM often turns out to be factor exposure — e.g., a tilt toward cheap small caps. Regress the fund on a multi-factor model and the intercept frequently shrinks. Investors increasingly buy factor exposure cheaply ("smart beta") and pay up only for true residual alpha.

## Arbitrage Pricing Theory

Ross's **APT** (1976) gives factor models a theoretical footing without CAPM's equilibrium assumptions: if returns follow a factor structure and there's no arbitrage, expected returns must be approximately linear in factor exposures:
$$\E[R_i] - r_f \approx \sum_k \beta_{ik}\lambda_k,$$
where $\lambda_k$ is the **risk premium** of factor $k$. Otherwise you could build a diversified, factor-neutral portfolio with positive expected return — a near-arbitrage.

## Factor risk models

Funds use factor models to **decompose risk**. With exposures $B$ (assets × factors), factor covariance $\Sigma_F$ and diagonal specific risk $D$:
$$\Sigma = B\,\Sigma_F\,B^\top + D.$$

This turns a covariance matrix with $N(N+1)/2$ entries (125,250 for 500 stocks) into a few hundred parameters — far more stable to estimate. It answers questions like "how much of my risk is momentum?" and lets optimizers neutralise unwanted bets.

Three ways to build factors:

1. **Fundamental / characteristic** — exposures from company data (value, size, sector), factor returns estimated by cross-sectional regression each day.
2. **Macroeconomic** — factors are observed series (inflation, rates, oil); exposures estimated by time-series regression.
3. **Statistical** — factors extracted by PCA from returns alone.

:::callout warning The factor zoo
Academics have published hundreds of "factors". Many are the product of data mining and fail out of sample. A credible factor needs economic rationale, robustness across markets and periods, and significance well beyond the usual t > 2 hurdle.
:::

:::quiz
Q: A fund's returns regress on MKT, SMB and HML with loadings 1.0, 0.5, 0.4. Factor returns this year: MKT 8%, SMB 2%, HML −1%. The fund's excess return was 9.5%. What is its alpha (in %)?
= 9.5 - (8 + 1 - 0.4) ~ 0.0001
E: Explained return $= 8 + 0.5(2) + 0.4(-1) = 8.6\%$. Alpha $= 9.5 - 8.6 = 0.9\%$.

Q: The momentum factor is long…
+ Recent winners and short recent losers
- Cheap stocks and short expensive stocks
- Small stocks and short large stocks
- Low-beta stocks and short high-beta stocks
E: Momentum buys stocks with strong past returns (typically over the prior 12 months, skipping the most recent one).

Q: How many distinct parameters does a full covariance matrix of 500 stocks have?
= 500*501/2 ~ 0
E: $N(N+1)/2 = 125{,}250$ — far too many to estimate reliably, which motivates factor models.

Q: What does APT conclude?
- The market portfolio is the only priced factor
+ Absent arbitrage, expected returns are approximately linear in factor exposures
- All factors have zero risk premium
- Idiosyncratic risk is always priced
E: APT links factor structure and no-arbitrage to a linear pricing relationship.

Q: Why are factor risk models preferred to sample covariance matrices for large universes?
+ They need far fewer parameters, so estimates are more stable
- They are always more accurate in every sample
- They ignore correlations
- They require no data
E: Imposing structure ($B\Sigma_F B^\top + D$) reduces estimation noise dramatically.
:::
