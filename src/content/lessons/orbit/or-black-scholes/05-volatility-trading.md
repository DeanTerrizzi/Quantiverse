---
id: volatility-trading
title: Trading Volatility
summary: Implied vs realised, the gamma–theta trade-off, straddles, variance swaps, the VIX, the volatility risk premium and dispersion.
minutes: 28
xp: 90
tags: volatility, straddles, variance swaps, vix, dispersion
added: 0.2.0
---

An option trader who delta-hedges has no view on direction. What remains is a bet on **volatility**: will the stock move more or less than the option price implies? Volatility is an asset class of its own, with its own instruments, risk premium and spectacular blow-ups.

## Implied vs realised

**Implied volatility** is the price: the $\sigma$ that makes Black–Scholes match the market. **Realised volatility** is what actually happens:
$$\sigma_{\text{realised}} = \sqrt{\frac{252}{n}\sum_{t=1}^{n} r_t^2},$$
using daily log returns $r_t$ (vol traders often skip demeaning). Buy options when you expect realised to exceed implied. Sell them when you expect the opposite.

## The gamma–theta trade-off

Hold a long call and delta-hedge it continuously. Over a short interval the hedged position earns
$$d\Pi \approx \tfrac12\,\Gamma S^2\left(\sigma_{\text{realised}}^2 - \sigma_{\text{implied}}^2\right)dt.$$
**Gamma** pays you when the stock moves; **theta** charges you rent every day. At the implied volatility the two cancel on average. That is what "implied" means. The P&L is weighted by $\Gamma S^2$, so *where* the stock moves matters too: a big move far from the strike, where gamma is small, earns little.

:::widget delta-hedging
:::

## Straddles: the simplest vol trade

A long **straddle** (an ATM call plus an ATM put) profits from big moves in either direction. A rule of thumb every trader knows:
$$\text{ATM straddle} \approx 0.8\,\sigma S\sqrt{T}, \qquad \text{ATM call} \approx 0.4\,\sigma S\sqrt{T}.$$
The 0.8 is $\sqrt{2/\pi}$, the mean absolute value of a standard normal. With $S = 100$, $\sigma = 20\%$ and one month to expiry, the straddle costs about $0.8 \times 100 \times 0.2 \times 0.289 \approx 4.6$. The market is pricing an average move of about \$4.60.

:::callout interview Quick implied vol
"A 1-month ATM call on a \$100 stock costs \$4. What vol is implied?" Invert the rule of thumb: $\sigma \approx 4/(0.4 \times 100 \times \sqrt{1/12}) \approx 35\%$. Then compare it with the stock's realised vol.
:::

## Variance swaps

A straddle's vol exposure drifts as the stock moves away from the strike. A **variance swap** gives clean exposure. At maturity it pays
$$N_{\text{var}} \times \left(\sigma_{\text{realised}}^2 - K_{\text{var}}^2\right),$$
with volatilities in vol points, so 20% counts as 20. Traders size trades by **vega notional**, $N_{\text{vega}} = 2K\,N_{\text{var}}$: the P&L for a 1-point move in realised vol near the strike.

The fair strike comes from a static portfolio of options weighted by $1/K^2$ (Carr–Madan replication):
$$K_{\text{var}}^2 = \frac{2e^{rT}}{T}\int_0^\infty \frac{\text{OTM option}(K)}{K^2}\,dK.$$
OTM puts carry high implied vols in equity markets and receive large weights at low strikes, so **variance swap strikes sit above ATM implied vol**. Realised variance is convex in returns, so a short variance position loses heavily in a crash, much more than a short straddle.

## The VIX

The **VIX** is the 30-day variance swap rate on the S&P 500, computed by Cboe from listed option prices with the replication formula above. It is often called the "fear gauge". VIX futures usually trade in **contango**, above spot VIX, so rolling long VIX exposure bleeds steadily, while short-vol products earned that roll... until they didn't.

:::callout history Volmageddon, 5 February 2018
The VIX more than doubled in a single day. The exchange-traded note XIV, which delivered the *inverse* of daily VIX futures returns, lost over 90% of its value overnight and was shut down. Products that earn small, steady premiums for bearing crash risk eventually pay out in a crash.
:::

## The volatility risk premium

On average, index implied volatility has exceeded subsequent realised volatility. Investors pay up for protection, so option sellers earn a premium for bearing crash risk. Systematic option selling has historically made money most of the time and lost a lot occasionally. The premium is compensation for those losses, not a free lunch.

## Dispersion and correlation

Index variance depends on single-stock vols *and* their correlations:
$$\sigma_I^2 = \sum_i w_i^2\sigma_i^2 + \sum_{i \ne j} w_i w_j \sigma_i \sigma_j \rho_{ij}.$$
Solve for one average $\rho$ using implied vols and you get **implied correlation**. With many stocks of equal weight and volatility, $\rho_{\text{implied}} \approx \sigma_I^2/\bar\sigma^2$. A **dispersion trade** sells index volatility and buys single-stock volatility. It profits when stocks move a lot but independently (low realised correlation). It is mostly a short-correlation trade, and it hurts in crises, when correlations jump towards 1.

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

:::quiz
Q: Estimate the price of a 1-year ATM straddle on a \$100 stock with 25% implied volatility.
= 20 ~ 3%
E: $0.8 \times 100 \times 0.25 \times \sqrt{1} = 20$. The exact Black–Scholes value with zero rates is about 19.9.

Q: A delta-hedged long option position makes money when…
+ Realised volatility exceeds the implied volatility you paid
- The stock goes up
- Implied volatility stays constant
- Time passes quickly
E: Hedged P&L is about $\tfrac12\Gamma S^2(\sigma_r^2 - \sigma_i^2)\,dt$.

Q: A variance swap has strike 20 vol and variance notional 2,500 per vol-point squared. Realised volatility is 25. What does the long side receive?
= 562500
E: $2{,}500 \times (25^2 - 20^2) = 2{,}500 \times 225 = 562{,}500$.

Q: Index implied vol is 15% and the average single-stock implied vol is 25% (many stocks, equal weights). What is the implied correlation, roughly?
= 0.36 ~ 2%
E: $\rho \approx \sigma_I^2/\bar\sigma^2 = 0.0225/0.0625 = 0.36$.

Q: Why does an equity-index variance swap strike usually sit *above* ATM implied vol?
+ The replicating portfolio weights OTM puts by $1/K^2$, and those puts carry high implied vols
- Variance swaps are less liquid
- Because of the interest rate
- Variance is always larger than volatility
E: The skew makes low-strike options expensive, and the replication leans on exactly those options.

Q: Systematically selling index options has historically earned…
+ A volatility risk premium, paid for bearing crash risk
- A riskless arbitrage profit
- Nothing on average
- Returns with strong positive skew
E: Option sellers usually win small and occasionally lose big; the premium compensates for that.
:::
