---
id: how-quants-make-money
title: How Quants Make Money
summary: Market making, statistical arbitrage, risk premia and derivatives — the business models behind quant finance.
minutes: 17
xp: 45
tags: careers, edge, sharpe ratio
requires: what-is-quant
---

A **trading strategy** is a set of rules for what to buy and sell, and when. Every quant firm has to answer one question about each of its strategies: **why should we expect this to make money?** If there's no good answer, it isn't a strategy, it's a lottery ticket.

There are only a handful of good answers. This lesson walks through the main ones, then shows why a tiny advantage, repeated often enough, can become a very reliable business.

## 1. Market making: getting paid for being ready to trade

Think of a currency exchange booth at an airport. It buys euros from travellers at one price and sells them at a slightly higher price. It doesn't care which way the euro moves; it earns the gap between the two prices, many times a day.

A **market maker** does the same in financial markets. It constantly shows two prices for something like a stock:

- the **bid**: the price it will pay to buy from you;
- the **ask** (or offer): the price it will sell to you at.

If a stock is quoted at 99.99 / 100.01, the market maker hopes to buy at 99.99 from people who want to sell right now, and sell at 100.01 to people who want to buy right now. The 2-cent gap is the **spread**, and it's the market maker's pay for providing **liquidity**: the ability for anyone to trade immediately.

It sounds easy, but two risks make it hard:

- **Inventory risk.** After buying from sellers, the market maker owns the stock, and the price can fall before it manages to sell.
- **Adverse selection.** The people keenest to trade with you are often the ones who know something you don't. If someone eagerly buys everything you offer, maybe the price is about to rise, and you've just sold too cheaply.

Quant market makers (firms such as Citadel Securities, Jane Street, Optiver and IMC) model fair prices, their inventory and the flow of incoming orders in real time, across thousands of products at once.

## 2. Statistical arbitrage: many small, smart bets

**Statistical arbitrage** ("stat arb") funds predict *relative* performance: which stocks will do better than which others over the next minutes, days or weeks. They use patterns such as:

- **mean reversion**: prices that moved unusually far tend to drift back;
- **momentum**: things that have been rising tend to keep rising for a while;
- slow reactions to news.

Each individual bet is barely better than a coin flip. But there are thousands of them, and they're **hedged**: for every stock the fund bets will rise, it bets on a similar one falling, so a crash in the whole market hurts one side and helps the other. What's left is the small relative edge.

## 3. Risk premia: getting paid to hold risks others avoid

Some returns are payment for taking a risk. An insurance company collects premiums every year and pays out in disasters; on average it profits, because people pay to be protected.

Investing works the same way. Stocks have earned more than cash over long periods because they can crash, and people need extra reward to hold them. Several other strategies have earned a **risk premium** for the same reason: they tend to lose money exactly when everything else is going badly. Examples include buying cheap-looking companies (*value*), lending in high-interest currencies (*carry*) and selling options, which is selling insurance against big moves. Factor-investing firms collect many of these premia systematically and spread their money across them.

## 4. Derivatives: pricing and hedging promises

A **derivative** is a contract whose value depends on the price of something else. Banks sell customised derivatives to clients: options, **swaps** (agreements to exchange one stream of payments for another) and more complex products.

Quants build the models that **price** these contracts consistently, and work out how to **hedge** them: make offsetting trades so the bank doesn't lose money whichever way the market moves. The bank aims to earn a margin on each deal rather than bet on the market's direction. This is where Black–Scholes, stochastic calculus and numerical methods earn their keep.

## 5. Execution: trading big without moving the price

A pension fund that needs to buy \$500 million of a stock can't do it in one go: such a large order would push the price up as it buys, so it would pay more and more. That cost is called **market impact**. **Execution algorithms** slice big orders into many small ones spread over time to keep the impact low. Quants design these algorithms and measure what they cost.

:::callout key Key idea
Every strategy needs a story for **who is on the other side, and why they're willing to lose to you**: impatient traders paying for an immediate trade, investors paying to get rid of a risk, or slower traders reacting late to news.
:::

## The economics of a tiny edge

Suppose a strategy bets 1 unit per trade, wins 52% of the time, and its wins and losses are the same size. The expected profit per trade is

$$0.52 \times 1 - 0.48 \times 1 = 0.04 \text{ units}.$$

That's an average of 4 cents per dollar bet. But any single trade either wins 1 or loses 1, so the result of one trade swings by about 1 unit around that small average. Statisticians call that typical swing the **standard deviation**. With one trade, the swing (1) dwarfs the edge (0.04): one trade is almost pure noise.

Now make 1,000 independent trades a day:

- the expected profit adds up: $1{,}000 \times 0.04 = 40$ units;
- the noise partly cancels, because wins and losses offset each other. It grows only with the square root of the number of trades: $\sqrt{1{,}000} \times 1 \approx 31.6$ units.

:::symbols Why many small bets win
**In words:** with $n$ independent trades, the average profit grows in proportion to $n$, but the random swing grows only in proportion to $\sqrt{n}$.
$n$ — the number of independent trades
$n \times \text{edge}$ — the total expected profit
$\sqrt{n} \times \text{swing}$ — the typical size of the total random swing
:::

With 100,000 trades, the expected profit is 4,000 units and the swing about 316 units, so a losing day becomes very unlikely. This is why high-frequency firms can be extraordinarily consistent, and why their edges must be applied over and over. (You'll see exactly why noise grows like $\sqrt{n}$ in the probability lessons.)

:::callout plain
One coin toss that's slightly in your favour is a gamble. A million of them is a business.
:::

## Measuring return per unit of risk

Making money isn't enough: you want to make it smoothly. The **Sharpe ratio** compares a strategy's extra return with how bumpy that return is:

$$SR = \frac{\E[R] - r_f}{\sigma(R)}$$

:::symbols
**In words:** how much more than a safe investment the strategy earns, for each unit of ups and downs it puts you through.
$\E[R]$ — the strategy's expected (average) return
$r_f$ — the **risk-free rate**: what you'd earn on a safe investment such as a government bill
$\sigma(R)$ — the **volatility** of the return: its standard deviation, the typical size of its swings
:::

A daily Sharpe ratio is turned into a yearly one by multiplying by $\sqrt{252}$, because a year has about 252 trading days and, as above, noise grows with the square root of time. A yearly Sharpe ratio of 1 is good for a long-term strategy. Market-making desks can run far higher, thanks to their huge number of small bets, but only with limited amounts of money.

## Capacity and costs

Edges are fragile. Two forces eat them:

- **Transaction costs**: the spread you pay, exchange fees and market impact. A strategy that earns 3 **basis points** (hundredths of a percent) per trade dies if each trade costs 4.
- **Capacity**: the more money you push through an edge, the more your own trading moves prices against you. Many brilliant strategies can only handle modest amounts of money.

That's why quants obsess over *net* returns (after realistic costs), and why the best opportunities are often small and fast.

:::callout key Key takeaways
- Market makers earn the spread for being ready to trade, and must manage inventory and better-informed traders.
- Stat arb makes thousands of small hedged bets; risk premia pay for holding risks others avoid; derivatives desks earn margins and hedge; execution keeps big trades cheap.
- Every strategy needs a reason someone is willing to lose to it.
- Profit grows like $n$ and noise like $\sqrt{n}$, so small edges applied many times become reliable.
- The Sharpe ratio is extra return per unit of volatility. Costs and capacity decide whether an edge survives.
:::

:::quiz
Q: A market maker quotes 49.98 / 50.02 and buys 100 shares at the bid and sells 100 shares at the ask. Ignoring fees, what is the profit in dollars?
= 4 ~ 0.001
H: The market maker buys at the bid and sells at the ask. How much does it make per share on that round trip, and on how many shares?
E: The round trip earns the 4-cent spread on 100 shares: $0.04 \times 100 = 4$ dollars.

Q: What is **adverse selection** for a market maker?
- Choosing the wrong stocks to quote
+ Trading disproportionately with counterparties who have better information
- Being selected last in the order queue
- Holding too much cash
H: Who is keenest to trade with you when your price is slightly wrong? Think about traders who know more than you do.
E: Informed traders are more eager to trade when your price is wrong, so the trades you end up doing are biased against you.

Q: A strategy's edge per trade is fixed and trades are independent. If you quadruple the number of trades, the ratio of expected profit to its standard deviation changes by a factor of…
- 1
+ 2
- 4
- 16
H: With $n$ independent trades, expected profit grows like $n$ but its standard deviation grows like $\sqrt{n}$. What happens to their ratio when $n$ is multiplied by 4?
E: Expected profit scales with $n$ and standard deviation with $\sqrt{n}$, so their ratio scales with $n / \sqrt{n} = \sqrt{n}$. Multiplying $n$ by 4 multiplies the ratio by $\sqrt{4} = 2$.

Q: Which is the best description of a risk premium?
- A fee paid to brokers
+ Extra expected return earned as compensation for bearing a risk others want to avoid
- A guaranteed arbitrage profit
- The spread between bid and ask
H: A premium is extra pay. Ask what investors are being paid extra *for*: holding a risk that tends to hurt in bad times.
E: Risk premia (equity, value, carry, selling volatility) pay off on average precisely because they hurt at bad times, like an insurer's profits.

Q: Why might a strategy with a brilliant backtest have low capacity?
- Because it has too few trades
+ Because trading larger size moves prices against you and erodes the edge
- Because exchanges limit the number of strategies
- Because Sharpe ratios fall with time automatically
H: What happens to the price when you try to buy a very large amount quickly? Think about what that does to a small edge.
E: Market impact grows with size, so a small edge can only absorb a limited amount of money before costs swamp it.
:::
