---
id: options-basics
title: Options & Payoffs
summary: Calls, puts, moneyness and the classic strategies — straddles, spreads, butterflies and more.
minutes: 20
xp: 60
tags: options, derivatives, payoffs
---

A forward *obliges* you to trade. An **option** gives you the *right* but not the obligation — and rights have value. Options are the core product of derivatives desks and the favourite topic of trading interviews.

## Calls and puts

- A **call** gives the right to **buy** the underlying at the **strike** $K$ on (or before) expiry $T$. Payoff: $\max(S_T - K, 0)$.
- A **put** gives the right to **sell** at $K$. Payoff: $\max(K - S_T, 0)$.

The buyer pays a **premium** up front. **European** options can be exercised only at expiry; **American** options any time before.

| Position | Payoff at expiry | Max gain | Max loss |
|---|---|---|---|
| Long call | $\max(S_T - K, 0)$ | Unlimited | Premium |
| Long put | $\max(K - S_T, 0)$ | $K$ − premium | Premium |
| Short call | $-\max(S_T - K, 0)$ | Premium | Unlimited |
| Short put | $-\max(K - S_T, 0)$ | Premium | $K$ − premium |

## Moneyness and value

- **In the money (ITM):** exercising now would pay (call with $S > K$).
- **At the money (ATM):** $S \approx K$.
- **Out of the money (OTM):** exercising would not pay.

An option's price = **intrinsic value** (what you'd get exercising now) + **time value** (the value of optionality before expiry). Time value is largest at the money and decays to zero at expiry.

## Why options are worth more with more volatility

The payoff is **convex**: you keep the upside but your downside is capped at the premium. More volatility means bigger potential upside with the same capped loss — so option values rise with volatility. This is why options are the main instrument for trading volatility.

## Building strategies

Combining options (and stock) sculpts almost any payoff shape:

- **Covered call:** long stock + short call. Earn premium, cap the upside.
- **Protective put:** long stock + long put. Insurance against a crash.
- **Bull call spread:** long call at $K_1$, short call at $K_2 > K_1$. Cheaper bullish bet with capped profit.
- **Straddle:** long call + long put at the same strike. Profits from a big move either way — a bet on volatility.
- **Strangle:** like a straddle with OTM strikes — cheaper, needs a bigger move.
- **Butterfly:** long $K_1$, short $2\times K_2$, long $K_3$. Bets the price ends near $K_2$.
- **Iron condor:** sell an OTM strangle and buy further-OTM wings. Collects premium if the price stays in a range.

Build them yourself:

:::widget payoff-builder
{"preset": "straddle"}
:::

:::callout interview Interview insight
"Draw the payoff of a butterfly" or "how would you bet that a stock won't move much?" are classic questions. Describe the shape, the break-evens, and the maximum profit and loss — and mention what implied volatility is doing to your position.
:::

## Options as insurance and leverage

A put is insurance: you pay a premium to cap your losses. A call is leverage: for a small premium you get exposure to the upside of an expensive asset. Both views will matter when we price options using replication.

:::quiz
Q: A call with strike 50 expires with the stock at 58. What is the payoff?
= 8 ~ 0
E: $\max(58 - 50, 0) = 8$.

Q: You buy a put with strike 100 for a premium of \$4. At expiry the stock is at 93. What is your profit?
= 3 ~ 0
E: Payoff $= 100 - 93 = 7$; profit $= 7 - 4 = 3$.

Q: A long straddle at strike 100 costs \$10 in total. Between which stock prices at expiry does it lose money?
- Below 90 or above 110
+ Between 90 and 110
- Between 95 and 105
- It never loses money
E: The payoff $|S_T - 100|$ must exceed the \$10 cost to profit, so it loses when $90 < S_T < 110$.

Q: Which position has unlimited potential loss?
- Long put
- Long call
+ Short call
- Bull call spread
E: If the stock rises without limit, a short call's loss $S_T - K$ is unbounded.

Q: All else equal, how does an increase in volatility affect the price of a European put?
+ It increases
- It decreases
- No effect
E: Like calls, puts have convex payoffs, so higher volatility increases their value.

Q: A stock is at \$100 and a 100-strike call costs \$6. Its intrinsic value and time value are…
+ 0 and 6
- 6 and 0
- 3 and 3
- 100 and 6
E: At the money the intrinsic value is $\max(100 - 100, 0) = 0$; all \$6 is time value.
:::
