---
id: american-lsm
title: American Options & Longstaff–Schwartz
summary: Optimal stopping, the early-exercise boundary, and the regression trick that brought American options to Monte Carlo.
minutes: 38
xp: 80
tags: american options, optimal stopping, longstaff-schwartz
requires: binomial-model, monte-carlo, feynman-kac
---

A **European** option can only be exercised at expiry. An **American** option can be exercised at any time up to expiry. That extra freedom makes it worth at least as much as the European, and it turns pricing into a decision problem: at every moment, the holder must choose between exercising now and keeping the option alive.

This lesson shows how to write that choice mathematically, why trees and PDEs handle it easily, why Monte Carlo struggles with it, and the regression trick of Longstaff and Schwartz (2001) that fixed Monte Carlo.

## The value as optimal stopping

Deciding when to act, using only what you know so far, is called **optimal stopping**. Selling a house is a familiar example: when an offer arrives, you either accept it or wait for a better one, without knowing what future offers will be.

An American option's price is the best you can do over all possible exercise rules:

$$V_0 = \sup_{\tau \le T}\,\E^{\Q}\left[e^{-r\tau}\,\text{payoff}(S_\tau)\right]$$

:::symbols
**In words:** try every allowed exercise rule, value each one as a risk-neutral expectation, and take the best.
$\tau$ — a **stopping time**: the random moment the rule says to exercise. The rule may only use information up to that moment; it can't look ahead
$\sup$ — the **supremum**: the best value over all rules (a maximum, allowing for the best not quite being reached)
$e^{-r\tau}$ — discounting from the exercise moment back to today
$\E^{\Q}$ — expectation under the risk-neutral measure ([Risk-Neutral Pricing](#/lesson/risk-neutral-pricing))
:::

"Exercise the first time the stock falls below 80" is a stopping time. "Exercise when the stock hits its lowest price of the year" is not: you only know it was the lowest afterwards.

At every point, the holder compares two numbers:

- **Exercise value:** the payoff from exercising now, such as $K - S$ for a put.
- **Continuation value:** the value of holding on, which is the expected discounted value of the option a moment later.

The option is worth the larger of the two. The extra value an American option has over the matching European one is called the **early-exercise premium**.

## Why exercise early?

**A put on a bankrupt company.** Suppose the stock has fallen to zero and will stay there, the strike is 100, and $r = 5\%$. Exercising now gives \$100 today. Waiting a year gives \$100 then, worth $100e^{-0.05} \approx 95.12$ dollars today. Exercising early wins by about \$4.88: the interest on the strike. More generally, when a put is deep in the money, there's little chance left of a better outcome, and the interest on $K$ outweighs it.

**Calls on stocks without dividends: never.** A call is always worth at least $S - Ke^{-rT}$ ([Put–Call Parity & Price Bounds](#/lesson/put-call-parity)), which is more than the $S - K$ you'd get by exercising. For example, with $S = 120$, $K = 100$, $r = 5\%$ and a year to go, the call is worth at least $120 - 95.12 = 24.88$, against 20 from exercising. Selling the call beats exercising it, so an American call on a stock without dividends is worth exactly the same as the European.

**Calls just before a dividend.** On the **ex-dividend date**, the first day on which a buyer of the stock no longer gets the upcoming dividend, the price drops by about the dividend. Exercising just before captures the dividend, at the cost of paying the strike early. That can only pay if the dividend is larger than the interest you'd earn by paying the strike later, about $K(1 - e^{-r\tau})$ with $\tau$ years left after the dividend. With $K = 100$, $r = 4\%$ and three months left, that interest is about \$1, so a \$2 dividend can make early exercise of a deep in-the-money call worthwhile.

## The early-exercise boundary

For an American put, at each time $t$ there's a critical price $S^*(t)$, the **early-exercise boundary**: exercise if $S \le S^*(t)$, hold otherwise. The boundary rises towards $K$ as expiry approaches, because there's less time left for the stock to recover, so less reason to wait.

Pricing an American option means finding the price and the boundary together. Because the boundary isn't known in advance, this is called a **free-boundary problem**. One compact way to write it is as a **linear complementarity problem**:

$$\max\left(V_t + \tfrac12\sigma^2S^2V_{SS} + rSV_S - rV,\;\; \text{payoff} - V\right) = 0$$

:::symbols
**In words:** neither term may be positive, and at every point one of them is zero. Where you hold, the Black–Scholes PDE holds and the option is worth more than the payoff. Where you exercise, the option equals the payoff.
$V_t + \tfrac12\sigma^2S^2V_{SS} + rSV_S - rV$ — the left side of the Black–Scholes PDE ([Feynman–Kac & the Black–Scholes PDE](#/lesson/feynman-kac)); it's zero in the hold region and negative in the exercise region
$\text{payoff} - V$ — how far the exercise value is above the option's value; it can't be positive, or you'd exercise
:::

At the boundary, the option's value meets the payoff smoothly, with the same slope: for a put, $V_S = -1$ at $S^*$. This **smooth-pasting** condition pins down where the boundary sits.

## Trees and PDEs

The binomial tree handles early exercise naturally ([The Binomial Model](#/lesson/binomial-model)). Working backwards from expiry, at each node take

$$V = \max(\text{exercise value},\ \text{continuation value})$$

where the continuation value is the discounted risk-neutral average of the two nodes one step later. Finite-difference solvers do the same on a grid: at each time step, no value may fall below the payoff. Enforcing that rule is called a **projection**, and **projected SOR** (successive over-relaxation, an iterative equation solver) builds it into each step ([Finite-Difference Methods](#/lesson/finite-differences)).

In the lab below, the orange nodes are where exercising beats holding. They sit at the bottom of the tree, where the put is deep in the money. Turn **American exercise** off and on: the change in the **Tree price** is the early-exercise premium. Raise the **Interest rate r** and the premium grows; set it to 0% and the orange nodes vanish. Then switch to **Call**: with no dividends, no node is ever orange.

:::widget binomial-tree
{"steps": 6, "type": "put"}
:::

## The Monte Carlo challenge

Monte Carlo simulates paths forwards in time, but every exercise decision needs the continuation value at that point of that path: an expectation of the future, given today. The obvious fix, **nested simulation**, runs a fresh simulation from every point to estimate it. With 10,000 paths, 50 exercise dates and 1,000 inner paths per point, that's 500 million inner paths, and each inner path faces exercise decisions of its own, which need yet more simulations. The cost explodes.

Trees and PDEs avoid this by working backwards on a grid, but grids become impossibly large when the price depends on several random factors: the curse of dimensionality. Many American-style products, such as interest-rate options in multi-factor models, need Monte Carlo.

## Longstaff–Schwartz (2001)

The key insight: estimate the continuation value by **regression across paths**. Paths at similar prices today face similar futures, so averaging what actually happened to them estimates the expected future. A regression does that averaging smoothly ([Correlation & Linear Regression](#/lesson/regression)).

1. Simulate $N$ paths on the exercise dates $t_1 < \dots < t_M = T$.
2. At expiry, each path's cash flow is its payoff.
3. Step back to $t_{M-1}$. Take the paths that are **in the money** there, and regress their discounted future cash flows on a few **basis functions** of the price: simple building blocks such as $1$, $S$ and $S^2$, whose weighted sum makes a curve. The fitted curve is the estimated continuation value.
4. On each of those paths, exercise if the payoff now beats the fitted value. Where it does, the path's cash flow becomes the exercise payoff at $t_{M-1}$, replacing any later one.
5. Repeat back to the first exercise date, then average the discounted cash flows over all paths.

:::callout example Worked example: one regression step
An American put with strike 100 can be exercised once a year, and $r = 5\%$, so a cash flow a year away is worth $e^{-0.05} \approx 0.951$ of its face value. With one year to go, six simulated paths are in the money. First, what holding paid on each path: the put's payoff a year later, discounted to today. On path 1 the price ends the year at 90, so holding pays 10, worth $10 \times 0.951 = 9.51$ today.

| Path | Price now | Price in a year | Held, discounted |
|---|---|---|---|
| 1 | 97 | 90 | 9.51 |
| 2 | 94 | 99 | 0.95 |
| 3 | 90 | 84 | 15.22 |
| 4 | 86 | 90 | 9.51 |
| 5 | 82 | 79 | 19.98 |
| 6 | 78 | 83 | 16.17 |

The best straight line through the points (price now, held payoff) is $68.1 - 0.64\,S$: the fitted continuation value. Each path then compares exercising now, which pays $100 - S$, with that fitted value:

| Path | Exercise now | Fitted value | Choice |
|---|---|---|---|
| 1 | 3 | 6.02 | hold |
| 2 | 6 | 7.94 | hold |
| 3 | 10 | 10.50 | hold |
| 4 | 14 | 13.06 | exercise |
| 5 | 18 | 15.62 | exercise |
| 6 | 22 | 18.18 | exercise |

The line crosses the exercise value $100 - S$ at about $S = 88.6$: an estimate of the boundary $S^*$.

Path 5 would have done better by holding (19.98 against 18), but nobody could know that a year early. Decisions may only use today's price, so they use the fitted value, never the path's own future. Real implementations use thousands of paths and a curve rather than a line.
:::

Why only in-the-money paths? An out-of-the-money option is never exercised, so those paths need no decision. Including them spends the fit's flexibility on prices where nothing is decided, and makes it worse where decisions are made.

:::callout key Lower and upper bounds
LSM produces an exercise **policy**: a rule for when to exercise. No rule beats the optimal one, so the value of the LSM rule, measured on fresh paths, is a **low-biased** estimate: a lower bound on the price, up to simulation noise. Andersen–Broadie's **duality** method produces a matching **upper bound**; when the two are close, the price is pinned down.
:::

Fresh paths matter. If you fit and price on the same paths, the regression has already seen each path's future, which nudges the price up slightly: a **foresight bias**. Fitting on one set of paths and pricing on another removes it.

## When early exercise matters

- **American calls on stocks without dividends:** never exercised early, so they're worth the same as Europeans.
- **American puts:** early exercise can be optimal when deep in the money, especially when rates are high.
- **Calls before dividends:** it may be optimal to exercise just before the ex-dividend date.
- **Bermudan swaptions:** options to enter an interest-rate swap that can be exercised on a schedule of dates. "Bermudan" means between European and American, as Bermuda lies between the two. They're a major market for banks, and LSM is the industry workhorse for them.

:::reveal Going deeper: the perpetual put, duality and better regressions
- **The perpetual put.** An American put that never expires has a closed form. Its boundary is constant, $S^* = \dfrac{2rK}{2r + \sigma^2}$, and above it $V(S) = (K - S^*)\,(S/S^*)^{-2r/\sigma^2}$. With $K = 100$, $r = 5\%$ and $\sigma = 20\%$, the boundary is $S^* \approx 71.43$, and at $S = 100$ the put is worth about 12.32. Differentiate to check smooth pasting: the slope at $S^*$ is exactly $-1$.
- **Duality.** Rogers (2002) and Haugh and Kogan (2004) showed that $V_0 = \inf_M \E\left[\max_t\,(Z_t - M_t)\right]$, where $Z_t$ is the discounted payoff and the infimum (the lowest value) is over martingales $M$ starting at 0. Any martingale gives an upper bound. Andersen and Broadie (2004) build a good one from the LSM policy by nested simulation.
- **Better regressions.** Using the matching European option's price as a basis function often helps a lot, because it already captures most of the continuation value's shape. Clément, Lamberton and Protter (2002) proved that LSM converges as the numbers of paths and basis functions grow.
- **The early-exercise premium formula.** An American put equals the European put plus the value of the interest earned on the strike while in the exercise region: $P_{\text{Am}} = P_{\text{Eu}} + \int_0^T rKe^{-rt}\,\Q\big(S_t \le S^*(t)\big)\,dt$ (Kim, 1990). Fast approximations, such as Barone-Adesi and Whaley's, build on related ideas.
:::

:::callout key Key takeaways
- Pricing an American option is an optimal stopping problem: the best expected discounted payoff over all exercise rules that use only past information.
- At each point the option is worth the larger of the exercise value and the continuation value. The extra value over the European is the early-exercise premium.
- Deep in-the-money puts are exercised early to earn interest on the strike. Calls on stocks without dividends never are, and calls on dividend payers only just before an ex-dividend date.
- Trees and PDEs take the maximum with the payoff at each step, finding the price and the exercise boundary together.
- Longstaff–Schwartz estimates continuation values by regressing discounted future cash flows on functions of today's price, using in-the-money paths only. Its policy, priced on fresh paths, gives a lower bound; duality gives an upper bound.
:::

:::quiz
Q: In Longstaff–Schwartz, what is the regression used to estimate?
+ The continuation value — the expected discounted future cash flow given the current state
- The volatility of the stock
- The exercise boundary directly from market prices
- The risk-free rate
H: At each date you compare exercising now with waiting. What do you need to estimate about waiting, and what does a regression of future cash flows on today's state give you?
E: Regressing future cash flows on functions of the current price approximates the conditional expectation.

Q: Why does LSM regress only on in-the-money paths?
+ Exercise decisions only matter where the payoff is positive, and focusing there improves the fit
- Out-of-the-money paths have zero variance
- To reduce the number of basis functions
H: The exercise decision only arises where exercising would pay something. What do out-of-the-money paths add to the fit there?
E: An out-of-the-money option is never exercised, so those paths add noise to the region that matters.

Q: An LSM policy evaluated on independent paths gives a price that is…
+ Biased low (a lower bound)
- Biased high (an upper bound)
- Exact
H: Any exercise rule you follow can be at best as good as the optimal rule. What does that make the value of a rule estimated on fresh paths?
E: Any exercise policy is at most optimal, so its value is a lower bound on the true price.

Q: For an American put, where is the early-exercise region?
+ Below a critical stock price $S^*(t)$
- Above a critical stock price
- Only at expiry
- At the strike exactly
H: Early exercise of a put means receiving $K$ now and earning interest on it. When is that most tempting: when the stock price is very low or very high?
E: Deep in-the-money puts are exercised early: receiving $K$ now (and earning interest) beats waiting.

Q: The American–European price difference for a put is called the…
+ Early-exercise premium
- Time value
- Volatility premium
- Convexity adjustment
H: The American put is worth more than the European because of one extra right. The price difference is named after that right.
E: It is the extra value of the right to exercise before expiry.
:::
