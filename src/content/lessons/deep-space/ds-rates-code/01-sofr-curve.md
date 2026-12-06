---
id: sofr-curve
title: Building a SOFR Curve
summary: The instruments and conventions behind a USD discount curve, bootstrapping with a root finder, how interpolation shapes forward rates, futures convexity, meeting-date steps and turns, and curve risk.
minutes: 42
xp: 110
tags: rates, yield curve, SOFR, bootstrapping, interpolation
added: 0.5.0
requires: yield-curves, forwards-futures
---

Almost every rates product, from a vanilla swap to a Bermudan swaption, starts by asking the curve for discount factors and forward rates. [Yield Curves, Duration & Convexity](#/lesson/yield-curves) defined those quantities and the idea of bootstrapping. This lesson builds a production-style US dollar curve: the instruments, the conventions, the algorithm, and the choices that quietly change every price downstream.

## What SOFR is

The **Secured Overnight Financing Rate** is the volume-weighted median rate of overnight **repurchase agreements** (repos) backed by US Treasuries. In a repo, one party sells a bond today and agrees to buy it back tomorrow at a slightly higher price: in effect, an overnight loan secured by the bond. "Volume-weighted median" means the middle rate when every transaction counts in proportion to its size. The New York Fed publishes SOFR each business day for the previous day, and since LIBOR's end it has been the standard US dollar floating rate.

Two facts shape everything below:

- It's an **overnight** rate. Rates for longer periods are built by **compounding** the daily fixings over the period, so they're only known at the period's end: they're set **in arrears**. For example, 30 days at 4.30% compound to $(1 + 0.043/360)^{30} - 1 \approx 0.3590\%$, which annualises to 4.307%, a hair above the daily rate.
- It's nearly risk-free. Swaps collateralised in US dollar cash are discounted at it, so one curve serves both to project floating payments and to discount them.

## The instruments

| Instrument | Pays | Used for |
|---|---|---|
| SOFR fixing | today's overnight rate | the very first point |
| 1-month SOFR futures | 100 minus the **average** SOFR over a calendar month | the first months, around central-bank meetings |
| 3-month SOFR futures | 100 minus **compounded** SOFR over a quarter between IMM dates (third Wednesdays) | out to two or three years |
| SOFR OIS swaps | fixed vs compounded SOFR; annual payments, ACT/360, two-day payment lag | 1 year to 50 years |

Some vocabulary from the table:

- **IMM dates** are the third Wednesdays of March, June, September and December, the standard dates on which futures contracts start and end.
- **ACT/360** is a **day-count convention**: a period's year fraction is its actual number of days divided by 360.
- An **OIS** (overnight index swap) exchanges a fixed rate for the compounded overnight rate.
- A **payment lag** of two days means each payment is made two business days after the period ends, so that the final fixing is known in time.

A one-period OIS (or the SOFR leg of any swap), forecast and discounted on the same curve, has a convenient value. The curve's forecast of the compounded growth over $[T_s, T_e]$ is $P(0, T_s)/P(0, T_e)$, because the daily discount factors in between multiply together and all but the two ends cancel: the product **telescopes**. Paying that growth minus 1 at $T_e$ is worth $P(0, T_e)\big(P(0, T_s)/P(0, T_e) - 1\big) = P(0, T_s) - P(0, T_e)$. A par OIS with annual dates $T_1, \dots, T_n$ and year fractions $\tau_i$ therefore satisfies

$$S_n \sum_{i=1}^{n} \tau_i\,P(0, T_i) = 1 - P(0, T_n)$$

ignoring the small payment lag, which production curves model exactly.

## Bootstrapping with a root finder

Sort the instruments by maturity, and solve for one new piece of the curve per instrument. If every annual coupon date had its own quoted swap, each step would be closed-form:

$$P(0, T_n) = \frac{1 - S_n\sum_{i<n}\tau_iP(0, T_i)}{1 + S_n\tau_n}$$

:::symbols
**In words:** the new discount factor is whatever makes the $n$-year swap price to par, given all the earlier discount factors.
$S_n$ — the quoted par rate of the $n$-year swap
$\sum_{i<n}\tau_iP(0, T_i)$ — the annuity of the coupon dates already solved
:::

For example, with annual par rates of 4.2% for one year and 4.0% for two years, $P(0, 1) = 1/1.042 \approx 0.95969$, and then $P(0, 2) = (1 - 0.04 \times 0.95969)/1.04 \approx 0.92463$.

Real quotes skip maturities (1, 2, 3, 5, 7, 10, 15, 20, 30 years), so coupon dates fall *between* quoted maturities, the **pillars**. There, discount factors come from the **interpolation**, and they depend on the unknown at the next pillar. Each step becomes a one-dimensional **root-finding** problem: guess the new pillar, interpolate the intermediate dates, reprice the swap, adjust. **Bisection**, which halves an interval known to contain the answer at each step, is bulletproof here, because the swap's value moves monotonically with the unknown. **Newton's method** or **Brent's method** converges faster.

Now write the bootstrapper:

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

**Locality** matters for risk. When the 7-year quote moves, you want the curve to move near 7 years, not to make the 2-year forward wiggle. Non-local schemes make hedge ratios unstable and P&L explanations confusing. The alternative to exact bootstrapping, described in Kelliher's *Quantitative Finance with Case Studies in Python*, is to fit a smooth curve by optimisation with a penalty on curvature, trading exact repricing for economically sensible forwards.

The lab bootstraps nine par OIS quotes with each method. Start with **Flat forwards**: the forward curve is a staircase with a step at every pillar. Switch to **Linear zero** and the forwards develop a sawtooth; the **Largest forward jump** shows how big. Then try **Cubic spline**: the forwards are smooth, but the bump on the 10-year quote now ripples out to 2 and 30 years, and the **Bump spill-over** grows. Under flat forwards, a bump raises forwards in the bumped segment and lowers them in the next, so the longer swaps still reprice.

:::widget curve-builder
:::

## The front end: meetings, turns and convexity

- **Central-bank meetings.** Overnight rates move almost only at meetings of the Fed's policy committee (the FOMC). Production curves put a node at each meeting date and keep forwards flat between them, so the curve shows the market's expected path of policy rates.
- **Turns.** SOFR tends to spike at month-ends, quarter-ends and especially the year-end, when bank balance sheets are constrained. A one-day spike of 20bp adds only about $20/31 \approx 0.65$bp to a month's average, but a curve that ignores it smears that jump into neighbouring forwards. Curves add explicit **turn** adjustments instead.
- **Futures convexity.** Futures are marked to market daily, and rates and gains are correlated: when rates rise, the short futures holder receives margin that can be reinvested at higher rates. So futures rates sit slightly **above** the forward rates of equivalent swaps. A common approximation (Ho–Lee) is

  $$\text{forward} \approx \text{futures rate} - \tfrac12\,\sigma^2\,T_1T_2$$

  with $\sigma$ the normal volatility of the short rate and $[T_1, T_2]$ the contract's period. With $\sigma = 1\%$, it's about 0.06bp for a contract three to six months out, but about 4.9bp for one three years out.

## Curve risk and validation

A curve is an input to every risk number, so test it like code:

- **Reprice every input** to around $10^{-12}$, on every build.
- **Inspect the forwards.** Unexplained spikes or oscillations mean a bad quote, a convention mismatch or an unsuitable interpolation.
- **Measure risk by bumping inputs**: shift each quote by 1bp, rebuild, and reprice the portfolio. That gives bucketed **par-point deltas** (DV01 per input), which map directly to hedge trades. For example, a 10-year swap shows almost all its risk in the 10-year bucket, so the hedge is simply an opposite 10-year swap. Bumping zero rates instead gives risk that's harder to hedge.
- **Cross-check** against an independent implementation such as QuantLib's, with identical conventions.

Day counts, business-day calendars, payment lags and settlement dates are where most real curve bugs live. A one-day error in an accrual period is a few basis points of mispricing on every swap.

:::reveal Going deeper: Jacobians, smoothing and many curves
- **Risk without rebuilding.** Bumping each quote means one full rebuild per quote. Instead, the **implicit function theorem** gives the sensitivities of the curve's nodes to the quotes from the Jacobian of the repricing equations, and adjoint algorithmic differentiation through the bootstrap gives the same numbers for a fraction of the cost.
- **Smoothing as regularisation.** Fitting with a curvature penalty is a form of Tikhonov regularisation: it trades a small repricing error for forwards that don't oscillate. Central banks fit parametric Nelson–Siegel–Svensson curves to bonds for the same reason.
- **More than one curve.** Even after LIBOR, dollar desks need several related curves: Fed funds against SOFR, term SOFR, and cross-currency basis curves for collateral posted in other currencies ([Cross-Currency Swaps & the Basis](#/lesson/xccy-swaps)). Each is built off the SOFR curve, by bootstrapping basis swaps.
- **Policy paths.** With meeting-date pillars, the forward between two meetings is the market's expected policy rate, adjusted for term premia and convexity: a direct read of how many rate moves the market is pricing.
:::

:::callout key Key takeaways
- SOFR is an overnight secured rate; longer rates come from compounding it in arrears, and one curve both projects and discounts collateralised US dollar swaps.
- A compounded SOFR period paid at its end is worth $P(0, T_s) - P(0, T_e)$, so par OIS rates satisfy $S_n\sum\tau_iP(0, T_i) = 1 - P(0, T_n)$.
- Bootstrapping solves one pillar per quote; when coupon dates fall between pillars, each step is a one-dimensional root-finding problem.
- Interpolation decides the forward curve: log-linear discount factors give flat, local forwards; splines are smooth but non-local.
- The front end needs meeting-date nodes, turn adjustments and futures convexity corrections. Validate the curve like code, and measure risk with par-point deltas.
:::

:::quiz
Q: A one-period SOFR OIS leg is forecast and discounted on the same curve. What is its value per unit notional, paying at $T_e$ for the period $[T_s, T_e]$?
+ $P(0, T_s) - P(0, T_e)$
- $P(0, T_e)$
- $1 - P(0, T_s)$
- $\tau\,P(0, T_e)$
H: Compounding the daily rates over the period and discounting on the same curve makes the daily discount factors telescope. Only the factors at the two ends survive.
E: Compounding the daily rates telescopes the daily discount factors.

Q: Which interpolation gives piecewise-flat forward rates?
+ Linear interpolation in log discount factors
- Linear interpolation in zero rates
- A natural cubic spline on zero rates
- Linear interpolation in discount factors
H: The instantaneous forward rate is $f(t) = -\tfrac{d}{dt}\ln P(0, t)$. Which quantity must be linear in $t$ between pillars for that derivative to be constant?
E: If $\ln P$ is linear in $t$, then $f(t) = -\tfrac{d}{dt}\ln P$ is constant between pillars.

Q: Why are 3-month SOFR futures rates slightly above the forward rates of equivalent swaps?
+ Daily margining is correlated with rates, which favours the short futures position (the convexity adjustment)
- Futures include a credit spread
- Swaps pay quarterly
- Futures are quoted as 100 minus the rate
H: Futures are settled every day. When rates rise, the short futures position gains cash just as reinvestment rates are high, and the reverse when they fall. Whom does that favour, and how must the futures rate adjust?
E: The adjustment grows roughly with $\sigma^2 T_1 T_2$.

Q: With annual 1y and 2y par OIS rates of 5% and 4.8% (year fractions of 1), what is $P(0, 2)$? (4 decimals)
= (1 - 0.048/1.05)/1.048 ~ 0.0001
H: Bootstrap one maturity at a time. First $P_1 = 1/1.05$. The 2-year par swap then needs $0.048(P_1 + P_2) + P_2 = 1$; solve for $P_2$.
E: $P_1 = 1/1.05$, then $P_2 = (1 - 0.048P_1)/1.048 \approx 0.9106$.

Q: Why do risk systems prefer local interpolation schemes?
+ A move in one quote then changes the curve only near that tenor, keeping hedges and P&L explanations stable
- They are always smoother
- They reprice inputs more accurately
- Regulators require them
H: Hedges and P&L explanations are built quote by quote. If moving the 2-year quote also changed the 30-year part of the curve, what would happen to them?
E: Non-local schemes, such as global cubic splines, spread a bump across the whole curve.
:::
