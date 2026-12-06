---
id: girsanov
title: Girsanov & Martingale Pricing
summary: Changing probability measures, the market price of risk, numéraires and the fundamental theorems made precise.
minutes: 38
xp: 85
tags: stochastic calculus, girsanov, risk-neutral, numeraire
requires: itos-lemma, risk-neutral-pricing
---

[Risk-Neutral Pricing](#/lesson/risk-neutral-pricing) said: switch to the measure $\Q$, where every asset's drift is the risk-free rate $r$, and take expectations. **Girsanov's theorem** is the precise statement of how to make that switch, and what it does to a Brownian motion.

The **change-of-numéraire** technique then turns it into one of the most powerful tools in derivatives pricing: by choosing what to measure prices in, you can often make a hard expectation easy.

## Changing measure

A probability **measure** is a way of assigning probabilities to outcomes. Two measures $\Prob$ and $\Q$ are **equivalent** if they agree on which events are impossible: $\Q$ may make things more or less likely, but never possible or impossible. Moving from one to the other means **reweighting** each outcome:

$$\E^{\Q}[X] = \E^{\Prob}[Z X], \qquad Z = \frac{d\Q}{d\Prob}$$

:::symbols
**In words:** an average under $\Q$ is an average under $\Prob$ with each outcome reweighted by $Z$.
$Z$ — the **Radon–Nikodym derivative**: for each outcome, its new probability divided by its old one
$\E^{\Prob}, \E^{\Q}$ — expectations computed with the probabilities of $\Prob$ and $\Q$
:::

$Z$ is always positive (because the measures are equivalent) and averages 1 under $\Prob$ (because the new probabilities still add up to 1).

A discrete warm-up: a coin has $\Prob(H) = 0.6$. To make heads probability 0.5 under $\Q$, reweight heads by $0.5/0.6 \approx 0.833$ and tails by $0.5/0.4 = 1.25$. Check with a bet paying 10 on heads: under $\Prob$ with weights, $0.6 \times 0.833 \times 10 = 5$, which is exactly $\E^{\Q}[X] = 0.5 \times 10$. Over several tosses, the weights multiply: two heads in a row get $0.833^2 \approx 0.694$. Tracking this running product over time gives the **density process** $Z_t = \E^{\Prob}[Z \mid \mathcal{F}_t]$, a $\Prob$-martingale.

## Girsanov's theorem

Let $W$ be a Brownian motion under $\Prob$, and define

$$Z_t = \exp\!\left(-\int_0^t \lambda_s\,dW_s - \tfrac12\int_0^t \lambda_s^2\,ds\right)$$

This is the exponential martingale from [Itô's Lemma](#/lesson/itos-lemma), a positive martingale under mild conditions such as **Novikov's** ($\E\big[\exp(\tfrac12\int_0^T \lambda_s^2\,ds)\big] < \infty$). Define $\Q$ by $\frac{d\Q}{d\Prob} = Z_T$. Then

$$\tilde W_t = W_t + \int_0^t \lambda_s\,ds$$

is a **Brownian motion under $\Q$**.

:::symbols
**In words:** reweighting paths by $Z_T$ turns $W$ into a Brownian motion with drift $-\lambda$; equivalently, $W$ plus $\lambda$ times time is a standard Brownian motion under the new measure.
$\lambda_s$ — the drift shift; it may vary over time and be random, as long as it's adapted
$Z_T$ — the reweighting of each whole path, from $\Prob$ to $\Q$
$\tilde W_t$ — the process that's a standard Brownian motion under $\Q$
:::

The intuition: with $\lambda > 0$, $Z_T$ is large on paths where $W$ ended low. Reweighting gives those paths more probability, so under $\Q$ the original $W$ drifts downwards, at rate $\lambda$. For constant $\lambda$, under $\Q$ the value $W_T = \tilde W_T - \lambda T$ is normal with mean $-\lambda T$ and the same variance $T$.

Changing measure changes the **drift** of a Brownian motion, never its volatility. Quadratic variation is computed path by path, and an equivalent measure keeps the same paths, only giving them different probabilities.

## From real-world to risk-neutral

Under $\Prob$, the stock follows $dS_t = \mu S_t\,dt + \sigma S_t\,dW_t$. Choose the **market price of risk**:

$$\lambda = \frac{\mu - r}{\sigma}$$

Then $dW_t = d\tilde W_t - \lambda\,dt$, and substituting:

$$dS_t = \mu S\,dt + \sigma S\left(d\tilde W_t - \lambda\,dt\right) = rS_t\,dt + \sigma S_t\,d\tilde W_t$$

Under $\Q$ the stock earns $r$, and the discounted price $e^{-rt}S_t$ is a martingale. For example, with $\mu = 12\%$, $r = 4\%$ and $\sigma = 32\%$, the market price of risk is $0.08/0.32 = 0.25$: the stock's Sharpe ratio. The volatility stays 32% under both measures.

:::callout key The fundamental theorems, precisely
1. **No arbitrage** ⟺ there exists an equivalent martingale measure under which discounted traded prices are martingales.
2. **Completeness** ⟺ that measure is unique. The *martingale representation theorem* guarantees that in a Brownian filtration every $\Q$-martingale is a stochastic integral $\int \phi\,d\tilde W$ — which is exactly a hedging strategy.
:::

## Numéraires

Prices are always measured in units of something: dollars today, or dollars at some future date, or shares of a stock. That unit is the **numéraire**. Risk-neutral pricing uses the bank account $B_t = e^{rt}$, and says that prices measured in units of the bank account are $\Q$-martingales:

$$\frac{V_t}{B_t} = \E^{\Q}\left[\frac{V_T}{B_T}\,\middle|\,\mathcal{F}_t\right]$$

The **change of numéraire theorem** says any positive traded asset $N$ can play that role. There's a measure $\Q^N$ under which prices measured in units of $N$ are martingales:

$$V_t = N_t\,\E^{N}\left[\frac{V_T}{N_T}\,\middle|\,\mathcal{F}_t\right]$$

:::symbols
**In words:** to price a payoff, measure it in units of $N$, average under the measure that goes with $N$, and convert back.
$N_t$ — the price of the numéraire asset, which must stay positive
$\E^N$ — expectation under $\Q^N$, whose density relative to $\Q$ is $\dfrac{N_T/B_T}{N_0/B_0}$
:::

The art is choosing $N$ to simplify the payoff. Useful choices:

- **Stock numéraire:** explains why the call formula has $S\,N(d_1)$. $N(d_1)$ is the probability of exercise under the measure that uses the stock as numéraire.
- **The $T$-forward measure** (the zero-coupon bond $P(t,T)$ as numéraire): forward prices become martingales. It's essential for interest-rate derivatives, where rates are random and can't be pulled out of the expectation.
- **The annuity measure:** makes swap rates martingales, which gives Black's formula for swaptions ([Caps, Floors & Swaptions with Normal Vols](#/lesson/normal-vol-options)).

:::callout example Worked example: deriving the call price by numéraires
$C = e^{-rT}\E^{\Q}[S_T\mathbf{1}_{S_T>K}] - Ke^{-rT}\Q(S_T > K)$. The second term is $Ke^{-rT}N(d_2)$ directly. For the first, switch to the stock measure: $e^{-rT}\E^{\Q}[S_T\mathbf{1}_{S_T>K}] = S_0\,\Q^S(S_T > K) = S_0N(d_1)$. Under $\Q^S$, the drift of $\ln S$ is $r + \frac12\sigma^2$ instead of $r - \frac12\sigma^2$, which is exactly why $d_1 = d_2 + \sigma\sqrt T$.
:::

Where does the new drift come from? The density of $\Q^S$ relative to $\Q$ is $\frac{S_T e^{-rT}}{S_0} = \exp\!\left(\sigma\tilde W_T - \tfrac12\sigma^2 T\right)$: a Girsanov density with $\lambda = -\sigma$. So under $\Q^S$, $\tilde W$ picks up drift $+\sigma$, and $\ln S$ picks up $+\sigma^2$.

:::reveal Going deeper: when Girsanov fails, jumps and incomplete markets
- **When $Z$ isn't a martingale.** If $\lambda$ grows too wild, the exponential can be a *strict* local martingale with $\E[Z_T] < 1$, and then $\Q$ isn't a probability measure: some probability "leaks away". Novikov's and Kazamaki's conditions rule this out.
- **Jumps.** For jump processes, an equivalent change of measure can also change how often jumps happen and how big they are, not just the drift. That's why jump models have many risk-neutral measures ([Jumps & Lévy Processes](#/lesson/jumps-levy)).
- **Incomplete markets.** With a source of risk that can't be traded away, such as random volatility, the market price of that risk isn't pinned down by no-arbitrage. Each choice gives a different $\Q$, and the market's choice shows up as the **volatility risk premium** ([Trading Volatility](#/lesson/volatility-trading)).
- **The pricing kernel.** Combining discounting with the change of measure gives the stochastic discount factor $M_T = e^{-rT}\,d\Q/d\Prob$, which links risk-neutral pricing to economic models of risk aversion.
:::

:::callout key Key takeaways
- A change of measure reweights outcomes by the Radon–Nikodym derivative $Z = d\Q/d\Prob$, which is positive and averages 1.
- Girsanov: reweighting by $\exp(-\int\lambda\,dW - \tfrac12\int\lambda^2\,dt)$ shifts a Brownian motion's drift by $-\lambda$ and leaves its volatility unchanged.
- With $\lambda = (\mu - r)/\sigma$, the market price of risk, the stock's drift becomes $r$: the risk-neutral measure.
- No arbitrage ⟺ an equivalent martingale measure exists; completeness ⟺ it's unique, and martingale representation gives the hedge.
- Any positive traded asset can be the numéraire. The stock numéraire gives $N(d_1)$, the $T$-forward measure makes forwards martingales, and the annuity measure makes swap rates martingales.
:::

:::quiz
Q: $\mu = 11\%$, $r = 3\%$, $\sigma = 40\%$. What is the market price of risk $\lambda$?
= 0.2
H: The market price of risk is the extra return earned per unit of volatility: $\lambda = (\mu - r)/\sigma$.
E: $\lambda = (0.11 - 0.03)/0.40 = 0.2$.

Q: Under an equivalent change of measure, which property of a Brownian motion can change?
+ Its drift
- Its volatility (quadratic variation)
- Its continuity
- Nothing at all
H: An equivalent measure keeps the same possible paths and only changes their probabilities. Re-weighting paths can tilt where they tend to go, but can it change how wiggly each path is?
E: Girsanov shifts drift only; quadratic variation is invariant under equivalent measures.

Q: Which numéraire makes forward prices for delivery at $T$ martingales?
- The money-market account
+ The zero-coupon bond maturing at $T$
- The stock
- The annuity
H: A forward price for delivery at $T$ is an asset's price divided by the price of something that pays exactly 1 at time $T$. Which asset does that?
E: Under the $T$-forward measure, prices expressed in units of $P(t, T)$ — forward prices — are martingales.

Q: In the Black–Scholes call formula, $N(d_1)$ is the probability of exercise under…
- The real-world measure
- The risk-neutral measure
+ The measure with the stock as numéraire
- The forward measure
H: $N(d_2)$ is the exercise probability under the risk-neutral measure, where the bank account is the numéraire. $N(d_1)$ multiplies $S_0$; which numéraire makes the $S_T\mathbf{1}_{S_T>K}$ part of the payoff easiest to price?
E: Changing to the stock numéraire turns $e^{-rT}\E^{\Q}[S_T\mathbf{1}_{S_T>K}]$ into $S_0\Q^S(S_T>K) = S_0N(d_1)$.

Q: A coin has $\Prob(H) = 0.8$. What Radon–Nikodym weight on heads gives $\Q(H) = 0.5$?
= 0.625
H: The Radon–Nikodym weight on an outcome is the new probability divided by the old one: $\Q(H)/\Prob(H)$.
E: $\frac{d\Q}{d\Prob}(H) = 0.5/0.8 = 0.625$ (and tails get $0.5/0.2 = 2.5$).
:::
