---
id: put-call-parity
title: Put–Call Parity & Price Bounds
summary: The model-free relationships every option price must satisfy — and the arbitrages when they don't.
minutes: 18
xp: 60
tags: options, arbitrage, put-call parity
---

Before any model, no-arbitrage alone pins down a surprising amount about option prices. These relationships hold whatever the stock does — and violations are free money.

## Put–call parity

Consider two portfolios for a non-dividend stock with European options of the same strike $K$ and expiry $T$:

- **A:** one call plus a zero-coupon bond paying $K$ at $T$ (worth $Ke^{-rT}$ today).
- **B:** one put plus one share.

At expiry, A pays $\max(S_T - K, 0) + K = \max(S_T, K)$, and B pays $\max(K - S_T, 0) + S_T = \max(S_T, K)$. Identical payoffs in every state must have identical prices today:

$$C - P = S_0 - K e^{-rT}.$$

With a continuous dividend yield $q$: $C - P = S_0e^{-qT} - Ke^{-rT}$.

:::callout key Key idea
Put–call parity is model-free: it doesn't care about volatility, distributions or Black–Scholes. Any model that violates it is wrong, and any market prices that violate it (beyond costs) are an arbitrage.
:::

## Synthetic positions

Rearranging parity creates any instrument from the others:

- **Synthetic long stock:** long call + short put + bond: $S = C - P + Ke^{-rT}$.
- **Synthetic put:** long call + short stock + bond.
- **Conversion / reversal:** traders lock in parity mispricings by combining stock, calls and puts.

Try making a synthetic long in the strategy builder — the payoff is a straight line, just like the stock.

## Arbitrage bounds

Without any model, a European call on a non-dividend stock must satisfy
$$\max(S_0 - Ke^{-rT}, 0) \;\le\; C \;\le\; S_0,$$
and a European put
$$\max(Ke^{-rT} - S_0, 0) \;\le\; P \;\le\; Ke^{-rT}.$$

Other model-free facts:

- **Monotonicity:** calls get cheaper as $K$ rises; puts get dearer.
- **Convexity in strike:** $C(K)$ is convex. If a butterfly made of $K_1, K_2, K_3$ calls costs less than zero, it's an arbitrage — the butterfly payoff is never negative.
- **Calendar:** for American options (or Europeans on non-dividend stocks), longer expiry is worth at least as much.

## Early exercise of American options

**Never exercise an American call on a non-dividend stock early.** Its value is at least $S - Ke^{-r(T - t)} > S - K$, which beats exercising now. Exercising throws away the time value and the interest on $K$. So American and European calls on non-dividend stocks are worth the same.

American **puts**, however, can be worth exercising early when deep in the money: receiving $K$ now and earning interest on it can beat waiting. Dividends can make early exercise of calls optimal just before an ex-dividend date.

:::callout interview Interview insight
"Would you ever exercise an American call early?" is a classic. The full answer: not on a non-dividend-paying stock (time value + interest), but possibly just before a large dividend, when the dividend exceeds the remaining time value.
:::

:::quiz
Q: $S_0 = 100$, $K = 100$, $r = 5\%$, $T = 1$ and the call costs \$10.45. What must the European put cost? (2 decimals)
= 10.45 - 100 + 100*e^(-0.05) ~ 0.01
E: $P = C - S_0 + Ke^{-rT} = 10.45 - 100 + 95.12 = 5.57$.

Q: A 1-year European call with $K = 80$ on a \$100 non-dividend stock ($r = 5\%$) trades at \$20. Is there an arbitrage?
+ Yes — it is below the lower bound $S_0 - Ke^{-rT} \approx 23.90$
- No — it is above intrinsic value
- Only if volatility is high
E: The lower bound is $100 - 80e^{-0.05} = 100 - 76.10 = 23.90$. Buy the call, short the stock, lend $Ke^{-rT}$ and lock in profit.

Q: Which combination replicates a long stock position (non-dividend, European options, same $K$ and $T$)?
+ Long call, short put, long bond paying $K$
- Long call, long put
- Short call, long put, long bond
- Long put, short bond
E: Parity: $S = C - P + Ke^{-rT}$.

Q: When can early exercise of an American **call** be optimal?
- Never, under any circumstances
- Whenever the call is in the money
+ Just before a large dividend payment
- Only when volatility is zero
E: Without dividends it is never optimal; a large upcoming dividend can make it worthwhile to own the stock before it goes ex-dividend.

Q: Calls with strikes 90, 100, 110 cost 14, 8 and 1. What does the 90/100/110 butterfly (long 90, short 2×100, long 110) cost?
= -1 ~ 0
E: $14 - 2(8) + 1 = -1$: you'd be *paid* \$1 to receive a never-negative payoff — an arbitrage that violates convexity in strike.
:::
