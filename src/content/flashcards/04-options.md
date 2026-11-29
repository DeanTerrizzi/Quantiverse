---
id: options
title: Options & Greeks
description: Payoffs, parity, Black–Scholes and the Greeks.
icon: Scale
---

Q: Forward price of a non-dividend stock
A: $F_0 = S_0e^{rT}$ (with dividend yield $q$: $S_0e^{(r-q)T}$).

Q: Put–call parity (European, dividend yield $q$)
A: $C - P = S_0e^{-qT} - Ke^{-rT}$.

Q: Black–Scholes call price
A: $C = Se^{-qT}N(d_1) - Ke^{-rT}N(d_2)$, $d_{1,2} = \dfrac{\ln(S/K) + (r - q \pm \tfrac12\sigma^2)T}{\sigma\sqrt T}$.

Q: What is $N(d_2)$?
A: The risk-neutral probability that the call finishes in the money.

Q: ATM option price approximation
A: $C \approx P \approx 0.4\,S\sigma\sqrt{T}$.

Q: Call delta (Black–Scholes)
A: $e^{-qT}N(d_1)$; put delta $= -e^{-qT}N(-d_1)$.

Q: Gamma
A: $\Gamma = \dfrac{e^{-qT}N'(d_1)}{S\sigma\sqrt T}$ — same for calls and puts, largest ATM near expiry.

Q: Vega
A: $Se^{-qT}N'(d_1)\sqrt{T}$ — largest ATM for long-dated options.

Q: Gamma–theta relationship
A: For a delta-hedged option (small $r$): $\Theta \approx -\tfrac12\sigma^2S^2\Gamma$. Long gamma pays theta.

Q: Delta-hedged option P&L
A: $\approx \tfrac12\Gamma S^2(\sigma_{\text{realized}}^2 - \sigma_{\text{implied}}^2)\,dt$ per step — a bet on realized vs. implied volatility.

Q: Risk-neutral probability in a one-step binomial tree
A: $p^* = \dfrac{e^{r\Delta t} - d}{u - d}$.

Q: CRR tree parameters
A: $u = e^{\sigma\sqrt{\Delta t}}$, $d = 1/u$.

Q: Early exercise of an American call on a non-dividend stock
A: Never optimal — its value always exceeds the exercise value.

Q: In–out parity for barriers
A: Knock-in + knock-out (same barrier, strike, expiry) = vanilla option.

Q: Cash-or-nothing call price
A: $e^{-rT}N(d_2)$ per \$1 of payoff.

Q: The volatility skew in equity indices
A: OTM puts trade at higher implied volatility than OTM calls — demand for crash protection and fat left tails.
