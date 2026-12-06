---
id: normal-vol-options
title: Caps, Floors & Swaptions with Normal Vols
summary: Price rate options the way desks quote them, with Bachelier's model: caplets on compounded SOFR, swaptions and their parity, Greeks, implied normal volatility and cap stripping.
minutes: 40
xp: 110
tags: rates, options, bachelier, swaptions, caps
added: 0.5.0
requires: hjm-market-models, sofr-curve
---

[HJM & Market Models](#/lesson/hjm-market-models) derived why each rate option has a natural numéraire (the payment-date bond for caplets, the annuity for swaptions) and introduced the normal (Bachelier) model. This lesson implements it, adapts it to SOFR caplets, and covers what a pricing library needs around the formula: parity checks, Greeks and implied volatility.

## Quoting in basis points

Rate desks quote option volatility as **normal volatility**: the standard deviation of the rate's change, in basis points per year. A normal vol of 100bp means the rate's one-year move has a standard deviation of about 1%, and its daily move about $100/\sqrt{252} \approx 6.3$bp.

Normal vols behave well when rates are near zero or negative, where lognormal (Black) vols, which measure *percentage* moves, explode or stop making sense. Near the money, the two are related by $\sigma_N \approx \sigma_B\,F$: a 20% Black vol on a 4% forward is about 80bp normal.

## The Bachelier formula

Louis Bachelier's 1900 thesis modelled prices with Brownian motion, five years before Einstein's paper on it. If the forward rate $F$ follows $dF = \sigma_N\,dW$ under the option's numéraire measure, then with $s = \sigma_N\sqrt{T}$ and $d = (F - K)/s$, the undiscounted prices are

$$\begin{aligned} C &= (F - K)\,\Phi(d) + s\,\varphi(d), \\ P &= (K - F)\,\Phi(-d) + s\,\varphi(d) \end{aligned}$$

:::symbols
**In words:** the call is worth its intrinsic value weighted by the chance of finishing in the money, plus a time-value term that grows with the total uncertainty $s$.
$s = \sigma_N\sqrt T$ — the standard deviation of the rate's total move up to expiry
$d$ — how many standard deviations the forward is above the strike
$\Phi, \varphi$ — the standard normal cumulative distribution function and density
:::

Multiply by the numéraire's value today to get the price.

For example, take $F = 3.5\%$, $K = 3.75\%$, $\sigma_N = 90$bp and $T = 2$. Then $s \approx 0.01273$ and $d \approx -0.196$, so $\Phi(d) \approx 0.422$ and $\varphi(d) \approx 0.391$. The call is worth $-0.0025 \times 0.422 + 0.01273 \times 0.391 \approx 0.00393$, or 39.3bp undiscounted, and the put is worth 64.3bp.

Some properties to build tests on:

- **Parity:** $C - P = F - K$ for any volatility. In the example, $39.3 - 64.3 = -25$bp, which is $F - K$.
- **At the money:** $C = P = s/\sqrt{2\pi} \approx 0.4\,\sigma_N\sqrt T$.
- **Greeks (undiscounted):** delta $\Phi(d)$ for the call, gamma $\varphi(d)/s$, vega $\sqrt{T}\,\varphi(d)$ per unit of volatility. Desks report vega per 1bp of normal vol: in the example, each extra basis point of volatility adds about 0.55bp to the price.
- No logarithms anywhere, so negative forwards and strikes are fine.

## Caplets on compounded SOFR

A caplet pays $\tau\,(R - K)^+$ at $T_e$, where $R$ is SOFR compounded over $[T_s, T_e]$ ([Building a SOFR Curve](#/lesson/sofr-curve)). Unlike LIBOR, which was fixed at the *start* of its period, $R$ is only known at the **end**, so the option keeps gaining uncertainty during the accrual period. With a volatility that fades linearly to zero through the accrual period (the Lyashenko–Mercurio approach), the forward behaves as if it had the effective variance

$$\sigma_N^2\left(T_s + \frac{T_e - T_s}{3}\right)$$

and the caplet is $\tau\,P(0, T_e)$ times the Bachelier price with that variance. For example, a three-month caplet starting in one year has an effective time of $1 + 0.25/3 \approx 1.083$ years: 8.3% more variance than if it had fixed at the start. A **cap** is a strip of caplets; a **floor** is a strip of floorlets.

**Stripping caplet vols.** Caps are quoted with one flat volatility for the whole strip, but to value anything else you need each caplet's own volatility. Price the caps at their flat vols, then work along the maturities: cap($T_n$) minus cap($T_{n-1}$) is the price of the new caplets, which you invert for their volatility. This is the same bootstrapping idea as building a curve, applied to volatilities.

## Swaptions

A **payer swaption** struck at $K$ is the right to enter a swap paying fixed $K$ at expiry $T$; a **receiver swaption** is the right to enter one receiving $K$. Under the annuity measure, the forward swap rate $S$ is a martingale, so

$$\begin{aligned} \text{Payer} &= A(0)\;C(S, K, T, \sigma_N), \\ \text{Receiver} &= A(0)\;P(S, K, T, \sigma_N) \end{aligned}$$

with $A(0) = \sum_i \tau_i P(0, T_i)$ the forward annuity of the underlying swap.

- **Parity:** payer − receiver $= A(0)\,(S - K)$, the value of the forward-starting swap.
- **Straddles:** an at-the-money **straddle**, a payer plus a receiver, costs $2A(0)\,\sigma_N\sqrt{T}/\sqrt{2\pi} \approx 0.8\,A(0)\,\sigma_N\sqrt T$. For example, with an annuity of 4.2, a normal vol of 85bp and a year to expiry, that's about 0.0285 per unit of notional: \$285,000 on \$10 million. Vol traders quote straddle premiums because the price is nearly linear in volatility.
- **The volatility cube:** swaption vols vary by expiry, by the underlying swap's length (its **tenor**) and by strike. Smiles at each expiry–tenor point are usually fitted with SABR in its normal or shifted form ([The Volatility Surface & Stochastic Volatility](#/lesson/vol-surface)).

## Implied normal volatility

The price is strictly increasing in $\sigma_N$ (vega is positive), so the implied volatility is unique, and a bracketing root finder always works: bisection between a tiny vol and a vol large enough to exceed the price, or Newton steps on vega with a bisection fallback. Feeding the example's call price of 39.3bp back in recovers exactly 90bp. Two practical points:

- Deep in the money, the price is almost all intrinsic value, and the inversion is **ill-conditioned**: tiny errors in the price cause big errors in the volatility. Invert the **out-of-the-money** option instead, using parity.
- Production libraries use closed-form rational approximations accurate to machine precision, such as Jäckel's *Implied Normal Volatility* (2017).

Now write the pricer and its inverse:

:::exercise
id: bachelier-implied
title: Bachelier prices and implied normal volatility
--- prompt
Write two functions, using the standard normal CDF $\Phi(x) = \tfrac12\big(1 + \text{erf}(x/\sqrt2)\big)$ and PDF $\varphi(x) = e^{-x^2/2}/\sqrt{2\pi}$.

- `bachelier(F, K, T, sigma, kind='call')` returns the **undiscounted** Bachelier price of a call or a put (`kind='put'`). If `sigma * sqrt(T)` is 0, return the intrinsic value.
- `implied_normal_vol(price, F, K, T, kind='call')` returns the volatility that reproduces `price`, to within $10^{-10}$. The price is increasing in volatility, so bisection works.
--- starter
import math

def bachelier(F, K, T, sigma, kind='call'):
    return 0.0

def implied_normal_vol(price, F, K, T, kind='call'):
    return 0.01
--- solution
import math

def _cdf(x):
    return 0.5 * (1 + math.erf(x / math.sqrt(2)))

def _pdf(x):
    return math.exp(-0.5 * x * x) / math.sqrt(2 * math.pi)

def bachelier(F, K, T, sigma, kind='call'):
    s = sigma * math.sqrt(T)
    if s <= 0:
        return max(F - K, 0.0) if kind == 'call' else max(K - F, 0.0)
    d = (F - K) / s
    if kind == 'call':
        return (F - K) * _cdf(d) + s * _pdf(d)
    return (K - F) * _cdf(-d) + s * _pdf(d)

def implied_normal_vol(price, F, K, T, kind='call'):
    lo, hi = 0.0, 0.01
    while bachelier(F, K, T, hi, kind) < price:
        hi *= 2
    for _ in range(200):
        mid = 0.5 * (lo + hi)
        if bachelier(F, K, T, mid, kind) < price:
            lo = mid
        else:
            hi = mid
    return 0.5 * (lo + hi)
--- tests
import math
atm = bachelier(0.03, 0.03, 1.0, 0.01)
assert abs(atm - 0.01 / math.sqrt(2 * math.pi)) < 1e-15, "at the money, C = sigma*sqrt(T)/sqrt(2*pi)"
for F, K, T, v in [(0.04, 0.035, 2.0, 0.009), (0.01, 0.025, 0.5, 0.012), (-0.002, 0.0, 1.0, 0.006)]:
    c, p = bachelier(F, K, T, v), bachelier(F, K, T, v, 'put')
    assert abs((c - p) - (F - K)) < 1e-15, f"put-call parity C - P = F - K fails for F={F}, K={K}"
assert abs(bachelier(0.05, 0.03, 1.0, 0.0) - 0.02) < 1e-15 and bachelier(0.05, 0.03, 1.0, 0.0, 'put') == 0.0, "zero volatility gives intrinsic value"
h = 1e-7
vega = (bachelier(0.04, 0.042, 2.0, 0.009 + h) - bachelier(0.04, 0.042, 2.0, 0.009 - h)) / (2 * h)
d = (0.04 - 0.042) / (0.009 * math.sqrt(2.0))
assert abs(vega - math.sqrt(2.0) * math.exp(-d * d / 2) / math.sqrt(2 * math.pi)) < 1e-6, "vega = sqrt(T) * pdf(d)"
for F, K, T, v, kind in [(0.04, 0.045, 1.5, 0.0085, 'call'), (0.04, 0.03, 5.0, 0.011, 'put'), (-0.001, 0.002, 0.25, 0.004, 'call')]:
    est = implied_normal_vol(bachelier(F, K, T, v, kind), F, K, T, kind)
    assert abs(est - v) < 1e-10, f"implied vol round trip: expected {v}, got {est}"
A = 4.52
payer, receiver = A * bachelier(0.041, 0.04, 2.0, 0.0095), A * bachelier(0.041, 0.04, 2.0, 0.0095, 'put')
assert abs((payer - receiver) - A * (0.041 - 0.04)) < 1e-15, "payer minus receiver is the forward swap, A*(S-K)"
--- hint
`s = sigma*sqrt(T)`, `d = (F-K)/s`; call `(F-K)*Phi(d) + s*phi(d)`, put `(K-F)*Phi(-d) + s*phi(d)`. For the implied vol, double an upper bound until it prices above the target, then bisect.
:::

## What the formula doesn't tell you

- **Which curve?** $F$ and the annuity come from the curve ([Building a SOFR Curve](#/lesson/sofr-curve)). Option prices inherit every curve choice, including interpolation and the treatment of turns.
- **Settlement.** Physically settled swaptions deliver the swap; cash-settled ones pay an amount computed with a market-standard formula, which slightly changes the numéraire and therefore the price.
- **Smile dynamics.** As rates move, does the smile move with them? Delta and vega hedges depend on the answer, and SABR's parameters encode it.
- **Bermudans and other exotics** need a model of the whole curve, calibrated to these vanilla prices. That's the next lesson.

:::reveal Going deeper: shifted models, negative rates and vega risk
- **Shifted lognormal.** Some markets quote Black volatilities on a **shifted** forward, $F + \delta$ with a fixed shift such as 1% or 3%, which keeps lognormal maths working when rates are slightly negative. Converting between shifted-Black and normal vols near the money uses $\sigma_N \approx \sigma_B(F + \delta)$.
- **SABR for negative rates.** Normal SABR ($\beta = 0$) handles negative rates directly. Antonov and co-authors' **free-boundary SABR** (2015) allows a probability mass at a lower bound, which keeps the density arbitrage-free at low strikes.
- **Bachelier implied vol in closed form.** Jäckel's method writes the inversion in terms of a single function of the normalised price, approximated by rational functions to machine precision, with no iteration at all.
- **Vega in the cube.** A book of swaptions has vega at many expiry–tenor–strike points. Desks bucket it on the cube's grid and hedge with the most liquid straddles, and second-order Greeks such as **vanna** (delta's sensitivity to vol) and **volga** (vega's sensitivity to vol) tie the hedges to the smile model.
:::

:::callout key Key takeaways
- Rate options are quoted in normal (Bachelier) volatility: basis points per year of absolute rate moves. Near the money, $\sigma_N \approx \sigma_B F$.
- The Bachelier call is $(F - K)\Phi(d) + s\varphi(d)$ with $s = \sigma_N\sqrt T$; parity is $C - P = F - K$, and at the money the price is about $0.4\,\sigma_N\sqrt T$.
- Caplets on compounded SOFR keep gaining uncertainty through the accrual period, giving effective variance $\sigma_N^2(T_s + (T_e - T_s)/3)$. Caplet vols are stripped from flat cap quotes by bootstrapping.
- Swaptions are the annuity times a Bachelier price on the forward swap rate; payer minus receiver is $A(S - K)$.
- Implied normal vol is unique and found by bracketing root finders; invert out-of-the-money options for accuracy.
:::

:::quiz
Q: A normal vol of 80bp per year implies roughly what standard deviation for one day's rate move?
= 80/sqrt(252) ~ 0.2
H: A normal vol is quoted per year. To get a daily figure, divide by $\sqrt{252}$.
E: About 5bp per day.

Q: What is the undiscounted at-the-money Bachelier price for $\sigma_N = 100$bp and $T = 4$ years, in bp? (1 decimal)
= 200/sqrt(2*pi) ~ 0.1
H: At the money, the Bachelier price (undiscounted) is $\sigma_N\sqrt{T}/\sqrt{2\pi}$. Here $\sigma_N\sqrt{T} = 100 \times 2$.
E: $\sigma_N\sqrt{T}/\sqrt{2\pi} = 200/2.5066 \approx 79.8$bp.

Q: Why does a caplet on compounded SOFR carry more volatility than its fixing at the period start would suggest?
+ The rate is only known at the end of the accrual period, so uncertainty keeps accumulating through it
- SOFR is more volatile than LIBOR
- The payment is discounted twice
- Caplets on SOFR pay daily
H: A compounded SOFR rate isn't fixed at the start of the period. When is its final value actually known?
E: With vol fading linearly through the period, the effective variance is $\sigma^2(T_s + (T_e - T_s)/3)$.

Q: A payer and a receiver swaption share a strike $K$, expiry and underlying swap with forward rate $S$ and annuity $A$. What is payer minus receiver?
+ $A\,(S - K)$
- $0$
- $A\,(K - S)$
- $S - K$
H: Put–call parity for swaptions: long a payer and short a receiver at the same strike is a forward-starting swap paying $K$. What is that worth in terms of $A$, $S$ and $K$?
E: Long a payer and short a receiver replicates a forward-starting swap paying $K$.

Q: Why invert the out-of-the-money option when finding the implied vol of a deep in-the-money one?
+ The in-the-money price is almost all intrinsic value, so the volatility is poorly determined by it
- In-the-money options have no implied volatility
- The formula fails for in-the-money strikes
- It is faster to compute puts
H: A deep in-the-money option's price is almost all intrinsic value, so a big change in vol barely changes the price. Which option has the same implied vol but a price that is much more sensitive to it?
E: Parity converts the in-the-money price into the out-of-the-money one with the same implied vol.
:::
