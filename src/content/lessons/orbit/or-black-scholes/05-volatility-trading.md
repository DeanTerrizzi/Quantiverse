---
id: volatility-trading
title: Trading Volatility
summary: Implied vs realised, the gamma–theta trade-off, straddles, variance swaps, the VIX, the volatility risk premium and dispersion.
minutes: 38
xp: 90
tags: volatility, straddles, variance swaps, vix, dispersion
added: 0.2.0
requires: hedging-implied-vol, regression
---

An option trader who delta-hedges has no view on which way the stock will go. What's left is a bet on **volatility**: will the stock move more or less than the option's price implies?

That makes volatility something you can trade in its own right, like a stock or a bond, with its own instruments, its own risk premium and some spectacular blow-ups. This lesson tours the main tools, from the simple straddle to variance swaps, the VIX and dispersion trades.

## Implied vs realised

Two different numbers are both called volatility:

- **Implied volatility** is a *price*: the $\sigma$ that makes Black–Scholes match an option's market price, as in *Delta Hedging & Implied Volatility*.
- **Realised volatility** is a *measurement*: how much the stock actually moved, worked out afterwards from its daily returns.

$$\sigma_{\text{realised}} = \sqrt{\frac{252}{n}\sum_{t=1}^{n} r_t^2}$$

:::symbols
**In words:** square each daily return, average the squares, scale up to a year and take the square root.
$r_t$ — the log return on day $t$, as in *Returns: Simple, Log & Compounded*
$n$ — the number of days measured
$252$ — the number of trading days in a year, which turns a daily variance into a yearly one
:::

This is the standard deviation formula from *Describing Data: Moments & Fat Tails*, with one shortcut: vol traders don't subtract the average return first. Over a single day the average return is tiny compared with the moves, so it barely matters, and contracts such as variance swaps are written this way.

For example, five daily returns of +1%, −1%, +2%, −1% and +1% have squares of 1, 1, 4, 1 and 1 (in units of $\%^2$), which average 1.6. Scaling up, $\sqrt{252 \times 1.6} \approx 20.1$, so realised volatility was about 20%.

Buy options when you expect realised volatility to exceed implied; sell them when you expect the opposite. Everything in this lesson is a way of making that bet more precisely.

## The gamma–theta trade-off

You met this trade-off in *The Greeks* and its P&L formula in *Delta Hedging & Implied Volatility*. Here it is from the buyer's side. Hold a call and delta-hedge it continuously. Over a short time step, the hedged position earns

$$d\Pi \approx \tfrac12\,\Gamma S^2\left(\sigma_{\text{realised}}^2 - \sigma_{\text{implied}}^2\right)dt$$

:::symbols
**In words:** a hedged option holder gains when the stock moves more than the option's price assumed, and loses when it moves less.
$d\Pi$ — the change in value of the hedged position ($\Pi$, capital pi, is the usual letter for a portfolio)
$\Gamma S^2$ — dollar gamma: how strongly the position reacts to moves, in dollar terms
$\sigma_{\text{realised}}, \sigma_{\text{implied}}$ — the volatility that actually happens, and the volatility you paid for
:::

**Gamma** pays you when the stock moves; **theta** charges you rent every day. If the stock moves exactly at the implied volatility, the two cancel on average and you break even. That's what "implied" means: the volatility the option's price has already paid for.

The P&L is weighted by $\Gamma S^2$, so *where* the stock moves matters too. A big move far from the strike, where gamma is small, earns little. That makes a hedged option a messy bet on volatility, which variance swaps, below, clean up.

The simulator shows the other side of this trade, a hedged *short* call. Set realised volatility equal to implied and the average P&L sits near zero. Move realised above implied and the seller loses, which is exactly what the buyer gains.

:::widget delta-hedging
:::

## Straddles: the simplest volatility trade

A long **straddle** means buying a call and a put with the same strike and expiry, usually at the money: with the strike at today's price. At expiry it pays $|S_T - K|$, the size of the move whichever way it went. So it profits from big moves in either direction, and loses when the stock stays put.

Every trader carries a rule of thumb for its price:

$$\text{ATM straddle} \approx 0.8\,\sigma S\sqrt{T}, \qquad \text{ATM call} \approx 0.4\,\sigma S\sqrt{T}$$

:::symbols
**In words:** an at-the-money straddle costs about 0.8 times the typical size of the stock's move before expiry, and a single call costs half that.
$\sigma S\sqrt{T}$ — the typical size of the stock's move by expiry, in dollars: one standard deviation
$0.8$ — more precisely $\sqrt{2/\pi} \approx 0.80$: on average, a standard normal number lands about 0.8 away from zero
:::

Here's where it comes from. By expiry, the stock has moved by roughly $\sigma S\sqrt{T} \times Z$, where $Z$ is a standard normal number, and the straddle pays the size of that move, $\sigma S\sqrt{T}\,|Z|$. On average, $|Z|$ is $\sqrt{2/\pi} \approx 0.8$. With interest rates near zero, put–call parity makes the at-the-money call and put worth the same, so each is half the straddle.

For example, with $S = 100$, $\sigma = 20\%$ and one month to expiry, the straddle costs about $0.8 \times 100 \times 0.2 \times \sqrt{1/12} \approx 4.6$ dollars. The market is pricing an average move of about \$4.60. Held to expiry without hedging, the straddle makes money only if the stock ends below about \$95.40 or above \$104.60.

:::callout interview Quick implied vol
"A 1-month ATM call on a \$100 stock costs \$4. What vol is implied?" Invert the rule of thumb: $\sigma \approx 4/(0.4 \times 100 \times \sqrt{1/12}) \approx 35\%$. Then compare it with the stock's realised vol.
:::

A straddle isn't a clean volatility bet for long. Once the stock moves away from the strike, the straddle's gamma and vega shrink and it picks up delta, so it starts to behave like a bet on direction. Traders delta-hedge straddles to keep the volatility exposure, but the exposure still fades as the stock wanders off.

## Variance swaps

A **swap** is an agreement to exchange one payment for another. A **variance swap** exchanges realised variance for a fixed level agreed today, called the strike. At maturity, the buyer (the long side) receives

$$N_{\text{var}} \times \left(\sigma_{\text{realised}}^2 - K_{\text{var}}^2\right)$$

:::symbols
**In words:** the buyer gains if realised variance beats the agreed strike, in proportion to the size of the deal, and pays if it falls short.
$\sigma_{\text{realised}}$ — realised volatility over the swap's life, in volatility points: 20% counts as 20
$K_{\text{var}}$ — the **strike**: the volatility level agreed today, also in points
$N_{\text{var}}$ — the **variance notional**: the dollars paid per unit of variance (per vol point squared)
:::

Nothing changes hands at the start: the strike is set so that the deal is fair. The payoff depends only on realised variance, not on where the stock ends up or how anyone hedged, so a variance swap is a pure bet on volatility.

Traders think in volatility rather than variance, so they size deals by **vega notional**, $N_{\text{vega}} = 2K_{\text{var}}\,N_{\text{var}}$: roughly the P&L for a 1-point move in realised volatility near the strike. (Near the strike, $\sigma^2 - K^2 = (\sigma - K)(\sigma + K) \approx 2K(\sigma - K)$.)

:::callout example Worked example: a variance swap's payoff
You buy a variance swap with strike 18 and vega notional \$50,000.
1. Variance notional: $N_{\text{var}} = 50{,}000 / (2 \times 18) \approx 1{,}389$ dollars per vol point squared.
2. Realised volatility comes in at 15. The payoff is $1{,}389 \times (15^2 - 18^2) = 1{,}389 \times (-99) \approx -137{,}500$ dollars: you lose.
3. Had it come in at 21 instead, the payoff would be $1{,}389 \times (21^2 - 18^2) = 1{,}389 \times 117 \approx +162{,}500$ dollars.

The vega-notional shortcut says ±\$150,000 for a 3-point miss either way. The true payoff gains more on the way up than it loses on the way down, because variance is **convex** in volatility: it curves upwards. That's good for the buyer and dangerous for the seller.
:::

### The fair strike

What strike makes the deal fair? Remarkably, a variance swap can be copied with a fixed portfolio of ordinary options, bought once and held, plus a delta hedge. This is **Carr–Madan replication**:

$$K_{\text{var}}^2 = \frac{2e^{rT}}{T}\int_0^\infty \frac{\text{OTM option}(K)}{K^2}\,dK$$

:::symbols
**In words:** buy out-of-the-money options at every strike, more of them at low strikes. The cost of that portfolio, scaled up, is the fair variance.
$K_{\text{var}}^2$ — the fair variance, here as a decimal: 0.04 for a strike of 20 points
$K$ — an option's strike (not the swap's strike $K_{\text{var}}$)
$\text{OTM option}(K)$ — the price of the out-of-the-money option at strike $K$: a put for strikes below the forward price, a call above it
$1/K^2$ — each strike's weight: low strikes get much more weight than high ones
$\int_0^\infty \ldots\,dK$ — add up across all strikes, as an integral (from *Calculus for Quants*)
$\frac{2e^{rT}}{T}$ — carries the portfolio's cost forward to expiry ($e^{rT}$) and scales it into an annual variance
:::

In equity markets, out-of-the-money puts carry high implied volatilities: the skew from *Delta Hedging & Implied Volatility*. The $1/K^2$ weights lean heavily on exactly those low strikes, so **variance swap strikes sit above at-the-money implied volatility**.

Realised variance squares every return, so a single huge day counts enormously: one −10% day adds as much variance as a hundred days of ±1%. That's why a short variance position loses heavily in a crash, much more than a short straddle. Since the 2008 crisis, variance swaps usually come with a cap on realised volatility, typically 2.5 times the strike.

:::reveal Going deeper: why the option weights are one over strike squared
In *Geometric Brownian Motion* you saw that $d(\ln S) = \frac{dS}{S} - \tfrac12\left(\frac{dS}{S}\right)^2$, and $\left(\frac{dS}{S}\right)^2 = \sigma^2\,dt$. Rearranged, $\sigma^2\,dt = 2\left(\frac{dS}{S} - d(\ln S)\right)$. Add this up over the swap's life (ignoring interest rates):
$$\int_0^T \sigma_t^2\,dt = 2\int_0^T \frac{dS_t}{S_t} - 2\ln\frac{S_T}{S_0}$$
Total realised variance equals two pieces you can trade. The first is a stock position worth \$2 at all times, rebalanced as the price moves. The second is a short position in a **log contract** paying $2\ln(S_T/S_0)$ at expiry, which never needs rebalancing.

Nobody lists log contracts, but any smooth payoff $f(S_T)$ can be built from a bond, a forward and out-of-the-money options at every strike $K$, holding $f''(K)\,dK$ of each. For $f = -2\ln S$, the second derivative is $2/K^2$, hence the weights. The volatility path never enters the argument: as long as the price moves without jumps, the formula holds whether volatility is constant or wildly random. That's why variance swaps are a standard tool for model-free information about volatility.
:::

## The VIX

The **VIX** is an index published by Cboe, the Chicago options exchange. It's the 30-day variance swap rate on the S&P 500, computed throughout the day from listed option prices with the replication formula above and quoted in volatility points. It's often called the **fear gauge**, because it jumps when stocks fall.

To read it, divide by $\sqrt{12} \approx 3.5$ for the market's expected one-month move, or by about 16 ($\sqrt{252}$) for a daily move. A VIX of 16 means options are pricing moves of about 1% a day in the S&P 500. In calm years the VIX sits mostly between 12 and 20; it closed above 80 in both the 2008 financial crisis and the COVID crash of March 2020.

You can't buy the VIX itself: it's a calculation, not an asset. Instead you trade **VIX futures** and options. VIX futures usually trade in **contango**: above spot VIX, and higher for later months, as in *Futures Curves, Carry & Roll Yield*. As each future approaches expiry, its price tends to sink towards the lower spot VIX. So a product that holds VIX futures and keeps rolling them into the next month loses money steadily in calm markets. Products that bet the other way, *short* volatility, earned that roll... until they didn't.

:::callout history Volmageddon, 5 February 2018
The VIX more than doubled in a single day. The exchange-traded note XIV, which delivered the *inverse* of daily VIX futures returns, lost over 90% of its value overnight and was shut down. Products that earn small, steady premiums for bearing crash risk eventually pay out in a crash.
:::

## The volatility risk premium

On average, index implied volatility has exceeded the realised volatility that followed, by a few volatility points. Investors pay up for protection against crashes, so option sellers earn a premium for bearing crash risk, like an insurance company collecting premiums (as in *How Quants Make Money*).

Systematic option selling has historically made money most of the time and lost a lot occasionally. The premium is compensation for those losses, not a free lunch.

## Dispersion and correlation

An index is a basket of stocks, so its volatility depends on the volatilities of the individual stocks *and* on how closely they move together: their correlations, from *Correlation & Linear Regression*.

$$\sigma_I^2 = \sum_i w_i^2\sigma_i^2 + \sum_{i \ne j} w_i w_j \sigma_i \sigma_j \rho_{ij}$$

:::symbols
**In words:** the index's variance is each stock's own variance, weighted, plus a term for every pair of stocks that move together.
$\sigma_I$ — the index's volatility
$w_i$ — the weight of stock $i$ in the index
$\sigma_i$ — the volatility of stock $i$
$\rho_{ij}$ — the correlation between stocks $i$ and $j$
$\sum_{i \ne j}$ — add up over every pair of different stocks
:::

Put in the implied volatilities of the index and of each stock, and solve for the one average correlation $\rho$ that makes the formula hold. That's the **implied correlation**: the options market's price for how closely the stocks will move together.

With many stocks of equal weight and the same volatility $\bar\sigma$, the formula simplifies. With $n$ stocks, each weighted $1/n$, there are $n$ own-variance terms worth $\bar\sigma^2/n^2$ each, and $n(n-1)$ pair terms worth $\rho\,\bar\sigma^2/n^2$ each:

$$\sigma_I^2 = \frac{\bar\sigma^2}{n} + \left(1 - \frac1n\right)\rho\,\bar\sigma^2 \approx \rho\,\bar\sigma^2 \quad \text{for large } n$$

So $\rho_{\text{implied}} \approx \sigma_I^2/\bar\sigma^2$. For example, if the index's implied volatility is 16% and the average stock's is 32%, the implied correlation is about $0.16^2/0.32^2 = 0.0256/0.1024 = 0.25$.

A **dispersion trade** sells index volatility and buys single-stock volatility. It profits when stocks move a lot but independently, so that their moves cancel out inside the index: low realised correlation. It's mostly a short-correlation trade, and it hurts in crises, when correlations jump towards 1 and everything falls together. Index implied correlation has usually traded above the correlation that followed, another risk premium for crash protection, and dispersion traders collect it. (Driessen, Maenhout and Vilkov documented this in 2009.)

Now put the variance swap into code.

:::exercise
id: var-swap-payoff
title: Variance swap payoff
--- prompt
Write `variance_swap_payoff(log_returns, strike_vol, vega_notional)`. Compute realised volatility in vol points as $100\sqrt{252 \cdot \text{mean}(r_t^2)}$ (zero-mean convention). Convert vega notional to variance notional with $N_{\text{var}} = N_{\text{vega}}/(2K)$, and return $N_{\text{var}}(\sigma_{\text{realised}}^2 - K^2)$.
--- starter
import numpy as np

def variance_swap_payoff(log_returns, strike_vol, vega_notional):
    r = np.asarray(log_returns, dtype=float)
    # realised vol in vol points, then the payoff
    pass

print(variance_swap_payoff([0.01, -0.02, 0.015], 20, 100_000))
--- solution
import numpy as np

def variance_swap_payoff(log_returns, strike_vol, vega_notional):
    r = np.asarray(log_returns, dtype=float)
    realised = 100 * np.sqrt(252 * np.mean(r**2))
    n_var = vega_notional / (2 * strike_vol)
    return n_var * (realised**2 - strike_vol**2)

print(variance_swap_payoff([0.01, -0.02, 0.015], 20, 100_000))
--- tests
import numpy as np
daily = 0.25 / np.sqrt(252)
p = variance_swap_payoff([daily, -daily] * 50, 20, 100_000)
assert p is not None, "Return the payoff"
assert abs(p - 562_500) < 1e-6, f"Realised 25 vs strike 20 with 2,500 var notional pays 562,500; got {p}"
flat = variance_swap_payoff([0.2 / np.sqrt(252)] * 30, 20, 50_000)
assert abs(flat) < 1e-6, "Realised equal to strike pays zero"
assert variance_swap_payoff([0.001] * 20, 20, 100_000) < 0, "Low realised vol: the long variance position loses"
--- hint
Realised vol in points is `100 * np.sqrt(252 * np.mean(r**2))`; the variance notional is `vega_notional / (2 * strike_vol)`.
:::

:::callout key Key takeaways
- Implied volatility is a price; realised volatility is a measurement, $\sqrt{\tfrac{252}{n}\sum r_t^2}$. Volatility trading bets on the gap between them.
- A delta-hedged option earns about $\tfrac12\Gamma S^2(\sigma_{\text{realised}}^2 - \sigma_{\text{implied}}^2)\,dt$: gamma gains against theta rent.
- An at-the-money straddle costs about $0.8\,\sigma S\sqrt{T}$, the expected size of the move; a call costs about half.
- A variance swap pays $N_{\text{var}}(\sigma_{\text{realised}}^2 - K_{\text{var}}^2)$, a pure and convex bet on volatility. Its fair strike comes from options weighted by $1/K^2$, so the skew puts it above at-the-money implied volatility.
- The VIX is the S&P 500's 30-day variance swap rate. VIX futures usually sit in contango, so long-volatility products bleed and short-volatility products eventually blow up.
- Option sellers earn a volatility risk premium for crash risk. Dispersion trades sell index volatility, buy single-stock volatility and are short correlation.
:::

:::quiz
Q: Estimate the price of a 1-year ATM straddle on a \$100 stock with 25% implied volatility.
= 20 ~ 3%
H: An ATM straddle is a call plus a put, so it is worth about twice $0.4\,S\,\sigma\sqrt{T}$, i.e. $0.8\,S\,\sigma\sqrt{T}$.
E: $0.8 \times 100 \times 0.25 \times \sqrt{1} = 20$. The exact Black–Scholes value with zero rates is about 19.9.

Q: A delta-hedged long option position makes money when…
+ Realised volatility exceeds the implied volatility you paid
- The stock goes up
- Implied volatility stays constant
- Time passes quickly
H: A hedged option has no view on direction. It pays $\tfrac12\Gamma(\Delta S)^2$ from moves and theta for time; theta was set by the implied volatility you paid.
E: Hedged P&L is about $\tfrac12\Gamma S^2(\sigma_r^2 - \sigma_i^2)\,dt$.

Q: A variance swap has strike 20 vol and variance notional 2,500 per vol-point squared. Realised volatility is 25. What does the long side receive?
= 562500
H: A variance swap pays notional × (realised vol² − strike vol²), with the vols in points.
E: $2{,}500 \times (25^2 - 20^2) = 2{,}500 \times 225 = 562{,}500$.

Q: Index implied vol is 15% and the average single-stock implied vol is 25% (many stocks, equal weights). What is the implied correlation, roughly?
= 0.36 ~ 2%
H: With many equally weighted stocks, index variance $\approx \rho \times$ (average single-stock vol)². Solve for $\rho$.
E: $\rho \approx \sigma_I^2/\bar\sigma^2 = 0.0225/0.0625 = 0.36$.

Q: Why does an equity-index variance swap strike usually sit *above* ATM implied vol?
+ The replicating portfolio weights OTM puts by $1/K^2$, and those puts carry high implied vols
- Variance swaps are less liquid
- Because of the interest rate
- Variance is always larger than volatility
H: A variance swap is replicated with options at every strike, weighted by $1/K^2$, which leans on low strikes. Are low-strike index options cheap or expensive in implied-vol terms?
E: The skew makes low-strike options expensive, and the replication leans on exactly those options.

Q: Systematically selling index options has historically earned…
+ A volatility risk premium, paid for bearing crash risk
- A riskless arbitrage profit
- Nothing on average
- Returns with strong positive skew
H: Option sellers usually collect small premiums, but occasionally pay out a lot in a crash. Is that compensation for a risk, a free lunch, or nothing?
E: Option sellers usually win small and occasionally lose big; the premium compensates for that.
:::
