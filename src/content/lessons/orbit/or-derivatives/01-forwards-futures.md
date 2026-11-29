---
id: forwards-futures
title: Forwards, Futures & No-Arbitrage
summary: The simplest derivatives, priced by the most powerful idea in finance — no free lunch.
minutes: 18
xp: 55
tags: derivatives, arbitrage, forwards
---

A **derivative** is a contract whose value derives from something else — a stock, an index, an interest rate, a barrel of oil. The simplest derivatives are forwards and futures, and pricing them teaches the idea that runs through all of derivatives theory: **no arbitrage**.

## Forward contracts

A **forward** is an agreement today to buy (long) or sell (short) an asset at a fixed price $K$ on a future date $T$. No money changes hands today. At expiry the long side gains
$$\text{payoff} = S_T - K.$$

Farmers sell wheat forward to lock in a price; airlines buy fuel forward to fix costs; funds use forwards to hedge currencies.

## Arbitrage

An **arbitrage** is a strategy that costs nothing (or less than nothing) today, never loses money, and sometimes makes money — a free lunch. In liquid markets arbitrage opportunities are tiny and short-lived, so we price derivatives by assuming they don't exist.

## The forward price

What delivery price $F$ makes a forward worth zero today? Consider a stock paying no dividends, with continuously compounded rate $r$.

**Cash-and-carry:** borrow $S_0$, buy the stock, and enter a short forward at $F$. At $T$, deliver the stock for $F$ and repay $S_0e^{rT}$. Profit: $F - S_0e^{rT}$, with no risk and no initial outlay. If $F > S_0 e^{rT}$ this is free money. The reverse trade works if $F < S_0e^{rT}$. Therefore
$$F_0 = S_0\,e^{rT}.$$

:::callout key Key idea
The forward price is **not** a forecast of the future price. It is pinned by the cost of carrying the asset — what it costs to replicate the forward today. Your opinion about where the stock is going doesn't enter.
:::

## Cost of carry

Adjust for income and storage:

- continuous dividend yield $q$: $F_0 = S_0 e^{(r - q)T}$;
- currency with foreign rate $r_f$: $F_0 = S_0 e^{(r - r_f)T}$ (**covered interest parity**);
- storage cost $u$: $F_0 = S_0 e^{(r + u)T}$; convenience yield $y$ reduces it.

When $F_0 > S_0$ the market is in **contango**; when $F_0 < S_0$ it is in **backwardation** (common for commodities in short supply).

## Futures vs. forwards

**Futures** are standardised forwards traded on exchanges with a clearing house. Gains and losses are settled daily (**marking to market**) through margin accounts, which almost eliminates counterparty risk. With deterministic interest rates, futures and forward prices are equal; with random rates they differ slightly by a convexity adjustment.

## Valuing an existing forward

A forward entered earlier at delivery price $K$ is worth, to the long side,
$$f_t = (F_t - K)\,e^{-r(T - t)} = S_t - K e^{-r(T-t)}$$
(no dividends). It's the present value of the difference between today's fair forward price and the locked-in price.

:::callout example Worked example
A stock trades at \$50, $r = 4\%$, no dividends. The 6-month forward price is $50 e^{0.04 \times 0.5} = 51.01$. If a dealer quotes \$52, you would sell the forward at 52, borrow \$50, buy the stock, and lock in $52 - 51.01 = 0.99$ at expiry, risk-free.
:::

:::quiz
Q: A non-dividend stock trades at \$100 and $r = 5\%$ (continuous). What is the 1-year forward price? (2 decimals)
= 100*e^0.05 ~ 0.01
E: $F = 100e^{0.05} \approx 105.13$.

Q: An index trades at 4,000 with dividend yield 2% and $r = 5\%$. What is the 6-month forward price? (2 decimals)
= 4000*e^(0.03*0.5) ~ 0.01
E: $F = 4000e^{(0.05 - 0.02)(0.5)} = 4000e^{0.015} \approx 4060.45$.

Q: The quoted forward price is above $S_0e^{rT}$. Which trade is the arbitrage?
+ Borrow cash, buy the asset, sell the forward
- Short the asset, invest the cash, buy the forward
- Buy the forward and the asset
- There is no arbitrage
E: The forward is overpriced: sell it, and hedge by carrying the asset with borrowed money (cash-and-carry).

Q: What does marking to market mean for futures?
- Prices are set by a market maker
+ Gains and losses are settled daily through margin accounts
- The contract is settled only at expiry
- The futures price equals the spot price every day
E: Daily settlement keeps each side's losses small and collateralised, reducing counterparty risk.

Q: A long forward was entered at $K = 95$. Today $S_t = 100$, $r = 4\%$ and 1 year remains. What is it worth to the long side? (2 decimals)
= 100 - 95*e^(-0.04) ~ 0.01
E: $f = S_t - Ke^{-r(T-t)} = 100 - 95e^{-0.04} \approx 100 - 91.28 = 8.72$.
:::
