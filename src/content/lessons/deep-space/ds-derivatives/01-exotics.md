---
id: exotics
title: Exotic Options
summary: Digitals, barriers, Asians, lookbacks and baskets — how they work, how to price them, and why they're hard to hedge.
minutes: 24
xp: 80
tags: exotic options, barriers, asian options, monte carlo
---

Beyond vanilla calls and puts lies a zoo of **exotic options** designed for specific client needs: cheaper protection, payoffs tied to averages, or bets on whether a level is ever touched. Each has its own pricing technique and its own hedging headache.

## Digital (binary) options

A **cash-or-nothing call** pays \$1 if $S_T > K$. Under Black–Scholes:
$$D_{\text{cash}} = e^{-rT}N(d_2).$$
An **asset-or-nothing call** pays $S_T$ if $S_T > K$: $D_{\text{asset}} = Se^{-qT}N(d_1)$. A vanilla call is literally an asset-or-nothing call minus $K$ cash-or-nothing calls — that's the Black–Scholes formula decomposed.

**Hedging problem:** near expiry and near the strike, a digital's delta becomes enormous (the payoff jumps). Desks "over-hedge" by pricing digitals as tight call spreads.

## Barrier options

The option appears or disappears if the underlying touches a barrier $H$:

- **Knock-out** (up-and-out, down-and-out): dies if the barrier is hit.
- **Knock-in**: comes alive only if the barrier is hit.

**In–out parity:** knock-in + knock-out (same barrier and strike) = vanilla. Barriers are cheaper than vanillas because they pay off in fewer scenarios.

With continuous monitoring, GBM barriers have closed forms (via the reflection principle). Real contracts usually monitor **discretely** (e.g., daily closes). The Broadie–Glasserman–Kou correction shifts the barrier away from the spot by a factor $e^{\pm 0.5826\,\sigma\sqrt{\Delta t}}$ to approximate discrete monitoring with continuous formulas.

## Asian options

The payoff depends on an **average** price, e.g. $\max(\bar S - K, 0)$ with $\bar S$ the arithmetic average over fixing dates. Averaging reduces volatility, so Asians are cheaper than vanillas, and they're popular in commodities (protection against end-of-period manipulation).

- **Geometric** averages of lognormals are lognormal → closed form.
- **Arithmetic** averages have no closed form → Monte Carlo, with the geometric Asian as a superb **control variate**.

## Lookbacks and others

- **Lookback:** payoff uses the maximum or minimum price over the life — "buy at the low". Expensive.
- **Basket / rainbow:** payoffs on several assets (best-of, worst-of, spread options). Correlation becomes a key input.
- **Cliquets, autocallables, range accruals:** structured-product staples, path-dependent and sensitive to the whole volatility surface.

## Pricing path-dependent options by Monte Carlo

1. Simulate paths under $\Q$ on the monitoring dates.
2. Compute the payoff (average, max, barrier hit…).
3. Average, discount, report the standard error.

:::widget monte-carlo
{"K": 110}
:::

:::callout warning Model risk in exotics
A vanilla option's price depends mostly on one point of the volatility surface. Exotics depend on the **dynamics** — how volatility moves with spot, the smile's evolution, correlation. Two models calibrated to the same vanilla prices can disagree substantially on a barrier or cliquet. That's why exotics desks hold model reserves and price with several models.
:::

:::quiz
Q: Under Black–Scholes, a cash-or-nothing call paying \$100 has $N(d_2) = 0.45$, with $r = 4\%$ and $T = 1$. What is it worth? (2 decimals)
= 100*0.45*e^(-0.04) ~ 0.01
E: $100 \times 0.45 \times e^{-0.04} \approx 43.24$.

Q: A down-and-in put costs \$2.10 and the matching vanilla put costs \$3.50. What is the down-and-out put worth?
= 1.4
E: In–out parity: $3.50 - 2.10 = 1.40$.

Q: Why is an arithmetic Asian call cheaper than the corresponding vanilla call?
+ The average has lower volatility than the terminal price
- It has a lower strike
- It can only be exercised early
- Averages are always below the spot price
E: Averaging smooths out variation, reducing effective volatility and therefore option value.

Q: Which is the best control variate for pricing an arithmetic Asian option by Monte Carlo?
- A vanilla put
+ The geometric Asian option, which has a closed form
- A forward contract
- A digital option
E: Geometric and arithmetic averages are highly correlated, and the geometric Asian has a known price.

Q: What happens to the delta of a cash-or-nothing call just before expiry when the spot is right at the strike?
+ It becomes extremely large
- It goes to zero
- It equals 0.5 exactly and is stable
E: The payoff jumps from 0 to 1 at the strike, so the delta spikes — the reason digitals are hard to hedge.
:::
