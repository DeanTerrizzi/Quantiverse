---
id: futures-curves
title: Futures Curves, Carry & Roll Yield
summary: Contango, backwardation, convenience yield and the roll — why commodity futures returns can differ wildly from spot returns.
minutes: 32
xp: 75
tags: futures, commodities, carry, roll yield, term structure
added: 0.2.0
requires: forwards-futures
---

A futures market doesn't have just one price. Oil, for example, has a futures contract for delivery next month, another for the month after, and so on for years ahead. Plot their prices against the delivery date and you get the **futures curve**.

The curve's shape tells you about storage, scarcity, interest rates and expectations. It also decides how much money a futures investor makes, which can be very different from what the **spot price**, the price for immediate delivery, did. This lesson explains both, mostly for **commodities**: raw materials such as oil, gas, metals and grains.

## The cost-of-carry model

In *Forwards, Futures & No-Arbitrage* you priced a stock forward as $F = Se^{rT}$: the cost of buying the stock now with borrowed money and holding it. A physical commodity adds two more ingredients:
- **Storage costs** $u$: tanks, warehouses and insurance.
- A **convenience yield** $y$: the benefit of physically having the commodity on hand. A refinery that runs out of crude oil has to shut down, so in a shortage, a barrel *now* is worth more than a promise of a barrel later.

The same cash-and-carry argument gives

$$F(T) = S\,e^{(r + u - y)\,T}$$

:::symbols
**In words:** the futures price is spot, grown by the cost of financing and storing the commodity, minus the benefit of having it.
$F(T)$ — the futures price for delivery at time $T$ (in years)
$S$ — the spot price
$r$ — the interest rate: the cost of financing the purchase
$u$ — storage costs, as a yearly fraction of the price
$y$ — the convenience yield, as a yearly fraction of the price
$r + u - y$ — the **net carry**
:::

Different markets fill in the ingredients differently:
- **Stock index:** no storage ($u = 0$), and the dividend yield $q$ plays the role of $y$: $F = Se^{(r - q)T}$.
- **Gold:** tiny storage costs and a small income from lending it out, so the curve rises at roughly the interest rate.
- **Oil, gas, grains:** storage is expensive, and the convenience yield swings with **inventories**, the amount held in storage.

There's a subtlety. For storable goods, arbitrage only pins down an *upper* limit on the futures price: if it's too high, you can buy the commodity, store it and sell futures. If it's too low, the reverse trade would need you to short-sell barrels you don't own, which is hard. So in practice, the convenience yield is the number that makes the formula match the prices you see, an **implied** quantity, just like implied volatility:

$$y = r + u - \frac{1}{T}\ln\frac{F}{S}$$

For example, with oil at \$70 spot, the 6-month future at \$68, interest at 5% and storage at 3% a year: $y = 0.08 - \ln(68/70)/0.5 \approx 0.08 + 0.058 = 13.8\%$ a year. A futures price below spot signals a high value on having oil *now*.

## Contango and backwardation

- **Contango:** later contracts cost more ($r + u > y$), so the curve slopes upwards. This is typical when inventories are plentiful.
- **Backwardation:** later contracts cost less ($y > r + u$), so the curve slopes downwards. This is typical when supply is tight and having the commodity *now* commands a premium.

The **theory of storage**, developed by the economists Kaldor, Working and Brennan, predicts that low inventories mean high convenience yields and steep backwardation. That's broadly what the data shows.

:::callout history Negative oil prices
On 20 April 2020, the expiring May contract for **WTI** crude oil (West Texas Intermediate, the main US oil benchmark) settled at **−\$37.63 a barrel**. During the pandemic, demand had collapsed and the storage tanks at Cushing, Oklahoma, where WTI futures are delivered, were nearly full. Holders of long contracts who couldn't take delivery of physical oil paid others to take the obligation off their hands. Oil itself didn't change hands at −\$37: the price reflected the cost of storage hitting its physical limit.
:::

Build curves yourself below. Raise the storage cost and watch the curve tilt up into contango; push the convenience yield higher and it flips into backwardation.

:::widget futures-curve
:::

## What a futures investor actually earns

Futures expire, so a long-term investor has to **roll**: sell the contract that's about to expire and buy the next one.

:::callout example Worked example: rolling in contango
Oil is \$70 spot and stays exactly there all year. The curve is in contango, with each month's contract 1% dearer than the one before: the 1-month future costs $70 \times 1.01 = 70.70$ and the 2-month future $70 \times 1.01^2 \approx 71.41$.
1. Each month, you buy the 2-month contract at 71.41.
2. A month later, it has become the 1-month contract, and with the curve unchanged it's worth 70.70. You sell it and buy the new 2-month contract.
3. Each roll loses $70.70/71.41 - 1 \approx -1\%$. Over a year, that's a loss of about 11%, while the price of oil hasn't moved at all.
:::

In general, if the curve keeps a constant shape with net carry $c = r + u - y$, each month you buy the two-month contract at $S_t e^{2c/12}$ and later sell it as a one-month contract at $S_{t+1} e^{c/12}$, for a return of

$$\frac{S_{t+1}e^{c/12}}{S_t e^{2c/12}} - 1 \approx \frac{S_{t+1}}{S_t}\,e^{-c/12} - 1$$

So the **excess return** of rolled futures is roughly the spot return **minus the carry**. A futures position only needs a small margin deposit, so an investor can keep the rest of the money in cash earning the interest rate $r$. With the full contract value set aside like this (**fully collateralised**), the **total return** is about the spot return minus $(u - y)$:

- In steep **contango** you keep selling cheap and buying dear: a **negative roll yield**. A fund that rolls oil futures can lose money for years while the price of oil goes nowhere.
- In **backwardation** the roll pays you: a **positive roll yield**. Historically, this has been a large part of the returns of commodity index investors.

The **roll yield** between two contracts is usually quoted as $\ln(F_{\text{near}}/F_{\text{far}})$, scaled up to a yearly figure according to the time between them.

## The basis and convergence

The **basis** is spot minus futures: $S - F$. At expiry, a future is simply a promise to deliver the commodity right now, so its price must equal spot. If they differed, you could buy the cheaper one and deliver it against the dearer one. So **the basis converges to zero** at expiry.

Hedgers face **basis risk** when the futures contract isn't exactly the thing they need. An airline hedging jet fuel with crude oil futures is still exposed to changes in the gap between jet fuel and crude prices.

## Calendar spreads and seasonality

A **calendar spread**, long one delivery month and short another, bets on the curve's *shape* rather than its overall level.

Seasonal commodities have predictable humps in their curves: natural gas costs more for winter delivery, when heating demand peaks, and grains are cheapest at harvest. Because these humps are already in the curve, a futures investor does **not** earn the seasonal swing in the spot price just by holding futures.

## Futures vs. forwards, again

As you saw in the forwards lesson, futures are exchange-traded and **marked to market daily** through margin accounts, with a clearing house between the two sides. With known interest rates, futures and forward prices are equal. When rates are random and linked to the underlying price, they differ. For interest-rate futures this gives the **convexity adjustment**: futures rates sit above the corresponding forward rates.

## Your turn

Python's `log` (from the `math` module) is the natural logarithm, $\ln$. Take logs of the cost-of-carry formula and solve for $y$, then annualise a roll yield.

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

:::callout key Key takeaways
- Cost of carry: $F(T) = Se^{(r + u - y)T}$. Storage pushes futures prices up; the convenience yield pulls them down.
- Contango: the curve slopes up. Backwardation: it slopes down, usually when supply is tight.
- The convenience yield is usually implied from market prices: $y = r + u - \ln(F/S)/T$.
- Rolled futures earn roughly the spot return minus the carry: negative roll yield in contango, positive in backwardation.
- The basis $S - F$ converges to zero at expiry; hedging with a related contract leaves basis risk.
:::

:::quiz
Q: Gold spot is \$2,000, $r = 5\%$ (continuously compounded), with no storage or lease costs. What is the 1-year forward price?
= 2000*exp(0.05) ~ 0.05%
H: With no storage or lease costs, gold's forward price is spot grown at the risk-free rate: $F = S e^{rT}$.
E: $2000\,e^{0.05} \approx 2102.54$ dollars.

Q: Later-dated futures trade *below* nearer ones. This curve shape is called…
+ Backwardation
- Contango
- Convexity
- The basis
H: There are two names for the curve's direction: one for later contracts above nearer ones, and one for later contracts below them. A tight market today pushes spot above future prices.
E: Backwardation means a downward-sloping curve, usually when supply is tight.

Q: Oil spot is \$80, the 1-year future \$72, $r = 4\%$ and storage costs 2% a year. What is the implied convenience yield? (as a decimal)
= 0.06 - ln(72/80) ~ 0.5%
H: Cost of carry: $F = S e^{(r + u - y)T}$, where $u$ is storage and $y$ is convenience yield. Take logs and solve for $y$.
E: $y = r + u - \ln(F/S)/T = 0.06 - \ln(0.9) \approx 0.165$, a 16.5% convenience yield.

Q: Spot stays flat for a year while the curve is in steep contango. A rolled long futures position will most likely…
+ Lose money
- Make money
- Exactly match spot
- Earn the interest rate
H: In contango, each later contract costs more. Rolling means selling the expiring contract and buying the next one. If spot stays flat, where do the futures prices go as they approach expiry?
E: Each roll sells the cheaper expiring contract and buys a dearer one, so the roll yield is negative.

Q: What is the basis $S - F$ at the futures expiry?
= 0 ~ 0
H: At expiry, a future and the spot asset are the same thing delivered at the same time. If their prices differed, what would you do?
E: Futures converge to spot at delivery, otherwise there would be an arbitrage.

Q: Why did the May 2020 WTI contract settle at a negative price?
+ Storage was nearly full, so holders who could not take delivery paid others to take over their contracts
- Oil producers were paid to keep oil in the ground by regulation
- A computer error at the exchange
- Interest rates turned negative
H: A futures holder who can't take delivery must sell before expiry. What happens to the price when nobody has anywhere to store the oil?
E: When storage runs out, the cost of carrying a barrel explodes and the nearest contract can trade below zero.
:::
