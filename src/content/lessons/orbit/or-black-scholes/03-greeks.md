---
id: greeks
title: The Greeks
summary: Delta, gamma, vega, theta and rho — how option traders see risk, and the gamma–theta trade-off at the heart of it all.
minutes: 22
xp: 70
tags: greeks, options, risk management
---

An option desk doesn't think about prices. It thinks about **sensitivities** — how the book's value changes when the market moves. These partial derivatives are the **Greeks**.

## Delta: direction

$$\Delta = \frac{\partial V}{\partial S}.$$

- Call delta $= e^{-qT}N(d_1) \in (0, 1)$; put delta $= -e^{-qT}N(-d_1) \in (-1, 0)$.
- Deep ITM calls have delta near 1 (they behave like stock); deep OTM near 0.
- Delta is the hedge ratio: a short call with delta 0.6 is hedged by buying 0.6 shares per option.
- A rough heuristic: |delta| ≈ the probability of finishing in the money (more precisely, that's $N(d_2)$).

## Gamma: curvature

$$\Gamma = \frac{\partial^2 V}{\partial S^2} = \frac{e^{-qT} N'(d_1)}{S\sigma\sqrt T}.$$

Gamma is the same for calls and puts, always positive for long options, and largest **at the money near expiry**. It tells you how fast delta changes — and therefore how often you must re-hedge.

## Vega: volatility

$$\text{Vega} = \frac{\partial V}{\partial \sigma} = S e^{-qT} N'(d_1)\sqrt T.$$

Vega is largest for at-the-money options with longer expiries. It's usually quoted per volatility point (divide by 100). Long options are long vega: they gain when implied volatility rises.

## Theta: time decay

$$\Theta = \frac{\partial V}{\partial t}.$$

Long options usually lose value as time passes — they have negative theta. Theta accelerates as expiry approaches for at-the-money options. It is usually quoted per day (divide the annual figure by 365).

## Rho: rates

$\rho = \partial V/\partial r$. Calls have positive rho, puts negative. Usually the least important Greek for short-dated equity options, but central for long-dated and rates products.

:::widget black-scholes
{"metric": "gamma", "days": 30}
:::

## The gamma–theta trade-off

Plug the Greeks into the Black–Scholes PDE (with $q = 0$):
$$\Theta + \tfrac12\sigma^2 S^2\,\Gamma + rS\,\Delta - rV = 0.$$
For a delta-hedged position with small $r$, this says
$$\Theta \approx -\tfrac12\sigma^2 S^2\,\Gamma.$$

:::callout key Key idea
**Long gamma means paying theta; short gamma means collecting theta.** A delta-hedged long option makes money when the stock moves a lot (gamma profits) and bleeds when it sits still (theta). Whether you win depends on whether *realized* volatility exceeds the *implied* volatility you paid.
:::

## Taylor expansion of P&L

Over a short interval, a position's P&L is approximately
$$dV \approx \Delta\,dS + \tfrac12\Gamma\,(dS)^2 + \Theta\,dt + \text{Vega}\,d\sigma.$$
Risk managers decompose daily P&L into exactly these pieces ("P&L attribution") to check that the desk's risk is what they think it is.

## Second-order Greeks

Traders also watch **vanna** ($\partial \Delta/\partial \sigma$), **volga/vomma** ($\partial \text{Vega}/\partial\sigma$) and **charm** ($\partial \Delta/\partial t$). They matter when volatility and spot move together — which is most of the time.

:::callout interview Interview insight
"You're long an at-the-money straddle, delta-hedged. What's your P&L if the stock doesn't move?" — You lose theta. "If it moves 3 standard deviations?" — You make gamma P&L $\approx \tfrac12\Gamma(\Delta S)^2$, likely more than a day's theta.
:::

:::quiz
Q: You are short 100 calls (each on 1 share) with delta 0.45. How many shares should you hold to be delta-neutral?
= 45 ~ 0
E: Short calls have delta $-45$ in total; buy 45 shares to offset.

Q: Where is gamma largest?
+ At the money, close to expiry
- Deep in the money, far from expiry
- Deep out of the money, close to expiry
- It is the same everywhere
E: Delta flips from 0 to 1 most sharply near the strike just before expiry.

Q: A position has delta 0, gamma 0.04 and theta −0.08 per day. If the stock moves \$3 today, what is the approximate P&L?
= 0.5*0.04*9 - 0.08
E: $\tfrac12 \times 0.04 \times 3^2 - 0.08 = 0.18 - 0.08 = 0.10$.

Q: Which Greek is identical for a European call and put with the same strike and expiry? (Select all that apply.)
+ Gamma
+ Vega
- Delta
- Rho
E: Parity says $C - P = Se^{-qT} - Ke^{-rT}$, which is linear in $S$ and doesn't depend on $\sigma$ — so second derivatives in $S$ and derivatives in $\sigma$ match. Delta differs by $e^{-qT}$; rho differs too.

Q: A trader is long gamma and delta-hedged. They profit when…
+ Realized volatility exceeds the implied volatility they paid
- The stock stays perfectly still
- Implied volatility falls
- Interest rates fall
E: Gamma profits $\tfrac12\Gamma(dS)^2$ outweigh theta when actual moves are larger than implied.

Q: An option has vega 0.25 per vol point. Implied volatility rises from 20% to 23%. Approximate value change?
= 0.75
E: $0.25 \times 3 = 0.75$.
:::
