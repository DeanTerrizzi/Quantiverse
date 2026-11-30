---
id: futures-curves
title: Futures Curves, Carry & Roll Yield
summary: Contango, backwardation, convenience yield and the roll — why commodity futures returns can differ wildly from spot returns.
minutes: 24
xp: 75
tags: futures, commodities, carry, roll yield, term structure
added: 0.2.0
---

A futures market does not have one price. It has a **curve**: one price for each delivery month. Its shape tells you about storage, scarcity, interest rates and expectations. It also decides how much money a futures investor makes, which can be very different from what the spot price did.

## The cost-of-carry model

You met the forward price $F = S e^{rT}$ for a stock. For a physical commodity, holding it costs storage $u$ but also brings a **convenience yield** $y$: the benefit of having the barrel in your tank when supply gets tight (a refinery that runs out of crude must shut down). Cash-and-carry arbitrage gives
$$F(T) = S\,e^{(r + u - y)\,T}.$$

- **Equity index:** $u = 0$, and the dividend yield $q$ plays the role of $y$: $F = S e^{(r - q)T}$.
- **Gold:** tiny storage costs and a small lease rate, so the curve rises at roughly the interest rate.
- **Oil, gas, grains:** storage is costly and the convenience yield swings with inventories.

Strictly, arbitrage only pins down an *upper* bound for storable goods: you cannot short barrels you do not own. The convenience yield is the number that makes the formula match observed prices, an **implied** quantity like implied volatility:
$$y = r + u - \frac{1}{T}\ln\frac{F}{S}.$$

## Contango and backwardation

- **Contango:** later contracts cost more ($r + u > y$). Typical when inventories are plentiful.
- **Backwardation:** later contracts cost less ($y > r + u$). Typical when supply is tight and having the commodity *now* commands a premium.

The **theory of storage** (Kaldor, Working, Brennan) predicts that low inventories mean high convenience yields and steep backwardation. That is broadly what the data shows.

:::callout history Negative oil prices
On 20 April 2020 the expiring May WTI crude contract settled at **−\$37.63 a barrel**. Demand had collapsed, storage at the Cushing delivery hub was nearly full, and holders of long contracts who could not take delivery paid others to take the obligation off their hands. Spot oil itself did not trade at −\$37; the price reflected the cost of storage hitting its physical limit.
:::

:::widget futures-curve
:::

## What a futures investor actually earns

Futures expire, so a long-term investor **rolls**: sells the expiring contract and buys the next one. Suppose the curve keeps a constant shape with carry $c = r + u - y$. Each month you buy the two-month contract at $S_t e^{2c/12}$ and later sell it as a one-month contract at $S_{t+1} e^{c/12}$. Your return is
$$\frac{S_{t+1}e^{c/12}}{S_t e^{2c/12}} - 1 \approx \frac{S_{t+1}}{S_t}\,e^{-c/12} - 1.$$

So the **excess return** of rolled futures is roughly the spot return **minus the carry**. Futures need only a small margin deposit, so the rest of the cash earns interest $r$. The fully collateralised **total return** is therefore about spot return $- (u - y)$:

- In steep **contango** you keep selling cheap and buying dear: **negative roll yield**. A fund that rolls oil futures can lose money for years while spot oil goes nowhere.
- In **backwardation** the roll pays you: **positive roll yield**, historically a large part of commodity index returns.

The **roll yield** between two contracts is usually quoted as $\ln(F_{\text{near}}/F_{\text{far}})$, annualised by the time between them.

## The basis and convergence

The **basis** is spot minus futures, $S - F$. At expiry the futures price must equal spot (otherwise you could buy one and deliver against the other), so **the basis converges to zero**. Hedgers face **basis risk**: an airline hedging jet fuel with crude oil futures is exposed to the jet-fuel-minus-crude spread.

## Calendar spreads and seasonality

A **calendar spread** (long one month, short another) isolates the curve's *shape* from its *level*. Seasonal commodities have predictable humps: natural gas is dearer for winter delivery, and grains are cheap at harvest. Those humps are already in the curve, so a futures investor does **not** earn the seasonal swing in spot just by holding.

## Futures vs forwards

Futures are exchange-traded and **marked to market daily**: gains and losses move through margin accounts every day, and a clearing house stands between the two sides. With deterministic interest rates, futures and forward prices are equal. When rates are random and correlated with the underlying, they differ. For interest-rate futures this gives the **convexity adjustment**: futures rates sit above the corresponding forward rates.

:::exercise
id: implied-carry
title: Implied convenience yield and roll yield
--- prompt
Write two functions:

1. `implied_convenience_yield(S, F, T, r, u)`: the $y$ that makes $F = S e^{(r + u - y)T}$ hold.
2. `annual_roll_yield(f_near, f_far, months_apart)`: the annualised roll yield $\ln(F_{\text{near}}/F_{\text{far}})$ scaled by $12/\text{months apart}$.
--- starter
from math import log

def implied_convenience_yield(S, F, T, r, u):
    pass

def annual_roll_yield(f_near, f_far, months_apart):
    pass

print(implied_convenience_yield(80, 72, 1, 0.04, 0.02))
--- solution
from math import log

def implied_convenience_yield(S, F, T, r, u):
    return r + u - log(F / S) / T

def annual_roll_yield(f_near, f_far, months_apart):
    return log(f_near / f_far) * 12 / months_apart

print(implied_convenience_yield(80, 72, 1, 0.04, 0.02))
--- tests
from math import log, exp
y = implied_convenience_yield(80, 72, 1, 0.04, 0.02)
assert y is not None, "Return the convenience yield"
assert abs(y - (0.06 - log(0.9))) < 1e-12, f"Expected about 16.5%, got {y}"
assert abs(implied_convenience_yield(100, 100 * exp(0.03 * 2), 2, 0.05, 0.01) - 0.03) < 1e-12, "Round-trip check"
ry = annual_roll_yield(70, 71, 1)
assert ry is not None and ry < 0, "Rolling into a dearer contract (contango) is a negative roll yield"
assert abs(ry - 12 * log(70 / 71)) < 1e-12, "Annualise by 12 / months_apart"
assert abs(annual_roll_yield(80, 78, 3) - 4 * log(80 / 78)) < 1e-12, "Contracts three months apart"
--- hint
Take logs of $F = S e^{(r + u - y)T}$: $\ln(F/S) = (r + u - y)T$, then solve for $y$.
:::

:::quiz
Q: Gold spot is \$2,000, $r = 5\%$ (continuously compounded), with no storage or lease costs. What is the 1-year forward price?
= 2000*exp(0.05) ~ 0.05%
E: $2000\,e^{0.05} \approx \$2102.54$.

Q: Later-dated futures trade *below* nearer ones. This curve shape is called…
+ Backwardation
- Contango
- Convexity
- The basis
E: Backwardation means a downward-sloping curve, usually when supply is tight.

Q: Oil spot is \$80, the 1-year future \$72, $r = 4\%$ and storage costs 2% a year. What is the implied convenience yield? (as a decimal)
= 0.06 - ln(72/80) ~ 0.5%
E: $y = r + u - \ln(F/S)/T = 0.06 - \ln(0.9) \approx 0.165$, a 16.5% convenience yield.

Q: Spot stays flat for a year while the curve is in steep contango. A rolled long futures position will most likely…
+ Lose money
- Make money
- Exactly match spot
- Earn the interest rate
E: Each roll sells the cheaper expiring contract and buys a dearer one, so the roll yield is negative.

Q: What is the basis $S - F$ at the futures expiry?
= 0 ~ 0
E: Futures converge to spot at delivery, otherwise there would be an arbitrage.

Q: Why did the May 2020 WTI contract settle at a negative price?
+ Storage was nearly full, so holders who could not take delivery paid others to take over their contracts
- Oil producers were paid to keep oil in the ground by regulation
- A computer error at the exchange
- Interest rates turned negative
E: When storage runs out, the cost of carrying a barrel explodes and the nearest contract can trade below zero.
:::
