---
id: binomial-model
title: The Binomial Model
summary: Replication, risk-neutral probabilities and backward induction — option pricing you can do on a napkin.
minutes: 24
xp: 70
tags: options, binomial tree, risk-neutral pricing
---

The binomial model is the "hello world" of derivatives pricing — and secretly it contains everything: replication, hedging, risk-neutral probabilities and, in the limit, Black–Scholes.

## One step: replication

A stock at $S_0 = 100$ will move to either $S_u = 120$ or $S_d = 90$ in one year. The risk-free rate is 0 for simplicity. What is a call with $K = 100$ worth? It pays $C_u = 20$ or $C_d = 0$.

Build a portfolio of $\Delta$ shares and $B$ in cash that pays the same in both states:
$$120\Delta + B = 20, \qquad 90\Delta + B = 0.$$
Subtracting: $\Delta = \frac{20 - 0}{120 - 90} = \frac23$, and $B = -60$. The portfolio costs
$$\Delta S_0 + B = \tfrac23(100) - 60 = 6.67.$$

Since the portfolio replicates the call in every state, the call **must** cost \$6.67 — otherwise there's an arbitrage. Notice what we never used: the probability of an up move!

:::callout key Key idea
The hedge ratio $\Delta = \frac{C_u - C_d}{S_u - S_d}$ is the option's **delta**. Holding $\Delta$ shares against a short option makes the combination riskless. This is the seed of all dynamic hedging.
:::

## Risk-neutral probabilities

Rewrite the replication price as an expectation. With per-step growth factor $e^{r\Delta t}$ and up/down factors $u, d$, define
$$p^* = \frac{e^{r\Delta t} - d}{u - d}.$$
Then
$$C_0 = e^{-r\Delta t}\left[p^* C_u + (1 - p^*) C_d\right].$$

In our example, $u = 1.2$, $d = 0.9$, $r = 0$: $p^* = \frac{1 - 0.9}{0.3} = \frac13$, and $C_0 = \tfrac13(20) = 6.67$. ✓

$p^*$ is not the real-world probability. It's the probability that makes the stock earn exactly the risk-free rate: $p^* S_u + (1-p^*)S_d = S_0e^{r\Delta t}$. Pricing with $p^*$ is called **risk-neutral valuation**: price = discounted expected payoff under $\Q$.

## Many steps: backward induction

Split $[0, T]$ into $N$ steps. The **Cox–Ross–Rubinstein** tree uses
$$u = e^{\sigma\sqrt{\Delta t}}, \qquad d = 1/u, \qquad p^* = \frac{e^{r\Delta t} - d}{u - d}.$$

1. Compute the payoff at each final node.
2. Step backwards: each node's value is the discounted risk-neutral average of its two children.
3. For **American** options, at each node take $\max(\text{continuation value}, \text{exercise value})$.

:::widget binomial-tree
{"steps": 4, "type": "put"}
:::

As $N \to \infty$ the CRR price converges to the Black–Scholes price (with a characteristic oscillation, visible in the convergence chart).

## Why the real probability doesn't matter

It feels wrong: surely a stock likely to rise makes its call more valuable? But that information is already in the **stock price**. The replication argument prices the option *relative to* the stock. Investors' risk preferences and expectations affect $S_0$; once $S_0$ is given, the option's price follows.

:::callout interview Interview insight
"Price this option with a one-step tree" is a staple. Do it two ways — replication and risk-neutral expectation — and point out that the real-world probability never appears. Then mention that delta is the hedge ratio.
:::

:::quiz
Q: $S_0 = 50$, and in one step the stock goes to 60 or 40. With $r = 0$, what is the risk-neutral probability of the up move?
= 0.5
E: $p^* = \frac{1 - 0.8}{1.2 - 0.8} = 0.5$.

Q: Using that tree, what is a call with strike 50 worth?
= 5 ~ 0
E: $C = 0.5 \times 10 + 0.5 \times 0 = 5$.

Q: In the same tree, how many shares replicate the call (the delta)?
= 0.5
E: $\Delta = \frac{10 - 0}{60 - 40} = 0.5$.

Q: In the lesson's example ($S_0 = 100$ to 120 or 90, $r = 0$), what is a **put** with strike 100 worth?
= 6.67 ~ 0.1%
E: Put payoffs are 0 and 10. With $p^* = 1/3$: $P = \frac23 \times 10 = 6.67$. (Check parity: $C - P = 6.67 - 6.67 = 0 = S_0 - K$.)

Q: In a CRR tree with $\sigma = 20\%$ and $\Delta t = 0.25$ years, what is the up factor $u$? (4 decimals)
= e^0.1 ~ 0.0001
E: $u = e^{\sigma\sqrt{\Delta t}} = e^{0.2 \times 0.5} = e^{0.1} \approx 1.1052$.

Q: Why doesn't the real-world probability of an up move affect the option price?
+ The option is priced by replication relative to the stock, whose price already reflects expectations and risk preferences
- Because real-world probabilities are always 50%
- Because options are priced by supply and demand only
E: Replication makes the price an arbitrage relationship with the stock; real-world probabilities are embedded in $S_0$.
:::
