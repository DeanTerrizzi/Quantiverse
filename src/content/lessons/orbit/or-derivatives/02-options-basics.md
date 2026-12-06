---
id: options-basics
title: Options & Payoffs
summary: Calls, puts, moneyness and the classic strategies — straddles, spreads, butterflies and more.
minutes: 28
xp: 60
tags: options, derivatives, payoffs
requires: forwards-futures
---

A forward *obliges* you to trade. An **option** gives you the *right*, but not the obligation, to trade at a price fixed today.

Think of a voucher that lets you buy a TV for \$500 any time this month. If the TV's price rises to \$600, you use the voucher and save \$100. If it drops to \$400, you throw the voucher away and pay \$400. You can only gain from holding it, so it must cost something to get. Options are the core product of derivatives desks, and a favourite topic in trading interviews.

## Calls and puts

There are two basic kinds:
- A **call** gives the right to **buy** the underlying asset at a fixed price, the **strike** $K$, at expiry $T$.
- A **put** gives the right to **sell** it at the strike.

At expiry, you exercise an option only if it pays. So the payoffs are:

$$\text{call: } \max(S_T - K, 0), \qquad \text{put: } \max(K - S_T, 0)$$

:::symbols
**In words:** a call pays how far the price ends above the strike; a put pays how far it ends below. Neither ever pays less than zero, because you'd simply not exercise.
$S_T$ — the asset's price at expiry
$K$ — the strike price
$\max(a, b)$ — the larger of $a$ and $b$
:::

The buyer pays the seller a price for the option up front, called the **premium**. Your **profit** is the payoff minus the premium.

:::callout example Worked example: a call and a put
**A call** with strike 100 costs \$5.
- If the stock ends at 112, the call pays $112 - 100 = 12$: a profit of $12 - 5 = 7$.
- If it ends at 95, the call pays nothing: you lose the \$5 premium, and no more.
- You break even at $100 + 5 = 105$.

**A put** with strike 80 costs \$2. If the stock ends at 74, the put pays $80 - 74 = 6$: a profit of 4. It breaks even at $80 - 2 = 78$.
:::

**European** options can only be exercised at expiry. **American** options can be exercised at any time up to expiry.

You can also *sell* (or **write**) an option: that's a **short** position. You collect the premium, but must pay out whatever the option pays.

| Position | Payoff at expiry | Most you can gain | Most you can lose |
|---|---|---|---|
| Long call | $\max(S_T - K, 0)$ | Unlimited | The premium |
| Long put | $\max(K - S_T, 0)$ | $K$ minus the premium | The premium |
| Short call | $-\max(S_T - K, 0)$ | The premium | Unlimited |
| Short put | $-\max(K - S_T, 0)$ | The premium | $K$ minus the premium |

## Moneyness and value

**Moneyness** describes where the price is relative to the strike:
- **In the money** (ITM): exercising right now would pay. A call is in the money when $S > K$; a put when $S < K$.
- **At the money** (ATM): the price is about equal to the strike.
- **Out of the money** (OTM): exercising now would pay nothing.

An option's price splits into two parts:
- **Intrinsic value**: what you'd get by exercising right now, $\max(S - K, 0)$ for a call.
- **Time value**: everything else. It's the value of the chance that things improve before expiry.

For example, with the stock at 105, a call with strike 100 costing \$8 has intrinsic value 5 and time value 3. Time value is largest at the money, where the outcome is most uncertain, and it shrinks to zero as expiry approaches. This shrinking is called **time decay**.

## Why volatility makes options more valuable

An option's payoff is lopsided, or **convex**: you keep the upside, but your loss is capped at the premium. So bigger swings help you.

:::callout example Worked example: calm stock vs. wild stock
Two stocks both trade at 100. Take a call with strike 100 on each.
1. The calm stock ends at 95 or 105, each with probability ½. The call pays 0 or 5: an average of **2.5**.
2. The wild stock ends at 80 or 120, each with probability ½. The call pays 0 or 20: an average of **10**.

Both stocks have the same average final price, 100. But the bigger downside costs the call holder nothing extra, since the payoff can't go below 0, while the bigger upside pays in full. The call on the wild stock is worth four times as much.
:::

The same holds for puts. That's why option prices rise with volatility, and why options are the main instrument for trading volatility itself.

## Building strategies

Combining options, and the stock itself, lets you shape almost any payoff:

| Strategy | How it's built | The view it expresses |
|---|---|---|
| **Covered call** | own the stock, sell a call | flat or slightly up: earn the premium, give up gains above the strike |
| **Protective put** | own the stock, buy a put | insurance against a crash |
| **Bull call spread** | buy a call at $K_1$, sell a call at a higher $K_2$ | up, cheaply: the sold call pays for part of the bet, but caps the profit |
| **Straddle** | buy a call and a put at the same strike | a big move either way: a bet on volatility |
| **Strangle** | buy an OTM put and an OTM call | like a straddle, cheaper, but needs a bigger move |
| **Butterfly** | buy $K_1$, sell two at $K_2$, buy $K_3$ | the price ends near the middle strike $K_2$ |
| **Iron condor** | sell an OTM strangle, buy options further out as protection | the price stays in a range: collect the premium |

For example, a straddle at strike 100 that costs \$8 in total pays $|S_T - 100|$ at expiry (the distance from 100, in either direction). It makes money only if the stock ends below 92 or above 108. A butterfly with calls at 90, 100 and 110 pays its maximum, 10, if the stock ends exactly at 100, and nothing below 90 or above 110.

Build these yourself. Load a preset, then change the strikes and see how the profit-and-loss shape moves:

:::widget payoff-builder
{"preset": "straddle"}
:::

:::callout interview Interview insight
"Draw the payoff of a butterfly" or "how would you bet that a stock won't move much?" are classic questions. Describe the shape, the break-evens, and the maximum profit and loss — and mention what implied volatility is doing to your position.
:::

## Options as insurance and leverage

A put is **insurance**: you pay a premium to cap your losses, just like insuring a house.

A call is **leverage**: for a small premium you get the upside of an expensive asset. Say a stock trades at \$100 and a call with strike 100 costs \$5. If the stock rises 10% to \$110, the stock holder makes 10%. The call pays 10 on a \$5 outlay: a profit of \$5, or **+100%**. But if the stock stays at \$100 or falls, the call holder loses **100%** of the premium.

Both views matter when the next lessons price options by **replication**: building the same payoff out of the stock and borrowing.

:::reveal Going deeper: option prices reveal the market's probabilities
Calls and puts are building blocks: any payoff that depends only on $S_T$ can be assembled from them. Take a very narrow butterfly around a strike $K$: it pays out only if the stock ends almost exactly at $K$. Its price is therefore (the discounted) chance the market assigns to the stock ending there.

Shrinking the butterfly to zero width gives the **Breeden–Litzenberger** formula: the market's implied probability density of $S_T$ is
$$q(K) = e^{rT}\,\frac{\partial^2 C}{\partial K^2},$$
the second derivative of call prices with respect to the strike. So a full set of option prices tells you the probabilities the market is pricing in, under the "risk-neutral" measure you'll meet soon. *The Volatility Surface & Stochastic Volatility* builds on this idea.
:::

:::callout key Key takeaways
- A call pays $\max(S_T - K, 0)$; a put pays $\max(K - S_T, 0)$. Profit is the payoff minus the premium.
- Buyers can lose at most the premium; sellers collect it, and a short call's loss is unlimited.
- Price = intrinsic value + time value. Time value is largest at the money and decays to zero at expiry.
- Convex payoffs make options more valuable when volatility is higher.
- Combinations (spreads, straddles, strangles, butterflies, condors) express views on direction and volatility.
:::

:::quiz
Q: A call with strike 50 expires with the stock at 58. What is the payoff?
= 8 ~ 0
H: A call pays $\max(S_T - K, 0)$ at expiry.
E: $\max(58 - 50, 0) = 8$.

Q: You buy a put with strike 100 for a premium of \$4. At expiry the stock is at 93. What is your profit?
= 3 ~ 0
H: First the payoff: a put pays $\max(K - S_T, 0)$. Then subtract the \$4 you paid for it.
E: Payoff $= 100 - 93 = 7$; profit $= 7 - 4 = 3$.

Q: A long straddle at strike 100 costs \$10 in total. Between which stock prices at expiry does it lose money?
- Below 90 or above 110
+ Between 90 and 110
- Between 95 and 105
- It never loses money
H: A straddle pays $|S_T - 100|$ at expiry. It loses money wherever that payoff is less than the \$10 it cost.
E: The payoff $|S_T - 100|$ must exceed the \$10 cost to profit, so it loses when $90 < S_T < 110$.

Q: Which position has unlimited potential loss?
- Long put
- Long call
+ Short call
- Bull call spread
H: Ask how high the stock can go. For which position does a higher price keep costing you more, with no limit?
E: If the stock rises without limit, a short call's loss $S_T - K$ is unbounded.

Q: All else equal, how does an increase in volatility affect the price of a European put?
+ It increases
- It decreases
- No effect
H: An option's payoff is lopsided: big moves in your favour pay a lot, and big moves against you cost no more than the premium. Does more volatility help or hurt such a payoff?
E: Like calls, puts have convex payoffs, so higher volatility increases their value.

Q: A stock is at \$100 and a 100-strike call costs \$6. Its intrinsic value and time value are…
+ 0 and 6
- 6 and 0
- 3 and 3
- 100 and 6
H: Intrinsic value is what the option would pay if exercised right now: $\max(S - K, 0)$. Time value is the rest of the price.
E: At the money the intrinsic value is $\max(100 - 100, 0) = 0$; all \$6 is time value.
:::
