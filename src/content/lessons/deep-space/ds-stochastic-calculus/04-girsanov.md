---
id: girsanov
title: Girsanov & Martingale Pricing
summary: Changing probability measures, the market price of risk, numéraires and the fundamental theorems made precise.
minutes: 26
xp: 85
tags: stochastic calculus, girsanov, risk-neutral, numeraire
---

Risk-neutral pricing says "switch to $\Q$, where the drift is $r$, and take expectations". **Girsanov's theorem** is the precise statement of how to switch, and the **change-of-numéraire** technique turns it into one of the most powerful tools in derivatives pricing.

## Changing measure

Two probability measures $\Prob$ and $\Q$ are **equivalent** if they agree on which events are impossible. The **Radon–Nikodym derivative** $Z = \frac{d\Q}{d\Prob}$ reweights outcomes:
$$\E^{\Q}[X] = \E^{\Prob}[Z X].$$

A discrete warm-up: a coin with $\Prob(H) = 0.6$. To make heads probability 0.5 under $\Q$, reweight heads by $0.5/0.6$ and tails by $0.5/0.4$. The density process tracks this reweighting over time.

## Girsanov's theorem

Let $W$ be a $\Prob$-Brownian motion and define
$$Z_t = \exp\!\left(-\int_0^t \lambda_s\,dW_s - \tfrac12\int_0^t \lambda_s^2\,ds\right),$$
a positive martingale (given mild conditions such as Novikov's). Define $\Q$ by $\frac{d\Q}{d\Prob} = Z_T$. Then
$$\tilde W_t = W_t + \int_0^t \lambda_s\,ds$$
is a **Brownian motion under $\Q$**.

Changing measure changes the **drift** of a Brownian motion, never its volatility (quadratic variation is the same under equivalent measures).

## From real-world to risk-neutral

Under $\Prob$: $dS_t = \mu S_t\,dt + \sigma S_t\,dW_t$. Choose the **market price of risk**
$$\lambda = \frac{\mu - r}{\sigma}.$$
Then $dW_t = d\tilde W_t - \lambda\,dt$ and
$$dS_t = \mu S\,dt + \sigma S\left(d\tilde W_t - \lambda\,dt\right) = rS_t\,dt + \sigma S_t\,d\tilde W_t.$$
Under $\Q$ the stock earns $r$, and $e^{-rt}S_t$ is a martingale.

:::callout key The fundamental theorems, precisely
1. **No arbitrage** ⟺ there exists an equivalent martingale measure under which discounted traded prices are martingales.
2. **Completeness** ⟺ that measure is unique. The *martingale representation theorem* guarantees that in a Brownian filtration every $\Q$-martingale is a stochastic integral $\int \phi\,d\tilde W$ — which is exactly a hedging strategy.
:::

## Numéraires

Prices are always measured in units of something. The **numéraire** is that unit. Risk-neutral pricing uses the bank account $B_t = e^{rt}$:
$$\frac{V_t}{B_t} = \E^{\Q}\left[\frac{V_T}{B_T}\,\middle|\,\mathcal{F}_t\right].$$

**Change of numéraire theorem:** for any positive traded asset $N$, there is a measure $\Q^N$ under which $V_t/N_t$ is a martingale:
$$V_t = N_t\,\E^{N}\left[\frac{V_T}{N_T}\,\middle|\,\mathcal{F}_t\right].$$

Useful choices:

- **Stock numéraire:** explains why the call formula has $S\,N(d_1)$ — $N(d_1)$ is the probability of exercise under the measure using the stock as numéraire.
- **T-forward measure** (zero-coupon bond numéraire $P(t,T)$): forward prices become martingales; essential for interest-rate derivatives with random rates.
- **Annuity measure:** makes swap rates martingales; gives Black's formula for swaptions.

:::callout example Worked example: deriving the call price by numéraires
$C = e^{-rT}\E^{\Q}[S_T\mathbf{1}_{S_T>K}] - Ke^{-rT}\Q(S_T > K)$. The second term is $Ke^{-rT}N(d_2)$ directly. For the first, switch to the stock measure: $e^{-rT}\E^{\Q}[S_T\mathbf{1}_{S_T>K}] = S_0\,\Q^S(S_T > K) = S_0N(d_1)$. Under $\Q^S$, the drift of $\ln S$ is $r + \frac12\sigma^2$ instead of $r - \frac12\sigma^2$, which is exactly why $d_1 = d_2 + \sigma\sqrt T$.
:::

:::quiz
Q: $\mu = 11\%$, $r = 3\%$, $\sigma = 40\%$. What is the market price of risk $\lambda$?
= 0.2
E: $\lambda = (0.11 - 0.03)/0.40 = 0.2$.

Q: Under an equivalent change of measure, which property of a Brownian motion can change?
+ Its drift
- Its volatility (quadratic variation)
- Its continuity
- Nothing at all
E: Girsanov shifts drift only; quadratic variation is invariant under equivalent measures.

Q: Which numéraire makes forward prices for delivery at $T$ martingales?
- The money-market account
+ The zero-coupon bond maturing at $T$
- The stock
- The annuity
E: Under the $T$-forward measure, prices expressed in units of $P(t, T)$ — forward prices — are martingales.

Q: In the Black–Scholes call formula, $N(d_1)$ is the probability of exercise under…
- The real-world measure
- The risk-neutral measure
+ The measure with the stock as numéraire
- The forward measure
E: Changing to the stock numéraire turns $e^{-rT}\E^{\Q}[S_T\mathbf{1}_{S_T>K}]$ into $S_0\Q^S(S_T>K) = S_0N(d_1)$.

Q: A coin has $\Prob(H) = 0.8$. What Radon–Nikodym weight on heads gives $\Q(H) = 0.5$?
= 0.625
E: $\frac{d\Q}{d\Prob}(H) = 0.5/0.8 = 0.625$ (and tails get $0.5/0.2 = 2.5$).
:::
