---
id: put-call-parity
title: Put–Call Parity & Price Bounds
summary: The model-free relationships every option price must satisfy — and the arbitrages when they don't.
minutes: 26
xp: 60
tags: options, arbitrage, put-call parity
requires: options-basics
---

To price an option exactly you need a model of how the stock moves: that's what Black–Scholes is for. But even *before* any model, the no-arbitrage idea from *Forwards, Futures & No-Arbitrage* pins down a surprising amount. The relationships in this lesson hold whatever the stock does. Every sensible model must respect them, and market prices that break them are free money.

## Put–call parity

Take a stock that pays no dividends, and European options on it with the same strike $K$ and expiry $T$. Compare two portfolios:

- **Portfolio A:** one call, plus a **zero-coupon bond** that pays $K$ at time $T$ (from *Bonds 101*; it costs $Ke^{-rT}$ today).
- **Portfolio B:** one put, plus one share.

Look at what each pays at expiry, in both possible situations:

| | If the stock ends below $K$ | If the stock ends at or above $K$ |
|---|---|---|
| A: the call | 0 | $S_T - K$ |
| A: the bond | $K$ | $K$ |
| **A in total** | $K$ | $S_T$ |
| B: the put | $K - S_T$ | 0 |
| B: the share | $S_T$ | $S_T$ |
| **B in total** | $K$ | $S_T$ |

The two portfolios pay exactly the same in every situation. So they must cost the same today: if one were cheaper, you could buy it, sell the other, and pocket the difference with no risk. That gives **put–call parity**:

$$C - P = S_0 - K e^{-rT}$$

:::symbols
**In words:** a call minus a put (same strike and expiry) is worth the same as the stock minus the present value of the strike.
$C$, $P$ — today's prices of the European call and put
$S_0$ — today's stock price
$Ke^{-rT}$ — the present value of the strike: what the zero-coupon bond costs today
:::

For example, with the stock at 50, strike 50, $r = 4\%$, six months to expiry and the call at \$3.50, the put must cost $P = C - S_0 + Ke^{-rT} = 3.50 - 50 + 50e^{-0.02} \approx 3.50 - 50 + 49.01 = 2.51$ dollars.

If the stock pays a continuous dividend yield $q$, the share in portfolio B is worth less to hold, and parity becomes $C - P = S_0e^{-qT} - Ke^{-rT}$.

:::callout key Key idea
Put–call parity is model-free: it doesn't care about volatility, distributions or Black–Scholes. Any model that violates it is wrong, and any market prices that violate it (beyond costs) are an arbitrage.
:::

## Synthetic positions

Rearranging parity lets you build any one of the four pieces (call, put, stock, bond) from the other three. These are **synthetic** positions:

- **Synthetic long stock:** $S = C - P + Ke^{-rT}$: buy a call, sell a put, buy the bond. Check: whatever happens, the call-minus-put pays $S_T - K$ (above the strike the call pays it; below, the short put costs you $K - S_T$), and the bond adds $K$, leaving exactly $S_T$.
- **Synthetic put:** $P = C - S + Ke^{-rT}$: buy a call, short the stock, buy the bond.
- **Conversions and reversals** are the trades professionals use to lock in a parity mispricing: for example, own the stock, buy a put and sell a call. That combination pays exactly $K$ at expiry, whatever happens, so it must cost $Ke^{-rT}$.

In the Option Strategy Builder lab, try making a synthetic long stock: its payoff is a straight line, just like the stock's.

## Arbitrage bounds

Without any model, a European call on a stock with no dividends must satisfy

$$\max(S_0 - Ke^{-rT}, 0) \;\le\; C \;\le\; S_0$$

Each piece has a simple reason:
- **$C \le S_0$:** owning the share is always at least as good as the right to buy it for $K$.
- **$C \ge 0$:** you can always walk away from an option, so it can't be worth less than nothing.
- **$C \ge S_0 - Ke^{-rT}$:** a call plus the bond pays $\max(S_T, K)$, which is never less than the share's $S_T$. So the call and the bond together must cost at least as much as the share.

:::callout example Worked example: a call that's too cheap
A stock trades at \$60, the 1-year call with strike 50 costs \$11, and $r = 4\%$.
1. Lower bound: $60 - 50e^{-0.04} \approx 60 - 48.04 = 11.96$. The call at \$11 is below it.
2. Trade: buy the call ($-11$), short-sell the stock ($+60$), and lend \$48.04 so it grows to \$50 in a year. That leaves **\$0.96** in your pocket today.
3. In a year, if the stock is above 50: use the bond's \$50 to exercise the call, and return the share you borrowed. Net: 0.
4. If the stock is below 50: buy a share for less than \$50 with the bond's \$50, return it, and keep the change.

You're paid \$0.96 today and can never lose: an arbitrage.
:::

A European put must satisfy

$$\max(Ke^{-rT} - S_0, 0) \;\le\; P \;\le\; Ke^{-rT}$$

for the mirror-image reasons: a put can never pay more than $K$.

More model-free facts:
- **Monotonicity:** calls get cheaper as the strike rises; puts get more expensive.
- **Convexity in strike:** call prices, plotted against the strike, curve upwards. Equivalently, a butterfly (buy $K_1$, sell two $K_2$, buy $K_3$, equally spaced) can never cost less than zero, because its payoff is never negative. With calls at 95, 100 and 105 costing 9, 6 and 4, the butterfly costs $9 - 2 \times 6 + 4 = 1$: fine.
- **Calendar:** for American options (or European options on stocks without dividends), a longer expiry is worth at least as much as a shorter one.

## Early exercise of American options

**Never exercise an American call on a stock without dividends early.** Exercising now gives you $S - K$. But the call is worth at least $S - Ke^{-r(T - t)}$ (the lower bound above, with $T - t$ years left), which is *more* than $S - K$, because paying $K$ later costs less than paying it now. Exercising early throws away both the time value and the interest on $K$. If you think the stock will fall, sell the call instead: someone will pay you more than $S - K$ for it. So American and European calls on such stocks are worth the same.

American **puts** are different. Deep in the money, it can pay to exercise early: receiving $K$ now and earning interest on it can beat waiting. In the extreme, if the company is nearly worthless, exercising gives you almost $K$ today, while waiting can at best give you $K$ later.

Dividends change the call answer too. On the **ex-dividend date**, from which new buyers no longer receive the upcoming dividend, the share price typically drops by about the dividend. Exercising a call just before that date, to own the share and collect the dividend, can be worth it.

:::callout interview Interview insight
"Would you ever exercise an American call early?" is a classic. The full answer: not on a non-dividend-paying stock (time value + interest), but possibly just before a large dividend, when the dividend exceeds the remaining time value.
:::

:::reveal Going deeper: parity in practice
For American options, parity becomes a pair of inequalities. For a stock without dividends:
$$S_0 - K \;\le\; C - P \;\le\; S_0 - Ke^{-rT}.$$
Practitioners also run parity backwards. Since $C - P = e^{-rT}(F - K)$, where $F$ is the forward price, the prices of a call and a put at the same strike reveal the market's **implied forward**: $F = K + e^{rT}(C - P)$. Comparing it with $S_0e^{rT}$ shows the dividends the market expects, and the cost of borrowing the stock to short it. Option desks watch these implied quantities closely.
:::

:::callout key Key takeaways
- Put–call parity: $C - P = S_0 - Ke^{-rT}$ (or $S_0e^{-qT} - Ke^{-rT}$ with dividends). It's model-free.
- Rearranging it builds synthetic stock, calls and puts from the other pieces.
- Bounds: $\max(S_0 - Ke^{-rT}, 0) \le C \le S_0$ and $\max(Ke^{-rT} - S_0, 0) \le P \le Ke^{-rT}$. Prices outside them are arbitrages.
- Call prices fall and curve upwards as the strike rises; butterflies can't cost less than zero.
- Never exercise an American call early without dividends; deep in-the-money American puts can be worth exercising early.
:::

:::quiz
Q: $S_0 = 100$, $K = 100$, $r = 5\%$, $T = 1$ and the call costs \$10.45. What must the European put cost? (2 decimals)
= 10.45 - 100 + 100*e^(-0.05) ~ 0.01
H: Put–call parity: $C - P = S_0 - K e^{-rT}$. Rearrange for $P$.
E: $P = C - S_0 + Ke^{-rT} = 10.45 - 100 + 95.12 = 5.57$.

Q: A 1-year European call with $K = 80$ on a \$100 non-dividend stock ($r = 5\%$) trades at \$20. Is there an arbitrage?
+ Yes — it is below the lower bound $S_0 - Ke^{-rT} \approx 23.90$
- No — it is above intrinsic value
- Only if volatility is high
H: A European call on a stock with no dividends can never be worth less than $S_0 - K e^{-rT}$. Compute that bound and compare it with \$20.
E: The lower bound is $100 - 80e^{-0.05} = 100 - 76.10 = 23.90$. Buy the call, short the stock, lend $Ke^{-rT}$ and lock in profit.

Q: Which combination replicates a long stock position (non-dividend, European options, same $K$ and $T$)?
+ Long call, short put, long bond paying $K$
- Long call, long put
- Short call, long put, long bond
- Long put, short bond
H: Rearrange put–call parity, $C - P = S - K e^{-rT}$, so that $S$ is alone on one side.
E: Parity: $S = C - P + Ke^{-rT}$.

Q: When can early exercise of an American **call** be optimal?
- Never, under any circumstances
- Whenever the call is in the money
+ Just before a large dividend payment
- Only when volatility is zero
H: Exercising a call early gives up its time value and pays the strike sooner. What does owning the stock give you that owning the call doesn't?
E: Without dividends it is never optimal; a large upcoming dividend can make it worthwhile to own the stock before it goes ex-dividend.

Q: Calls with strikes 90, 100, 110 cost 14, 8 and 1. What does the 90/100/110 butterfly (long 90, short 2×100, long 110) cost?
= -1 ~ 0
H: Add up the cost: buy the 90 call, sell two 100 calls, buy the 110 call. Then ask whether a butterfly's payoff can ever be negative.
E: $14 - 2(8) + 1 = -1$: you'd be *paid* \$1 to receive a never-negative payoff — an arbitrage that violates convexity in strike.
:::
