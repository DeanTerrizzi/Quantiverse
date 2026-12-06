---
id: black-scholes-formula
title: The Black–Scholes Formula
summary: The most famous equation in finance — its assumptions, its derivation sketch and how to read every term.
minutes: 32
xp: 75
tags: black-scholes, options, pricing
requires: risk-neutral-pricing, put-call-parity
---

In 1973, Fischer Black, Myron Scholes and Robert Merton showed how to price an option by **dynamic replication**: continuously adjusting a portfolio of stock and cash so that it copies the option. The result transformed finance. Options exchanges boomed, banks built derivatives desks, and quants became indispensable. Scholes and Merton received the 1997 Nobel prize in economics (Black had died in 1995).

This lesson gives you the formula, a way to read every term, a fully worked example, and a sketch of where it comes from.

## The assumptions

1. The stock follows geometric Brownian motion, with a constant volatility $\sigma$.
2. The risk-free interest rate $r$ is constant.
3. The stock pays no dividends, or a known continuous dividend yield $q$.
4. Trading is continuous and frictionless: you can trade any amount, at any moment, at no cost, including fractions of a share and short sales.
5. There's no arbitrage.

Every one of these is false in practice, and yet the model is the market's common language. As you'll see in *Delta Hedging & Implied Volatility*, traders keep the formula and adjust one input to match the market.

## The formula

For a European call and put on a stock with dividend yield $q$:

$$C = S e^{-qT} N(d_1) - K e^{-rT} N(d_2)$$

$$P = K e^{-rT} N(-d_2) - S e^{-qT} N(-d_1)$$

where

$$d_1 = \frac{\ln(S/K) + \left(r - q + \tfrac12\sigma^2\right)T}{\sigma\sqrt T}, \qquad d_2 = d_1 - \sigma\sqrt T$$

:::symbols
**In words:** a call is worth the stock you'll receive if you exercise, minus the strike you'll pay, each weighted by a normal probability.
$S$ — today's stock price
$K$ — the strike
$T$ — the time to expiry, in years
$r$, $q$ — the risk-free rate and the dividend yield, continuously compounded
$\sigma$ — the volatility per year
$\sigma\sqrt{T}$ — the volatility over the option's whole life
$N(x)$ — the chance that a standard normal variable comes out below $x$ (also written $\Phi$)
$d_1$, $d_2$ — how far the stock is above the strike, measured in units of $\sigma\sqrt T$, with small adjustments for drift
:::

## Reading the formula

Think of a call as two pieces: "receive the stock if it finishes above $K$" minus "pay $K$ if it finishes above $K$".

- **$Ke^{-rT}N(d_2)$** is today's value of paying the strike, $Ke^{-rT}$, times the **risk-neutral probability** that you'll exercise, $N(d_2)$.
- **$Se^{-qT}N(d_1)$** is today's value of receiving the stock in the states where you exercise. $N(d_1)$ is also the call's **delta** (times $e^{-qT}$ when there are dividends): how much the call's price changes for each \$1 move in the stock.

Why two different probabilities? Because the stock is worth the most in exactly the states where you receive it, so its expected value in those states is more than $S \times N(d_2)$. The "Going deeper" section below makes this exact.

:::callout example Worked example
$S = 100$, $K = 100$, $T = 1$, $r = 5\%$, $\sigma = 20\%$, $q = 0$:
$$d_1 = \frac{0 + (0.05 + 0.02)}{0.2} = 0.35, \qquad d_2 = 0.15.$$
$N(0.35) = 0.6368$ and $N(0.15) = 0.5596$, so
$$\begin{aligned} C &= 100(0.6368) - 100e^{-0.05}(0.5596) \\ &= 63.68 - 53.23 = 10.45. \end{aligned}$$
By put–call parity, $P = 10.45 - 100 + 95.12 = 5.57$.
:::

Step by step, that example is:
1. $\ln(S/K) = \ln 1 = 0$: the option is at the money.
2. $(r + \tfrac12\sigma^2)T = 0.05 + \tfrac12(0.2)^2 = 0.05 + 0.02 = 0.07$.
3. $\sigma\sqrt T = 0.2$, so $d_1 = 0.07/0.2 = 0.35$ and $d_2 = 0.35 - 0.2 = 0.15$.
4. Look up $N(0.35)$ and $N(0.15)$ with a calculator or a normal table.
5. Discount the strike: $100e^{-0.05} \approx 95.12$, and multiply by $N(d_2)$: $95.12 \times 0.5596 \approx 53.23$.
6. Subtract it from $100 \times 0.6368 = 63.68$, giving \$10.45.

Change the inputs below and watch the price, and its sensitivities, respond:

:::widget black-scholes
{"S": 100, "K": 100, "days": 365, "sigma": 0.2, "r": 0.05}
:::

## How the derivation goes

1. **Hedge.** Sell one option and buy $\Delta = \partial V/\partial S$ shares, where $\partial V/\partial S$ is how much the option's value $V$ changes per \$1 change in the stock (a partial derivative, from *Calculus for Quants*). Over a tiny time step, Itô's lemma (the $dW^2 = dt$ rule from *Brownian Motion*) shows that the random parts of the option and the shares cancel exactly. For that instant, the portfolio is riskless.
2. **No arbitrage.** A riskless portfolio must earn exactly the risk-free rate. Writing that down gives the **Black–Scholes PDE**, a *partial differential equation* linking the option's value to its rates of change:

   $$\frac{\partial V}{\partial t} + \tfrac12\sigma^2 S^2\frac{\partial^2 V}{\partial S^2} + rS\frac{\partial V}{\partial S} - rV = 0.$$

3. **Solve.** Solve the PDE with the condition that at expiry the option is worth its payoff, $V(S, T) = \max(S - K, 0)$. Or, equivalently, compute the risk-neutral expectation from the last lesson directly. *Feynman–Kac & the Black–Scholes PDE* shows why both routes agree.

:::symbols Reading the PDE
**In words:** a hedged option's time decay, plus the profit from the stock's wiggles, must add up to the risk-free return.
$\partial V/\partial t$ — how the option's value changes as time passes (**theta**)
$\partial^2 V/\partial S^2$ — how fast the delta itself changes as the stock moves (**gamma**)
$\tfrac12\sigma^2 S^2\,\partial^2 V/\partial S^2$ — the extra term that $dW^2 = dt$ creates
$rS\,\partial V/\partial S - rV$ — the financing: interest on the shares and on the cash
:::

The stock's expected return $\mu$ cancels out of the hedged portfolio, which is why it doesn't appear anywhere in the formula.

:::reveal Going deeper: the formula as an expectation
Under $\Q$, $\ln S_T = \ln S + (r - q - \tfrac12\sigma^2)T + \sigma\sqrt T Z$ with $Z \sim N(0, 1)$. The call pays $S_T - K$ when $S_T > K$, so
$$C = e^{-rT}\left(\E^{\Q}[S_T\,\mathbf{1}_{S_T > K}] - K\,\Q(S_T > K)\right),$$
where $\mathbf{1}_{S_T > K}$ is 1 when $S_T > K$ and 0 otherwise.
- **The strike term.** $S_T > K$ exactly when $Z > -d_2$, so $\Q(S_T > K) = N(d_2)$.
- **The stock term.** $S_T = S e^{(r - q)T}\,e^{\sigma\sqrt T Z - \sigma^2 T/2}$. The factor $e^{\sigma\sqrt T Z - \sigma^2 T/2}$ tilts the distribution of $Z$ to a normal with mean $\sigma\sqrt T$ (complete the square in the normal density). So the expectation is $S e^{(r-q)T} \times P(Z + \sigma\sqrt T > -d_2) = S e^{(r-q)T} N(d_2 + \sigma\sqrt T) = Se^{(r-q)T}N(d_1)$.

Discounting gives $C = Se^{-qT}N(d_1) - Ke^{-rT}N(d_2)$. The tilt is a change of measure to the **stock measure**, under which $N(d_1)$ is the probability of exercise.
:::

## What moves the price

| Input ↑ | Call | Put |
|---|---|---|
| Spot $S$ | ↑ | ↓ |
| Strike $K$ | ↓ | ↑ |
| Volatility $\sigma$ | ↑ | ↑ |
| Time $T$ | ↑ (usually) | ↑ (usually) |
| Rate $r$ | ↑ | ↓ |
| Dividend yield $q$ | ↓ | ↑ |

The reasons:
- A higher stock price makes the right to buy worth more, and the right to sell worth less. A higher strike does the opposite.
- Higher volatility helps both, because option payoffs are convex (from *Options & Payoffs*).
- More time usually helps both, as there's more room for big moves. The exceptions: a deep in-the-money European put, whose holder would rather receive the strike sooner, and calls on stocks paying large dividends.
- A higher interest rate lowers today's value of the strike, which helps the call (you pay it) and hurts the put (you receive it).
- Dividends go to shareholders, not option holders, and the share price drops when they're paid: bad for calls, good for puts.

:::callout tip A mental-math shortcut
For an at-the-money option with small $r$: $C \approx P \approx 0.4\, S\sigma\sqrt{T}$ (since $1/\sqrt{2\pi} \approx 0.4$). With $S = 100$, $\sigma = 20\%$, $T = 1$: about \$8. Traders use this constantly.
:::

Where does it come from? At the money with $r = 0$, $d_1 = \tfrac12\sigma\sqrt T$ and $d_2 = -\tfrac12\sigma\sqrt T$, so $C = S\,(N(d_1) - N(d_2))$: the chance a standard normal lands in a small band of width $\sigma\sqrt T$ around 0. That's about the band's width times the height of the bell curve at 0, which is $1/\sqrt{2\pi} \approx 0.4$. The exact price for the example in the tip is \$7.97.

:::callout key Key takeaways
- $C = Se^{-qT}N(d_1) - Ke^{-rT}N(d_2)$ and $P = Ke^{-rT}N(-d_2) - Se^{-qT}N(-d_1)$, with $d_2 = d_1 - \sigma\sqrt T$.
- $N(d_2)$ is the risk-neutral probability of exercise; $N(d_1)$ is the call's delta.
- The derivation: hedge with $\Delta$ shares, so the risk cancels; a riskless portfolio earns $r$; this gives the Black–Scholes PDE.
- The expected return $\mu$ never appears.
- At the money, $C \approx 0.4\,S\sigma\sqrt T$.
:::

:::quiz
Q: For $S = K$, $r = q = 0$, $\sigma = 25\%$ and $T = 1$, what is $d_1$?
= 0.125
H: $d_1 = \dfrac{\ln(S/K) + (r - q + \sigma^2/2)T}{\sigma\sqrt{T}}$. With $S = K$ and zero rates, the log term and the rates drop out.
E: $d_1 = \frac{0 + 0.5 \times 0.0625}{0.25} = \frac{0.03125}{0.25} = 0.125$.

Q: Using the ATM approximation, estimate a 3-month at-the-money call on a \$200 stock with 30% volatility (in dollars).
= 0.4*200*0.3*0.5 ~ 3%
H: At the money, a call is worth roughly $0.4 \times S \times \sigma\sqrt{T}$. Three months is $T = 0.25$ years, so $\sqrt{T} = 0.5$.
E: $0.4 \times 200 \times 0.3 \times \sqrt{0.25} = 0.4 \times 200 \times 0.15 = 12$.

Q: What does $N(d_2)$ represent?
- The real-world probability the call is exercised
+ The risk-neutral probability the call finishes in the money
- The call's delta
- The call's gamma
H: In $C = S N(d_1) - K e^{-rT} N(d_2)$, the second term is what you pay at the strike, weighted by how likely you are to pay it, under the pricing measure.
E: $N(d_2) = \Q(S_T > K)$. $N(d_1)$ is the call's delta.

Q: Which input does **not** appear in the Black–Scholes formula?
- The risk-free rate
- Volatility
+ The stock's expected return $\mu$
- Time to expiry
H: Black–Scholes prices the option by hedging it with the stock. Once you are hedged, does it matter how fast the stock is *expected* to grow?
E: Hedging eliminates the dependence on $\mu$.

Q: $C = 7$, $S = 50$, $K = 50$, $r = 4\%$, $T = 1$, no dividends. What is the put price? (2 decimals)
= 7 - 50 + 50*e^(-0.04) ~ 0.01
H: Use put–call parity: $C - P = S - K e^{-rT}$. Rearrange it for $P$.
E: Parity: $P = 7 - 50 + 50e^{-0.04} = 7 - 50 + 48.04 = 5.04$.

Q: Increasing the dividend yield $q$ (all else equal)…
+ lowers the call price and raises the put price
- raises both
- lowers both
- has no effect
H: Dividends are paid to shareholders, not option holders, so they lower the forward price $S e^{(r-q)T}$. Which option gains from a lower forward, and which loses?
E: Dividends reduce the forward price $Se^{(r-q)T}$, hurting calls and helping puts.
:::
