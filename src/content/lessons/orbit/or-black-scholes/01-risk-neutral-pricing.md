---
id: risk-neutral-pricing
title: Risk-Neutral Pricing
summary: Why derivative prices are discounted expectations under a special probability measure — and what that measure really is.
minutes: 18
xp: 60
tags: derivatives, risk-neutral, martingales
---

The binomial model revealed a remarkable shortcut: price an option by taking its expected payoff under an artificial probability $p^*$ and discounting at the risk-free rate. This idea — **risk-neutral pricing** — generalises to every derivative in every model.

## The pricing formula

For a derivative paying $V_T$ at time $T$:
$$V_0 = e^{-rT}\,\E^{\Q}[V_T].$$

$\Q$ is the **risk-neutral measure**: a probability measure under which every traded asset's expected return equals the risk-free rate $r$. Equivalently, every discounted price $e^{-rt}S_t$ is a $\Q$-martingale.

The real-world measure is usually written $\Prob$ (or $\mathbb{P}$). Under $\Prob$ stocks have drift $\mu > r$; under $\Q$ the drift becomes $r$, but **volatility stays the same**.

## Why it works: replication

Risk-neutral pricing isn't an assumption that investors are risk-neutral. It's a consequence of **replication**: if a derivative can be replicated by trading the underlying and a bond, its price is fixed by no-arbitrage. The replication price happens to equal a discounted expectation under $\Q$. Risk preferences are hidden inside the stock price itself.

:::callout key Fundamental theorems of asset pricing
1. A market has **no arbitrage** if and only if there exists a risk-neutral measure $\Q$ (equivalent to $\Prob$).
2. The market is **complete** — every derivative can be replicated — if and only if that $\Q$ is **unique**.

In complete markets (like Black–Scholes), there is one price. In incomplete markets (jumps, stochastic volatility), many $\Q$s exist, and the price depends on which one the market uses.
:::

## GBM under the two measures

Under $\Prob$: $dS_t = \mu S_t\,dt + \sigma S_t\,dW_t$.
Under $\Q$: $dS_t = r S_t\,dt + \sigma S_t\,dW^{\Q}_t$.

So under $\Q$,
$$S_T = S_0\exp\!\left(\left(r - \tfrac12\sigma^2\right)T + \sigma\sqrt T\,Z\right), \qquad Z \sim N(0,1).$$

Pricing a European option means computing $e^{-rT}\E^{\Q}[\text{payoff}(S_T)]$ under this lognormal distribution — that integral *is* the Black–Scholes formula. It also tells you how to price any European payoff by Monte Carlo: simulate $S_T$ under $\Q$, average the payoffs, discount.

## Examples you can do in your head

- **Forward contract:** $e^{-rT}\E^{\Q}[S_T - K] = S_0 - Ke^{-rT}$, which is zero when $K = S_0e^{rT}$ — the forward price again.
- **Digital (cash-or-nothing) call** paying \$1 if $S_T > K$: price $= e^{-rT}\Q(S_T > K) = e^{-rT}N(d_2)$.
- **The stock itself:** $e^{-rT}\E^{\Q}[S_T] = S_0$. Consistent, as it must be.

:::callout warning Common confusion
$N(d_2)$ is the risk-neutral probability that a call finishes in the money — **not** the real-world probability. If you want to forecast, you need $\Prob$; if you want to price, you need $\Q$.
:::

## Changing measure

Moving from $\Prob$ to $\Q$ reweights paths: scenarios that are bad for investors (crashes) get more weight under $\Q$ than under $\Prob$. The reweighting factor is the **Radon–Nikodym derivative**, and Girsanov's theorem (Deep Space) says that for Brownian motion, changing measure just shifts the drift by the **market price of risk** $\lambda = \frac{\mu - r}{\sigma}$.

:::quiz
Q: Under the risk-neutral measure, what is the expected return of a stock?
- Its real-world expected return $\mu$
+ The risk-free rate $r$
- Zero
- The equity risk premium
E: By construction, every asset earns $r$ in expectation under $\Q$.

Q: A derivative pays \$10 at $T = 2$ if a certain event happens. The event has risk-neutral probability 0.3 and $r = 5\%$. What is the price? (2 decimals)
= 3*e^(-0.1) ~ 0.01
E: $e^{-0.1} \times 0.3 \times 10 \approx 2.71$.

Q: Moving from $\Prob$ to $\Q$ in the GBM model changes…
+ The drift only
- The volatility only
- Both drift and volatility
- Neither
E: Girsanov's theorem shifts the drift from $\mu$ to $r$; volatility is unchanged.

Q: What does the second fundamental theorem of asset pricing say?
- Arbitrage exists iff markets are complete
+ The market is complete iff the risk-neutral measure is unique
- Every derivative has a unique real-world price
- Risk-neutral probabilities equal real probabilities
E: Completeness (every claim replicable) is equivalent to uniqueness of $\Q$.

Q: $\mu = 9\%$, $r = 3\%$ and $\sigma = 20\%$. What is the market price of risk?
= 0.3
E: $\lambda = (0.09 - 0.03)/0.20 = 0.3$.
:::
