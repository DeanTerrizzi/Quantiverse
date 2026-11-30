---
id: sample-interviews
title: Three Full Sample Interviews
summary: A trader, a researcher and a developer interview, start to finish, with model answers, what the interviewer is really listening for, and how answers get scored.
minutes: 35
xp: 100
tags: interviews, mock interview, trading, research, developer
added: 0.2.0
---

Knowing the material is half the battle. The other half is performing it live, out loud, under time pressure, with someone watching. This lesson walks through three realistic interviews from start to finish. Try each question before opening the model answer, and time yourself. Then run a [Mock Interview](#/interview/mock) in the matching flavour.

:::callout key How answers are scored
Interviewers score four things, roughly equally: **correctness**, **structure** (did you set the problem up cleanly?), **communication** (could they follow your thinking?) and **judgement** (sanity checks, knowing when an estimate is good enough). A clean, well-explained approach that ends with a small arithmetic slip often scores better than a silent correct answer.
:::

## Interview 1: Trader at a proprietary trading firm

*45 minutes, one interviewer, rapid-fire. The firm wants speed, numeracy and good decisions under uncertainty.*

**Q1. Warm-up arithmetic.** What is $17 \times 24$? What is $0.35 \times 0.6$?

:::reveal Model answer
$17 \times 24 = 17 \times 25 - 17 = 425 - 17 = 408$. And $0.35 \times 0.6 = 0.21$. Say the shortcut out loud ("17 times 25 minus 17"): it shows number sense rather than rote multiplication.
:::

**Q2. The re-roll game.** Roll a die and win its value in dollars. After seeing the first roll you may re-roll once, but then you must take the second result. What is the game worth, and what is your strategy?

:::reveal Model answer
Re-roll whenever the first roll is below the value of re-rolling, which is 3.5. So keep 4, 5 or 6 (average 5) and re-roll 1, 2 or 3:
$$E = \tfrac12 \times 5 + \tfrac12 \times 3.5 = 4.25.$$
Follow-up they often ask: "With two re-rolls?" Now the continuation value is 4.25, so keep only 5 or 6: $E = \tfrac13 \times 5.5 + \tfrac23 \times 4.25 = 4.67$.
:::

**Q3. Make me a market** on the sum of two dice. I trade with you, and then I tell you that one of the dice shows a 6. Update your market.

:::reveal Model answer
Fair value is 7, with standard deviation $\sqrt{35/6} \approx 2.4$, so quote something like **6.5 at 7.5**. Once one die is known to be a 6, the sum is $6 + U$ with $U$ uniform on 1 to 6, so the new fair value is $9.5$: move to around **9 at 10**. What matters: quote quickly, quote *around* fair value, widen when uncertain, and **update immediately** on new information. And notice what the interviewer's trade tells you. If they bought from you before revealing the 6, they probably knew something.
:::

**Q4. Is this option cheap?** A stock trades at \$100. A one-month at-the-money call costs \$4. Cheap or expensive?

:::reveal Model answer
Use the rule of thumb $C_{\text{ATM}} \approx 0.4\,\sigma S\sqrt T$: $\sigma \approx 4/(0.4 \times 100 \times 0.29) \approx 35\%$. Whether that is cheap depends on the stock's realised volatility and upcoming events. 35% is rich for a utility and cheap for a biotech ahead of trial results. The point is to turn a price into a volatility, then compare it with something.
:::

**Q5. Bet sizing.** You can make repeated even-money bets that you win 60% of the time. What fraction of your bankroll should you bet?

:::reveal Model answer
Kelly: $f^* = p - q = 0.6 - 0.4 = 20\%$. Mention that many traders bet a *fraction* of Kelly (half-Kelly), because the edge is estimated with error and full Kelly has painful drawdowns.
:::

## Interview 2: Quant researcher at a hedge fund

*60 minutes. Depth over speed: statistics, modelling judgement and scepticism.*

**Q1. From IC to IR.** A signal has an information coefficient of 0.02 on 2,000 stocks, rebalanced monthly. What information ratio would you expect? Do you believe it?

:::reveal Model answer
The fundamental law gives $\text{IR} \approx \text{IC}\sqrt{\text{breadth}} = 0.02\sqrt{2000 \times 12} \approx 3.1$. Then add the scepticism they are listening for: stock bets are correlated (sectors, factors), so effective breadth is much smaller. Transaction costs eat into a monthly-turnover strategy. The IC itself is estimated with noise and probably decays out of sample. A realistic IR is perhaps 0.5 to 1.
:::

**Q2. Two regressions.** Regressing $y$ on $x$ gives a slope of 0.5. Regressing $x$ on $y$ gives a slope of 0.8. What is the correlation?

:::reveal Model answer
The two slopes are $\rho\sigma_y/\sigma_x$ and $\rho\sigma_x/\sigma_y$, and their product is $\rho^2 = 0.4$. Both slopes are positive, so $\rho = \sqrt{0.4} \approx 0.63$. Bonus: the slopes are not reciprocals of each other unless $|\rho| = 1$, which is regression to the mean in action.
:::

**Q3. The best of 200 backtests.** You tried 200 strategy variants on 3 years of data. The best has an annualised Sharpe ratio of 1.5. Is it real?

:::reveal Model answer
The standard error of an annualised Sharpe ratio over $T$ years is about $1/\sqrt T = 0.58$. The expected maximum of 200 independent standard normals is about 2.75, so pure noise would give a best Sharpe around $2.75 \times 0.58 \approx 1.6$. **1.5 is entirely consistent with luck.** Mention the deflated Sharpe ratio, holding out data the search never touched, and checking whether neighbouring variants also work.
:::

**Q4. Breaking a stick.** A stick is broken at two uniformly random points. What is the probability that the three pieces form a triangle?

:::reveal Model answer
The pieces form a triangle exactly when every piece is shorter than half the stick. With break points $(x, y)$ in the unit square, that region has area $\tfrac14$. Answer: $\tfrac14$. Drawing the square and shading the region is the clearest way to explain it.
:::

## Interview 3: Quant developer at an HFT firm

*60 minutes. Data structures, complexity, systems thinking and C++.*

**Q1. Design an order book.** Support `add(order_id, side, price, qty)`, `cancel(order_id)`, `best_bid()` and `best_ask()`. What are the complexities?

:::reveal Model answer
Keep a **hash map** from order id to the order (O(1) cancel lookup). Keep price levels in a sorted structure, a `std::map` keyed by price, or in practice an **array indexed by tick** around the current price for O(1) access. Each level holds a **FIFO queue** for time priority. Best bid and ask are the ends of the sorted structure: O(1) to read, O(log n) to update with a tree. In a real system, also discuss preallocated memory pools (no `new` on the hot path), cache-friendly layout, and keeping per-level aggregate quantity.
:::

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

:::reveal Model answer
Keep a **deque of indices** whose prices are decreasing. For each new price, pop smaller prices from the back (they can never be a maximum again), push the new index, and drop the front if it has left the window. The front is always the current maximum. Each index is pushed and popped at most once, so the whole pass is $O(n)$. There is a version to code in the Practice Arena.
:::

**Q3. Where does the latency go?** A market data packet arrives. Walk me through what happens before your order reaches the exchange.

:::reveal Model answer
NIC receives the packet → kernel bypass (e.g. polling the NIC from user space) avoids context switches → decode the feed protocol → update the order book → strategy computes a signal → risk checks → encode the order → send. Discuss where microseconds go: cache misses, branch mispredictions, allocation, locks. Mention measuring with hardware timestamps, pinning threads to cores, and FPGAs for the most latency-critical paths.
:::

**Q4. C++ quick-fire.** Why give a base class a virtual destructor? What does `std::move` do? `std::map` or `std::unordered_map` for price levels?

:::reveal Model answer
Without a virtual destructor, deleting a derived object through a base pointer is undefined behaviour. `std::move` does not move anything: it **casts** to an rvalue reference so the move constructor can steal resources instead of copying. For price levels, `std::map` (or a tick-indexed array) because you need **ordered** traversal to find the best price; `unordered_map` cannot give you that.
:::

## After the interview

Write down every question you were asked within an hour, and how you would answer better. Your error log is the best study plan you will ever have.

:::quiz
Q: A die game lets you re-roll once (you must keep the second roll). What is it worth with optimal play?
= 4.25
E: Keep 4 to 6 (average 5), re-roll 1 to 3 (worth 3.5): $\tfrac12(5) + \tfrac12(3.5) = 4.25$.

Q: You are making a market on the sum of two dice and learn that one die shows a 6. What is the new fair value?
= 9.5
E: $6 + 3.5 = 9.5$.

Q: A signal has IC 0.02 on 2,000 stocks, rebalanced monthly. What IR does the fundamental law suggest?
= 0.02*sqrt(24000) ~ 2%
E: $0.02 \times \sqrt{24{,}000} \approx 3.1$, before haircuts for correlated bets and costs.

Q: Regressing $y$ on $x$ gives slope 0.5, and $x$ on $y$ gives slope 0.8. What is the correlation?
= sqrt(0.4) ~ 1%
E: The product of the slopes is $\rho^2 = 0.4$, so $\rho \approx 0.632$.

Q: A stick is broken at two uniform random points. What is the probability the pieces form a triangle?
= 1/4
E: Every piece must be shorter than half the stick; that region is a quarter of the unit square.

Q: In an order book, what gives O(1) order cancellation?
+ A hash map from order id to the order's location in its price level
- Scanning every price level
- Sorting the book after every cancel
- A single global FIFO queue
E: Look up the order directly by id, then unlink it from its level's queue.
:::
