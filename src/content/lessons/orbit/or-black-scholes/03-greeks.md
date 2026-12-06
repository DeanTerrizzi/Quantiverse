---
id: greeks
title: The Greeks
summary: Delta, gamma, vega, theta and rho — how option traders see risk, and the gamma–theta trade-off at the heart of it all.
minutes: 30
xp: 70
tags: greeks, options, risk management
requires: black-scholes-formula
---

An options desk might hold thousands of options on hundreds of stocks. Nobody can watch every price. Instead the desk asks: *if the market moves a little, how much does the whole book gain or lose?* Those sensitivities are called the **Greeks**, because most are named after Greek letters. (Vega isn't a Greek letter, but the name stuck.)

Each Greek is a **partial derivative**, from *Calculus for Quants*: the rate at which the option's value changes when one input moves and all the others stay fixed.

| Greek | Measures the change in value when… | Long call | Long put |
|---|---|---|---|
| Delta $\Delta$ | the stock price moves | + | − |
| Gamma $\Gamma$ | (the change in delta when the stock moves) | + | + |
| Vega | volatility changes | + | + |
| Theta $\Theta$ | time passes | usually − | usually − |
| Rho $\rho$ | the interest rate changes | + | − |

## Delta: direction

$$\Delta = \frac{\partial V}{\partial S}$$

Delta is the change in the option's value per \$1 move in the stock. With a delta of 0.6, if the stock rises \$1, the option gains about \$0.60.

- A call's delta is $e^{-qT}N(d_1)$, between 0 and 1. A put's is $-e^{-qT}N(-d_1)$, between −1 and 0.
- Deep in-the-money calls have a delta near 1: they behave like the stock itself. Deep out-of-the-money calls have a delta near 0.
- **Delta is the hedge ratio.** A short call with delta 0.6 is hedged by buying 0.6 shares per option. If you've sold 200 calls with delta 0.3, buy 60 shares. A position whose deltas add up to zero is **delta-neutral**: small stock moves don't change its value. (One share has a delta of exactly 1.)
- A rough rule of thumb: the size of delta is about the chance the option finishes in the money. (More precisely, that chance is $N(d_2)$.)

## Gamma: curvature

$$\Gamma = \frac{\partial^2 V}{\partial S^2} = \frac{e^{-qT} N'(d_1)}{S\sigma\sqrt T}$$

:::symbols
**In words:** gamma is how fast delta changes as the stock moves.
$\partial^2 V / \partial S^2$ — the second derivative: the rate of change of delta
$N'(d_1)$ — the height of the standard normal bell curve at $d_1$: $\frac{1}{\sqrt{2\pi}}e^{-d_1^2/2}$
:::

With a delta of 0.50 and a gamma of 0.05, a \$1 rise in the stock moves delta to about 0.55, and a \$1 fall to about 0.45.

Gamma is the same for a call and a put with the same strike and expiry, it's always positive for options you own, and it's largest **at the money, close to expiry**. Near expiry, an at-the-money option's delta flips from about 0 to about 1 over a tiny range of stock prices. Gamma tells you how quickly your hedge goes stale, and therefore how often you must re-hedge.

## Vega: volatility

$$\text{Vega} = \frac{\partial V}{\partial \sigma} = S e^{-qT} N'(d_1)\sqrt T$$

Vega is the change in value when volatility changes. It's usually quoted per **volatility point**, one percentage point of volatility (from 20% to 21%, say), so divide the formula by 100. Vega is largest for at-the-money options with long expiries. Options you own are **long vega**: they gain when implied volatility rises.

For example, the 1-year at-the-money call from the Black–Scholes worked example ($S = 100$, $\sigma = 20\%$, $d_1 = 0.35$) has $N'(0.35) \approx 0.375$, so its vega is $100 \times 0.375 \times 1 \approx 37.5$, or about 0.38 per volatility point. If implied volatility rises from 20% to 21%, the call gains about 38 cents.

## Theta: time decay

$$\Theta = \frac{\partial V}{\partial t}$$

Theta is the change in value as time passes, with everything else fixed. Options you own usually lose value as expiry approaches: they have negative theta. For at-the-money options the decay speeds up near expiry. Theta is usually quoted per day: divide the yearly figure by 365.

The same example call has a theta of about −6.4 a year: it loses about 1.8 cents a day if nothing else changes.

## Rho: rates

$\rho = \partial V/\partial r$, the change in value when the interest rate moves. Calls have positive rho and puts negative (from *The Black–Scholes Formula*: a higher rate lowers today's value of the strike). Rho is usually the least important Greek for short-dated stock options, but it's central for long-dated options and interest-rate products.

The widget below plots gamma against the stock price for a 30-day option. Shorten the expiry and watch the peak at the strike grow taller and narrower; then switch to vega and see the opposite.

:::widget black-scholes
{"metric": "gamma", "days": 30}
:::

## The gamma–theta trade-off

Write the Black–Scholes PDE in terms of the Greeks (with $q = 0$):

$$\Theta + \tfrac12\sigma^2 S^2\,\Gamma + rS\,\Delta - rV = 0$$

For a delta-hedged position, with a small interest rate, the last two terms almost vanish, leaving

$$\Theta \approx -\tfrac12\sigma^2 S^2\,\Gamma$$

So gamma and theta are two sides of the same coin. A hedged long option earns $\tfrac12\Gamma(\Delta S)^2$ from each move in the stock, and pays $\Theta$ for the passing time. Where's the break-even? Set $\tfrac12\Gamma(\Delta S)^2 = \tfrac12\sigma^2S^2\Gamma\,dt$: the moves pay for the decay exactly when $|\Delta S| = \sigma S\sqrt{dt}$, a one-standard-deviation move at the implied volatility. For a \$100 stock priced at 20% volatility, that's $100 \times 0.2 \times \sqrt{1/252} \approx 1.26$ dollars a day.

:::callout key Key idea
**Long gamma means paying theta; short gamma means collecting theta.** A delta-hedged long option makes money when the stock moves a lot (gamma profits) and bleeds when it sits still (theta). Whether you win depends on whether *realized* volatility exceeds the *implied* volatility you paid.
:::

## Explaining the P&L

Over a short interval, a position's profit or loss is approximately a Taylor expansion in the Greeks:

$$dV \approx \Delta\,dS + \tfrac12\Gamma\,(dS)^2 + \Theta\,dt + \text{Vega}\,d\sigma$$

:::symbols
**In words:** the day's P&L is the direction effect, plus the curvature effect, plus time decay, plus the volatility effect.
$dS$ — the stock's move
$dt$ — the time that passed
$d\sigma$ — the change in implied volatility
:::

:::callout example Worked example: a day's P&L
A book has delta 20, gamma 2, theta −5 per day and vega 30 per volatility point. Today the stock rises \$2 and implied volatility rises 0.5 points.
1. Delta: $20 \times 2 = 40$.
2. Gamma: $\tfrac12 \times 2 \times 2^2 = 4$.
3. Theta: $-5$.
4. Vega: $30 \times 0.5 = 15$.

Total: about **+54**.
:::

Risk managers break every day's P&L into exactly these pieces. This **P&L attribution** checks that the desk's risk is what everyone thinks it is: a big unexplained remainder points to a wrong model, wrong data or a risk nobody is tracking.

## Second-order Greeks

Traders also watch Greeks of the Greeks:
- **Vanna**, $\partial \Delta/\partial \sigma$: how delta changes when volatility moves.
- **Volga** (or vomma), $\partial\,\text{Vega}/\partial\sigma$: how vega changes when volatility moves.
- **Charm**, $\partial \Delta/\partial t$: how delta drifts as time passes.

They matter when volatility and the stock price move together, which is most of the time: stock volatility usually jumps when prices fall.

:::callout interview Interview insight
"You're long an at-the-money straddle, delta-hedged. What's your P&L if the stock doesn't move?" — You lose theta. "If it moves 3 standard deviations?" — You make gamma P&L $\approx \tfrac12\Gamma(\Delta S)^2$, likely more than a day's theta.
:::

:::callout key Key takeaways
- Delta: value change per \$1 in the stock, and the hedge ratio. Gamma: how fast delta changes, largest at the money near expiry.
- Vega: sensitivity to volatility, largest at the money for long expiries. Theta: time decay. Rho: sensitivity to rates.
- For a hedged position, $\Theta \approx -\tfrac12\sigma^2S^2\Gamma$: long gamma pays theta. It wins if the stock moves more than implied volatility predicted.
- Daily P&L ≈ $\Delta\,dS + \tfrac12\Gamma(dS)^2 + \Theta\,dt + \text{Vega}\,d\sigma$.
:::

:::quiz
Q: You are short 100 calls (each on 1 share) with delta 0.45. How many shares should you hold to be delta-neutral?
= 45 ~ 0
H: Short 100 calls with delta 0.45 each behaves like being short $100 \times 0.45$ shares. What share position cancels that?
E: Short calls have delta $-45$ in total; buy 45 shares to offset.

Q: Where is gamma largest?
+ At the money, close to expiry
- Deep in the money, far from expiry
- Deep out of the money, close to expiry
- It is the same everywhere
H: Gamma measures how fast delta changes. Where does delta jump most sharply from about 0 to about 1: near the strike or far from it, and early or late?
E: Delta flips from 0 to 1 most sharply near the strike just before expiry.

Q: A position has delta 0, gamma 0.04 and theta −0.08 per day. If the stock moves \$3 today, what is the approximate P&L?
= 0.5*0.04*9 - 0.08
H: For a delta-neutral position, P&L $\approx \tfrac12\,\Gamma\,(\Delta S)^2 + \Theta$ for one day, with $\Delta S = 3$.
E: $\tfrac12 \times 0.04 \times 3^2 - 0.08 = 0.18 - 0.08 = 0.10$.

Q: Which Greek is identical for a European call and put with the same strike and expiry? (Select all that apply.)
+ Gamma
+ Vega
- Delta
- Rho
H: Parity says $C - P = S e^{-qT} - K e^{-rT}$. Differentiate both sides: which Greeks of $C - P$ come out as zero?
E: Parity says $C - P = Se^{-qT} - Ke^{-rT}$, which is linear in $S$ and doesn't depend on $\sigma$ — so second derivatives in $S$ and derivatives in $\sigma$ match. Delta differs by $e^{-qT}$; rho differs too.

Q: A trader is long gamma and delta-hedged. They profit when…
+ Realized volatility exceeds the implied volatility they paid
- The stock stays perfectly still
- Implied volatility falls
- Interest rates fall
H: A long-gamma hedged position earns $\tfrac12\Gamma(\Delta S)^2$ from moves and pays theta for time. Theta was set by the implied volatility. When do the moves pay for more than the theta?
E: Gamma profits $\tfrac12\Gamma(dS)^2$ outweigh theta when actual moves are larger than implied.

Q: An option has vega 0.25 per vol point. Implied volatility rises from 20% to 23%. Approximate value change?
= 0.75
H: Vega is the value change per vol point. How many vol points did implied volatility rise?
E: $0.25 \times 3 = 0.75$.
:::
