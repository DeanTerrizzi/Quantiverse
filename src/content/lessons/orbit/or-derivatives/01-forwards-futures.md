---
id: forwards-futures
title: Forwards, Futures & No-Arbitrage
summary: The simplest derivatives, priced by the most powerful idea in finance — no free lunch.
minutes: 28
xp: 55
tags: derivatives, arbitrage, forwards
requires: time-value-of-money
---

A **derivative** is a contract whose value depends on, or *derives from*, the price of something else: a stock, a stock index, an interest rate, a barrel of oil. That something else is called the **underlying** asset.

The simplest derivatives are forwards and futures. Pricing them teaches the one idea that runs through all of derivatives theory: **no arbitrage**, or "there's no free lunch". Once you've seen how it pins down a forward price, you'll see the same argument price options, swaps and everything else.

## Forward contracts

A **forward** is an agreement made today to buy or sell something on a future date, at a price fixed today. The buyer is said to be **long** the forward; the seller is **short**. Nothing is paid when the deal is agreed; everything happens on the delivery date.

At expiry, the long side pays $K$ for something worth $S_T$, so it gains

$$\text{payoff} = S_T - K$$

:::symbols
**In words:** the long side gains whatever the asset is worth at expiry, minus the price it agreed to pay.
$K$ — the **delivery price** agreed today
$T$ — the expiry date, in years from now
$S_T$ — the asset's market price at expiry
:::

For example, you agree to buy a share in one year for \$105. If the share is worth \$120 by then, you pay \$105 for something worth \$120: a gain of \$15. If it's worth \$90, you still have to pay \$105: a loss of \$15. The short side gains exactly what the long side loses.

Forwards let people lock in prices. Farmers sell their wheat forward to fix the price before harvest; airlines buy fuel forward to fix their costs; investors use currency forwards to protect foreign investments against exchange-rate swings.

## Arbitrage

An **arbitrage** is a trade that costs nothing today, can never lose money, and sometimes makes money: a free lunch. Suppose a share trades for \$100 in New York and the equivalent of \$101 in London. Buy in New York, sell in London at the same moment, and pocket \$1 with no risk (ignoring costs).

Traders hunt for gaps like this with fast computers, so in busy markets they're tiny and vanish within moments. That's why derivatives are priced by assuming arbitrage doesn't exist: the fair price is the one that leaves no free lunch on the table.

## The forward price

What delivery price $F$ makes a forward worth exactly zero today, so that neither side would pay to enter it? Take a stock that pays no dividends, and an interest rate $r$ with continuous compounding, as in *The Time Value of Money*.

Consider this trade, called **cash-and-carry**:

| | Today | At expiry $T$ |
|---|---|---|
| Borrow $S_0$ in cash | $+S_0$ | repay $-S_0 e^{rT}$ |
| Buy one share | $-S_0$ | hand it over to the buyer |
| Sell a forward at $F$ | 0 | receive $+F$ |
| **Total** | **0** | $F - S_0 e^{rT}$ |

It costs nothing today, and the result at expiry is fixed in advance, with no risk at all. If $F$ were above $S_0 e^{rT}$, this would be free money. If $F$ were below it, the reverse trade would be free money: **short-sell** the stock (borrow a share and sell it, to buy back later), invest the cash, and buy the forward. The only price with no free lunch either way is

$$F_0 = S_0\,e^{rT}$$

:::symbols
**In words:** the forward price is today's price, grown at the interest rate until delivery: the cost of buying the asset now with borrowed money and holding it.
$F_0$ — the fair forward price today
$S_0$ — today's price of the asset (the **spot** price)
$r$ — the risk-free interest rate, continuously compounded
:::

:::callout example Worked example
A stock trades at \$50, $r = 4\%$, no dividends. The 6-month forward price is $50 e^{0.04 \times 0.5} = 51.01$. If a dealer quotes \$52, you would sell the forward at 52, borrow \$50, buy the stock, and lock in $52 - 51.01 = 0.99$ at expiry, risk-free.
:::

:::callout key Key idea
The forward price is **not** a forecast of the future price. It's pinned down by the cost of carrying the asset until delivery: what it costs to copy the forward today. Your opinion about where the stock is going doesn't come into it.
:::

## Cost of carry

**Carry** is the cost, or income, of holding the asset until delivery. Financing costs push the forward price up; income from the asset pushes it down:

- a stock index with a continuous **dividend yield** $q$ (dividends as a yearly percentage of the price): $F_0 = S_0 e^{(r - q)T}$;
- a currency, which earns the foreign interest rate $r_f$ while you hold it: $F_0 = S_0 e^{(r - r_f)T}$. This is **covered interest parity**;
- a commodity with **storage costs** $u$ (warehouses, insurance): $F_0 = S_0 e^{(r + u)T}$. A **convenience yield** $y$, the benefit of physically having the commodity on hand (a refinery can't afford to run out of oil), pulls it back down: $F_0 = S_0 e^{(r + u - y)T}$.

For example, a stock index at 5,000 with a 1.5% dividend yield and a 4% interest rate has a one-year forward price of $5{,}000\,e^{0.04 - 0.015} = 5{,}000\,e^{0.025} \approx 5{,}126.58$.

When the forward price is above the spot price, the market is in **contango**. When it's below, the market is in **backwardation**, which is common for commodities in short supply, where the convenience yield is high. *Futures Curves, Carry & Roll Yield* explores these shapes.

## Futures vs. forwards

**Futures** are standardised forwards traded on an exchange. Every trade goes through a **clearing house**, which stands between the two sides and guarantees both. Gains and losses are settled every day, which is called **marking to market**, through **margin accounts**: deposits of collateral that each side keeps with the clearing house.

For example, you buy a futures contract at 100. The next day it settles at 102, and 2 is credited to your margin account. The day after, it settles at 99, and 3 is debited. Your total, $-1$, is the same as a forward would give ($99 - 100$), but it's paid in daily instalments. Because nobody can run up a big unpaid loss, **counterparty risk**, the risk that the other side fails to pay, almost disappears.

When interest rates are known in advance, futures and forward prices are equal. When rates are random they differ slightly. The difference is called the **convexity adjustment**.

:::reveal Going deeper: why random rates separate futures and forwards
Daily settlement means a futures holder receives gains, and pays losses, *early*. That timing matters when the asset's price is correlated with interest rates.

If the price tends to rise when rates rise, a long futures holder's gains arrive just when they can be invested at high rates, and losses arrive when they're cheap to finance. That makes a long futures position slightly better than a long forward, so the futures price ends up a little *above* the forward price. With negative correlation, it's the other way round.

The effect is tiny for stocks, but it matters for interest-rate futures, where prices move directly with rates. You'll compute the adjustment in *Building a SOFR Curve*.
:::

## Valuing an existing forward

Suppose you entered a forward some time ago at delivery price $K$. What is it worth now, at time $t$? A new forward today would have delivery price $F_t$, the fair price now. Your contract differs from a fresh one only by the difference $F_t - K$, received at expiry, so its value today is that difference, discounted:

$$f_t = (F_t - K)\,e^{-r(T - t)} = S_t - K e^{-r(T-t)}$$

:::symbols
**In words:** a long forward is worth the asset, minus today's value of the price you've agreed to pay for it.
$f_t$ — the value of the existing forward to the long side at time $t$
$F_t$ — the fair forward price at time $t$, equal to $S_t e^{r(T-t)}$ without dividends
$T - t$ — the time left until expiry
:::

For example, you agreed to buy a stock at $K = 50$, and now, with 6 months left, the stock is at \$54 and $r = 4\%$. Your forward is worth $54 - 50e^{-0.02} \approx 54 - 49.01 = 4.99$ dollars.

:::callout key Key takeaways
- A forward fixes today the price of a future trade; the long side's payoff is $S_T - K$.
- An arbitrage is a risk-free profit with no outlay; prices are set so that none exists.
- Cash-and-carry pins the forward price: $F_0 = S_0e^{rT}$, adjusted for dividends, foreign interest, storage and convenience yield.
- The forward price reflects the cost of carry, not a forecast.
- Futures are exchange-traded forwards, settled daily through margin accounts.
- An existing forward is worth $S_t - Ke^{-r(T-t)}$ to the long side.
:::

:::quiz
Q: A non-dividend stock trades at \$100 and $r = 5\%$ (continuous). What is the 1-year forward price? (2 decimals)
= 100*e^0.05 ~ 0.01
H: With no dividends, the forward price is $F = S_0 e^{rT}$: the cost of buying the stock today and financing it until delivery.
E: $F = 100e^{0.05} \approx 105.13$.

Q: An index trades at 4,000 with dividend yield 2% and $r = 5\%$. What is the 6-month forward price? (2 decimals)
= 4000*e^(0.03*0.5) ~ 0.01
H: With a dividend yield $q$, $F = S_0 e^{(r - q)T}$. Six months is $T = 0.5$.
E: $F = 4000e^{(0.05 - 0.02)(0.5)} = 4000e^{0.015} \approx 4060.45$.

Q: The quoted forward price is above $S_0e^{rT}$. Which trade is the arbitrage?
+ Borrow cash, buy the asset, sell the forward
- Short the asset, invest the cash, buy the forward
- Buy the forward and the asset
- There is no arbitrage
H: If the forward is too expensive, sell it. To hedge, you need to own the asset at delivery. How can you get it with no money of your own?
E: The forward is overpriced: sell it, and hedge by carrying the asset with borrowed money (cash-and-carry).

Q: What does marking to market mean for futures?
- Prices are set by a market maker
+ Gains and losses are settled daily through margin accounts
- The contract is settled only at expiry
- The futures price equals the spot price every day
H: With futures, gains and losses don't wait until expiry. How often are they settled, and through what account?
E: Daily settlement keeps each side's losses small and collateralised, reducing counterparty risk.

Q: A long forward was entered at $K = 95$. Today $S_t = 100$, $r = 4\%$ and 1 year remains. What is it worth to the long side? (2 decimals)
= 100 - 95*e^(-0.04) ~ 0.01
H: A long forward's value today is $S_t - K e^{-r(T-t)}$: what the asset is worth, minus today's value of the price you agreed to pay.
E: $f = S_t - Ke^{-r(T-t)} = 100 - 95e^{-0.04} \approx 100 - 91.28 = 8.72$.
:::
