---
id: finance-basics
title: Returns, Rates & Bonds
description: Compounding, returns, risk metrics and fixed-income essentials.
icon: Coins
---

Q: Continuous compounding future value
A: $FV = PV\,e^{rT}$.

Q: Simple vs. log return
A: $R = \frac{P_1}{P_0} - 1$; $r = \ln\frac{P_1}{P_0} = \ln(1 + R)$. Log returns add over time; simple returns add across assets (weighted).

Q: Volatility drag
A: Geometric mean $\approx$ arithmetic mean $- \sigma^2/2$.

Q: Annualising volatility from daily data
A: $\sigma_{\text{annual}} = \sigma_{\text{daily}}\sqrt{252}$ (assumes independent returns).

Q: Sharpe ratio
A: $SR = \dfrac{\E[R - r_f]}{\sigma(R - r_f)}$; annualise a daily Sharpe by $\times\sqrt{252}$. Invariant to leverage.

Q: Probability of a losing year for Sharpe $SR$ (normal returns)
A: $\Phi(-SR)$: about 31% for 0.5, 16% for 1, 2% for 2.

Q: Maximum drawdown
A: $\max_t\left(1 - V_t/\max_{s\le t}V_s\right)$ — the worst peak-to-trough fall.

Q: Gain needed to recover from a loss $L$
A: $\frac{L}{1 - L}$. A 50% loss needs +100%.

Q: Present value of a perpetuity / growing perpetuity
A: $C/r$ and $C/(r - g)$ (for $g < r$).

Q: Rule of 72
A: Doubling time $\approx 72/(\text{rate in }\%)$ years.

Q: Bond price
A: Present value of coupons and face value discounted at the yield: $P = \sum_k \frac{CF_k}{(1 + y/m)^k}$.

Q: Modified duration and price sensitivity
A: $\frac{\Delta P}{P} \approx -D\,\Delta y + \tfrac12 C(\Delta y)^2$.

Q: Duration of a zero-coupon bond
A: Macaulay duration equals its maturity.

Q: DV01
A: Dollar price change for a 1bp yield move: $\approx D \times P \times 0.0001$.

Q: Forward rate between $T_1$ and $T_2$ (continuous)
A: $f = \dfrac{y_2T_2 - y_1T_1}{T_2 - T_1}$.
