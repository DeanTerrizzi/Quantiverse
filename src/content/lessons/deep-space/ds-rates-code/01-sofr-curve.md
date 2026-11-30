---
id: sofr-curve
title: Building a SOFR Curve
summary: The instruments and conventions behind a USD discount curve, bootstrapping with a root finder, how interpolation shapes forward rates, futures convexity, meeting-date steps and turns, and curve risk.
minutes: 30
xp: 110
tags: rates, yield curve, SOFR, bootstrapping, interpolation
added: 0.5.0
---

Almost every rates product, from a vanilla swap to a Bermudan swaption, starts by asking the curve for discount factors and forward rates. [Yield Curves, Duration & Convexity](#/lesson/yield-curves) defined those quantities and the idea of bootstrapping. This lesson builds a production-style USD curve: the instruments, the conventions, the algorithm and the choices that quietly change every price downstream.

## What SOFR is

The **Secured Overnight Financing Rate** is the volume-weighted median rate of overnight repurchase agreements backed by US Treasuries, published by the New York Fed each business day for the previous day. Since LIBOR's end it has been the standard USD floating rate. Two facts shape everything below:

- It is an **overnight** rate. Term rates are built by **compounding** daily fixings over a period, which is only known at the period's end ("in arrears").
- It is nearly risk-free. Swaps collateralised in USD cash are discounted at it, so one curve serves both to project floating payments and to discount them.

## The instruments

| Instrument | Pays | Used for |
|---|---|---|
| SOFR fixing | today's overnight rate | the very first point |
| 1-month SOFR futures | 100 minus the **average** SOFR over a calendar month | the first months, around central-bank meetings |
| 3-month SOFR futures | 100 minus **compounded** SOFR over a quarter between IMM dates (third Wednesdays) | out to two or three years |
| SOFR OIS swaps | fixed vs compounded SOFR; annual payments, ACT/360, two-day payment lag | 1 year to 50 years |

A one-period OIS (or the SOFR leg of any swap), forecast and discounted on the same curve, has a convenient value. Compounding daily rates over $[T_s, T_e]$ and paying at $T_e$ is worth $P(0, T_s) - P(0, T_e)$: the telescoping product of daily discount factors. A par OIS with annual dates $T_1, \dots, T_n$ and year fractions $\tau_i$ therefore satisfies
$$S_n \sum_{i=1}^{n} \tau_i\,P(0, T_i) = 1 - P(0, T_n),$$
ignoring the small payment lag, which production curves model exactly.

## Bootstrapping with a root finder

Sort the instruments by maturity and solve for one new piece of the curve per instrument. If every annual coupon date had its own quoted swap, each step would be closed-form:
$$P(0, T_n) = \frac{1 - S_n\sum_{i<n}\tau_iP(0, T_i)}{1 + S_n\tau_n}.$$
Real quotes skip maturities (1, 2, 3, 5, 7, 10, 15, 20, 30 years), so coupon dates fall *between* pillars, where discount factors come from the **interpolation** and depend on the unknown at the next pillar. Each step becomes a one-dimensional root-finding problem: guess the new pillar, interpolate the intermediate dates, reprice the swap, adjust. Bisection is bulletproof here because the swap's value moves monotonically with the unknown; Newton's method or Brent's method converges faster.

:::exercise
id: bootstrap-ois
title: Bootstrap an OIS curve with flat forwards
--- prompt
Write `bootstrap_ois(tenors, rates)` for annual-pay par OIS swaps.

- `tenors` are increasing whole years (for example `[1, 2, 3, 5, 7, 10]`) and `rates` their par rates. Every annual period has year fraction 1.
- Return the list `dfs` with `dfs[k]` $= P(0, k)$ for $k = 0, 1, \dots, $ `tenors[-1]` (`dfs[0] = 1`).
- Between pillars use **flat forwards**: from the last solved pillar $T_0$ to the new one, $P(0, k) = P(0, T_0)\,e^{-f\,(k - T_0)}$ with one unknown rate $f$ per segment.
- Solve each segment's $f$ so that the swap reprices to par: $S \sum_{k=1}^{T} P(0, k) = 1 - P(0, T)$. Use bisection on $f$ in $[-0.5, 1]$ (the pricing error decreases as $f$ rises), or any root finder.
--- starter
import math

def bootstrap_ois(tenors, rates):
    return [1.0]
--- solution
import math

def bootstrap_ois(tenors, rates):
    dfs = [1.0]
    for T, S in zip(tenors, rates):
        T0, P0 = len(dfs) - 1, dfs[-1]
        known = sum(dfs[1:])

        def segment(f):
            return [P0 * math.exp(-f * (k - T0)) for k in range(T0 + 1, T + 1)]

        def error(f):
            seg = segment(f)
            return S * (known + sum(seg)) - (1 - seg[-1])

        lo, hi = -0.5, 1.0
        for _ in range(200):
            mid = 0.5 * (lo + hi)
            if error(mid) > 0:
                lo = mid
            else:
                hi = mid
        dfs.extend(segment(0.5 * (lo + hi)))
    return dfs
--- tests
dfs = bootstrap_ois([1, 2, 3, 5, 7, 10], [0.04] * 6)
assert len(dfs) == 11 and dfs[0] == 1.0, "one discount factor per year from 0 to 10"
assert all(abs(dfs[k] - 1.04 ** -k) < 1e-12 for k in range(11)), "a flat 4% annual par curve has P(0, k) = 1.04^-k"
tenors, rates = [1, 2, 3, 5, 7, 10, 15, 20, 30], [0.051, 0.047, 0.044, 0.041, 0.040, 0.0395, 0.0398, 0.0402, 0.0395]
dfs = bootstrap_ois(tenors, rates)
for T, S in zip(tenors, rates):
    assert abs(S * sum(dfs[1:T + 1]) - (1 - dfs[T])) < 1e-12, f"the {T}y swap must reprice to par"
assert all(dfs[k + 1] < dfs[k] for k in range(30)), "positive rates mean decreasing discount factors"
p1 = 1 / 1.051
p2 = (1 - 0.047 * p1) / 1.047
assert abs(dfs[1] - p1) < 1e-12 and abs(dfs[2] - p2) < 1e-12, "adjacent pillars match the closed form"
f4 = math.log(dfs[3] / dfs[4]); f5 = math.log(dfs[4] / dfs[5])
assert abs(f4 - f5) < 1e-12, "forwards are flat between the 3y and 5y pillars"
--- hint
Keep the running list of discount factors. For each new tenor, write the segment's discount factors as a function of `f`, compute the par-swap pricing error, and bisect on `f`, moving the lower bound up while the error is positive.
:::

## Interpolation decides the forwards

Every interpolation scheme reprices the inputs exactly, yet they disagree everywhere in between, and **forward rates** expose the differences. Hagan and West's survey (2006) is the classic comparison.

| Method | Forward curve | Locality | Notes |
|---|---|---|---|
| Linear in log discount factors | **flat** between pillars (steps) | local | the standard choice for OIS curves, especially with meeting dates as pillars |
| Linear in zero rates | sawtooth: jumps at every pillar | local | simple, but forwards behave badly |
| Cubic spline on zero rates | smooth | **non-local** | a bump at one tenor ripples along the whole curve; can overshoot |
| Monotone convex (Hagan–West) | continuous, positive where inputs allow | nearly local | a popular compromise |

**Locality** matters for risk. When the 7-year quote moves, you want the curve to move near 7 years, not to make the 2-year forward wiggle. Non-local schemes make hedge ratios unstable and P&L explanations confusing. Kelliher also describes the alternative to exact bootstrapping: fit a smooth curve by optimisation with a penalty on curvature, trading exact repricing for economically sensible forwards.

:::widget curve-builder
:::

## The front end: meetings, turns and convexity

- **Central-bank meetings.** Overnight rates move almost only at Fed meetings. Production curves put a node at each meeting date and keep forwards flat between them, so the curve shows the market's expected path of policy rates.
- **Turns.** SOFR tends to spike at month-ends, quarter-ends and especially the year-end, when bank balance sheets are constrained. Curves add explicit "turn" adjustments so these jumps don't leak into neighbouring forwards.
- **Futures convexity.** Futures are marked to market daily, and rates and gains are correlated: when rates rise, the short futures holder receives margin that can be reinvested at higher rates. So futures rates sit slightly **above** the forward rates of equivalent swaps. A common approximation (Ho–Lee) is
$$\text{forward} \approx \text{futures rate} - \tfrac12\,\sigma^2\,T_1T_2,$$
with $\sigma$ the normal volatility of the short rate and $[T_1, T_2]$ the contract's period. It is negligible for the first contracts and worth several basis points a few years out.

## Curve risk and validation

A curve is an input to every risk number, so test it like code:

- **Reprice every input** to around $10^{-12}$, on every build.
- **Inspect the forwards.** Unexplained spikes or oscillations mean a bad quote, a convention mismatch or an unsuitable interpolation.
- **Measure risk by bumping inputs**: shift each quote by 1bp, rebuild, and reprice the portfolio. That gives bucketed **par-point deltas** (DV01 per input), which map directly to hedge trades. Bumping zero rates instead gives risk that is harder to hedge.
- **Cross-check** against an independent implementation such as QuantLib's, with identical conventions.

Day counts, business-day calendars, payment lags and settlement dates are where most real curve bugs live. A one-day error in an accrual period is a few basis points of mispricing on every swap.

:::quiz
Q: A one-period SOFR OIS leg is forecast and discounted on the same curve. What is its value per unit notional, paying at $T_e$ for the period $[T_s, T_e]$?
+ $P(0, T_s) - P(0, T_e)$
- $P(0, T_e)$
- $1 - P(0, T_s)$
- $\tau\,P(0, T_e)$
E: Compounding the daily rates telescopes the daily discount factors.

Q: Which interpolation gives piecewise-flat forward rates?
+ Linear interpolation in log discount factors
- Linear interpolation in zero rates
- A natural cubic spline on zero rates
- Linear interpolation in discount factors
E: If $\ln P$ is linear in $t$, then $f(t) = -\tfrac{d}{dt}\ln P$ is constant between pillars.

Q: Why are 3-month SOFR futures rates slightly above the forward rates of equivalent swaps?
+ Daily margining is correlated with rates, which favours the short futures position (the convexity adjustment)
- Futures include a credit spread
- Swaps pay quarterly
- Futures are quoted as 100 minus the rate
E: The adjustment grows roughly with $\sigma^2 T_1 T_2$.

Q: With annual 1y and 2y par OIS rates of 5% and 4.8% (year fractions of 1), what is $P(0, 2)$? (4 decimals)
= (1 - 0.048/1.05)/1.048 ~ 0.0001
E: $P_1 = 1/1.05$, then $P_2 = (1 - 0.048P_1)/1.048 \approx 0.9106$.

Q: Why do risk systems prefer local interpolation schemes?
+ A move in one quote then changes the curve only near that tenor, keeping hedges and P&L explanations stable
- They are always smoother
- They reprice inputs more accurately
- Regulators require them
E: Non-local schemes, such as global cubic splines, spread a bump across the whole curve.
:::
