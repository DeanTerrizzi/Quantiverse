---
id: yield-curves
title: Yield Curves, Duration & Convexity
summary: Discount factors, spot and forward rates, bootstrapping, swaps and key-rate risk — the infrastructure of fixed income.
minutes: 38
xp: 80
tags: fixed income, yield curve, swaps
requires: bonds-101, forwards-futures
---

Every fixed-income price starts from the **yield curve**: how much the market charges to borrow for each length of time, or **maturity**. Building it, filling in the gaps between quoted maturities, and measuring how prices react when it moves is daily work on any rates desk.

Rates are quoted in **basis points** (bp): one basis point is 0.01%, or 0.0001.

## Three equivalent descriptions

- **Discount factors** $P(0, T)$: the price today of \$1 paid at time $T$. For example, $P(0, 2) = 0.92$ means \$1 in two years is worth 92 cents today.
- **Spot (zero) rates** $y(T)$: the yield on a bond that pays a single amount at $T$ and no coupons (a **zero-coupon bond**). With continuous compounding, $P(0, T) = e^{-y(T)\,T}$, so $y(T) = -\ln P(0, T)/T$. A discount factor of 0.92 for two years gives $y = -\ln(0.92)/2 \approx 4.17\%$.
- **Forward rates**: the rate you can lock in today for borrowing between two future dates $T_1$ and $T_2$:

  $$\begin{aligned} f(0; T_1, T_2) &= \frac{y(T_2)T_2 - y(T_1)T_1}{T_2 - T_1} \\[4pt] &= -\frac{\ln P(0,T_2) - \ln P(0,T_1)}{T_2 - T_1} \end{aligned}$$

  Investing for $T_2$ years at the spot rate must give the same result as investing to $T_1$ at its spot rate and then locking in the forward; otherwise there's an arbitrage. For example, with a one-year rate of 2.5% and a three-year rate of 3.5%, the forward rate from year 1 to year 3 is $(0.035 \times 3 - 0.025 \times 1)/2 = 4.0\%$.

  The **instantaneous forward rate** $f(0, T) = -\frac{\partial}{\partial T}\ln P(0, T)$ is the forward rate for an instant of borrowing at time $T$.

Knowing any one curve gives the others. A spot rate is an average of the forward rates up to its maturity, so when the curve slopes upward, forwards lie above spot rates.

## Bootstrapping

Markets quote deposits, futures, coupon bonds and swaps, not zero rates. **Bootstrapping** extracts discount factors one at a time: the shortest instrument gives the first discount factor, and each later instrument adds exactly one new unknown.

For example, suppose a one-year deposit implies $P(0, 1) = 0.96$, and a two-year bond paying a 5% annual coupon trades at 100.50. The bond pays 5 in a year and 105 in two years, so

$$\begin{gathered} 100.50 = 5 \times 0.96 + 105 \times P(0, 2) \\[4pt] \Rightarrow\quad P(0, 2) = \frac{100.50 - 4.80}{105} \approx 0.9114 \end{gathered}$$

a two-year zero rate of about 4.64%.

Between the quoted maturities, the curve must be **interpolated**. A common choice is linear interpolation in the log of the discount factors, which makes forward rates constant between nodes. Smooth splines give smooth curves, but each choice implies a different forward curve, and some produce forwards that wiggle unrealistically.

## Interest rate swaps

A plain-vanilla **interest rate swap** exchanges fixed payments at a rate $K$ for floating payments on a **notional** amount, which is never exchanged itself. In US dollars the floating rate is now compounded **SOFR** (the Secured Overnight Financing Rate, the rate on overnight loans backed by Treasury bonds): each day's rate over a period is compounded, and the total is paid at the end.

Value both legs per unit of notional, with payment dates $T_1, \dots, T_n$ and **accrual fractions** $\tau_i$, the length of each period in years under the contract's day-count convention:

- **The floating leg** is worth $1 - P(0, T_n)$. A loan that pays the floating rate is always worth its face value, 1, at the start. Take away the repayment of the face value at the end, worth $P(0, T_n)$, and the floating payments alone are worth the rest.
- **The fixed leg** is worth $K\sum_i\tau_iP(0, T_i)$.

The **par swap rate** is the fixed rate that makes the two legs equal, so the swap costs nothing to enter:

$$S_{\text{par}} = \frac{1 - P(0, T_n)}{\sum_{i=1}^n \tau_i\,P(0, T_i)}$$

:::symbols
**In words:** the par swap rate is the value of the floating payments divided by the value of receiving 1 a year on every payment date.
$P(0, T_i)$ — the discount factor for each payment date
$\tau_i$ — the length of each accrual period in years
$A = \sum \tau_iP(0, T_i)$ — the **annuity**
:::

For example, a two-year swap with annual payments and discount factors 0.98 and 0.955 has a par rate of $(1 - 0.955)/(0.98 + 0.955) \approx 2.33\%$.

The denominator $A$ is the **annuity**: the value of receiving 1 a year, per unit of notional, on every payment date. Multiplied by 0.0001, it's the value of 1 basis point a year, which is why it's also called the **PV01**.

:::callout history LIBOR to SOFR
After the LIBOR manipulation scandals, regulators phased LIBOR out; USD LIBOR panels ended in mid-2023. New swaps reference overnight risk-free rates (SOFR in the US, SONIA in the UK, €STR in the euro area), compounded in arrears.
:::

## Portfolio sensitivity

**Duration and convexity** ([Bonds 101](#/lesson/bonds-101)) summarise a bond's exposure to a **parallel shift**, where every yield moves by the same amount. Duration is the percentage price change per unit change in yield; convexity measures how that sensitivity itself changes, which makes the price–yield curve bend.

The lab opens on a 30-year bond with a 3% coupon, yielding 4.5%. Its price is \$75.44 per \$100 of face value, and its modified duration is 17.88 years. Look at the **+100bp yield shock**: the price falls by \$11.97, while duration alone predicts \$13.49. Convexity cushions the fall. Shorten **Maturity (years)** to 2 and both the duration and the gap between them shrink dramatically.

:::widget bond-calculator
{"coupon": 0.03, "years": 30, "ytm": 0.045}
:::

But curves also twist and bend, so desks measure more than duration:

- **DV01** (dollar value of a basis point): the change in value for a 1bp parallel shift. For a swap near par, it's about notional × $A$ × 0.0001. A \$10 million five-year swap with an annuity of 4.6 has a DV01 of about \$4,600.
- **Key-rate durations:** sensitivity to a bump at each benchmark maturity (2y, 5y, 10y, 30y…), so hedges can be matched point by point. For example, a position that's long 2-year bonds and short 10-year bonds with equal DV01s has no exposure to parallel shifts, but it makes money if the curve **steepens** (long rates rise relative to short ones) and loses if it **flattens**. Key-rate durations show both exposures.
- **Bucketed risk:** the same idea, applied to every instrument the curve is built from.

## What moves the curve

**Principal component analysis** (PCA) finds the few patterns of movement that explain most of the variation in a set of series. Applied to daily changes in yields across maturities, it finds three factors that explain nearly all of it (Litterman and Scheinkman, 1991):

1. **Level:** parallel shifts, the bulk of the variance.
2. **Slope:** steepening or flattening between short and long maturities.
3. **Curvature:** the middle maturities (the **belly**) moving relative to the short and long ends (the **wings**).

The curve's shape reflects the market's expectations of future short-term rates, set largely by central-bank policy, plus **term premia**: extra compensation for the risk of holding long bonds. At very long maturities, convexity also pulls yields down, because investors pay for the extra convexity of long bonds.

:::reveal Going deeper: interpolation, multi-curve pricing and convexity adjustments
- **Interpolation that respects forwards.** Hagan and West (2006) compared interpolation schemes and proposed **monotone convex** interpolation, which keeps forwards positive and continuous and stays local: moving one quote changes the curve only nearby.
- **Multi-curve pricing.** Since 2008, swaps have been discounted on overnight-rate (OIS) curves, while each floating index needs its own projection curve. With SOFR, US dollar discounting and projection largely coincide again, but cross-currency trades still need basis curves ([Cross-Currency Swaps & the Basis](#/lesson/xccy-swaps)).
- **Futures versus forwards.** Interest rate futures settle daily, so their implied rates sit above the matching forward rates. The gap, the **convexity adjustment**, grows with rate volatility and roughly with the square of maturity.
- **Parametric curves.** Central banks often fit **Nelson–Siegel–Svensson** curves, whose few parameters map closely onto the level, slope and curvature factors that PCA finds.
- **Risk via the Jacobian.** Bucketed risk is computed by bumping the curve's own nodes and converting to instrument sensitivities through the Jacobian of instrument values with respect to those nodes, which avoids rebuilding the curve for every bump.
:::

:::callout key Key takeaways
- Discount factors, zero rates and forward rates are three views of the same curve: $P(0, T) = e^{-y(T)T}$, and forwards are the marginal rates between maturities.
- Bootstrapping turns quoted instruments into discount factors one maturity at a time, and the interpolation choice shapes the forward curve.
- A swap's floating leg is worth $1 - P(0, T_n)$, so the par swap rate is $(1 - P(0, T_n))/A$, where $A$ is the annuity.
- Duration and convexity cover parallel shifts; DV01, key-rate durations and bucketed risk cover twists and bends.
- Level, slope and curvature explain nearly all curve moves, and the curve's shape reflects expected policy rates, term premia and convexity.
:::

:::quiz
Q: The 1-year zero rate is 3% and the 2-year zero rate is 4% (continuous). What is the forward rate from year 1 to year 2 (in %)?
= 5 ~ 0.0001
H: With continuous rates, $r_2 \times 2 = r_1 \times 1 + f_{1,2} \times 1$: the 2-year return equals one year at the 1-year rate plus one year at the forward rate.
E: $f = (0.04 \times 2 - 0.03 \times 1)/1 = 0.05$, i.e. 5%.

Q: A discount factor $P(0, 5) = 0.80$. What is the 5-year continuously compounded zero rate (in %, 2 decimals)?
= -100*ln(0.8)/5 ~ 0.01
H: With continuous compounding, $P(0, T) = e^{-yT}$, so $y = -\ln P(0, T)/T$.
E: $y = -\ln(0.8)/5 \approx 4.46\%$.

Q: Annual-pay swap: $P(0,1) = 0.97$, $P(0,2) = 0.93$, $P(0,3) = 0.89$, $\tau_i = 1$. What is the 3-year par swap rate (in %, 2 decimals)?
= 100*(1 - 0.89)/(0.97 + 0.93 + 0.89) ~ 0.01
H: Par swap rate $= \dfrac{1 - P(0, T_n)}{\sum_i \tau_i\,P(0, T_i)}$.
E: $(1 - 0.89)/(2.79) \approx 3.94\%$.

Q: When the yield curve is upward sloping, forward rates are…
+ Above the corresponding spot rates
- Below the spot rates
- Equal to the spot rates
H: A spot rate is an average of the forward rates up to that maturity. If the average keeps rising as you add maturities, are the new forwards above or below the average?
E: Forwards are the marginal rates that pull the average (spot) rate upward.

Q: Which risk measure captures exposure to a twist of the yield curve?
- Modified duration alone
+ Key-rate durations
- Convexity alone
- Credit spread duration
H: A twist moves short and long rates in opposite directions. A single duration number measures a parallel shift. What measures sensitivity to each maturity separately?
E: Key-rate durations measure sensitivity to each maturity separately, capturing non-parallel moves.
:::
