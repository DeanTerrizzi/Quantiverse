---
id: informed-trading
title: "Informed Trading: Kyle & Glosten–Milgrom"
summary: How private information gets into prices — sequential-trade spreads, Kyle's lambda and price impact.
minutes: 26
xp: 85
tags: microstructure, kyle model, adverse selection
---

How does private information end up in prices? Two classic models answer: **Glosten–Milgrom** explains why spreads exist even with competitive, risk-neutral market makers; **Kyle** explains how informed traders hide in noise and how much prices move per unit of order flow.

## Glosten–Milgrom (1985)

An asset is worth $V_H$ or $V_L$. Traders arrive one at a time: with probability $\mu$ an informed trader (who knows $V$), otherwise an uninformed one who buys or sells at random. A competitive market maker sets quotes equal to **conditional expectations**:
$$\text{ask} = \E[V \mid \text{buy}], \qquad \text{bid} = \E[V \mid \text{sell}].$$

A buy order is more likely to come from someone who knows $V = V_H$, so the ask is above the prior mean; a sell pushes the bid below. The spread exists purely because of **adverse selection**, and it widens with the share of informed traders. Each trade updates beliefs (Bayes), so prices converge to the true value as trades accumulate.

:::callout example Worked example
$V \in \{90, 110\}$ equally likely, informed fraction $\mu = 0.3$, uninformed traders buy or sell with probability $\tfrac12$. Then
$P(\text{buy} \mid V_H) = 0.3 + 0.7 \times 0.5 = 0.65$ and $P(\text{buy} \mid V_L) = 0.35$. So $P(V_H \mid \text{buy}) = 0.65$ and
$$\text{ask} = 0.65 \times 110 + 0.35 \times 90 = 103.$$
By symmetry the bid is 97: a spread of 6.
:::

## Kyle (1985)

One risk-neutral **insider** knows the value $v \sim N(p_0, \Sigma_0)$. **Noise traders** submit random orders $u \sim N(0, \sigma_u^2)$. A competitive **market maker** sees only total order flow $y = x + u$ and sets the price $p = \E[v \mid y]$.

The linear equilibrium:
$$x = \beta(v - p_0), \qquad p = p_0 + \lambda y,$$
$$\beta = \frac{\sigma_u}{\sqrt{\Sigma_0}}, \qquad \lambda = \frac{\sqrt{\Sigma_0}}{2\sigma_u}.$$

- **Kyle's lambda** $\lambda$ measures **price impact** — how much the price moves per unit of order flow. It falls with more noise trading (deeper market) and rises with more private information.
- The insider trades more aggressively when noise is large: they hide in the crowd.
- Half of the insider's private information is revealed by the price in the one-period model; in the continuous-time version, it is revealed gradually and fully by the end.

## Measuring informed trading

- **Price impact regressions:** regress price changes on signed order flow to estimate $\lambda$.
- **PIN** (probability of informed trading) estimates the informed share from buy/sell imbalances.
- **Markouts:** market makers measure the average price move after each fill (e.g. 1s, 10s, 1m). Consistently negative markouts from a counterparty mark their flow as **toxic**.

:::callout key Key idea
Prices move because order flow carries information. Price impact isn't a fee — it's the market learning. Every execution algorithm and market-making strategy is designed around this fact.
:::

:::quiz
Q: In Kyle's model with $\Sigma_0 = 4$ and $\sigma_u = 10$, what is Kyle's lambda?
= 0.1
E: $\lambda = \sqrt{4}/(2 \times 10) = 0.1$.

Q: In the same model, what is the insider's trading intensity $\beta$?
= 5
E: $\beta = \sigma_u/\sqrt{\Sigma_0} = 10/2 = 5$.

Q: In Glosten–Milgrom, what happens to the spread when the fraction of informed traders rises?
+ It widens
- It narrows
- It is unchanged
E: More informed flow means each trade carries more information, so quotes move further from the prior mean.

Q: With $V \in \{80, 120\}$ equally likely and informed fraction 0.5 (uninformed buy/sell 50/50), what is the ask?
H: $P(\text{buy} \mid V_H) = 0.5 + 0.5 \times 0.5 = 0.75$.
= 0.75*120 + 0.25*80
E: $P(V_H \mid \text{buy}) = 0.75$, so ask $= 0.75 \times 120 + 0.25 \times 80 = 110$.

Q: A market maker sees that fills from one broker are consistently followed by adverse price moves. This flow is…
+ Toxic (informed) flow
- Benign (uninformed) flow
- Arbitrage flow that always loses
E: Negative markouts are the signature of informed counterparties.
:::
