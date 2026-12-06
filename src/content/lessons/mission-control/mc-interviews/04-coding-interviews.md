---
id: coding-interviews
title: Coding & Technical Interviews
summary: Algorithms, numerical coding, data manipulation and systems questions — what quant firms ask and how to prepare.
minutes: 28
xp: 50
tags: interviews, coding, algorithms
requires: python-numpy, pandas, cpp-for-quants
---

Nearly every quant role now includes coding interviews. Candidate reports describe medium-difficulty questions in the style of LeetCode (a popular website of practice problems graded easy, medium and hard) as common, with more data analysis for researchers and more systems depth for developers. Strong code is also what separates candidates who can turn research into something that runs in production. This lesson covers the vocabulary, what gets tested, a worked problem, and how to behave in the room.

## The language of efficiency: Big-O

Interviewers expect you to say how fast your code is. **Big-O notation** describes how the running time (or memory) grows as the input size $n$ grows, ignoring constant factors. **Time complexity** is about running time, **space complexity** about memory.

| Complexity | Steps when $n$ is a million | Typical example |
|---|---|---|
| $O(1)$, constant | 1 | Reading an array element by position |
| $O(\log n)$, logarithmic | about 20 | Binary search in sorted data |
| $O(n)$, linear | a million | One pass through the data |
| $O(n \log n)$ | about 20 million | Sorting |
| $O(n^2)$, quadratic | a trillion | Comparing every pair |

The last row is why brute force often fails: a computer doing a billion simple steps a second gets through $O(n \log n)$ work on a million items in a fiftieth of a second, but needs more than 15 minutes for $O(n^2)$.

## Data structures in one table

A **data structure** is a way of organising data so that the operations you need are fast.

| Structure | What it is | Fast at |
|---|---|---|
| Array or list | Items stored in order, side by side | Reading by position: $O(1)$ |
| Hash map (Python `dict`) | Finds a value from its key using a hash function | Insert, find and delete by key: $O(1)$ on average |
| Balanced search tree (sorted map) | Keys kept in sorted order in a tree | Insert, find and delete: $O(\log n)$; walking keys in order |
| Heap (priority queue) | A tree that keeps the smallest (or largest) item on top | Seeing the top: $O(1)$; adding or removing: $O(\log n)$ |
| Stack and queue | Last in, first out; first in, first out (**FIFO**) | Adding and removing at the ends: $O(1)$ |
| Graph | Things (nodes) joined by links (edges) | Modelling networks, such as currency conversions |

## What gets tested

**Algorithms and data structures** (all roles, especially developers)
- Arrays, hash maps, heaps, stacks and queues, trees and graphs.
- Sorting, **binary search** (halving a sorted range each step), **two pointers** (two positions moving through the data), **sliding windows** (a range that moves along the data) and **prefix sums** (running totals that turn any range sum into one subtraction).
- **Dynamic programming**, which solves a problem by building on answers to smaller versions of it and is common in trading-firm interviews; **recursion** (a function that calls itself); and **BFS and DFS**, breadth-first and depth-first search, the two basic ways to explore a graph.
- Complexity analysis: always state the time and space complexity.

**Numerical and quant coding** (researchers and sell-side quants)
- Implement Black–Scholes and its Greeks, and find implied volatility by **bisection** (repeatedly halving an interval that contains the answer) or **Newton's method** (using the slope to jump towards it), as in [Root Finding & Calibration Engines](#/lesson/calibration-engines).
- Monte Carlo pricing with **standard errors** (how uncertain the simulated price is), and simulations of random walks and geometric Brownian motion ([Monte Carlo Methods](#/lesson/monte-carlo)).
- Rolling statistics, regressions, and backtests in which each trade uses only information available before it ([Backtesting Without Lying to Yourself](#/lesson/backtesting)).
- Numerical stability. Avoid **catastrophic cancellation**, the loss of accuracy when you subtract two nearly equal numbers; use functions such as `log1p` built for tiny inputs; and solve linear systems directly instead of inverting the matrix ([Linear Algebra in Code](#/lesson/linear-algebra-code)).

**Data manipulation** (researchers)
- pandas: **joins** (combining tables on a shared key), **groupby** (splitting data into groups and summarising each), **resampling** (changing the frequency, such as ticks into one-minute bars), rolling windows, missing data, and avoiding **look-ahead bias**, using data before it would really have been available ([pandas for Market Data](#/lesson/pandas)).

**Systems** (developers, especially low-latency)
- C++: how objects sit in memory, **move semantics** (handing over an object's resources instead of copying them), **templates** (code written once for many types), cache effects, and avoiding memory allocation on the **hot path**, the code that runs for every market-data message ([Modern C++ Essentials for Quant Code](#/lesson/cpp-modern-essentials)).
- Concurrency: threads, **lock-free queues** (passing data between threads without locks), and **race conditions**, bugs where two threads touch the same data and the result depends on timing ([Concurrency for Low-Latency Systems](#/lesson/concurrency-low-latency)).
- Networking and order-book design, such as "design a matching engine" or "design a data structure for the best bid and ask with fast updates".

:::callout example Worked example: merging market-data feeds
**Question:** "You receive messages from several exchanges. Each exchange's feed is already sorted by timestamp. Produce one combined feed in timestamp order."

1. *Clarify:* how many feeds ($k$), how many messages in total ($N$), and what happens when timestamps tie? Say ties go in feed order, so the output is **deterministic** (the same every run).
2. *Brute force:* put everything in one list and sort it: $O(N \log N)$. That's correct and a fine start, but it ignores the fact that each feed is already sorted, and it needs all the data before it can output anything.
3. *Better:* the next message out must be the earliest of the $k$ feeds' current front messages. Keep those $k$ fronts in a **heap**: take the smallest, output it, and push that feed's next message. Each message is pushed and popped once at a cost of $O(\log k)$, so the total is $O(N \log k)$.
4. *Size of the win:* with $N$ = 10 million messages and $k$ = 16 feeds, sorting needs about $10^7 \times \log_2 10^7 \approx 2.3 \times 10^8$ comparison steps, while the heap needs about $10^7 \times \log_2 16 = 4 \times 10^7$. It can also stream, outputting messages as they arrive.
5. *Check by hand:* with feeds holding timestamps (1, 4, 9), (2, 3, 10) and (5, 6, 7), the heap starts with 1, 2 and 5 and outputs 1, 2, 3, 4, 5, 6, 7, 9, 10.

```python
import heapq

def merge_feeds(feeds):
    """Merge several lists of (timestamp, message), each already sorted by time."""
    heap = []
    for f, feed in enumerate(feeds):
        if feed:
            heapq.heappush(heap, (feed[0][0], f, 0))   # (time, feed number, position)
    merged = []
    while heap:
        ts, f, i = heapq.heappop(heap)
        merged.append(feeds[f][i])
        if i + 1 < len(feeds[f]):
            heapq.heappush(heap, (feeds[f][i + 1][0], f, i + 1))
    return merged
```

Putting the feed number second in each heap entry breaks ties in feed order and means two messages are never compared directly. Mention that Python's `heapq.merge` already does this, then implement it anyway: the interviewer wants to see that you understand it.
:::

## A classic: the order-book data structure

**Question:** "Support adding an order, cancelling an order, and asking for the best bid and ask, all efficiently."

An **order book** lists the buy and sell **limit orders** (orders to trade at a stated price or better) waiting at each price ([Limit Order Books & Microstructure](#/lesson/order-books)). A strong answer builds it from three pieces:

1. **Price levels in sorted order**, one structure for bids and one for asks, so the best price is easy to reach. A sorted map is the general choice. If prices only move within a known range, an array indexed by **tick** (the smallest allowed price step) gives direct access to any level.
2. **A FIFO queue at each level**, because orders at the same price are filled in the order they arrived (**price–time priority**).
3. **A hash map from order ID to the order's location**, so a cancel can jump straight to the order instead of searching for it.

Then discuss the trade-offs: memory use, what happens when a level empties, and how the design would change for millions of updates a second.

## How to interview well

1. **Clarify** the inputs, outputs, constraints and edge cases before coding.
2. **Talk through an approach:** start with a correct brute force, then improve it.
3. **Write clean code** with meaningful names, and test it aloud on small examples.
4. **Handle edge cases:** empty inputs, duplicates, overflow and floating-point equality (never test two decimals with `==`; allow a small tolerance).
5. **State the complexity** and any further optimisations.

:::callout tip Practice plan
Do 2–4 problems a day for several weeks, mixing classic algorithm problems with quant-flavoured ones: the Practice Arena's **Coding Challenges**, **Algorithms & CS** and **C++ & Systems** topics cover both. Time yourself, and solve the ones you got wrong again a week later.
:::

:::reveal Going deeper: habits that mark a strong engineer
- **Test against a brute force.** Write the slow, obviously correct version too, run both on thousands of small random inputs, and check they agree. This **randomised testing** catches the off-by-one errors that hand-picked examples miss, and saying you'd do it impresses interviewers ([Verifying Numerical Code](#/lesson/numerical-verification)).
- **Running statistics without cancellation.** The shortcut "mean of the squares minus the square of the mean" loses accuracy when the values are large and close together, such as prices near 100,000 that differ in the last digits. **Welford's algorithm** updates the mean and the sum of squared deviations one value at a time, and stays accurate.
- **Constant factors matter at low latency.** Big-O ignores them. For a few hundred price levels, a plain array scanned in order can beat a balanced tree, because it sits in one block of memory that the CPU cache handles well ([The Memory Hierarchy](#/lesson/memory-hierarchy)). Strong candidates say when the textbook answer and the practical answer differ.
- **Design questions.** For "design a matching engine", clarify the requirements (order types, messages per second, acceptable delay), sketch the components (a gateway that receives orders, a sequencer that fixes their order, the book itself, and a publisher that sends out market data), then discuss failures, recovery and why the engine must behave identically every time it replays the same input ([Anatomy of a Trading System](#/lesson/trading-system-architecture)).
:::

:::callout key Key takeaways
- State the time and space complexity of everything you write; know what $O(1)$, $O(\log n)$, $O(n)$, $O(n \log n)$ and $O(n^2)$ mean in practice.
- Know your data structures: arrays, hash maps, balanced trees, heaps, stacks and queues, and graphs, and what each is fast at.
- Quant coding adds numerical work (pricing, simulation, stability), careful data handling without look-ahead, and, for developers, C++ and concurrency.
- Start with a correct brute force, then use the problem's structure, as the heap does when merging sorted feeds.
- Clarify first, talk while you code, test on small cases, and handle edge cases.
:::

:::quiz
Q: What is the time complexity of looking up the best bid in a price-level structure kept in a balanced binary search tree with $n$ levels (without caching)?
- $O(1)$
+ $O(\log n)$
- $O(n)$
- $O(n \log n)$
H: The best bid is the largest key in the tree. Finding it means walking from the root down to the rightmost node. How many levels does a balanced tree with $n$ nodes have?
E: Finding the max key in a balanced BST takes logarithmic time (caching the best level makes it $O(1)$).

Q: Which tool computes $\ln(1 + x)$ accurately for tiny $x$?
+ `log1p(x)`
- `log(1 + x)`
- `exp(x) - 1`
H: For tiny $x$, computing $1 + x$ in floating point throws away most of $x$'s digits before the log is even taken. Which function avoids that step?
E: `log1p` avoids the rounding error of forming $1 + x$ first.

Q: In a backtest you compute a signal from today's close and trade at today's close. What's wrong?
+ Look-ahead bias — shift the signal so trades use only prior information
- Nothing
- The signal should use tomorrow's close
H: You only know today's close once trading has ended. Could you still have traded at that same price?
E: The trade can't use information from the same price it executes at.

Q: Which data structure gives O(1) average-time cancellation by order ID?
+ A hash map from order ID to the order's location
- A sorted array searched linearly
- A linked list scanned from the head
H: To cancel an order you first have to find it. Which structure jumps straight to an item by its key, without searching?
E: Hashing jumps directly to the order.
:::
