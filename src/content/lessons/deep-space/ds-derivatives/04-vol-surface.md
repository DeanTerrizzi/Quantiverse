---
id: vol-surface
title: The Volatility Surface & Stochastic Volatility
summary: Smiles, skews and term structures; local volatility, Heston, SABR and jumps — the models that fix Black–Scholes.
minutes: 28
xp: 90
tags: volatility surface, heston, local volatility, sabr
---

Black–Scholes assumes one constant volatility. The market disagrees: implied volatility varies across strikes and maturities, forming the **volatility surface**. Modelling it consistently is one of the central problems of derivatives quant work.

## Shapes of the surface

- **Skew:** in equity indices, implied vol is much higher for low strikes. OTM puts are expensive because crashes are fat-tailed and investors pay for protection.
- **Smile:** in FX and some single stocks, both wings are elevated.
- **Term structure:** short-dated skews are steep; long-dated ones flatter. After shocks, short-dated vol spikes above long-dated (inverted term structure).

## No-arbitrage constraints

A valid surface must avoid **calendar arbitrage** (total implied variance $\sigma^2T$ non-decreasing in $T$ at fixed moneyness) and **butterfly arbitrage** (call prices convex in strike, i.e. a non-negative implied density). Parameterisations like **SVI** (stochastic volatility inspired) are popular because arbitrage-free conditions can be imposed on their parameters.

## Breeden–Litzenberger: densities from prices

The second strike-derivative of call prices recovers the risk-neutral density:
$$\frac{\partial^2 C}{\partial K^2} = e^{-rT}\,q(K).$$
The skew says the market's risk-neutral distribution has a fatter left tail than a lognormal.

## Local volatility (Dupire, 1994)

Let volatility be a deterministic function of spot and time: $dS = (r - q)S\,dt + \sigma_{\text{loc}}(S, t)S\,dW$. Dupire showed there's a **unique** local volatility function matching every vanilla price:
$$\sigma_{\text{loc}}^2(K, T) = \frac{\partial_T C + (r - q)K\,\partial_K C + qC}{\tfrac12 K^2\,\partial_{KK}C}.$$

Local vol fits the surface perfectly by construction. Its flaw: it predicts unrealistic **dynamics** — the smile flattens and moves the wrong way as spot moves — which misprices forward-starting and path-dependent products.

## Stochastic volatility: Heston (1993)

$$dS_t = \mu S_t\,dt + \sqrt{v_t}\,S_t\,dW^1_t, \qquad dv_t = \kappa(\theta - v_t)\,dt + \xi\sqrt{v_t}\,dW^2_t, \qquad dW^1dW^2 = \rho\,dt.$$

- $\kappa$: speed at which variance reverts to its long-run level $\theta$.
- $\xi$: volatility of volatility — creates **smile curvature**.
- $\rho$: spot–vol correlation. Negative $\rho$ (typical for equities, often around −0.7) creates the **skew**: when prices fall, volatility rises.

Heston has a semi-closed-form price via its characteristic function (Fourier inversion), making calibration fast. Its weakness: it struggles to produce the steep short-dated skew.

## SABR

In rates and FX, **SABR** models the forward $F$ with $dF = \alpha F^\beta\,dW^1$, $d\alpha = \nu\alpha\,dW^2$, correlation $\rho$. Hagan's asymptotic formula gives implied volatility directly, so traders use it to interpolate swaption and cap smiles.

## Jumps

**Merton's jump-diffusion** adds Poisson-arriving lognormal jumps to GBM. Jumps produce steep **short-dated** skews (where diffusion can't move prices far enough), complementing stochastic vol's longer-dated effects. Models combining both (Bates) fit equity surfaces well.

:::widget implied-vol
{"K": 90, "price": 1.2}
:::

:::callout key Key idea
Fitting today's surface is necessary but not sufficient. Different models that match the same vanillas imply different **smile dynamics**, and exotic prices depend on those dynamics. Choosing a model is choosing a view on how the surface moves.
:::

:::quiz
Q: In the Heston model, what parameter mainly produces the equity skew?
+ A negative correlation $\rho$ between spot and variance
- A large mean-reversion speed $\kappa$
- The long-run variance $\theta$
- The interest rate
E: When spot falls, variance tends to rise, fattening the left tail.

Q: What does Breeden–Litzenberger extract from option prices?
+ The risk-neutral probability density
- The real-world volatility
- The local volatility surface
- The equity risk premium
E: $\partial^2C/\partial K^2 = e^{-rT}q(K)$.

Q: The main criticism of local-volatility models is that they…
- Cannot fit the current smile
+ Imply unrealistic dynamics of the smile as spot moves
- Have no closed-form calibration
- Allow negative prices
E: Local vol matches today's surface exactly but predicts the smile shifts in ways inconsistent with markets.

Q: Total implied variance at 1 year is 0.04. Which 2-year total variance would indicate calendar arbitrage (at the same moneyness)?
+ 0.035
- 0.04
- 0.08
- 0.10
E: Total variance $\sigma^2T$ must be non-decreasing in $T$; 0.035 < 0.04 violates this.

Q: Which feature is jump-diffusion best at explaining?
+ Steep skews for short-dated options
- The long-run level of volatility
- Negative interest rates
- Put–call parity
E: Over short horizons, diffusions can't produce large moves; jumps can, which steepens short-dated skews.
:::
