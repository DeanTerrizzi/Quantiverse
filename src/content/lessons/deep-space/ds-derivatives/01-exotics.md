---
id: exotics
title: Exotic Options
summary: Digitals, barriers, Asians, lookbacks and baskets — how they work, how to price them, and why they're hard to hedge.
minutes: 38
xp: 80
tags: exotic options, barriers, asian options, monte carlo
requires: black-scholes-formula, monte-carlo
---

Standard European calls and puts are called **vanilla** options. Everything beyond them is **exotic**: a zoo of contracts designed for specific client needs, such as cheaper protection, payoffs tied to an average price, or bets on whether a price level is ever touched.

Each exotic has its own pricing technique and its own hedging headache. This lesson tours the main families, from digitals to structured products, and shows how Monte Carlo prices the ones with no formula.

## Digital (binary) options

A **cash-or-nothing call** pays a fixed amount, say \$1, if $S_T > K$, and nothing otherwise. Under Black–Scholes its price is the discounted risk-neutral probability of finishing in the money:

$$D_{\text{cash}} = e^{-rT}N(d_2)$$

An **asset-or-nothing call** pays the stock itself, $S_T$, if $S_T > K$. Its price is $D_{\text{asset}} = Se^{-qT}N(d_1)$, where $q$ is the stock's dividend yield.

A vanilla call is literally one asset-or-nothing call minus $K$ cash-or-nothing calls: it pays $S_T - K$ when $S_T > K$. So the Black–Scholes formula, $C = Se^{-qT}N(d_1) - Ke^{-rT}N(d_2)$, is these two digitals side by side ([The Black–Scholes Formula](#/lesson/black-scholes-formula)).

For example, a digital paying \$50 in six months, with $N(d_2) = 0.62$ and $r = 3\%$, is worth $50 \times 0.62 \times e^{-0.015} \approx 30.54$ dollars.

**The hedging problem.** Near expiry, with the spot near the strike, a tiny move flips the payoff between nothing and everything, so the digital's delta becomes enormous. Desks don't hedge digitals as digitals. They **over-hedge** with a tight **call spread**: for a digital paying \$100,000 above 100, buy 100,000 calls struck at 99 and sell 100,000 struck at 100. The spread pays \$100,000 whenever the price ends above 100, and something between 0 and \$100,000 between 99 and 100, so it covers the digital everywhere. The bank charges the price of the spread, slightly more than the digital's theoretical value.

## Barrier options

A **barrier option** appears or disappears if the underlying touches a barrier level $H$ during its life:

- **Knock-out** options (up-and-out, down-and-out) die if the barrier is hit.
- **Knock-in** options (up-and-in, down-and-in) only come alive if the barrier is hit.

**In–out parity:** a knock-in plus the matching knock-out (same barrier, strike and expiry) equals the vanilla, because exactly one of the two is alive at expiry. For example, if a vanilla call costs \$6.80 and the up-and-out call with the same strike costs \$2.30, the up-and-in call must cost $6.80 - 2.30 = 4.50$ dollars. Barriers are cheaper than vanillas, because each pays off in fewer scenarios.

Barriers get touched more often than you might think. The **reflection principle** says that a driftless Brownian motion reaches a level by time $T$ with exactly twice the probability that it *ends* above it. So if a stock's log-price has a standard deviation of 0.2 over the option's life, the chance of finishing more than 10% higher is about 32%, but the chance of touching that level at some point is about 63%.

With **continuous** monitoring, barrier options on GBM have closed-form prices, built from the reflection principle. Real contracts usually monitor **discretely**, for example at each daily close, so they miss touches between the dates. The **Broadie–Glasserman–Kou** correction shifts the barrier away from the spot by a factor $e^{\pm 0.5826\,\sigma\sqrt{\Delta t}}$ and then uses the continuous formula. For example, with 25% volatility and daily monitoring ($\Delta t = 1/252$), an up barrier at 120 is priced as a continuous barrier at about 121.1.

## Asian options

An **Asian option** pays off on an **average** price, such as $\max(\bar S - K, 0)$, where $\bar S$ is the arithmetic average over a set of fixing dates. An average moves around less than a single price, so Asians are cheaper than vanillas. With continuous averaging from the start, a geometric average of GBM has volatility $\sigma/\sqrt 3$: 17.3% for a stock with 30% volatility. Asians are popular in commodities, where averaging protects against prices being pushed around on a single date, and matches how consumers buy over a period.

- **Geometric** averages of lognormal prices are themselves lognormal, so geometric Asians have a closed form.
- **Arithmetic** averages have no closed form, so they're priced by Monte Carlo, with the geometric Asian as a superb **control variate**: the two averages move almost in lockstep, and the geometric one's exact price is known ([Monte Carlo Methods](#/lesson/monte-carlo)).

## Lookbacks and others

- **Lookbacks:** the payoff uses the maximum or minimum price over the option's life. A floating-strike lookback call pays $S_T - \min S$: "buy at the low". They're expensive.
- **Basket and rainbow options:** payoffs on several assets, such as best-of, worst-of and spread options. Correlation between the assets becomes a key input.
- **Cliquets, autocallables and range accruals:** staples of structured products. A **cliquet** adds up capped and floored periodic returns; an **autocallable** repays early, with a coupon, if the underlying is above a level on an observation date; a **range accrual** earns a coupon for each day an index stays inside a range. All are path-dependent, and sensitive to the whole volatility surface.

## Pricing path-dependent options by Monte Carlo

1. Simulate paths under $\Q$ on the monitoring dates.
2. Compute the payoff on each path (the average, the maximum, whether the barrier was hit…).
3. Average, discount, and report the standard error.

The lab below prices a vanilla call this way, so the exact Black–Scholes answer is there to compare with. Only step 2 changes for an exotic. Turn on **Antithetic variates** and **Control variate**, and watch the **Standard error** fall: the same trick, with the geometric Asian as the control, makes arithmetic Asians cheap to price.

:::widget monte-carlo
{"K": 110}
:::

:::callout warning Model risk in exotics
A vanilla option's price depends mostly on one point of the volatility surface. Exotics depend on the **dynamics** — how volatility moves with spot, the smile's evolution, correlation. Two models calibrated to the same vanilla prices can disagree substantially on a barrier or cliquet. That's why exotics desks hold model reserves and price with several models.
:::

:::reveal Going deeper: static hedges, smile dynamics and the Asian PDE
- **Static hedging.** Under symmetric conditions, a barrier option can be replicated with a fixed portfolio of vanilla options, bought once and unwound only if the barrier is hit (Carr and Chou, Derman–Ergener–Kani). Static hedges avoid the huge deltas that dynamic hedging needs near the barrier.
- **Local versus stochastic volatility.** A local-volatility model and a stochastic-volatility model can match the same vanilla prices exactly and still disagree on a barrier's price by a large margin, because they imply different future smiles. Desks often blend them in **stochastic local volatility** models ([The Volatility Surface & Stochastic Volatility](#/lesson/vol-surface)).
- **Autocallable risks.** Autocallables leave banks with large exposures to skew, to the correlation between assets in worst-of baskets, and to dividends, and these exposures are concentrated, because many banks sell similar products.
- **Asians by PDE.** An arithmetic Asian looks like a two-variable problem (the price and the running average), but Večeř (2001) reduced it to a one-dimensional PDE, which prices it accurately and quickly.
:::

:::callout key Key takeaways
- A cash-or-nothing digital is worth $e^{-rT}N(d_2)$ per \$1, and a vanilla call is an asset-or-nothing call minus $K$ cash-or-nothing calls. Digitals are over-hedged with tight call spreads.
- Barriers knock in or out when a level is touched. Knock-in plus knock-out equals the vanilla, and discretely monitored barriers use the Broadie–Glasserman–Kou shift.
- Asians pay on an average, which is less volatile, so they're cheaper. Geometric Asians have a closed form and make an excellent control variate for arithmetic ones.
- Lookbacks, baskets, cliquets and autocallables depend on paths, correlations and the whole volatility surface.
- Exotic prices depend on model dynamics, not just today's vanilla prices, so desks use several models and hold reserves.
:::

:::quiz
Q: Under Black–Scholes, a cash-or-nothing call paying \$100 has $N(d_2) = 0.45$, with $r = 4\%$ and $T = 1$. What is it worth? (2 decimals)
= 100*0.45*e^(-0.04) ~ 0.01
H: A cash-or-nothing call pays its cash amount if it finishes in the money. Price = cash × risk-neutral probability of finishing in the money × discount factor $e^{-rT}$.
E: $100 \times 0.45 \times e^{-0.04} \approx 43.24$.

Q: A down-and-in put costs \$2.10 and the matching vanilla put costs \$3.50. What is the down-and-out put worth?
= 1.4
H: In–out parity: a knock-in plus the matching knock-out always equals the vanilla option, because exactly one of them is alive at expiry.
E: In–out parity: $3.50 - 2.10 = 1.40$.

Q: Why is an arithmetic Asian call cheaper than the corresponding vanilla call?
+ The average has lower volatility than the terminal price
- It has a lower strike
- It can only be exercised early
- Averages are always below the spot price
H: An option's value grows with the volatility of whatever its payoff depends on. Does an average of prices move around more or less than a single final price?
E: Averaging smooths out variation, reducing effective volatility and therefore option value.

Q: Which is the best control variate for pricing an arithmetic Asian option by Monte Carlo?
- A vanilla put
+ The geometric Asian option, which has a closed form
- A forward contract
- A digital option
H: A good control variate is closely correlated with your option *and* has a price you know exactly. Which option is almost the same thing but has a closed-form price?
E: Geometric and arithmetic averages are highly correlated, and the geometric Asian has a known price.

Q: What happens to the delta of a cash-or-nothing call just before expiry when the spot is right at the strike?
+ It becomes extremely large
- It goes to zero
- It equals 0.5 exactly and is stable
H: Right at the strike, a tiny move flips the payoff from 0 to the full cash amount. What does that make the slope of the value, just before expiry?
E: The payoff jumps from 0 to 1 at the strike, so the delta spikes — the reason digitals are hard to hedge.
:::
