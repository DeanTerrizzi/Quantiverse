---
id: fx-markets
title: FX Markets — Quotes, Forwards & Carry
summary: How currencies are quoted and traded, with cross rates, forward points, covered interest parity, the carry trade and FX option conventions.
minutes: 24
xp: 75
tags: fx, currencies, interest parity, carry trade, forwards
added: 0.2.0
---

Foreign exchange is the largest market in the world. The BIS Triennial Survey measured average turnover of about **\$7.5 trillion a day** in April 2022, and it has grown since. FX desks hire quants for pricing, e-trading, market making and macro research. Most FX trading is not about predicting currencies. It is about interest rates, funding and moving risk around.

## Reading a quote

`EUR/USD = 1.0850` means **one euro costs 1.0850 US dollars**. EUR is the **base** currency and USD the **quote** currency. The convention for which currency goes first is set by market practice, not logic: EUR/USD, GBP/USD and AUD/USD put the dollar second, while USD/JPY and USD/CHF put it first.

- A **pip** is the fourth decimal place (0.0001), or the second for yen pairs (0.01).
- A quote of `1.0849 / 1.0851` is the bid/ask. The 2-pip spread is what you pay for immediacy.

## Cross rates and triangular arbitrage

If EUR/USD is 1.10 and USD/JPY is 150, then one euro buys 1.10 dollars, which buy $1.10 \times 150 = 165$ yen:
$$\text{EUR/JPY} = \text{EUR/USD} \times \text{USD/JPY} = 165.$$
If a dealer quotes EUR/JPY at 166, you can buy yen with euros there and convert back through the dollar for a riskless profit. This is **triangular arbitrage**. In practice, e-trading engines keep crosses consistent within a fraction of a pip, and these opportunities last microseconds.

## Forwards and covered interest parity

You can lock in today a rate for exchanging currencies later. Covered interest parity (CIP) pins down the price. Investing one unit of base currency at the base rate must give the same result as converting to the quote currency, investing at the quote rate, and converting back at the forward rate:
$$F = S\,e^{(r_{\text{quote}} - r_{\text{base}})T}.$$

With EUR/USD at 1.10, USD rates at 5% and EUR rates at 3%, the 1-year forward is $1.10\,e^{0.02} \approx 1.1222$. Dealers quote the difference as **forward points**: $(F - S) \times 10^4 \approx +222$ pips.

:::callout key Key idea
**The higher-yielding currency trades at a forward discount.** This is not a forecast that it will weaken. It is pure arbitrage: the forward rate cancels the interest differential, so nobody can earn the higher rate for free by hedging the currency risk.
:::

Since 2008, CIP has held only approximately. The **cross-currency basis** measures the deviation, which persists because banks' balance sheets are costly and regulated. Arbitrage that needs balance sheet is no longer free.

## FX swaps

An **FX swap** pairs a spot trade with the opposite forward trade: sell dollars for euros today, buy them back in three months. It is a collateralised loan in another currency, and it is the most traded FX instrument. Banks, corporates and central banks use swaps to fund themselves in currencies they do not have.

## Uncovered interest parity and the carry trade

**Uncovered** interest parity (UIP) claims that high-yield currencies should be *expected* to depreciate by the interest differential, so no strategy earns excess returns on average. The data reject it: since Fama (1984) many studies find that high-yield currencies tend *not* to depreciate enough, and sometimes appreciate. This is the **forward premium puzzle**.

The **carry trade** exploits it: borrow in low-yield currencies (the yen, the Swiss franc) and invest in high-yield ones. It earns a steady premium with **crash risk**. Returns are negatively skewed, a pattern traders call "up the stairs, down the elevator". Carry unwinds in 2008 and August 2024 erased months of gains in days, as the yen surged while leveraged positions were cut.

## FX options in one page

FX options are priced with **Garman–Kohlhagen**: Black–Scholes with the base-currency rate playing the role of a dividend yield. The market quotes **volatility by delta** rather than price by strike:

- **ATM**: the at-the-money straddle volatility.
- **25-delta risk reversal**: $\text{RR} = \sigma_{25C} - \sigma_{25P}$, which measures skew.
- **25-delta butterfly**: $\text{BF} = \tfrac12(\sigma_{25C} + \sigma_{25P}) - \sigma_{\text{ATM}}$, which measures smile curvature.

Recover the wing vols with $\sigma_{25C} = \text{ATM} + \text{BF} + \text{RR}/2$ and $\sigma_{25P} = \text{ATM} + \text{BF} - \text{RR}/2$. A negative risk reversal means puts on the base currency are bid: the market pays up to protect against its fall.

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

:::quiz
Q: EUR/USD is 1.10 and USD/JPY is 150. What is EUR/JPY?
= 165
E: $1.10 \times 150 = 165$ yen per euro.

Q: EUR/USD spot is 1.10, USD rates 5% and EUR rates 3% (continuous). What is the 1-year EUR/USD forward?
= 1.10*exp(0.02) ~ 0.01%
E: $F = S e^{(r_{USD} - r_{EUR})T} = 1.10\,e^{0.02} \approx 1.1222$.

Q: Under covered interest parity, the currency with the higher interest rate trades at a forward…
+ Discount
- Premium
- Par
- It depends on expected inflation
E: The forward must offset the interest differential, so the higher-yielder is cheaper for forward delivery.

Q: ATM vol is 10, the 25-delta risk reversal is −2 and the butterfly is 0.5 (all in vol points). What is the 25-delta put volatility?
= 11.5
E: $\sigma_{25P} = \text{ATM} + \text{BF} - \text{RR}/2 = 10 + 0.5 + 1 = 11.5$.

Q: What is the main risk of the FX carry trade?
+ Sudden sharp moves against the position when crowded trades unwind
- Interest rates being exactly equal
- Covered interest parity holding
- Low bid–ask spreads
E: Carry earns small steady gains with occasional large losses: negatively skewed returns.

Q: An FX swap is economically closest to…
+ A collateralised loan in another currency
- A bet on currency direction
- An option on a currency
- A cross-currency equity trade
E: Exchange now and reverse later at a fixed forward rate: you borrow one currency against the other.
:::
