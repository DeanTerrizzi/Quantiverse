---
id: informed-trading
title: "Informed Trading: Kyle & Glosten–Milgrom"
summary: How private information gets into prices — sequential-trade spreads, Kyle's lambda, price impact, and how desks measure toxic flow.
minutes: 40
xp: 85
tags: microstructure, kyle model, adverse selection
requires: order-books, conditional-probability, regression
---

Some traders know more than others: an analyst who has worked out that a company's earnings will disappoint, a fund that knows it's about to sell a huge position, or occasionally someone trading illegally on inside information. How does their **private information** end up in prices, and what does it cost everyone else?

Two classic models from 1985 answer. **Glosten–Milgrom** explains why spreads exist even when market makers compete and care only about average profit. **Kyle** explains how an informed trader hides in the crowd, and how much prices move per share of order flow. [Limit Order Books & Microstructure](#/lesson/order-books) called this cost **adverse selection**; these models make it precise.

The cast is the same in both:

- **Informed traders** know something about the asset's true value.
- **Noise traders**, or **uninformed** traders, trade for reasons unrelated to the value, such as needing cash or rebalancing a pension fund.
- A **market maker** quotes prices and trades with whoever arrives, without knowing which kind they are. Competition among market makers means that, on average, they just break even.

## Glosten–Milgrom (1985)

An asset is worth either $V_H$ (high) or $V_L$ (low). Traders arrive one at a time, each wanting to buy or sell one unit. With probability $\mu$ the trader is informed and knows $V$: they buy if it's high and sell if it's low. Otherwise the trader is uninformed and buys or sells at random. The market maker sets

$$\text{ask} = \E[V \mid \text{buy}], \qquad \text{bid} = \E[V \mid \text{sell}]$$

:::symbols
**In words:** the ask is what the asset is worth on average, *given* that someone has just chosen to buy it; the bid is the same given a sale.
$V$ — the asset's true value, known only to the informed
$\mu$ — the fraction of traders who are informed
$\E[V \mid \text{buy}]$ — the expected value, updated for the news that the trader wants to buy
:::

Why these prices? A buy order is itself news: buyers are disproportionately informed people who know the value is high. A market maker quoting below $\E[V \mid \text{buy}]$ would lose money on average, and one quoting above it would be undercut by a competitor. So the ask sits above the market maker's prior estimate of the value, the bid below it, and the spread exists purely because of adverse selection.

:::callout example Worked example
$V$ is 90 or 110, equally likely. The informed fraction is $\mu = 0.3$, and uninformed traders buy or sell with probability $\tfrac12$. A buy happens with probability

$P(\text{buy} \mid V_H) = 0.3 + 0.7 \times 0.5 = 0.65$ if the value is high, and $P(\text{buy} \mid V_L) = 0.7 \times 0.5 = 0.35$ if it's low.

By Bayes' rule ([Conditional Probability & Bayes](#/lesson/conditional-probability)), $P(V_H \mid \text{buy}) = \dfrac{0.65 \times 0.5}{0.65 \times 0.5 + 0.35 \times 0.5} = 0.65$, so

$$\text{ask} = 0.65 \times 110 + 0.35 \times 90 = 103$$

By symmetry the bid is 97: a spread of 6.
:::

When the two values are equally likely, the spread always works out to $\mu\,(V_H - V_L)$: it grows with the share of informed traders and with how much they know. Here, $0.3 \times 20 = 6$.

Each trade also teaches the market maker something. After that first buy, the probability that the value is 110 rises to 0.65, and new quotes are set from the new belief. The next ask is $\E[V \mid \text{buy, buy}] \approx 105.50$, and the next bid is $\E[V \mid \text{buy, sell}] = 100$: both quotes have moved up. Trade by trade, prices drift towards the true value. Because every price is a conditional expectation given everything seen so far, the sequence of prices is a **martingale** ([Random Walks & Martingales](#/lesson/random-walks-martingales)): no one without private information can predict where it goes next.

The informed traders' profits come out of the uninformed traders' pockets. The market maker loses to the first group, earns the spread from the second, and breaks even overall.

## Kyle (1985)

Kyle's model asks a different question: how much should an informed trader trade, knowing that their own orders move the price? It has one period and three players:

- An **insider** knows the asset's value $v$. Everyone else only knows that $v$ is normally distributed with mean $p_0$ and variance $\Sigma_0$.
- **Noise traders** send a total order $u$, normally distributed with mean 0 and standard deviation $\sigma_u$.
- The insider chooses an order $x$ to maximise expected profit, $(v - p)\,x$.
- A competitive **market maker** sees only the total order flow $y = x + u$, not who sent what, and sets the price to the expected value given what it saw: $p = \E[v \mid y]$.

Kyle showed that there's an equilibrium in which both the insider's order and the price are linear:

$$x = \beta\,(v - p_0), \qquad p = p_0 + \lambda\,y$$

$$\beta = \frac{\sigma_u}{\sqrt{\Sigma_0}}, \qquad \lambda = \frac{\sqrt{\Sigma_0}}{2\sigma_u}$$

:::symbols
**In words:** the insider trades in proportion to how mispriced the asset is, and the price moves in proportion to net order flow.
$\beta$ — the insider's **trading intensity**: shares bought per dollar of mispricing
$\lambda$ — **Kyle's lambda**: how far the price moves per share of net buying
$\Sigma_0$ — the variance of the value: how much there is to know
$\sigma_u$ — the standard deviation of noise trading: how much cover the insider has
:::

Where the formulas come from:

1. **The insider's choice.** If the price will be $p_0 + \lambda(x + u)$, and noise averages zero, the insider's expected profit is $(v - p_0)\,x - \lambda x^2$. The best order is $x = (v - p_0)/(2\lambda)$, so $\beta = 1/(2\lambda)$: the more the price reacts, the less it pays to trade.
2. **The market maker's inference.** Since $y = \beta(v - p_0) + u$, the best forecast of $v$ from $y$ is a regression ([Correlation & Linear Regression](#/lesson/regression)), with slope

   $$\lambda = \frac{\Cov(v, y)}{\Var(y)} = \frac{\beta\,\Sigma_0}{\beta^2\Sigma_0 + \sigma_u^2}$$

3. **Consistency.** Substituting $\beta = 1/(2\lambda)$ into the slope and solving gives $\lambda^2 = \Sigma_0/(4\sigma_u^2)$, and so the formulas above.

For example, suppose the value has a standard deviation of 3 dollars ($\Sigma_0 = 9$) and noise trading has a standard deviation of 1,500 shares. Then $\lambda = 3/(2 \times 1{,}500) = 0.001$: every 1,000 shares of net buying lifts the price by 1 dollar. The insider's intensity is $\beta = 1{,}500/3 = 500$ shares per dollar. An insider who knows the stock is worth 2 dollars more than $p_0$ buys 1,000 shares. If noise traders happen to sell 400, the market maker sees net buying of 600 shares and raises the price by 0.60, and the insider earns $(2 - 0.6) \times 1{,}000 = 1{,}400$ dollars.

What the model teaches:

- **Price impact is learning.** $\lambda$ rises with the amount of private information and falls with the amount of noise trading. A market with lots of uninformed trading is **deep**: big orders barely move it.
- **Insiders hide in the crowd.** The insider trades more when there's more noise to hide behind. In fact $\beta$ scales so that order flow is always exactly as informative: the price reveals half of the insider's information (the variance of $v$ given the price is $\Sigma_0/2$), whatever the level of noise.
- **Noise traders pay.** The insider's expected profit is $\tfrac12\sigma_u\sqrt{\Sigma_0}$, 2,250 dollars in the example, and it all comes from noise traders; the market maker breaks even.

In Kyle's version with continuous trading, the insider trades gradually, the price moves with a constant $\lambda$, and by the end all of the information is in the price.

## Measuring informed trading

None of these quantities can be observed directly, but each leaves fingerprints in data:

- **Price-impact regressions.** Regress short-interval price changes on signed order flow (shares bought minus shares sold); the slope estimates $\lambda$. A cruder version from daily data, **Amihud's illiquidity** measure, averages the absolute daily return divided by the dollar volume traded.
- **PIN**, the probability of informed trading (Easley, Kiefer, O'Hara and Paperman, 1996). On days with news, informed traders add extra trades on one side. The model fits how often news days happen, $\alpha$, the extra trading rate on those days, $\mu$, and the normal buying and selling rates, $\varepsilon_b$ and $\varepsilon_s$, to daily counts of buys and sells, and reports $\text{PIN} = \alpha\mu/(\alpha\mu + \varepsilon_b + \varepsilon_s)$. For example, with news on 40% of days, 50 extra trades on those days, and 40 ordinary buys and 40 ordinary sells a day, $\text{PIN} = 20/(20 + 80) = 0.2$.
- **Markouts.** Market makers measure the price move after each of their fills, at several horizons such as 1 second, 10 seconds and 1 minute, signed so that a move against them is negative. A market maker that buys at 25.00 and sees the mid at 24.99 a second later and 24.97 a minute later has markouts of −1 and −3 cents a share. Flow whose markouts are consistently negative is called **toxic**, and market makers quote wider to it, or avoid it.

:::callout key Key idea
Prices move because order flow carries information. Price impact isn't a fee: it's the market learning. Every execution algorithm and market-making strategy is designed around this fact.
:::

:::reveal Going deeper: market breakdown, insiders in continuous time and square-root impact
- **Markets can shut down.** In Glosten–Milgrom, uninformed traders pay the spread. If the informed share is so high that the spread costs more than the uninformed are willing to pay, they stop trading, and the market can break down altogether: an instance of Akerlof's "market for lemons", where the fear of trading with someone who knows better drives everyone else away.
- **Kyle in continuous time.** With trading over a period $[0, T]$, the insider's trading rate is proportional to $(v - p_t)/(T - t)$: it speeds up as the deadline approaches. $\lambda$ stays constant, the price looks like a Brownian motion to outsiders, and it reaches $v$ exactly at $T$. Back (1992) extended this to values that aren't normally distributed.
- **Competing insiders.** With several insiders sharing the same information, each races to trade before the others, and almost all of the information gets into prices immediately (Holden and Subrahmanyam, 1992). Competition destroys the insiders' profits, much as it does in other markets.
- **VPIN and its critics.** VPIN (Easley, López de Prado and O'Hara, 2012) estimates flow toxicity from buy–sell imbalance in equal-volume buckets, and its authors argued that it rose before the 2010 Flash Crash. Andersen and Bondarenko (2014) disputed its predictive power, a useful reminder to test such measures out of sample.
- **Linear versus square-root impact.** Kyle's impact is linear in size. Large orders executed over hours, called **metaorders**, show impact that grows roughly like the square root of their size instead ([Optimal Execution & Market Impact](#/lesson/optimal-execution)).
:::

:::callout key Key takeaways
- Glosten–Milgrom: competitive market makers quote $\text{ask} = \E[V \mid \text{buy}]$ and $\text{bid} = \E[V \mid \text{sell}]$, so the spread exists purely because of adverse selection, and widens as the informed share rises.
- Each trade updates beliefs by Bayes' rule, so prices form a martingale that converges to the true value.
- Kyle: the insider trades $\beta(v - p_0)$ and the price moves $\lambda$ per share of net order flow, with $\lambda = \sqrt{\Sigma_0}/(2\sigma_u)$ and $\beta = \sigma_u/\sqrt{\Sigma_0}$.
- More noise trading makes markets deeper, and insiders trade more to hide in it; noise traders pay for the insiders' profits.
- In practice, informed trading is measured by price-impact regressions, PIN and markouts; flow with persistently negative markouts is toxic.
:::

:::quiz
Q: In Kyle's model with $\Sigma_0 = 4$ and $\sigma_u = 10$, what is Kyle's lambda?
= 0.1
H: Kyle's lambda is $\lambda = \sqrt{\Sigma_0}/(2\sigma_u)$.
E: $\lambda = \sqrt{4}/(2 \times 10) = 0.1$.

Q: In the same model, what is the insider's trading intensity $\beta$?
= 5
H: The insider's trading intensity is $\beta = \sigma_u/\sqrt{\Sigma_0}$.
E: $\beta = \sigma_u/\sqrt{\Sigma_0} = 10/2 = 5$.

Q: In Glosten–Milgrom, what happens to the spread when the fraction of informed traders rises?
+ It widens
- It narrows
- It is unchanged
H: In Glosten–Milgrom, quotes are set so the market maker breaks even against informed traders. If more traders are informed, what must the market maker charge?
E: More informed flow means each trade carries more information, so quotes move further from the prior mean.

Q: With $V \in \{80, 120\}$ equally likely and informed fraction 0.5 (uninformed buy/sell 50/50), what is the ask?
H: $P(\text{buy} \mid V_H) = 0.5 + 0.5 \times 0.5 = 0.75$.
= 0.75*120 + 0.25*80
E: $P(V_H \mid \text{buy}) = 0.75$, so ask $= 0.75 \times 120 + 0.25 \times 80 = 110$.

Q: A market maker sees that fills from one broker are consistently followed by adverse price moves. This flow is…
+ Toxic (informed) flow
- Benign (uninformed) flow
- Arbitrage flow that always loses
H: If the price keeps moving against you right after you trade with someone, what do they probably have that you don't?
E: Negative markouts are the signature of informed counterparties.
:::
