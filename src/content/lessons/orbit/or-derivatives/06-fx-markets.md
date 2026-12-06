---
id: fx-markets
title: FX Markets — Quotes, Forwards & Carry
summary: How currencies are quoted and traded, with cross rates, forward points, covered interest parity, the carry trade and FX option conventions.
minutes: 32
xp: 75
tags: fx, currencies, interest parity, carry trade, forwards
added: 0.2.0
requires: forwards-futures, binomial-model
---

**Foreign exchange** (FX) means trading one currency for another, and it's the largest market in the world. The Bank for International Settlements, which surveys it every three years, measured average trading of about **\$7.5 trillion a day** in April 2022, and it has grown since. Importers and exporters, tourists, investors buying foreign assets, banks and central banks all trade currencies.

FX desks hire quants for pricing, electronic trading, market making and economic research. Surprisingly, most FX trading isn't about predicting where currencies will go. It's about interest rates, funding and moving risk around, which is what this lesson covers.

## Reading a quote

`EUR/USD = 1.0850` means **one euro costs 1.0850 US dollars**. The first currency (EUR) is the **base** currency; the second (USD) is the **quote** currency. A quote is always the price of one unit of the base currency, in units of the quote currency.

Currencies go by three-letter codes: EUR (euro), USD (US dollar), GBP (British pound), JPY (Japanese yen), CHF (Swiss franc), AUD (Australian dollar). Which one goes first is set by market habit, not logic: EUR/USD, GBP/USD and AUD/USD put the dollar second, while USD/JPY and USD/CHF put it first.

- A **pip** is the fourth decimal place (0.0001), or the second for yen pairs (0.01). If EUR/USD moves from 1.0850 to 1.0862, that's 12 pips. On a trade of €1,000,000, each pip is worth \$100.
- A quote of `1.0849 / 1.0851` shows the **bid** and **ask**: you can sell euros at 1.0849 or buy them at 1.0851. The 2-pip spread is what you pay to trade immediately.

## Cross rates and triangular arbitrage

Most currencies trade most actively against the dollar. A **cross rate**, between two currencies neither of which is the dollar, can be worked out through it. If GBP/USD is 1.25 (dollars per pound) and USD/JPY is 150 (yen per dollar), then

$$\begin{aligned} \text{GBP/JPY} &= \text{GBP/USD} \times \text{USD/JPY} \\ &= 1.25 \times 150 = 187.50. \end{aligned}$$

The units work like fractions: dollars per pound times yen per dollar gives yen per pound, with the dollars cancelling.

:::callout example Worked example: triangular arbitrage
A dealer quotes GBP/JPY at 188.00 instead of 187.50. Start with £1,000,000:
1. Sell the pounds for yen at 188: ¥188,000,000.
2. Sell the yen for dollars at 150 yen per dollar: \$1,253,333.
3. Sell the dollars for pounds at \$1.25 per pound: £1,002,667.

You've made about £2,667 with no risk (before costs), just by going round the triangle.
:::

This is **triangular arbitrage**. In practice, electronic trading engines keep cross rates consistent to within a fraction of a pip, and such gaps last microseconds.

## Forwards and covered interest parity

An **FX forward** locks in today an exchange rate for a future date. Its fair price comes from comparing two riskless ways to end up with money in the quote currency at time $T$, starting from one unit of the base currency:
1. **Keep it in the base currency** and earn the base interest rate, giving $e^{r_{\text{base}}T}$ units, then convert at the forward rate $F$ agreed today: $F\,e^{r_{\text{base}}T}$.
2. **Convert now** at the spot rate $S$, and earn the quote currency's interest rate: $S\,e^{r_{\text{quote}}T}$.

Both routes are riskless, so they must give the same amount, or there's an arbitrage. Setting them equal gives **covered interest parity** (CIP):

$$F = S\,e^{(r_{\text{quote}} - r_{\text{base}})T}$$

:::symbols
**In words:** the forward rate is spot, adjusted by the gap between the two currencies' interest rates.
$S$, $F$ — the spot and forward exchange rates (quote currency per unit of base)
$r_{\text{quote}}$, $r_{\text{base}}$ — the interest rates in each currency, continuously compounded
$T$ — the time to delivery, in years
:::

For example, with EUR/USD at 1.08, dollar interest rates at 4.5% and euro rates at 2.5%, the 1-year forward is $1.08\,e^{0.02} \approx 1.1018$. Dealers quote the gap as **forward points**: $(F - S) \times 10^4 \approx +218$ pips.

:::callout key Key idea
**The higher-yielding currency trades at a forward discount.** This is not a forecast that it will weaken. It is pure arbitrage: the forward rate cancels the interest differential, so nobody can earn the higher rate for free by hedging the currency risk.
:::

In the example, dollars earn more interest, and the forward EUR/USD rate is higher than spot: a euro costs *more* dollars for future delivery, so the dollar is cheaper forward.

Since the 2008 financial crisis, CIP has held only approximately. The **cross-currency basis** measures the gap. It persists because the arbitrage needs space on banks' balance sheets, which is now costly and tightly regulated: arbitrage that needs balance sheet is no longer free. *Cross-Currency Swaps & the Basis* covers this in depth.

## FX swaps

An **FX swap** pairs a spot trade with the opposite forward trade. For example: sell \$10 million for euros today, and agree today to buy the \$10 million back in three months at the forward rate.

Economically, that's a loan: you've borrowed euros and lent dollars for three months, with each side holding the other's currency as security (**collateral**). FX swaps are the most traded FX instrument of all. Banks, companies and central banks use them to raise money in currencies they don't have.

## Uncovered interest parity and the carry trade

**Uncovered** interest parity (UIP) claims that high-interest currencies should be *expected* to fall by exactly the interest gap, so that investing in them without hedging (that's the "uncovered") earns no extra return on average.

The data reject it. Since the economist Eugene Fama's 1984 study, research has repeatedly found that high-interest currencies tend *not* to fall enough, and sometimes even rise. This is the **forward premium puzzle**.

The **carry trade** exploits it: borrow in low-interest currencies, such as the yen or the Swiss franc, and invest in high-interest ones. Borrow yen at 0.5% and invest in dollars at 5%, and you earn 4.5% a year, *if* the exchange rate holds still. If the yen strengthens 10% against the dollar, you lose 10% on the currency, wiping out two years of interest.

Carry earns a steady premium, with **crash risk**. Its returns are negatively skewed, a pattern traders call "up the stairs, down the elevator". Carry-trade unwinds in 2008 and in August 2024 erased months of gains in days, as the yen surged and borrowed positions were cut all at once.

## FX options in one page

FX options are priced with the **Garman–Kohlhagen** model: Black–Scholes, with the base currency's interest rate playing the role of a dividend yield (holding the base currency earns its interest, just as holding a stock earns its dividends).

The FX market quotes options in an unusual way: by **volatility and delta** rather than by price and strike.
- **Implied volatility**, covered properly in *Delta Hedging & Implied Volatility*, is the volatility you'd have to plug into the pricing formula to match an option's market price. Quoting in volatility makes options with different strikes and expiries easy to compare.
- **Delta**, which you met in the binomial model, measures how much an option's price moves per unit move in the exchange rate. A **25-delta call** is an out-of-the-money call with a delta of 0.25; a 25-delta put is the mirror image.

Three numbers describe the market's volatilities for one expiry:

:::symbols
**In words:** the level, the tilt and the curvature of volatility across strikes.
`ATM` — the at-the-money volatility
`RR` — the **25-delta risk reversal**, $\sigma_{25C} - \sigma_{25P}$: how much more the 25-delta call's volatility is than the put's. It measures the **skew**.
`BF` — the **25-delta butterfly**, $\tfrac12(\sigma_{25C} + \sigma_{25P}) - \sigma_{\text{ATM}}$: how much the wings sit above the middle. It measures the **smile**.
:::

You can recover the two wing volatilities with

$$\begin{aligned} \sigma_{25C} &= \text{ATM} + \text{BF} + \text{RR}/2, \\ \sigma_{25P} &= \text{ATM} + \text{BF} - \text{RR}/2. \end{aligned}$$

For example, with ATM at 8, a risk reversal of +1 and a butterfly of 0.3 (all in volatility points), the 25-delta call's volatility is $8 + 0.3 + 0.5 = 8.8$ and the put's is $8 + 0.3 - 0.5 = 7.8$. A *negative* risk reversal means puts on the base currency are in demand: the market is paying up to protect against the base currency falling.

## Your turn

Converting through the dollar multiplies the two rates; the forward uses covered interest parity.

:::exercise
id: fx-cross-forward
title: Cross rates and CIP forwards
--- prompt
Write `cross_rate(base_usd, usd_quote)`, which returns the BASE/QUOTE rate given BASE/USD and USD/QUOTE (for example EUR/JPY from EUR/USD and USD/JPY). Then write `cip_forward(spot, r_quote, r_base, T)`, which returns the forward rate under covered interest parity with continuous compounding.
--- starter
from math import exp

def cross_rate(base_usd, usd_quote):
    pass

def cip_forward(spot, r_quote, r_base, T):
    pass

print(cross_rate(1.10, 150), cip_forward(1.10, 0.05, 0.03, 1))
--- solution
from math import exp

def cross_rate(base_usd, usd_quote):
    return base_usd * usd_quote

def cip_forward(spot, r_quote, r_base, T):
    return spot * exp((r_quote - r_base) * T)

print(cross_rate(1.10, 150), cip_forward(1.10, 0.05, 0.03, 1))
--- tests
from math import exp
assert cross_rate(1.10, 150) is not None, "Return the cross rate"
assert abs(cross_rate(1.10, 150) - 165) < 1e-9, "EUR/JPY = EUR/USD x USD/JPY"
assert abs(cross_rate(1.25, 0.9) - 1.125) < 1e-12, "GBP/CHF from GBP/USD and USD/CHF"
f = cip_forward(1.10, 0.05, 0.03, 1)
assert abs(f - 1.10 * exp(0.02)) < 1e-12, f"Expected about 1.1222, got {f}"
assert cip_forward(150, 0.0, 0.05, 0.5) < 150, "USD/JPY: higher USD rate means USD trades at a forward discount"
--- hint
Converting through the dollar multiplies the two rates. For the forward, $F = S e^{(r_{\text{quote}} - r_{\text{base}})T}$.
:::

:::callout key Key takeaways
- `BASE/QUOTE = x` means one unit of the base currency costs $x$ units of the quote currency. A pip is 0.0001 (0.01 for yen).
- Cross rates multiply through the dollar; inconsistent crosses allow triangular arbitrage.
- Covered interest parity: $F = Se^{(r_{\text{quote}} - r_{\text{base}})T}$. The higher-yielding currency trades at a forward discount.
- FX swaps are collateralised loans in another currency.
- UIP fails in the data, which is what the carry trade harvests, at the cost of crash risk.
- FX options are quoted by volatility and delta: ATM, risk reversal (skew) and butterfly (smile).
:::

:::quiz
Q: EUR/USD is 1.10 and USD/JPY is 150. What is EUR/JPY?
= 165
H: EUR/USD is dollars per euro and USD/JPY is yen per dollar. Multiply them so the dollars cancel.
E: $1.10 \times 150 = 165$ yen per euro.

Q: EUR/USD spot is 1.10, USD rates 5% and EUR rates 3% (continuous). What is the 1-year EUR/USD forward?
= 1.10*exp(0.02) ~ 0.01%
H: Covered interest parity: $F = S e^{(r_\text{quote} - r_\text{base})T}$. For EUR/USD the quote currency is USD.
E: $F = S e^{(r_{USD} - r_{EUR})T} = 1.10\,e^{0.02} \approx 1.1222$.

Q: Under covered interest parity, the currency with the higher interest rate trades at a forward…
+ Discount
- Premium
- Par
- It depends on expected inflation
H: If you could earn a higher rate in one currency *and* lock in the same exchange rate forward, that would be free money. Which way must the forward rate move to cancel it?
E: The forward must offset the interest differential, so the higher-yielder is cheaper for forward delivery.

Q: ATM vol is 10, the 25-delta risk reversal is −2 and the butterfly is 0.5 (all in vol points). What is the 25-delta put volatility?
= 11.5
H: The 25-delta put vol = ATM + butterfly − risk reversal/2, where the risk reversal is call vol minus put vol.
E: $\sigma_{25P} = \text{ATM} + \text{BF} - \text{RR}/2 = 10 + 0.5 + 1 = 11.5$.

Q: What is the main risk of the FX carry trade?
+ Sudden sharp moves against the position when crowded trades unwind
- Interest rates being exactly equal
- Covered interest parity holding
- Low bid–ask spreads
H: Carry trades collect a steady interest gap, and many traders hold the same positions. What happens when they all try to get out at once?
E: Carry earns small steady gains with occasional large losses: negatively skewed returns.

Q: An FX swap is economically closest to…
+ A collateralised loan in another currency
- A bet on currency direction
- An option on a currency
- A cross-currency equity trade
H: In an FX swap you exchange currencies today and swap them back later at a fixed rate. Economically, you are borrowing one currency and giving the other as what?
E: Exchange now and reverse later at a fixed forward rate: you borrow one currency against the other.
:::
