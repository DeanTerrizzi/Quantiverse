---
id: hedging-implied-vol
title: Delta Hedging & Implied Volatility
summary: Hedging in practice, the realized-vs-implied P&L formula, implied volatility and the smile that broke Black–Scholes.
minutes: 32
xp: 75
tags: hedging, implied volatility, volatility smile
requires: greeks
---

Black–Scholes assumes that you hedge continuously and that you know the stock's volatility. Real desks hedge in steps, pay trading costs, and don't know what volatility the future will bring.

This lesson shows what happens then, how traders turn option prices into **implied volatility**, and the volatility **smile**: the market's evidence that the model is wrong in a very particular way. Understanding all this is what separates option traders from option users.

## Delta hedging in practice

The recipe: sell a call, buy $\Delta$ shares, and as the stock moves and $\Delta$ changes, **rebalance**, buying or selling shares to stay delta-neutral.

:::callout example Worked example: hedging a short option
You've sold 100 calls with delta 0.50 and gamma 0.04 each, so you hold 50 shares.
1. The stock rises \$2. Each call's delta rises by about $0.04 \times 2 = 0.08$, to 0.58, so you need 58 shares. You **buy** 8 shares, at the higher price.
2. The stock falls back \$2. Delta returns to 0.50, and you **sell** 8 shares, at the lower price.

Hedging a short option means buying after rises and selling after falls: buying high and selling low, every time the stock moves. That steady cost of being short gamma is what the option's premium paid you for.
:::

If everything matched the model, with continuous hedging and the volatility exactly right, the hedged position would earn exactly the risk-free rate. In reality, three things get in the way:
- **Discrete hedging.** Rebalancing once a day instead of continuously leaves a random error. It shrinks like $1/\sqrt{\text{number of rebalances}}$, the square-root law again.
- **Transaction costs.** Every rebalance costs money, so hedging more often isn't free: there's a best trade-off between hedging error and costs.
- **Unknown volatility.** This is the big one.

## The fundamental P&L equation

Suppose you sold an option at an implied volatility $\sigma_i$, and you hedge with the Black–Scholes delta computed at $\sigma_i$. Meanwhile, the stock actually moves with a **realized volatility** $\sigma_r$: the volatility you'd measure afterwards from its actual returns. Over each small time step, the hedged short option earns approximately

$$d\text{P\&L} \approx \tfrac12\,\Gamma S^2\left(\sigma_i^2 - \sigma_r^2\right)dt$$

:::symbols
**In words:** each day, a hedged short option collects time decay priced at the implied volatility, and pays for the moves that actually happen.
$\sigma_i$ — the **implied volatility** the option was sold at
$\sigma_r$ — the **realized volatility**: how much the stock actually moved
$\Gamma S^2$ — **dollar gamma**: how strongly the position reacts to moves, in dollar terms
$dt$ — the length of the time step
:::

This is the gamma–theta trade-off from *The Greeks*: theta is set by $\sigma_i$, the gamma losses by $\sigma_r$. For the *buyer* of the option, flip the sign.

For example, you buy 1,000 options with gamma 0.02 on a \$100 stock, at 20% implied volatility, and the stock then moves with 25% realized volatility. Your hedged position earns about $\tfrac12 \times 0.02 \times 100^2 \times (0.25^2 - 0.20^2) \times \tfrac{1}{252} \approx 0.0089$ dollars per option per day, or roughly \$9 a day on the whole position, for as long as the gap persists.

:::callout key Key idea
A delta-hedged option is a **bet on realized versus implied volatility**, weighted by dollar gamma $\Gamma S^2$. Sell options when you think implied volatility is too high; buy them when it's too low. The direction of the stock doesn't matter — only how much it moves.
:::

Try it in the simulator: you've sold a call and you hedge it, over many possible paths of the stock. Set realized volatility above implied and watch the average P&L turn negative. Then re-hedge less often, every 5 or 10 days, and see the spread of outcomes widen while the average barely moves.

:::widget delta-hedging
{"implied": 0.2, "realized": 0.25}
:::

:::reveal Going deeper: which volatility should you hedge with?
The equation above assumes you hedge with the delta at the *implied* volatility. Then your profit builds up smoothly, but its final total depends on the path the stock takes, because dollar gamma $\Gamma S^2$ changes as the stock moves: big moves near the strike count for much more than big moves far from it.

If you somehow knew the realized volatility and hedged with the delta computed at $\sigma_r$ instead, your final profit would be fixed in advance: exactly the price difference $V(\sigma_r) - V(\sigma_i)$. But the day-to-day P&L would swing around on the way there. (Ahmad and Wilmott worked out these trade-offs in 2005.)

The hedging error from rebalancing only $N$ times has a standard deviation roughly proportional to $\text{vega} \times \sigma / \sqrt{N}$: quadrupling the number of rebalances halves it.
:::

## Implied volatility

Every input to Black–Scholes can be observed in the market (the stock price, strike, expiry, interest rate and dividends) except one: volatility. So turn the formula around. Given an option's market price, find the volatility that makes the formula reproduce it. That's the **implied volatility** (IV): the market's price of the option, expressed as a volatility.

There's only ever one answer, when there's an answer at all, because the Black–Scholes price rises steadily with volatility (vega is positive). To find it, use **Newton's method**, from *Optimization & Lagrange Multipliers*, in one dimension: start with a guess, see how far the model price is from the market price, and correct the guess by that error divided by the slope, which is vega:

$$\sigma_{n+1} = \sigma_n - \frac{BS(\sigma_n) - C_{\text{mkt}}}{\text{Vega}(\sigma_n)}$$

:::symbols
**In words:** the next guess is the current guess, corrected by how wrong the price is, divided by how sensitive the price is to volatility.
$\sigma_n$ — the current guess for the implied volatility
$BS(\sigma_n)$ — the Black–Scholes price using that guess
$C_{\text{mkt}}$ — the option's market price
$\text{Vega}(\sigma_n)$ — the vega at that guess, straight from the formula and *not* divided by 100, because here volatility is a decimal like 0.20 rather than a number of points
:::

For example, take the 1-year at-the-money call from the worked example in *The Black–Scholes Formula*: at 20% volatility it's worth \$10.45, with vega 37.5. Suppose it trades at \$11.20. Starting from the guess $\sigma_0 = 0.20$, the next guess is $0.20 - (10.45 - 11.20)/37.5 = 0.20 + 0.02 = 0.22$. At 22%, the formula gives \$11.203: a single step has landed almost exactly on the answer. Newton's method usually gets there in three or four steps.

In the solver below, enter a market price and watch each Newton step close in on the implied volatility. Then try a far out-of-the-money option, where vega is tiny and the steps can overshoot, or a price outside the arbitrage-free range the widget shows, which no volatility can produce.

:::widget implied-vol
{"K": 105, "price": 4.5}
:::

Markets quote options in implied volatility rather than dollars. "The 3-month at-the-money is at 18" means 18% implied volatility. IV works as a **normalised price**: it lets you compare options across strikes, expiries and even different underlyings, which dollar prices can't.

## The volatility smile

If Black–Scholes were exactly right, every option on the same stock would show the **same** implied volatility, because the stock has only one volatility. It doesn't:

- **Equity index skew.** Out-of-the-money puts trade at much higher implied volatility than out-of-the-money calls. The market charges extra for crash protection, and ever since the crash of October 1987, when US stocks fell more than 20% in a single day, the skew has never gone away.
- **Smile.** In currencies and some commodities, implied volatility rises for both low and high strikes, tracing a smile shape.
- **Term structure.** Implied volatility also varies with expiry. It usually slopes upwards in calm markets, and inverts after a shock, when short-term fear is highest.

The pattern of implied volatility across strikes and expiries is called the **volatility surface**. It encodes what the market believes about fat tails, jumps and skewness, the features GBM can't capture. Modelling it (local volatility, stochastic volatility, jumps) is a Deep Space topic, starting with *The Volatility Surface & Stochastic Volatility*.

:::callout warning Volatility risk premium
On average, implied volatility on index options has exceeded subsequent realized volatility: option sellers earn a premium for bearing crash risk. But the payoff is negatively skewed — steady small gains punctuated by large losses when volatility spikes.
:::

:::callout key Key takeaways
- Hedging a short option means buying high and selling low as the stock moves; the premium pays for it. Discrete hedging adds error that shrinks like $1/\sqrt{N}$.
- A hedged short option earns about $\tfrac12\Gamma S^2(\sigma_i^2 - \sigma_r^2)\,dt$: it's a bet on implied versus realized volatility, not on direction.
- Implied volatility is the volatility that makes Black–Scholes match the market price. It's unique, Newton's method finds it fast, and markets quote options in it.
- Implied volatility differs across strikes and expiries: the skew, smile and term structure form the volatility surface.
:::

:::quiz
Q: You sold an option at 25% implied volatility and delta-hedge it. Realized volatility turns out to be 18%. On average you…
+ Make money
- Lose money
- Break even
H: You were paid for 25% volatility but the stock only moved like 18% volatility. As the option seller, did you collect more or less than the moves cost you?
E: Short gamma earns $\tfrac12\Gamma S^2(\sigma_i^2 - \sigma_r^2)dt > 0$ when implied exceeds realized.

Q: Why is implied volatility unique when it exists?
+ The Black–Scholes price is strictly increasing in volatility
- Because volatility is always positive
- Because Newton's method always converges
- Because the market sets it that way
H: Think about the shape of the price as a function of $\sigma$. If it only ever goes up as $\sigma$ rises, how many values of $\sigma$ can hit a given price?
E: Positive vega makes the price a strictly monotone function of $\sigma$, so at most one $\sigma$ matches any price.

Q: In equity index options, out-of-the-money puts typically have…
+ Higher implied volatility than out-of-the-money calls
- Lower implied volatility than out-of-the-money calls
- The same implied volatility as all other strikes
H: Investors pay up for protection against crashes, and index crashes go down. Which options give crash protection?
E: The persistent index skew reflects demand for crash protection and the fat left tail of returns.

Q: A Newton step: $\sigma_0 = 0.30$, $BS(\sigma_0) = 5.20$, market price $= 4.80$, vega $= 20$ (per 1.00 of vol). What is $\sigma_1$?
= 0.28
H: Newton's method: $\sigma_1 = \sigma_0 - (\text{model price} - \text{market price}) / \text{vega}$.
E: $\sigma_1 = 0.30 - (5.20 - 4.80)/20 = 0.30 - 0.02 = 0.28$.

Q: Increasing hedge frequency (with no transaction costs) mainly…
- Changes the average P&L
+ Reduces the variance of the hedging P&L
- Increases the option's value
- Removes the dependence on realized volatility
H: Hedging more often removes the random error from hedging in big steps. Does it change what you earn on average, or how widely the results scatter?
E: More frequent rebalancing reduces the discretisation error; the expected P&L is still driven by implied vs. realized volatility.
:::
