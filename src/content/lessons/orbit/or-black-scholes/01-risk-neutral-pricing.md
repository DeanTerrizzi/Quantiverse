---
id: risk-neutral-pricing
title: Risk-Neutral Pricing
summary: Why derivative prices are discounted expectations under a special probability measure — and what that measure really is.
minutes: 26
xp: 60
tags: derivatives, risk-neutral, martingales
requires: binomial-model, gbm
---

The binomial model revealed a remarkable shortcut. To price an option, you don't need to know how likely the stock really is to rise. Instead, average the option's payoff using special **risk-neutral** probabilities, and discount at the risk-free rate.

This lesson shows that the shortcut isn't a quirk of binomial trees. It prices every derivative in every model, and it's the foundation of the Black–Scholes formula, Monte Carlo pricing and everything in the Deep Space track. It also clears up the most common confusion about it.

## The pricing formula

For a derivative that pays $V_T$ at time $T$:

$$V_0 = e^{-rT}\,\E^{\Q}[V_T]$$

:::symbols
**In words:** today's price is the average payoff, computed with risk-neutral probabilities, discounted at the risk-free rate.
$V_T$ — the derivative's payoff at time $T$ (it depends on what happens, so it's random)
$\E^{\Q}[\ldots]$ — the expected value computed with the risk-neutral probabilities $\Q$
$e^{-rT}$ — the discount factor: today's value of \$1 paid at time $T$
:::

$\Q$ is the **risk-neutral measure**: a way of assigning probabilities under which every traded asset is expected to grow at exactly the risk-free rate $r$. Equivalently, every *discounted* price $e^{-rt}S_t$ is a **martingale** under $\Q$: a fair game, as in *Random Walks & Martingales*.

The **real-world measure**, written $\Prob$, gives the probabilities that describe how often things actually happen. Under $\Prob$, stocks grow on average at some rate $\mu$ that's usually above $r$, because investors demand extra return for taking risk. Under $\Q$ the growth rate becomes $r$, but **the volatility stays the same**.

For example, a contract pays \$100 in one year if a stock ends above \$110. If the risk-neutral probability of that is 25% and $r = 4\%$, the contract costs $e^{-0.04} \times 0.25 \times 100 \approx 24.02$ dollars.

## Why it works: replication

Risk-neutral pricing does **not** assume that investors don't care about risk. It's a consequence of **replication**: if a derivative can be copied by trading the stock and a bond, as in the binomial model, its price is fixed by no-arbitrage. That replication price happens to equal a discounted expectation under $\Q$.

Investors' attitudes to risk haven't disappeared: they're hidden inside the stock price. Think of $\Q$ as a pricing device rather than a forecast. It converts risky future payoffs into today's prices, consistently with every other price in the market.

:::callout key Fundamental theorems of asset pricing
1. A market has **no arbitrage** if and only if there exists a risk-neutral measure $\Q$ (equivalent to $\Prob$).
2. The market is **complete** — every derivative can be replicated — if and only if that $\Q$ is **unique**.

In complete markets (like Black–Scholes), there is one price. In incomplete markets (jumps, stochastic volatility), many $\Q$s exist, and the price depends on which one the market uses.
:::

Two words in the box need explaining:
- Two measures are **equivalent** when they agree on which events are impossible. $\Q$ can change *how likely* things are, but not *whether* they can happen.
- A market is **incomplete** when it has risks that the stock and the bond alone can't hedge: sudden jumps, or volatility that moves randomly. Then many risk-neutral measures fit, and choosing one amounts to putting a price on those extra risks.

## GBM under the two measures

Under the real-world measure: $dS_t = \mu S_t\,dt + \sigma S_t\,dW_t$.
Under the risk-neutral measure: $dS_t = r S_t\,dt + \sigma S_t\,dW^{\Q}_t$.

Here $W^{\Q}_t$ is a Brownian motion under $\Q$. Only the drift changes. So under $\Q$, the price at time $T$ is

$$S_T = S_0\exp\!\left(\left(r - \tfrac12\sigma^2\right)T + \sigma\sqrt T\,Z\right), \qquad Z \sim N(0,1)$$

exactly the GBM solution from earlier, with $\mu$ replaced by $r$.

Pricing a European option then means computing $e^{-rT}\E^{\Q}[\text{payoff}(S_T)]$ under this lognormal distribution. That calculation *is* the Black–Scholes formula, which you'll do in the next lesson.

It also gives a recipe for pricing any European payoff by **Monte Carlo**: simulate $S_T$ under $\Q$, average the payoffs, and discount. In *Your First Simulations* you simulated with the real growth rate $\mu$, which is right for *forecasting*. To *price*, replace $\mu$ with $r$.

## Examples you can do in your head

- **A forward contract**, paying $S_T - K$: its price is $e^{-rT}\E^{\Q}[S_T - K] = e^{-rT}(S_0e^{rT} - K) = S_0 - Ke^{-rT}$. That's zero when $K = S_0e^{rT}$: the forward price from *Forwards, Futures & No-Arbitrage* again.
- **A digital call** (also called *cash-or-nothing*), paying \$1 if $S_T > K$ and nothing otherwise: its price is $e^{-rT} \times \Q(S_T > K)$, the discounted risk-neutral probability of finishing above the strike. In the Black–Scholes model that probability is called $N(d_2)$.
- **The stock itself:** $e^{-rT}\E^{\Q}[S_T] = S_0$. Consistent, as it must be.

:::callout warning Common confusion
$N(d_2)$ is the risk-neutral probability that a call finishes in the money — **not** the real-world probability. If you want to forecast, you need $\Prob$; if you want to price, you need $\Q$.
:::

## Changing measure

Moving from $\Prob$ to $\Q$ **reweights** the possible paths. Scenarios that are bad for investors, such as crashes, get *more* weight under $\Q$ than under $\Prob$, because protection against them is expensive. That's why the risk-neutral probability of a crash, implied from option prices, is typically higher than its real-world probability.

The reweighting factor is called the **Radon–Nikodym derivative**. For Brownian motion, **Girsanov's theorem** (covered in Deep Space) says that changing measure just shifts the drift, by the **market price of risk**:

$$\lambda = \frac{\mu - r}{\sigma}$$

:::symbols
**In words:** the extra return the stock earns over cash, per unit of volatility.
$\mu - r$ — the stock's expected return above the risk-free rate
$\sigma$ — its volatility
:::

That's exactly the stock's Sharpe ratio. For example, with $\mu = 8\%$, $r = 4\%$ and $\sigma = 25\%$, the market price of risk is $0.04/0.25 = 0.16$.

:::reveal Going deeper: the pricing kernel
The pricing formula can be written under the real-world measure instead:
$$V_0 = \E^{\Prob}[M_T\,V_T], \qquad M_T = e^{-rT}\,\frac{d\Q}{d\Prob}.$$
$M_T$ is the **stochastic discount factor**, or **pricing kernel**: a random discount factor that is large in bad states of the world and small in good ones. For GBM, Girsanov's theorem gives $\frac{d\Q}{d\Prob} = \exp\!\left(-\lambda W_T - \tfrac12\lambda^2 T\right)$: paths where the stock did badly ($W_T$ low) are weighted up.

Economists interpret $M_T$ through marginal utility: an extra dollar is worth more in a recession than in a boom, so payoffs that arrive in bad times are priced higher. This single object links derivatives pricing, asset-pricing theory and the risk premia from *How Quants Make Money*.
:::

:::callout key Key takeaways
- Price = discounted risk-neutral expected payoff: $V_0 = e^{-rT}\E^{\Q}[V_T]$.
- Under $\Q$, every asset grows on average at $r$, and discounted prices are martingales. Volatility is unchanged.
- It's a consequence of replication, not a belief that investors ignore risk.
- No arbitrage ⇔ a risk-neutral measure exists; completeness ⇔ it's unique.
- To price by Monte Carlo, simulate under $\Q$ (drift $r$), average the payoffs and discount.
- Changing measure shifts the drift by the market price of risk $\lambda = (\mu - r)/\sigma$.
:::

:::quiz
Q: Under the risk-neutral measure, what is the expected return of a stock?
- Its real-world expected return $\mu$
+ The risk-free rate $r$
- Zero
- The equity risk premium
H: The risk-neutral measure is built so that nobody needs paying extra for risk. What return does a riskless investment earn?
E: By construction, every asset earns $r$ in expectation under $\Q$.

Q: A derivative pays \$10 at $T = 2$ if a certain event happens. The event has risk-neutral probability 0.3 and $r = 5\%$. What is the price? (2 decimals)
= 3*e^(-0.1) ~ 0.01
H: Price = discount factor × risk-neutral expected payoff. The expected payoff is $0.3 \times 10$, and the discount factor for 2 years at 5% is $e^{-0.05 \times 2}$.
E: $e^{-0.1} \times 0.3 \times 10 \approx 2.71$.

Q: Moving from $\Prob$ to $\Q$ in the GBM model changes…
+ The drift only
- The volatility only
- Both drift and volatility
- Neither
H: Changing the measure re-weights how likely the paths are, but it cannot change how much the price wiggles along each path. Which parameter measures the wiggle?
E: Girsanov's theorem shifts the drift from $\mu$ to $r$; volatility is unchanged.

Q: What does the second fundamental theorem of asset pricing say?
- Arbitrage exists iff markets are complete
+ The market is complete iff the risk-neutral measure is unique
- Every derivative has a unique real-world price
- Risk-neutral probabilities equal real probabilities
H: The first theorem links \"no arbitrage\" to the *existence* of a risk-neutral measure. The second is about when that measure is the *only* one, and what that says about replicating every claim.
E: Completeness (every claim replicable) is equivalent to uniqueness of $\Q$.

Q: $\mu = 9\%$, $r = 3\%$ and $\sigma = 20\%$. What is the market price of risk?
= 0.3
H: The market price of risk is the extra return per unit of risk: $\lambda = (\mu - r)/\sigma$.
E: $\lambda = (0.09 - 0.03)/0.20 = 0.3$.
:::
