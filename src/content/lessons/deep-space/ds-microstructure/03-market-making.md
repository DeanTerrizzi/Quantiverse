---
id: market-making
title: Market Making & Avellaneda–Stoikov
summary: Optimal quoting with inventory risk — fill rates, reservation prices, optimal spreads, and the fair-value models, hedging and risk limits of real market making.
minutes: 40
xp: 85
tags: market making, avellaneda-stoikov, inventory
requires: informed-trading, mean-variance, brownian-motion
---

A **market maker** stands ready to trade both ways. It posts a bid, at which it will buy, and an ask, at which it will sell, and earns the spread when traders take both. The catch is **inventory**. Every trade leaves it holding shares, or short of them, that it didn't choose, and the price can move before that position is worked off.

That makes quoting a balancing act. Quote too tight and you earn little, and informed traders pick you off. Quote too wide and nobody trades with you. Let inventory pile up and one price move can wipe out a day of spread income. **Avellaneda and Stoikov (2008)** turned the balancing act into an optimisation problem with a neat answer.

## The setup

The model makes four simplifying assumptions:

- **The mid price wanders randomly**, with no drift: $dS_t = \sigma\,dW_t$. This is **arithmetic** Brownian motion ([Brownian Motion](#/lesson/brownian-motion)): price changes are measured in dollars rather than percentages, which is fine over a trading day.
- **You choose your quotes:** a bid at $S - \delta^b$ and an ask at $S + \delta^a$, where $\delta^b$ and $\delta^a$ are their distances from the mid.
- **Fills arrive at random**, as a Poisson process, at a rate that falls the further your quote is from the mid:

  $$\lambda(\delta) = A\,e^{-k\delta}$$

- **You're risk averse.** You maximise the expected **exponential utility** of your wealth at the end of a horizon $T$, $\E\big[-e^{-\gamma W_T}\big]$. For normally distributed wealth, that's the same as maximising the mean minus $\tfrac{\gamma}{2}$ times the variance ([Mean–Variance & the Efficient Frontier](#/lesson/mean-variance)), so $\gamma$ is simply the price you put on risk.

:::symbols
**In words:** quotes at the mid are filled fastest, and fills fall off exponentially as you move away.
$\lambda(\delta)$ — the expected number of fills per unit of time for a quote $\delta$ away from the mid
$A$ — the fill rate for a quote right at the mid
$k$ — how fast fills fall off with distance: a large $k$ means traders are very price-sensitive
$\gamma$ — **risk aversion**: how much you dislike variance in your final wealth
:::

For example, with $A = 140$ fills a day and $k = 1.5$, a quote 1 dollar from the mid is filled about $140\,e^{-1.5} \approx 31$ times a day, and one 50 cents away about 66 times.

## The solution

The answer comes in two parts: where to centre your quotes, and how far apart to put them.

**1. The reservation price** is your personal fair value, given what you already hold:

$$r = s - q\,\gamma\,\sigma^2\,(T - t)$$

:::symbols
**In words:** start from the mid, and lean away from your inventory, by more when you're more risk averse, the market is more volatile, or more time is left.
$s$ — the current mid price
$q$ — your inventory: positive if you're long, negative if you're short
$T - t$ — the time left until the end of the horizon
$r$ — the reservation price, around which you centre your quotes
:::

Holding $q$ shares for the time left adds variance $q^2\sigma^2(T - t)$ to your final wealth. If you're long, buying one more share adds to that risk and selling one reduces it, so a share is worth less to you than the mid. You want to sell, so you shade both quotes down. A short position shades them up.

**2. The optimal total spread**, centred on the reservation price, is

$$\delta^a + \delta^b = \gamma\sigma^2(T - t) + \frac{2}{\gamma}\ln\!\left(1 + \frac{\gamma}{k}\right)$$

The first term pays for inventory risk: the spread is wider when volatility is high or a lot of time is left. The second reflects how traders respond to price. When $k$ is large, flow is very price-sensitive, and you must quote tightly to trade at all. As $\gamma$ shrinks towards zero, the second term tends to $2/k$, the spread a market maker that ignored risk would quote, balancing fewer fills against more profit on each.

For example, take a mid of 50, a short position of 4 shares ($q = -4$), $\gamma = 0.05$, $\sigma = 3$, $T - t = 0.25$ and $k = 2$. The reservation price is $50 + 4 \times 0.05 \times 9 \times 0.25 = 50.45$, above the mid because the market maker wants to buy shares back. The total spread is $0.1125 + 40\ln(1.025) \approx 0.1125 + 0.988 = 1.100$. So the bid is $50.45 - 0.55 = 49.90$ and the ask is $50.45 + 0.55 = 51.00$. The bid sits only 10 cents below the mid and the ask a whole dollar above it, so the market maker will buy often and sell rarely until its short position is gone.

The lab below simulates 250 trading sessions, comparing the inventory-aware strategy with a **symmetric** one that uses the same spread but centres it on the mid. At the start, the **Inventory strategy P&L** has a slightly lower average than the **Symmetric strategy P&L** but about half the standard deviation, and **Avg |final inventory|** is about a third as large. Raise **Volatility σ** to 4: the symmetric strategy's results spread out far more than the inventory strategy's. Then raise **Risk aversion γ** to 0.5: inventory stays even smaller, but the quotes widen and fewer trades happen, so both strategies earn less. Finally, set σ back to 2 and γ back to 0.1, and raise **Order-flow decay k** to 4: with more price-sensitive traders, the band of quotes narrows and spread income falls.

:::widget market-making
{"gamma": 0.1}
:::

## What the model teaches

- **Skew, don't just widen.** Moving the centre of your quotes manages inventory better than widening the spread: it makes the trade you want more likely and the one you don't less likely.
- **Risk aversion trades profit for stability.** Compared with symmetric quoting, the inventory-aware strategy gives up a little average profit for a much narrower range of outcomes, and much smaller inventory at the end.
- **Volatility widens spreads.** Market makers step back in turbulent markets, both because inventory is riskier and because informed traders are more dangerous. That's why liquidity evaporates just when it's most needed.

The model's dependence on a fixed end time $T$ is awkward: quotes change character as the deadline nears. Guéant, Lehalle and Fernández-Tapia (2013) added inventory limits and showed that, far from the deadline, the optimal quotes settle to values that depend only on inventory, which is much closer to how desks actually quote.

## Real-world market making

Production market making adds layers the model leaves out:

- **Fair-value models.** Instead of quoting around the mid, desks estimate fair value from order-book imbalance, related instruments (futures, exchange-traded funds, options) and prices on other venues ([Limit Order Books & Microstructure](#/lesson/order-books)).
- **Adverse-selection protection.** Quotes are pulled when signals suggest an imminent move, and markouts are monitored for each counterparty ([Informed Trading: Kyle & Glosten–Milgrom](#/lesson/informed-trading)).
- **Hedging.** Inventory is offset in correlated instruments, such as an index future, rather than waiting for natural flow to unwind it.
- **Queue management.** Keeping priority at good prices, and deciding when to cancel and re-post.
- **Fees and rebates.** Many exchanges pay makers a small rebate for each share they provide and charge takers a fee. On very liquid stocks, the rebate can be a large part of the profit.
- **Risk limits.** Limits on position, delta, vega, losses and the number of messages sent, with automated **kill switches** that pull every quote if something goes wrong.

:::callout interview Interview insight
"You're making a market and get lifted three times in a row. What do you do?" Raise your fair-value estimate (the buying may be informed), skew quotes up to reduce your growing short, maybe widen, and consider hedging elsewhere. That's Avellaneda–Stoikov intuition plus Glosten–Milgrom learning.
:::

:::reveal Going deeper: the HJB equation, informed flow and many assets
- **Where the formulas come from.** The value function, the best expected utility from time $t$ with cash $x$, mid $s$ and inventory $q$, satisfies a **Hamilton–Jacobi–Bellman** equation, with a maximisation over $\delta^b$ and $\delta^a$ for each possible fill. Exponential utility lets you write it as $-\exp\big(-\gamma(x + qs + \theta(t, q))\big)$, which removes cash and the mid and leaves equations in $t$ and $q$ alone. Avellaneda and Stoikov approximated the solution for small inventory; Guéant, Lehalle and Fernández-Tapia solved the version with inventory limits exactly, as a linear system of ordinary differential equations.
- **Adding informed flow.** In the model, fills carry no information: the mid moves independently of them. Adding a short-term drift signal, or a price jump after each fill, makes the optimal quotes depend on the signal and widen with the risk of adverse selection (Cartea, Jaimungal and Penalva, 2015).
- **A simpler penalty.** Instead of exponential utility, you can maximise expected profit minus a running penalty $\phi\int_0^T q_t^2\,dt$ for holding inventory. The quotes come out similar, and the penalty is easier to calibrate to a desk's risk limits.
- **Many assets.** With inventories $\mathbf q$ in several correlated assets with covariance matrix $\Sigma$, the reservation prices become $\mathbf r = \mathbf s - \gamma\,\Sigma\,\mathbf q\,(T - t)$: being long one stock lowers your price for every stock correlated with it. That's how ETF and options market makers think about portfolio risk.
:::

:::callout key Key takeaways
- A market maker earns the spread but carries inventory risk. Avellaneda–Stoikov balance the two, with fill rates $A e^{-k\delta}$ and exponential utility with risk aversion $\gamma$.
- Quotes centre on the reservation price $r = s - q\gamma\sigma^2(T - t)$, which leans against your inventory.
- The optimal total spread, $\gamma\sigma^2(T - t) + \frac{2}{\gamma}\ln(1 + \gamma/k)$, pays for inventory risk plus the trade-off between fills and profit per fill.
- Skewing quotes controls inventory better than widening them, giving up a little average profit for much less risk.
- Real desks add fair-value models, adverse-selection protection, hedging, queue management, rebates and hard risk limits.
:::

:::quiz
Q: Mid 100, inventory +5, $\gamma = 0.1$, $\sigma = 2$, $T - t = 0.5$. What is the reservation price?
= 100 - 5*0.1*4*0.5
H: Reservation price: $r = s - q\,\gamma\,\sigma^2\,(T - t)$, with inventory $q = 5$.
E: $r = 100 - 5 \times 0.1 \times 4 \times 0.5 = 99$.

Q: With $\gamma = 0.1$, $\sigma = 2$, $T - t = 0.5$ and $k = 1.5$, what is the optimal total spread? (3 decimals)
= 0.1*4*0.5 + 20*ln(1 + 0.1/1.5) ~ 0.1%
H: Optimal total spread: $\gamma\sigma^2(T - t) + \dfrac{2}{\gamma}\ln\!\left(1 + \dfrac{\gamma}{k}\right)$.
E: $0.2 + 20\ln(1.0667) \approx 0.2 + 1.291 = 1.491$.

Q: A market maker is very long. In Avellaneda–Stoikov, its quotes…
+ Shift down, making its ask more attractive and its bid less attractive
- Shift up
- Stay centred on the mid but widen
- Are pulled entirely
H: A market maker holding too much wants to sell and stop buying. Which way should it move its quotes?
E: The reservation price falls with positive inventory, skewing both quotes down.

Q: Compared with naive symmetric quoting, the inventory-aware strategy typically delivers…
+ Slightly lower average P&L but much lower P&L variance
- Higher average P&L and higher variance
- The same distribution
H: Skewing quotes to shed inventory gives up some spread income. What does it gain in return?
E: It sacrifices a little spread income to keep inventory — and risk — under control.

Q: Why do market makers widen spreads when volatility rises?
+ Inventory risk grows with volatility, and adverse-selection risk rises in fast markets
- Exchanges require it
- Volatility reduces trading volume to zero
H: Look at the spread formula's $\gamma\sigma^2(T - t)$ term. Also ask what fast markets mean for the danger from informed traders.
E: The $\gamma\sigma^2(T-t)$ term grows with volatility; informed flow is also more dangerous.
:::
