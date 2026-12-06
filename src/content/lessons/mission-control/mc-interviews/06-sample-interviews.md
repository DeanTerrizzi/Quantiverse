---
id: sample-interviews
title: Three Full Sample Interviews
summary: A trader, a researcher and a developer interview, start to finish, with model answers, what the interviewer is really listening for, and how answers get scored.
minutes: 45
xp: 100
tags: interviews, mock interview, trading, research, developer
added: 0.2.0
requires: probability-interviews, mental-math-markets, coding-interviews, fundamental-law
---

Knowing the material is half the battle. The other half is performing it live: out loud, under time pressure, with someone watching. This lesson walks through three realistic interviews from start to finish, one each for a trader, a researcher and a developer.

**How to use it:** read each question, then answer it out loud before opening anything, with a timer running. If you're stuck after a minute or two, open the **Hint**. Only then open the **Model answer** and compare, including the line about what the interviewer is listening for. Afterwards, run a [Mock Interview](#/interview/mock) in the matching flavour.

:::callout key How answers are scored
Scorecards differ between firms, but most cover four things: **correctness**, **structure** (did you set the problem up cleanly?), **communication** (could they follow your thinking?) and **judgement** (sanity checks, and knowing when an estimate is good enough). A clean, well-explained approach that ends with a small arithmetic slip often scores better than a silent correct answer.
:::

| Score | What it sounds like |
|---|---|
| Weak | A number after a long silence, or a guess with no reasoning |
| Fair | The right method, explained only when asked, with no check at the end |
| Good | A clear plan stated first, working shown out loud, a correct answer |
| Strong | All of that, plus a sanity check, a comment on assumptions, and a sensible response to the follow-up |

## Interview 1: Trader at a proprietary trading firm

*45 minutes, one interviewer, rapid-fire. A **proprietary trading firm** trades only its own money ([The Firm Landscape](#/lesson/firms)); this one wants speed, numeracy and good decisions under uncertainty.*

**Q1. Warm-up arithmetic.** What is $17 \times 24$? What is $0.35 \times 0.6$?

:::reveal Hint
For $17 \times 24$, notice that $24 = 25 - 1$, and $17 \times 25$ is easy: a quarter of 1,700. For $0.35 \times 0.6$, multiply $35 \times 6$ first, then place the decimal point.
:::

:::reveal Model answer
$17 \times 24 = 17 \times 25 - 17 = 425 - 17 = 408$. And $35 \times 6 = 210$, with three decimal places in total, so $0.35 \times 0.6 = 0.210 = 0.21$.

*Listening for:* the shortcut said out loud ("17 times 25, minus 17"). It shows number sense rather than rote multiplication, and a quick check ("about $17 \times 24 \approx 400$, so 408 is right") is a bonus.
:::

**Q2. The re-roll game.** Roll a die and win its value in dollars. After seeing the first roll you may re-roll once, but then you must take the second result. What is the game worth, and what is your strategy?

:::reveal Hint
A re-roll is worth 3.5 on average. For each possible first roll, would you rather keep it or swap it for that 3.5?
:::

:::reveal Model answer
Work backwards. Re-rolling is worth 3.5 on average, so re-roll whenever the first roll is below 3.5. That means keep 4, 5 or 6, which average 5, and re-roll 1, 2 or 3. Each group has probability one half:

$$E = \tfrac12 \times 5 + \tfrac12 \times 3.5 = 4.25 \text{ dollars}$$

A common follow-up is "What about two re-rolls?" Now the value of continuing is 4.25, so keep only 5 or 6: $E = \tfrac13 \times 5.5 + \tfrac23 \times 4.25 \approx 4.67$.

*Listening for:* the strategy stated as a rule ("keep if it beats the value of continuing"), not just a number, because that rule is what solves every extension.
:::

**Q3. Make me a market** on the sum of two dice. I trade with you, and then I tell you that one of the dice shows a 6. Update your market.

:::reveal Hint
Start from the fair value of two dice, $3.5 + 3.5$, and quote a little either side of it. Once one die is known to be a 6, only the other die is still uncertain.
:::

:::reveal Model answer
Fair value is 7. The sum can be anywhere from 2 to 12, with a standard deviation of $\sqrt{35/6} \approx 2.4$, so quote something like **6.5 at 7.5** (buy at 6.5, sell at 7.5). Once one die is known to be a 6, the sum is 6 plus one unknown die, so the new fair value is $6 + 3.5 = 9.5$: move to around **9 at 10**.

Also notice what the interviewer's trade told you. If they bought from you before revealing the 6, they probably knew something, and you sold too cheaply. Say so.

*Listening for:* quoting quickly, quoting *around* fair value, widening when uncertain, updating immediately on new information, and thinking about why the other side traded.
:::

**Q4. Is this option cheap?** A stock trades at \$100. A one-month **at-the-money** call (one whose strike price equals today's stock price) costs \$4. Cheap or expensive?

:::reveal Hint
Turn the price into a volatility with the rule of thumb $C_{\text{ATM}} \approx 0.4\,\sigma S\sqrt{T}$, where one month is $T = 1/12$. Then ask: cheap or expensive compared with what?
:::

:::reveal Model answer
An at-the-money call is worth roughly $C_{\text{ATM}} \approx 0.4\,\sigma S\sqrt T$, where $\sigma$ is the yearly volatility, $S$ the stock price and $T$ the time to expiry in years. The 0.4 is $1/\sqrt{2\pi}$, from the Black–Scholes formula. With $\sqrt{1/12} \approx 0.29$:

$$\sigma \approx \frac{4}{0.4 \times 100 \times 0.29} \approx 35\%$$

So the option is priced at an **implied volatility** of about 35% ([Delta Hedging & Implied Volatility](#/lesson/hedging-implied-vol)). Whether that's cheap depends on what the stock actually does: its **realised volatility** (how much it has really been moving) and any upcoming events. 35% is expensive for a sleepy utility company and cheap for a biotech company waiting for drug-trial results.

*Listening for:* turning a price into a volatility, then comparing it with something. "Cheap" only means something relative to a benchmark.
:::

**Q5. Bet sizing.** You can make repeated even-money bets that you win 60% of the time. What fraction of your bankroll should you bet?

:::reveal Hint
This is the Kelly criterion. For an even-money bet, the growth-maximising fraction is the chance of winning minus the chance of losing.
:::

:::reveal Model answer
The Kelly fraction for an even-money bet is $f^* = p - q = 0.6 - 0.4 = 20\%$ of your current bankroll ([Position Sizing & the Kelly Criterion](#/lesson/kelly)). Then add that many traders bet a *fraction* of Kelly, often half, because the 60% is an estimate that might be wrong, and full Kelly brings painful **drawdowns** (falls from a previous peak).

*Listening for:* the objective made explicit (long-run growth, not expected value) and humility about the edge.
:::

## Interview 2: Quant researcher at a hedge fund

*60 minutes. Depth over speed: statistics, modelling judgement and scepticism.*

**Q1. From IC to IR.** A signal has an information coefficient of 0.02 on 2,000 stocks, rebalanced monthly. What information ratio would you expect? Do you believe it?

:::reveal Hint
The fundamental law says $\text{IR} \approx \text{IC}\sqrt{\text{breadth}}$, where breadth is the number of independent bets per year (stocks × rebalances). Then ask whether those bets really are independent.
:::

:::reveal Model answer
The **information coefficient** (IC) is the correlation between the signal's forecasts and what actually happens. The **information ratio** (IR) is the yearly excess return divided by its volatility, a Sharpe ratio measured against a benchmark. The **fundamental law of active management** links them through **breadth**, the number of independent bets per year ([Active Management & the Fundamental Law](#/lesson/fundamental-law)):

$$\text{IR} \approx \text{IC}\sqrt{\text{breadth}} = 0.02\sqrt{2000 \times 12} \approx 3.1$$

Then add the scepticism they're listening for. Bets on different stocks are correlated, through sectors and factors, so the effective breadth is much smaller than 24,000. Monthly trading costs eat into returns. And the IC itself is estimated with noise and probably shrinks out of sample. A realistic IR is perhaps 0.5 to 1.

*Listening for:* the formula applied quickly, then a list of reasons the textbook number is too high.
:::

**Q2. Two regressions.** Regressing $y$ on $x$ gives a slope of 0.5. Regressing $x$ on $y$ gives a slope of 0.8. What is the correlation?

:::reveal Hint
Write each slope in terms of the correlation and the two standard deviations, then multiply the two slopes together.
:::

:::reveal Model answer
The slope of $y$ on $x$ is $\rho\,\sigma_y/\sigma_x$ and the slope of $x$ on $y$ is $\rho\,\sigma_x/\sigma_y$, where $\rho$ is the correlation and $\sigma_x, \sigma_y$ the standard deviations ([Correlation & Linear Regression](#/lesson/regression)). Multiplying them cancels the standard deviations:

$$0.5 \times 0.8 = \rho^2 = 0.4$$

Both slopes are positive, so $\rho = \sqrt{0.4} \approx 0.63$.

*Listening for:* the slope formula from memory, and a bonus remark: the two slopes are only reciprocals of each other when the correlation is exactly 1 or −1. Otherwise each regression pulls its prediction towards the average, which is **regression to the mean** in action.
:::

**Q3. The best of 200 backtests.** You tried 200 strategy variants on 3 years of data. The best has an annualised Sharpe ratio of 1.5. Is it real?

:::reveal Hint
How good would the best of 200 strategies look if every one of them were pure noise? Over $T$ years a Sharpe ratio has a standard error of about $1/\sqrt{T}$, and the largest of 200 standard normals is around 2.75.
:::

:::reveal Model answer
Ask what luck alone would produce. Over $T$ years, a Sharpe ratio measured from data has a **standard error** (typical estimation error) of about $1/\sqrt T$, here $1/\sqrt 3 \approx 0.58$. The largest of 200 independent standard normal numbers is about 2.75 on average. So if all 200 variants were worthless, the best would still show a Sharpe ratio of around $2.75 \times 0.58 \approx 1.6$.

**1.5 is entirely consistent with luck.** Then say what you'd do: compute the **deflated Sharpe ratio**, which adjusts for the number of trials; test on **held-out data** the search never touched; and check whether neighbouring variants also work, since a real effect rarely lives in one lucky setting ([The Statistics of Backtest Overfitting](#/lesson/backtest-overfitting)).

*Listening for:* counting the trials. Researchers who forget how many things they tried are the ones who lose money live.
:::

**Q4. Breaking a stick.** A stick is broken at two uniformly random points. What is the probability that the three pieces form a triangle?

:::reveal Hint
Three pieces form a triangle exactly when every piece is shorter than half the stick. Draw the two break points as a point in the unit square and shade the region where that holds.
:::

:::reveal Model answer
Three lengths form a triangle exactly when each is shorter than the other two combined, which for a stick of length 1 means every piece is shorter than $\tfrac12$. Plot the two break points as $(x, y)$ in the unit square. The region where all three pieces are shorter than $\tfrac12$ is two small triangles with total area $\tfrac14$. Answer: $\tfrac14$.

*Listening for:* the condition stated first, then a picture. Drawing the square and shading the region is the clearest way to explain it.
:::

## Interview 3: Quant developer at an HFT firm

*60 minutes. An **HFT** (high-frequency trading) firm trades with strategies that react in microseconds, so this interview covers data structures, complexity, systems thinking and C++.*

**Q1. Design an order book.** Support `add(order_id, side, price, qty)`, `cancel(order_id)`, `best_bid()` and `best_ask()`. What are the complexities?

:::reveal Hint
Match each operation to a structure: finding an order quickly by its id, keeping prices sorted so the best one is at an end, and keeping orders at the same price in time order.
:::

:::reveal Model answer
Use three pieces:

- A **hash map** from order id to the order, so `cancel` finds it in $O(1)$ on average.
- **Price levels in a sorted structure**: a `std::map` keyed by price, or in practice an **array indexed by tick** (the smallest price step) around the current price, which reaches any level in $O(1)$.
- A **FIFO queue** at each level, so orders at the same price fill in arrival order (time priority).

With a `std::map`, adding or removing a level costs $O(\log n)$ for $n$ levels. Reading the best price is $O(1)$ in practice, because `std::map` keeps a pointer to its first and last elements; a plain balanced tree without that cached pointer would need $O(\log n)$ to walk down to the end.

In a real system, also discuss preallocated memory pools (no `new` on the hot path), a cache-friendly memory layout, and keeping the total quantity at each level up to date.

*Listening for:* every operation given a complexity, and awareness of the gap between textbook structures and what fast systems really use.
:::

Now build a simple version yourself. The exercise uses Python's heaps with **lazy deletion**: cancelling an order only removes it from the dictionary, and stale entries are thrown away later, when they reach the top of a heap.

:::exercise
id: order-book-design
title: A minimal order book
--- prompt
Implement `OrderBook` with `add(order_id, side, price, qty)` (`side` is `"buy"` or `"sell"`), `cancel(order_id)`, `best_bid()` and `best_ask()`. The best-price methods return `None` when that side is empty. Aim for O(log n) updates: heaps with lazy deletion work well in Python.
--- starter
import heapq

class OrderBook:
    def __init__(self):
        self.orders = {}   # order_id -> (side, price, qty)
        self.bids = []     # heap of (-price, order_id)
        self.asks = []     # heap of (price, order_id)

    def add(self, order_id, side, price, qty):
        pass

    def cancel(self, order_id):
        pass

    def best_bid(self):
        pass

    def best_ask(self):
        pass
--- solution
import heapq

class OrderBook:
    def __init__(self):
        self.orders = {}
        self.bids = []
        self.asks = []

    def add(self, order_id, side, price, qty):
        self.orders[order_id] = (side, price, qty)
        if side == "buy":
            heapq.heappush(self.bids, (-price, order_id))
        else:
            heapq.heappush(self.asks, (price, order_id))

    def cancel(self, order_id):
        self.orders.pop(order_id, None)

    def _top(self, heap, side):
        while heap:
            key, oid = heap[0]
            price = -key if side == "buy" else key
            o = self.orders.get(oid)
            if o is not None and o[0] == side and o[1] == price:
                return price
            heapq.heappop(heap)   # stale entry: lazily delete it
        return None

    def best_bid(self):
        return self._top(self.bids, "buy")

    def best_ask(self):
        return self._top(self.asks, "sell")
--- tests
b = OrderBook()
assert b.best_bid() is None and b.best_ask() is None, "An empty book has no best prices"
b.add(1, "buy", 99.5, 100); b.add(2, "buy", 99.7, 50)
b.add(3, "sell", 100.1, 10); b.add(4, "sell", 100.0, 20)
assert b.best_bid() == 99.7 and b.best_ask() == 100.0, "Best bid is the highest buy, best ask the lowest sell"
b.cancel(2)
assert b.best_bid() == 99.5, "After cancelling order 2 the best bid is 99.5"
b.cancel(4)
assert b.best_ask() == 100.1, "After cancelling order 4 the best ask is 100.1"
b.cancel(1)
assert b.best_bid() is None, "No bids left"
b.add(5, "buy", 99.9, 5); b.cancel(5); b.add(5, "buy", 99.0, 5)
assert b.best_bid() == 99.0, "A re-used order id must not resurrect its old price"
--- hint
Push `(-price, id)` for bids so the heap's top is the highest price. In `best_bid`, pop entries whose order was cancelled (or whose price no longer matches) before reading the top.
:::

**Q2. Sliding-window maximum.** Return the maximum of every window of $k$ consecutive prices. Better than $O(nk)$?

:::reveal Hint
Some prices can never be the maximum of a later window: any price with a larger one after it. Which structure lets you throw those away at one end and drop expired prices at the other?
:::

:::reveal Model answer
Keep a **deque** (a double-ended queue, which adds and removes at both ends in $O(1)$) of indices whose prices are decreasing from front to back. For each new price:

1. Pop smaller prices from the back. They can never be a maximum again, because the new price is larger and will stay in the window longer.
2. Push the new index on the back.
3. Drop the front if it has left the window.

The front is always the current maximum. Each index is pushed and popped at most once, so the whole pass is $O(n)$. There's a version to code in the Practice Arena.

*Listening for:* the reason the discarded prices can never matter, which is the whole insight, before any code.
:::

**Q3. Where does the latency go?** A market data packet arrives. Walk me through what happens before your order reaches the exchange.

:::reveal Hint
Follow the packet step by step: network card, operating system, decoding the message, updating the book, the strategy's decision, risk checks, sending the order. Where can each step waste time?
:::

:::reveal Model answer
1. The **NIC** (network interface card) receives the packet.
2. **Kernel bypass** lets your program read the card directly, polling it from user space, which avoids the operating system and its **context switches** (the costly moment when the CPU stops one task to run another).
3. Decode the exchange's feed protocol.
4. Update the order book.
5. The strategy computes its signal and decides.
6. Risk checks run.
7. Encode the order and send it.

Then discuss where the microseconds go: cache misses, branch mispredictions, memory allocation and locks ([Anatomy of a Trading System](#/lesson/trading-system-architecture)). Mention measuring with hardware timestamps, pinning each thread to its own CPU core, and **FPGAs** (chips whose circuits can be configured for one job, far faster than software) for the most latency-critical steps.

*Listening for:* a complete, ordered path, then measurement before optimisation.
:::

**Q4. C++ quick-fire.** Why give a base class a virtual destructor? What does `std::move` do? `std::map` or `std::unordered_map` for price levels?

:::reveal Hint
Destructor: what happens if you `delete` a derived object through a base-class pointer? `std::move`: look at what it returns. Price levels: do you need the prices kept in order?
:::

:::reveal Model answer
- **Virtual destructor:** without one, deleting a derived object through a base-class pointer is **undefined behaviour**: the C++ standard says nothing about what happens, and in practice the derived part is usually never cleaned up.
- **`std::move`:** it doesn't move anything. It **casts** its argument to an rvalue reference, a signal that the object can be plundered, so a move constructor can steal its resources instead of copying them.
- **Price levels:** `std::map` (or a tick-indexed array), because you need the prices **in order** to find the best one. `std::unordered_map` can't give you that.

*Listening for:* precise language. "std::move moves the object" is the classic wrong answer ([Modern C++ Essentials for Quant Code](#/lesson/cpp-modern-essentials)).
:::

## After the interview

Within an hour, write down every question you were asked and how you'd answer it better. That **error log** is the best study plan you'll ever have.

:::reveal Going deeper: running mock interviews that actually help
- **Practise with a partner.** One person reads the question and plays interviewer, including a follow-up; the other answers out loud. Score with the table at the top of this lesson, then swap. Being the interviewer teaches you what a clear answer sounds like.
- **Record yourself.** Listening back reveals long silences, filler words and steps you skipped explaining, all of which are invisible from the inside.
- **Practise the follow-ups.** For every question here, invent the next one: three re-rolls, a die with eight sides, 2,000 backtests instead of 200, an order book with **iceberg orders** (orders that show only part of their size). Interviewers move on to the extension the moment you finish, so practise extending.
- **Mix the formats.** Real final rounds jump between mental maths, probability, coding and conversation. Once each topic feels comfortable alone, practise switching between them under one clock.
:::

:::callout key Key takeaways
- Answer out loud: state a plan, show the working, give the answer, then check it.
- Trader interviews reward speed, expected-value thinking, fast market updates and explicit bet-sizing objectives.
- Researcher interviews reward correct formulas followed by scepticism: correlated bets, costs, noise and the number of trials.
- Developer interviews reward a complexity for every operation, clean data-structure design, and an understanding of where real systems spend time.
- After every interview, real or mock, log what you were asked and how you'd answer better.
:::

:::quiz
Q: A die game lets you re-roll once (you must keep the second roll). What is it worth with optimal play?
= 4.25
H: A re-roll is worth $3.5$ on average. Keep the first roll only if it beats $3.5$, then average over the six possible first rolls.
E: Keep 4 to 6 (average 5), re-roll 1 to 3 (worth 3.5): $\tfrac12(5) + \tfrac12(3.5) = 4.25$.

Q: You are making a market on the sum of two dice and learn that one die shows a 6. What is the new fair value?
= 9.5
H: One die is now known. Add its value to the expected value of the other, unknown die.
E: $6 + 3.5 = 9.5$.

Q: A signal has IC 0.02 on 2,000 stocks, rebalanced monthly. What IR does the fundamental law suggest?
= 0.02*sqrt(24000) ~ 2%
H: The fundamental law says $\text{IR} \approx \text{IC} \times \sqrt{\text{breadth}}$, where breadth is the number of independent bets per year: stocks × rebalances per year.
E: $0.02 \times \sqrt{24{,}000} \approx 3.1$, before haircuts for correlated bets and costs.

Q: Regressing $y$ on $x$ gives slope 0.5, and $x$ on $y$ gives slope 0.8. What is the correlation?
= sqrt(0.4) ~ 1%
H: The slope of $y$ on $x$ is $\rho\,\sigma_y/\sigma_x$, and the slope of $x$ on $y$ is $\rho\,\sigma_x/\sigma_y$. Multiply the two slopes.
E: The product of the slopes is $\rho^2 = 0.4$, so $\rho \approx 0.632$.

Q: A stick is broken at two uniform random points. What is the probability the pieces form a triangle?
= 1/4
H: Every piece must be shorter than half the stick. Plot the two break points as a point in the unit square and find the share of the square where that holds.
E: Every piece must be shorter than half the stick; that region is a quarter of the unit square.

Q: In an order book, what gives O(1) order cancellation?
+ A hash map from order id to the order's location in its price level
- Scanning every price level
- Sorting the book after every cancel
- A single global FIFO queue
H: To cancel quickly you need to jump straight to the order without scanning anything. Which structure looks items up by key in constant time?
E: Look up the order directly by id, then unlink it from its level's queue.
:::
