---
id: markets-volatility
title: Markets & Volatility Trading
description: Futures curves, FX conventions, carry, variance swaps, the VIX and dispersion.
icon: Globe
---

Q: Cost-of-carry futures price with storage $u$ and convenience yield $y$
A: $F = S\,e^{(r + u - y)T}$. For an equity index, $F = S e^{(r - q)T}$.

Q: Contango vs backwardation
A: Contango: later contracts cost more. Backwardation: later contracts cost less, typical when supply is tight and the convenience yield is high.

Q: Roll yield in contango, with flat spot
A: Negative: each roll sells the cheaper expiring contract and buys a dearer one, so a rolled long position bleeds about $u - y$ a year against spot.

Q: What happens to the basis $S - F$ at expiry?
A: It converges to zero, otherwise you could buy one and deliver against the other.

Q: Covered interest parity forward
A: $F = S\,e^{(r_{\text{quote}} - r_{\text{base}})T}$. The higher-yielding currency trades at a forward discount.

Q: Forward premium puzzle
A: Uncovered interest parity fails: high-yield currencies tend not to depreciate enough, so the carry trade earns a premium, with crash risk.

Q: 25-delta risk reversal and butterfly
A: $\text{RR} = \sigma_{25C} - \sigma_{25P}$ (skew); $\text{BF} = \tfrac12(\sigma_{25C} + \sigma_{25P}) - \sigma_{\text{ATM}}$ (curvature).

Q: ATM straddle rule of thumb
A: Straddle $\approx 0.8\,\sigma S\sqrt T$; one ATM call or put $\approx 0.4\,\sigma S\sqrt T$.

Q: Delta-hedged option P&L over $dt$
A: $\tfrac12\Gamma S^2(\sigma_{\text{realised}}^2 - \sigma_{\text{implied}}^2)\,dt$. Gamma earns, theta pays rent.

Q: Variance swap payoff and vega notional
A: $N_{\text{var}}(\sigma_r^2 - K^2)$ in vol points, with $N_{\text{vega}} = 2K\,N_{\text{var}}$.

Q: Why does a variance swap strike exceed ATM vol in equities?
A: Replication weights OTM options by $1/K^2$, and the skew makes low-strike puts expensive.

Q: What is the VIX?
A: The 30-day variance swap rate on the S&P 500, computed from listed option prices.

Q: Volatility risk premium
A: Implied vol has, on average, exceeded subsequent realised vol, so option sellers earn a premium for bearing crash risk.

Q: Implied correlation (many equal stocks)
A: $\rho \approx \sigma_{\text{index}}^2/\bar\sigma_{\text{stock}}^2$. A dispersion trade is short index vol, long single-stock vol: short correlation.

Q: Perpetual future funding
A: Periodic payments (often every 8 hours) from longs to shorts when the perp is above spot, and the reverse when below. They keep the perp near spot.

Q: Annualised futures basis
A: $(F/S - 1) \times 365/\text{days}$. Cash-and-carry (long spot, short future) locks it in.
