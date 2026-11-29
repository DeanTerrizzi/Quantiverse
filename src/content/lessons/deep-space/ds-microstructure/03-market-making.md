---
id: market-making
title: Market Making & Avellaneda–Stoikov
summary: Optimal quoting with inventory risk — reservation prices, optimal spreads and the practice of modern market making.
minutes: 26
xp: 85
tags: market making, avellaneda-stoikov, inventory
---

A market maker earns the spread but carries inventory it didn't choose. Quote too tight and you're picked off; too wide and nobody trades with you; too much inventory and a price move wipes out a day of spread income. **Avellaneda and Stoikov (2008)** turned this balancing act into a tractable optimisation.

## The setup

- Mid price: $dS_t = \sigma\,dW_t$ (arithmetic Brownian motion).
- You post a bid at $S - \delta^b$ and an ask at $S + \delta^a$.
- Market orders hit your quotes at Poisson rates that decay with distance from the mid:
$$\lambda(\delta) = A\,e^{-k\delta}.$$
- You maximise expected exponential (CARA) utility of terminal wealth with risk aversion $\gamma$, over horizon $T$.

## The solution

**1. Reservation price** — your personal fair value given inventory $q$:
$$r(s, q, t) = s - q\,\gamma\,\sigma^2(T - t).$$
Long inventory ($q > 0$) lowers your reservation price: you want to sell, so you shade both quotes down.

**2. Optimal total spread**, centred on the reservation price:
$$\delta^a + \delta^b = \gamma\sigma^2(T - t) + \frac{2}{\gamma}\ln\!\left(1 + \frac{\gamma}{k}\right).$$

The first term compensates for inventory risk (wider when volatility is high or the horizon long); the second reflects order-arrival sensitivity — when $k$ is large (flow is very price-sensitive), you must quote tightly to trade at all.

:::widget market-making
{"gamma": 0.1}
:::

## What the model teaches

- **Skew, don't just widen.** Managing inventory by shifting the quote midpoint is more effective than widening the spread.
- **Risk aversion trades P&L for stability.** Compared with symmetric quoting around the mid, the inventory-aware strategy has a slightly lower mean P&L but a much tighter distribution — and much smaller terminal inventory.
- **Volatility widens spreads.** Market makers step back in turbulent markets, which is why liquidity evaporates in stress.

Later work (Guéant, Lehalle and Fernández-Tapia, 2013) added inventory limits and gave closed-form asymptotic quotes that remove the awkward dependence on a terminal time.

## Real-world market making

Production market-making adds layers the model omits:

- **Fair-value models** using order-book imbalance, related instruments (futures, ETFs, options), and cross-venue prices.
- **Adverse-selection protection:** pulling quotes when signals suggest an imminent move; markout monitoring by counterparty.
- **Hedging:** offsetting inventory in correlated instruments rather than waiting for natural flow.
- **Queue management:** keeping priority at good prices; deciding when to cancel and re-post.
- **Risk limits:** position, delta, vega, loss and message-rate limits, with automated kill switches.

:::callout interview Interview insight
"You're making a market and get lifted three times in a row. What do you do?" Raise your fair-value estimate (the buying may be informed), skew quotes up to reduce your growing short, maybe widen, and consider hedging elsewhere. That's Avellaneda–Stoikov intuition plus Glosten–Milgrom learning.
:::

:::quiz
Q: Mid 100, inventory +5, $\gamma = 0.1$, $\sigma = 2$, $T - t = 0.5$. What is the reservation price?
= 100 - 5*0.1*4*0.5
E: $r = 100 - 5 \times 0.1 \times 4 \times 0.5 = 99$.

Q: With $\gamma = 0.1$, $\sigma = 2$, $T - t = 0.5$ and $k = 1.5$, what is the optimal total spread? (3 decimals)
= 0.1*4*0.5 + 20*ln(1 + 0.1/1.5) ~ 0.1%
E: $0.2 + 20\ln(1.0667) \approx 0.2 + 1.291 = 1.491$.

Q: A market maker is very long. In Avellaneda–Stoikov, its quotes…
+ Shift down, making its ask more attractive and its bid less attractive
- Shift up
- Stay centred on the mid but widen
- Are pulled entirely
E: The reservation price falls with positive inventory, skewing both quotes down.

Q: Compared with naive symmetric quoting, the inventory-aware strategy typically delivers…
+ Slightly lower average P&L but much lower P&L variance
- Higher average P&L and higher variance
- The same distribution
E: It sacrifices a little spread income to keep inventory — and risk — under control.

Q: Why do market makers widen spreads when volatility rises?
+ Inventory risk grows with volatility, and adverse-selection risk rises in fast markets
- Exchanges require it
- Volatility reduces trading volume to zero
E: The $\gamma\sigma^2(T-t)$ term grows with volatility; informed flow is also more dangerous.
:::
