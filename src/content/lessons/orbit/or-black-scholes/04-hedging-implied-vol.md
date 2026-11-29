---
id: hedging-implied-vol
title: Delta Hedging & Implied Volatility
summary: Hedging in practice, the realized-vs-implied P&L formula, implied volatility and the smile that broke Black–Scholes.
minutes: 24
xp: 75
tags: hedging, implied volatility, volatility smile
---

Black–Scholes assumes continuous hedging and a known volatility. Real desks hedge discretely, pay costs and don't know future volatility. Understanding what happens then is what separates option traders from option users.

## Delta hedging in practice

Sell a call, buy $\Delta$ shares, and rebalance as $\Delta$ changes. If everything matched the model — continuous hedging, volatility exactly $\sigma$ — the hedged position would earn exactly the risk-free rate. In reality:

- **Discrete hedging** leaves a random residual that shrinks like $1/\sqrt{\text{number of rebalances}}$.
- **Transaction costs** grow with hedging frequency, so there's an optimal trade-off.
- **Volatility is unknown**, and this is the big one.

## The fundamental P&L equation

Suppose you sold an option at implied volatility $\sigma_i$ and hedge with the Black–Scholes delta at $\sigma_i$, while the stock actually moves with realized volatility $\sigma_r$. Over each small interval, the hedged short position earns approximately
$$d\text{P\&L} \approx \tfrac12\,\Gamma S^2\left(\sigma_i^2 - \sigma_r^2\right)dt.$$

:::callout key Key idea
A delta-hedged option is a **bet on realized versus implied volatility**, weighted by dollar gamma $\Gamma S^2$. Sell options when you think implied volatility is too high; buy them when it's too low. The direction of the stock doesn't matter — only how much it moves.
:::

Experiment with it:

:::widget delta-hedging
{"implied": 0.2, "realized": 0.25}
:::

## Implied volatility

Every input to Black–Scholes is observable except volatility. Turn the formula around: given the market price, find the $\sigma$ that reproduces it. That's the **implied volatility** (IV). Since the price is strictly increasing in $\sigma$, the answer is unique when it exists, and Newton's method finds it fast:
$$\sigma_{n+1} = \sigma_n - \frac{BS(\sigma_n) - C_{\text{mkt}}}{\text{Vega}(\sigma_n)}.$$

:::widget implied-vol
{"K": 105, "price": 4.5}
:::

Markets quote options in implied volatility, not dollars. "The 3-month at-the-money is at 18" means 18% implied vol. IV is a normalised price that lets you compare options across strikes, expiries and underlyings.

## The volatility smile

If Black–Scholes were exactly right, every option on the same stock would show the **same** implied volatility. It doesn't:

- **Equity index skew:** OTM puts trade at much higher IV than OTM calls. The market charges for crash protection, and since 1987 the skew has never gone away.
- **Smile:** in FX and some commodities, IV rises for both low and high strikes.
- **Term structure:** IV varies with expiry; it often rises after a shock and slopes upward in calm markets.

The shape of IV across strikes and expiries is the **volatility surface**. It encodes the market's view of fat tails, jumps and skewness that GBM can't capture. Modelling it — local volatility, stochastic volatility, jumps — is a Deep Space topic.

:::callout warning Volatility risk premium
On average, implied volatility on index options has exceeded subsequent realized volatility: option sellers earn a premium for bearing crash risk. But the payoff is negatively skewed — steady small gains punctuated by large losses when volatility spikes.
:::

:::quiz
Q: You sold an option at 25% implied volatility and delta-hedge it. Realized volatility turns out to be 18%. On average you…
+ Make money
- Lose money
- Break even
E: Short gamma earns $\tfrac12\Gamma S^2(\sigma_i^2 - \sigma_r^2)dt > 0$ when implied exceeds realized.

Q: Why is implied volatility unique when it exists?
+ The Black–Scholes price is strictly increasing in volatility
- Because volatility is always positive
- Because Newton's method always converges
- Because the market sets it that way
E: Positive vega makes the price a strictly monotone function of $\sigma$, so at most one $\sigma$ matches any price.

Q: In equity index options, out-of-the-money puts typically have…
+ Higher implied volatility than out-of-the-money calls
- Lower implied volatility than out-of-the-money calls
- The same implied volatility as all other strikes
E: The persistent index skew reflects demand for crash protection and the fat left tail of returns.

Q: A Newton step: $\sigma_0 = 0.30$, $BS(\sigma_0) = 5.20$, market price $= 4.80$, vega $= 20$ (per 1.00 of vol). What is $\sigma_1$?
= 0.28
E: $\sigma_1 = 0.30 - (5.20 - 4.80)/20 = 0.30 - 0.02 = 0.28$.

Q: Increasing hedge frequency (with no transaction costs) mainly…
- Changes the average P&L
+ Reduces the variance of the hedging P&L
- Increases the option's value
- Removes the dependence on realized volatility
E: More frequent rebalancing reduces the discretisation error; the expected P&L is still driven by implied vs. realized volatility.
:::
