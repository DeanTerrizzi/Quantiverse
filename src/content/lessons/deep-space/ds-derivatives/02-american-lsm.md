---
id: american-lsm
title: American Options & Longstaff–Schwartz
summary: Optimal stopping, the early-exercise boundary, and the regression trick that brought American options to Monte Carlo.
minutes: 24
xp: 80
tags: american options, optimal stopping, longstaff-schwartz
---

An American option can be exercised at any time, so its holder faces an **optimal stopping** problem: at each moment, is it better to exercise now or keep the option alive? Pricing it means solving that problem.

## The value as optimal stopping

$$V_0 = \sup_{\tau \le T}\,\E^{\Q}\left[e^{-r\tau}\,\text{payoff}(S_\tau)\right],$$
the best expected discounted payoff over all **stopping times** $\tau$ (rules that decide when to stop using only past information).

At every point the holder compares:

- **Exercise value:** the payoff now, e.g. $K - S$ for a put.
- **Continuation value:** the expected discounted value of holding on.

## The early-exercise boundary

For an American put there's a critical price $S^*(t)$: exercise if $S \le S^*(t)$, hold otherwise. The boundary rises toward $K$ as expiry approaches. Below it, the interest you'd earn on the strike outweighs the remaining optionality.

In PDE terms, the price solves a **free-boundary problem**, or equivalently a **linear complementarity problem**:
$$\max\left(V_t + \tfrac12\sigma^2S^2V_{SS} + rSV_S - rV,\;\; \text{payoff} - V\right) = 0.$$
In the hold region the Black–Scholes PDE holds; in the exercise region $V$ equals the payoff.

## Trees and PDEs

The binomial tree handles early exercise naturally: at each node, take the maximum of continuation and exercise. Finite-difference solvers do the same with a projection step (e.g. projected SOR).

:::widget binomial-tree
{"steps": 6, "type": "put"}
:::

## The Monte Carlo challenge

Monte Carlo simulates forward, but exercise decisions need **conditional expectations** of the future — the continuation value at each node. Nested simulation (simulating again from every point) is prohibitively expensive.

## Longstaff–Schwartz (2001)

The key insight: estimate the continuation value by **regression across paths**.

1. Simulate $N$ paths on exercise dates $t_1 < \dots < t_M = T$.
2. At maturity, cash flows equal the payoff.
3. Step backwards to $t_{M-1}$. Among paths **in the money**, regress the discounted future cash flows on basis functions of $S_{t_{M-1}}$ (e.g. $1, S, S^2$, or Laguerre polynomials).
4. The fitted value is the estimated continuation value. Exercise on paths where the immediate payoff exceeds it; there, the path's cash flow becomes the exercise payoff.
5. Repeat back to time 0, then average the discounted cash flows.

Only in-the-money paths are used in the regression, because exercise decisions only matter there — and it improves the fit.

:::callout key Lower and upper bounds
LSM produces an exercise **policy**. Any policy is (weakly) suboptimal, so evaluating it on fresh paths gives a **low-biased** estimate. Andersen–Broadie's duality method produces a matching **upper bound**; a tight gap certifies the price.
:::

## When early exercise matters

- **American calls on non-dividend stocks:** never exercised early (worth the same as European).
- **American puts:** early exercise can be optimal when deep in the money, especially with high rates.
- **Calls before dividends:** may be optimal to exercise just before the ex-dividend date.
- **Bermudan swaptions:** exercisable on a schedule; LSM is the industry workhorse for these.

:::quiz
Q: In Longstaff–Schwartz, what is the regression used to estimate?
+ The continuation value — the expected discounted future cash flow given the current state
- The volatility of the stock
- The exercise boundary directly from market prices
- The risk-free rate
E: Regressing future cash flows on functions of the current price approximates the conditional expectation.

Q: Why does LSM regress only on in-the-money paths?
+ Exercise decisions only matter where the payoff is positive, and focusing there improves the fit
- Out-of-the-money paths have zero variance
- To reduce the number of basis functions
E: An out-of-the-money option is never exercised, so those paths add noise to the region that matters.

Q: An LSM policy evaluated on independent paths gives a price that is…
+ Biased low (a lower bound)
- Biased high (an upper bound)
- Exact
E: Any exercise policy is at most optimal, so its value is a lower bound on the true price.

Q: For an American put, where is the early-exercise region?
+ Below a critical stock price $S^*(t)$
- Above a critical stock price
- Only at expiry
- At the strike exactly
E: Deep in-the-money puts are exercised early: receiving $K$ now (and earning interest) beats waiting.

Q: The American–European price difference for a put is called the…
+ Early-exercise premium
- Time value
- Volatility premium
- Convexity adjustment
E: It is the extra value of the right to exercise before expiry.
:::
