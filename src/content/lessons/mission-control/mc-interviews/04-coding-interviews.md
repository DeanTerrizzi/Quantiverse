---
id: coding-interviews
title: Coding & Technical Interviews
summary: Algorithms, numerical coding, data manipulation and systems questions — what quant firms ask and how to prepare.
minutes: 16
xp: 50
tags: interviews, coding, algorithms
---

Nearly every quant role now includes coding interviews, and candidate reports describe LeetCode-medium style questions as common, with data-analysis emphasis for researchers and systems depth for developers. Strong code is also what separates candidates who can turn research into production.

## What gets tested

**Algorithms and data structures** (all roles, especially developers)
- Arrays, hash maps, heaps, stacks/queues, trees, graphs.
- Sorting, binary search, two pointers, sliding windows, prefix sums.
- Dynamic programming (common in trading-firm interviews), recursion, BFS/DFS.
- Complexity analysis: always state time and space complexity.

**Numerical and quant coding** (researchers, sell-side quants)
- Implement Black–Scholes and its Greeks; implied volatility via Newton or bisection.
- Monte Carlo pricing with standard errors; random-walk and GBM simulation.
- Rolling statistics, regressions, backtests with correct signal timing.
- Numerical stability: avoid catastrophic cancellation, use `log1p`, solve instead of invert.

**Data manipulation** (researchers)
- pandas: joins, groupby, resampling, rolling windows, handling missing data, avoiding look-ahead.

**Systems** (developers, especially low-latency)
- C++: memory layout, move semantics, templates, cache effects, avoiding allocations on hot paths.
- Concurrency: threads, lock-free queues, race conditions.
- Networking and order-book design: e.g. "design a matching engine" or "a data structure for the best bid/ask with fast updates".

## A classic: order-book data structure

"Support add order, cancel order and best bid/ask queries efficiently." A strong answer: price levels in a sorted map (or arrays indexed by tick for bounded ranges), each level a FIFO queue of orders, plus a hash map from order ID to its location for O(1) cancels. Discuss trade-offs and complexity.

## How to interview well

1. **Clarify** inputs, outputs, constraints and edge cases before coding.
2. **Talk through an approach** — start with a correct brute force, then improve.
3. **Write clean code** with meaningful names; test on small examples aloud.
4. **Handle edge cases:** empty inputs, duplicates, overflow, floating-point equality.
5. **State complexity** and possible optimisations.

:::callout tip Practice plan
Do 2–4 problems a day for several weeks, mixing classic algorithm problems with quant-flavoured implementations (the Coding Challenges in the Practice Arena). Time yourself, and re-solve problems you got wrong a week later.
:::

:::quiz
Q: What is the time complexity of looking up the best bid in a price-level structure kept in a balanced binary search tree with $n$ levels (without caching)?
- $O(1)$
+ $O(\log n)$
- $O(n)$
- $O(n \log n)$
E: Finding the max key in a balanced BST takes logarithmic time (caching the best level makes it $O(1)$).

Q: Which tool computes $\ln(1 + x)$ accurately for tiny $x$?
+ `log1p(x)`
- `log(1 + x)`
- `exp(x) - 1`
E: `log1p` avoids the rounding error of forming $1 + x$ first.

Q: In a backtest you compute a signal from today's close and trade at today's close. What's wrong?
+ Look-ahead bias — shift the signal so trades use only prior information
- Nothing
- The signal should use tomorrow's close
E: The trade can't use information from the same price it executes at.

Q: Which data structure gives O(1) average-time cancellation by order ID?
+ A hash map from order ID to the order's location
- A sorted array searched linearly
- A linked list scanned from the head
E: Hashing jumps directly to the order.
:::
