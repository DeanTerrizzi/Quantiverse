---
id: binomial-model
title: The Binomial Model
summary: Replication, risk-neutral probabilities and backward induction — option pricing you can do on a napkin.
minutes: 32
xp: 70
tags: options, binomial tree, risk-neutral pricing
requires: options-basics, put-call-parity
---

The binomial model is the "hello world" of derivatives pricing. Its setup is deliberately simple: over each time step, the stock can only go **up** or **down** by a fixed amount. You can price an option in it on a napkin.

Yet it contains every big idea in the field: **replication** (copying an option with stock and cash), **hedging**, **risk-neutral probabilities** and, as the steps get smaller, the Black–Scholes formula itself.

## One step: replication

A stock trades at $S_0 = 100$. In one year it will be either $S_u = 120$ (up) or $S_d = 90$ (down). To keep the numbers simple, the interest rate is 0. What is a call with strike $K = 100$ worth? It pays $C_u = 20$ if the stock goes up and $C_d = 0$ if it goes down.

The trick: build a portfolio from stock and cash that pays *exactly* what the call pays, in both situations. Hold $\Delta$ shares (the Greek letter delta) and $B$ dollars in cash, where a negative $B$ means borrowing:

$$120\Delta + B = 20, \qquad 90\Delta + B = 0$$

Solve step by step:
1. Subtract the second equation from the first: $30\Delta = 20$, so $\Delta = \tfrac23$.
2. Put that into the second: $90 \times \tfrac23 + B = 0$, so $B = -60$. You borrow \$60.
3. Check: if the stock goes up, the portfolio is worth $\tfrac23 \times 120 - 60 = 20$. If it goes down, $\tfrac23 \times 90 - 60 = 0$. Exactly the call's payoffs.
4. Cost today: $\tfrac23 \times 100 - 60 = 6.67$.

The portfolio copies the call in every situation, so the call **must** cost \$6.67. If it traded at \$8, you could sell the call, buy the copy for \$6.67, keep \$1.33 today, and owe nothing whatever happens. That's an arbitrage.

Notice what we never used: the probability of an up move!

:::callout key Key idea
The number of shares $\Delta = \frac{C_u - C_d}{S_u - S_d}$ is the option's **delta**: how much the option's value changes for each \$1 move in the stock. Holding $\Delta$ shares against an option you've sold makes the combination riskless. This is the seed of all dynamic hedging.
:::

## Risk-neutral probabilities

The same price can be written as an *expected value*, with a special choice of probability. Let the stock be multiplied by $u$ (up) or $d$ (down) each step, and let cash grow by $e^{r\Delta t}$ per step. Define

$$p^* = \frac{e^{r\Delta t} - d}{u - d}$$

Then the option's price is its discounted expected payoff, using $p^*$ as the probability of going up:

$$C_0 = e^{-r\Delta t}\left[p^* C_u + (1 - p^*) C_d\right]$$

:::symbols
**In words:** average the two possible payoffs using the special probability $p^*$, then discount.
$u$, $d$ — the up and down factors: here $120/100 = 1.2$ and $90/100 = 0.9$
$e^{r\Delta t}$ — what \$1 of cash grows to over one step
$\Delta t$ — the length of one step, in years
$p^*$ — the **risk-neutral probability** of an up move
:::

In our example, $u = 1.2$, $d = 0.9$ and $r = 0$, so $p^* = \frac{1 - 0.9}{1.2 - 0.9} = \frac{0.1}{0.3} = \frac13$, and $C_0 = \tfrac13 \times 20 + \tfrac23 \times 0 = 6.67$. The same answer as replication.

$p^*$ is **not** the real-world chance that the stock goes up. It's the probability that would make the stock earn exactly the risk-free rate on average: here, $\tfrac13 \times 120 + \tfrac23 \times 90 = 40 + 60 = 100$, which is just $S_0$ grown at 0%. A world in which every asset earns the risk-free rate on average is called **risk-neutral**, and pricing with $p^*$ is **risk-neutral valuation**: the price is the discounted expected payoff under the risk-neutral probabilities, written $\Q$. (Mathematicians call a way of assigning probabilities a **measure**, so $\Q$ is the **risk-neutral measure**.)

:::reveal Going deeper: why replication and p* always agree
Solve the replication equations in general. The portfolio must satisfy $\Delta S_0 u + B e^{r\Delta t} = C_u$ and $\Delta S_0 d + B e^{r\Delta t} = C_d$, since cash grows by $e^{r\Delta t}$. This gives
$$\Delta = \frac{C_u - C_d}{S_0(u - d)}, \qquad B = e^{-r\Delta t}\,\frac{u\,C_d - d\,C_u}{u - d}.$$
Add up the cost, $\Delta S_0 + B$, and collect the $C_u$ and $C_d$ terms: the result is exactly $e^{-r\Delta t}[p^* C_u + (1 - p^*)C_d]$, with $1 - p^* = \frac{u - e^{r\Delta t}}{u - d}$.

For $p^*$ to be a genuine probability, between 0 and 1, you need $d < e^{r\Delta t} < u$. That's itself a no-arbitrage condition: if cash beat the stock even in the up state (or vice versa), you could borrow one to buy the other and profit for sure. This is a first glimpse of the **fundamental theorem of asset pricing**: no arbitrage if and only if a risk-neutral measure exists.
:::

## Many steps: backward induction

One step is far too crude for real prices. Split the time to expiry $T$ into $N$ small steps of length $\Delta t = T/N$, and let the stock move up or down at every step. The tree **recombines**: up-then-down lands on the same price as down-then-up, so after $N$ steps there are only $N + 1$ possible final prices.

The standard choice of factors is the **Cox–Ross–Rubinstein** (CRR) tree:

$$u = e^{\sigma\sqrt{\Delta t}}, \qquad d = 1/u, \qquad p^* = \frac{e^{r\Delta t} - d}{u - d}$$

:::symbols
**In words:** each step moves the stock up or down by a factor set by the volatility, using the square-root-of-time rule.
$\sigma$ — the stock's volatility per year
$\sigma\sqrt{\Delta t}$ — the volatility over one step
$d = 1/u$ — so an up move followed by a down move returns to the same price
:::

Then price by **backward induction**, starting at the end and working back to today:
1. At each final node, compute the option's payoff.
2. Step backwards: each node's value is the discounted risk-neutral average of the two nodes it leads to.
3. For an **American** option, at each node take the larger of the value of continuing (step 2) and the value of exercising right now.

:::callout example Worked example: a two-step put
A stock at 100 moves up by a factor of 1.1 or down by 0.9 each step, and $r = 0$. Price a European put with strike 100.
1. Risk-neutral probability: $p^* = \frac{1 - 0.9}{1.1 - 0.9} = 0.5$.
2. Final prices: 121 (up, up), 99 (up-down or down-up) and 81 (down, down). Put payoffs: 0, 1 and 19.
3. One step back. At the node where the stock is 110: $0.5 \times 0 + 0.5 \times 1 = 0.5$. Where it's 90: $0.5 \times 1 + 0.5 \times 19 = 10$.
4. Back to today: $0.5 \times 0.5 + 0.5 \times 10 = 5.25$.
:::

The widget below builds a CRR tree for a put and fills in each node's value. Switch to an American put to see which nodes exercise early, and open the convergence chart.

:::widget binomial-tree
{"steps": 4, "type": "put"}
:::

As the number of steps grows, the CRR price converges to the Black–Scholes price, wobbling around it on the way (you can see the oscillation in the convergence chart).

## Why the real probability doesn't matter

It feels wrong. Surely a call on a stock that's likely to rise is worth more?

But that information is already in the **stock price**. If investors expect a stock to rise, they bid its price up *today*. The replication argument prices the option relative to the stock: investors' expectations and attitudes to risk determine $S_0$, and once $S_0$ is known, the option's price follows. Two investors who disagree completely about the stock's prospects must still agree on the option's price, or one of them can arbitrage the other.

:::callout interview Interview insight
"Price this option with a one-step tree" is a staple. Do it two ways — replication and risk-neutral expectation — and point out that the real-world probability never appears. Then mention that delta is the hedge ratio.
:::

:::callout key Key takeaways
- Replication: find $\Delta$ shares and $B$ cash that copy the option in every state; the option must cost what the copy costs.
- Delta, $\Delta = (C_u - C_d)/(S_u - S_d)$, is the hedge ratio.
- Risk-neutral valuation: price = discounted expected payoff using $p^* = (e^{r\Delta t} - d)/(u - d)$, which is not the real-world probability.
- Multi-step trees: CRR factors $u = e^{\sigma\sqrt{\Delta t}}$, $d = 1/u$, and backward induction; American options take the maximum of continuing and exercising.
- The real-world probability of a rise is already in the stock price, so it never enters the option price.
:::

:::quiz
Q: $S_0 = 50$, and in one step the stock goes to 60 or 40. With $r = 0$, what is the risk-neutral probability of the up move?
= 0.5
H: With $r = 0$, the risk-neutral probability makes the expected stock price equal today's price: $p \times 60 + (1 - p) \times 40 = 50$.
E: $p^* = \frac{1 - 0.8}{1.2 - 0.8} = 0.5$.

Q: Using that tree, what is a call with strike 50 worth?
= 5 ~ 0
H: The call pays 10 if the stock goes to 60 and 0 if it goes to 40. Value = risk-neutral expected payoff (no discounting with $r = 0$).
E: $C = 0.5 \times 10 + 0.5 \times 0 = 5$.

Q: In the same tree, how many shares replicate the call (the delta)?
= 0.5
H: Delta in a one-step tree = (change in option value) ÷ (change in stock price) between the up and down states.
E: $\Delta = \frac{10 - 0}{60 - 40} = 0.5$.

Q: In the lesson's example ($S_0 = 100$ to 120 or 90, $r = 0$), what is a **put** with strike 100 worth?
= 6.67 ~ 0.1%
H: First find the risk-neutral probability: $p \times 120 + (1-p) \times 90 = 100$. The put pays $\max(100 - S, 0)$ in each state.
E: Put payoffs are 0 and 10. With $p^* = 1/3$: $P = \frac23 \times 10 = 6.67$. (Check parity: $C - P = 6.67 - 6.67 = 0 = S_0 - K$.)

Q: In a CRR tree with $\sigma = 20\%$ and $\Delta t = 0.25$ years, what is the up factor $u$? (4 decimals)
= e^0.1 ~ 0.0001
H: In a CRR tree, $u = e^{\sigma\sqrt{\Delta t}}$. Here $\sqrt{0.25} = 0.5$.
E: $u = e^{\sigma\sqrt{\Delta t}} = e^{0.2 \times 0.5} = e^{0.1} \approx 1.1052$.

Q: Why doesn't the real-world probability of an up move affect the option price?
+ The option is priced by replication relative to the stock, whose price already reflects expectations and risk preferences
- Because real-world probabilities are always 50%
- Because options are priced by supply and demand only
H: The option's price comes from a portfolio of stock and cash that copies its payoff. Where do investors' views about the up-probability already show up?
E: Replication makes the price an arbitrage relationship with the stock; real-world probabilities are embedded in $S_0$.
:::
