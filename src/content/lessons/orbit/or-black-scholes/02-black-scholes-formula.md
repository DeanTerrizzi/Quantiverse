---
id: black-scholes-formula
title: The Black–Scholes Formula
summary: The most famous equation in finance — its assumptions, its derivation sketch and how to read every term.
minutes: 24
xp: 75
tags: black-scholes, options, pricing
---

In 1973 Fischer Black, Myron Scholes and Robert Merton showed how to price an option by dynamic replication. The result transformed finance: options exchanges boomed, banks built derivatives desks, and quants became indispensable. Scholes and Merton received the 1997 Nobel prize in economics (Black had died in 1995).

## The assumptions

1. The stock follows GBM with constant volatility $\sigma$.
2. The risk-free rate $r$ is constant.
3. No dividends (or a known continuous yield $q$).
4. Trading is continuous, frictionless and unrestricted (no costs, short selling allowed, any fraction of a share).
5. No arbitrage.

Every one of these is false in practice — and yet the model is the market's common language.

## The formula

For a European call and put on a stock with dividend yield $q$:

$$C = S e^{-qT} N(d_1) - K e^{-rT} N(d_2),$$
$$P = K e^{-rT} N(-d_2) - S e^{-qT} N(-d_1),$$

where $N$ is the standard normal CDF and
$$d_1 = \frac{\ln(S/K) + \left(r - q + \tfrac12\sigma^2\right)T}{\sigma\sqrt T}, \qquad d_2 = d_1 - \sigma\sqrt T.$$

## Reading the formula

Think of the call as "receive the stock if it finishes above $K$, pay $K$ if it finishes above $K$":

- $Ke^{-rT}N(d_2)$: the present value of paying $K$, times the **risk-neutral probability** of exercise $N(d_2)$.
- $Se^{-qT}N(d_1)$: the present value of receiving the stock in the exercise states. $N(d_1)$ is the exercise probability under the *stock* measure — and also the call's **delta**.

:::callout example Worked example
$S = 100$, $K = 100$, $T = 1$, $r = 5\%$, $\sigma = 20\%$, $q = 0$:
$$d_1 = \frac{0 + (0.05 + 0.02)}{0.2} = 0.35, \qquad d_2 = 0.15.$$
$N(0.35) = 0.6368$ and $N(0.15) = 0.5596$, so
$$C = 100(0.6368) - 100e^{-0.05}(0.5596) = 63.68 - 53.23 = 10.45.$$
By put–call parity, $P = 10.45 - 100 + 95.12 = 5.57$.
:::

:::widget black-scholes
{"S": 100, "K": 100, "days": 365, "sigma": 0.2, "r": 0.05}
:::

## How the derivation goes

1. Hold a short option and $\Delta = \partial V/\partial S$ shares. By Itô's lemma, the random $dW$ terms cancel: the portfolio is instantaneously riskless.
2. A riskless portfolio must earn $r$ (no arbitrage). That gives the **Black–Scholes PDE**:
$$\frac{\partial V}{\partial t} + \tfrac12\sigma^2 S^2\frac{\partial^2 V}{\partial S^2} + rS\frac{\partial V}{\partial S} - rV = 0.$$
3. Solve with the boundary condition $V(S, T) = \max(S - K, 0)$ — or, equivalently, compute the risk-neutral expectation directly.

The drift $\mu$ cancels out of the hedged portfolio. That's why it doesn't appear in the formula.

## What moves the price

| Input ↑ | Call | Put |
|---|---|---|
| Spot $S$ | ↑ | ↓ |
| Strike $K$ | ↓ | ↑ |
| Volatility $\sigma$ | ↑ | ↑ |
| Time $T$ | ↑ (usually) | ↑ (usually) |
| Rate $r$ | ↑ | ↓ |
| Dividend yield $q$ | ↓ | ↑ |

:::callout tip A mental-math shortcut
For an at-the-money option with small $r$: $C \approx P \approx 0.4\, S\sigma\sqrt{T}$ (since $1/\sqrt{2\pi} \approx 0.4$). With $S = 100$, $\sigma = 20\%$, $T = 1$: about \$8. Traders use this constantly.
:::

:::quiz
Q: For $S = K$, $r = q = 0$, $\sigma = 25\%$ and $T = 1$, what is $d_1$?
= 0.125
E: $d_1 = \frac{0 + 0.5 \times 0.0625}{0.25} = \frac{0.03125}{0.25} = 0.125$.

Q: Using the ATM approximation, estimate a 3-month at-the-money call on a \$200 stock with 30% volatility (in dollars).
= 0.4*200*0.3*0.5 ~ 3%
E: $0.4 \times 200 \times 0.3 \times \sqrt{0.25} = 0.4 \times 200 \times 0.15 = 12$.

Q: What does $N(d_2)$ represent?
- The real-world probability the call is exercised
+ The risk-neutral probability the call finishes in the money
- The call's delta
- The call's gamma
E: $N(d_2) = \Q(S_T > K)$. $N(d_1)$ is the call's delta.

Q: Which input does **not** appear in the Black–Scholes formula?
- The risk-free rate
- Volatility
+ The stock's expected return $\mu$
- Time to expiry
E: Hedging eliminates the dependence on $\mu$.

Q: $C = 7$, $S = 50$, $K = 50$, $r = 4\%$, $T = 1$, no dividends. What is the put price? (2 decimals)
= 7 - 50 + 50*e^(-0.04) ~ 0.01
E: Parity: $P = 7 - 50 + 50e^{-0.04} = 7 - 50 + 48.04 = 5.04$.

Q: Increasing the dividend yield $q$ (all else equal)…
+ lowers the call price and raises the put price
- raises both
- lowers both
- has no effect
E: Dividends reduce the forward price $Se^{(r-q)T}$, hurting calls and helping puts.
:::
