---
topic: algorithms
---

:::problem
id: algo-binary-search
title: Binary Search Comparisons
difficulty: 1
tags: binary search, complexity
answer: 20
tolerance: 0
source: Developer interview
added: 0.2.0
--- prompt
A sorted array holds 1,000,000 prices. In the worst case, how many comparisons does binary search need to find an element (or conclude it is absent)?
--- hint
Each comparison halves the search range. How many halvings take you from a million down to one?
--- solution
Binary search needs $\lceil \log_2(n + 1) \rceil$ comparisons in the worst case. Since $2^{20} = 1{,}048{,}576 > 1{,}000{,}001$, the answer is **20**. A linear scan would need up to a million.
:::

:::problem
id: algo-sort-worst-case
title: Worst-Case Sorting
difficulty: 1
tags: sorting, complexity
source: Developer interview
added: 0.2.0
--- prompt
Which algorithm guarantees $O(n \log n)$ time on **every** input of $n$ numbers?
--- choices
+ Merge sort
- Quicksort with the first element as pivot
- Insertion sort
- Bubble sort
--- solution
Merge sort always splits in half and merges in linear time, giving $O(n\log n)$ in the worst case. Quicksort is $O(n \log n)$ on average but $O(n^2)$ on bad inputs (already-sorted data with a naive pivot). Insertion and bubble sort are $O(n^2)$ in the worst case.
:::

:::problem
id: algo-two-sum
title: Two-Sum, Fast
difficulty: 1
tags: hashing, arrays
source: Developer interview
added: 0.2.0
--- prompt
Given an unsorted array of $n$ integers and a target, you must decide whether two of them add up to the target. What is the best typical approach?
--- choices
+ One pass with a hash set of values seen so far: $O(n)$ expected time
- Check every pair: $O(n^2)$
- Sort, then binary search for each element: $O(n^2 \log n)$
- Recursion over all subsets: $O(2^n)$
--- solution
For each $x$, check whether $\text{target} - x$ is already in the set, then insert $x$. Each operation is $O(1)$ on average, so the whole pass is $O(n)$. Sorting plus two pointers ($O(n \log n)$) is a good answer when memory is tight.
:::

:::problem
id: algo-hash-collisions
title: Expected Hash Collisions
difficulty: 2
tags: hashing, probability, birthday problem
answer: 1000*999/2/1000000
tolerance: 1%
source: Developer interview
added: 0.2.0
--- prompt
You insert 1,000 keys into a hash table with 1,000,000 buckets, with each key hashed uniformly and independently. What is the expected number of **pairs** of keys that land in the same bucket?
--- hint
Use linearity of expectation over all pairs of keys.
--- solution
There are $\binom{1000}{2} = 499{,}500$ pairs, and each collides with probability $1/10^6$. The expected number of colliding pairs is $499{,}500/10^6 \approx 0.4995$. This is the birthday problem: collisions start appearing around $\sqrt{\text{buckets}}$ keys.
:::

:::problem
id: algo-top-k-heap
title: Top-k From a Stream
difficulty: 2
tags: heaps, streaming, complexity
source: Developer interview
added: 0.2.0
--- prompt
You must report the 100 largest trades from a stream of $n = 10^7$ trades, keeping a **min-heap of size $k = 100$**. What is the time complexity?
--- choices
+ $O(n \log k)$
- $O(n \log n)$
- $O(nk)$
- $O(k \log n)$
--- solution
For each trade, compare it with the heap's minimum; if it is larger, replace the minimum and sift down, at $O(\log k)$ cost. Total $O(n \log k)$ with only $O(k)$ memory, far better than sorting all $n$ trades.
:::

:::problem
id: algo-two-stack-queue
title: A Queue From Two Stacks
difficulty: 2
tags: data structures, amortised analysis
source: Developer interview
added: 0.2.0
--- prompt
A FIFO queue is built from two stacks: push onto the *in* stack; to pop, if the *out* stack is empty, move everything from *in* to *out*, then pop from *out*. What is the amortised cost per operation?
--- choices
+ $O(1)$
- $O(\log n)$
- $O(n)$
- $O(n^2)$
--- solution
Each element is pushed onto *in* once, moved to *out* once and popped once: a constant amount of work per element over its lifetime. A single pop can cost $O(n)$, but the amortised cost is $O(1)$.
:::

:::problem
id: algo-master-theorem
title: Divide and Conquer Recurrence
difficulty: 2
tags: recursion, complexity
source: Developer interview
added: 0.2.0
--- prompt
An algorithm splits its input in half, recurses on both halves, and does linear work to combine them: $T(n) = 2T(n/2) + n$. What is $T(n)$?
--- choices
+ $\Theta(n \log n)$
- $\Theta(n)$
- $\Theta(n^2)$
- $\Theta(\log n)$
--- solution
The recursion tree has $\log_2 n$ levels and each level does $n$ total work, so $T(n) = \Theta(n \log n)$. This is merge sort's recurrence, the balanced case of the master theorem.
:::

:::problem
id: algo-lattice-paths
title: Lattice Paths
difficulty: 1
tags: counting, dynamic programming
answer: 252
tolerance: 0
source: Developer interview
added: 0.2.0
--- prompt
How many paths go from $(0, 0)$ to $(5, 5)$ on a grid if every step moves one unit right or one unit up?
--- hint
Every path is a sequence of 10 moves, 5 of which are "right".
--- solution
Choose which 5 of the 10 moves go right: $\binom{10}{5} = 252$. The same number appears if you fill a DP table with paths$(i, j) = $ paths$(i-1, j) + $ paths$(i, j-1)$.
:::

:::problem
id: algo-coin-ways
title: Ways to Make Change
difficulty: 2
tags: dynamic programming, counting
answer: 10
tolerance: 0
source: Developer interview
added: 0.2.0
--- prompt
In how many ways can you make 10 using coins of value 1, 2 and 5? The order of coins does not matter.
--- hint
Fix the number of 5s first, then count the ways to fill the rest with 1s and 2s.
--- solution
Count solutions of $a + 2b + 5c = 10$. With $c = 0$: $b = 0, \dots, 5$, so 6 ways. With $c = 1$: $b = 0, 1, 2$, so 3 ways. With $c = 2$: 1 way. Total **10**. The general solution is the classic coin-change DP over coins in the outer loop.
:::

:::problem
id: algo-reservoir
title: Reservoir Sampling
difficulty: 2
tags: streaming, randomised algorithms
source: Developer interview
added: 0.2.0
--- prompt
You want one uniformly random trade from a stream of unknown length, storing only one trade at a time. When the $k$-th trade arrives, with what probability should it replace the stored one?
--- choices
+ $1/k$
- $1/2$
- $k/(k+1)$
- $1/n$, where $n$ is the final stream length
--- solution
Replace with probability $1/k$. By induction, after $k$ items each is stored with probability $1/k$: item $j \le k$ survives later arrivals with probability $\prod_{i = j+1}^{k}(1 - 1/i) = j/k$, times the $1/j$ chance it was chosen. You cannot use $1/n$ because $n$ is unknown until the end.
:::

:::problem
id: algo-power-of-two
title: A Bit Trick
difficulty: 1
tags: bits, low level
source: Developer interview
added: 0.2.0
--- prompt
For a positive integer `x`, the test `(x & (x - 1)) == 0` is true exactly when `x` is…
--- choices
+ A power of two
- Even
- Odd
- A perfect square
--- solution
Subtracting 1 flips the lowest set bit and every bit below it. The AND is zero only if `x` had a single set bit, which means `x` is a power of two. Bit tricks like this are common in low-latency code (e.g. ring buffers sized to powers of two, so `i & (n - 1)` replaces `i % n`).
:::

:::problem
id: algo-float-equality
title: Floating-Point Surprise
difficulty: 1
tags: floating point, numerics
source: Developer interview
added: 0.2.0
--- prompt
In IEEE double precision, what does `0.1 + 0.2 == 0.3` evaluate to, and why?
--- choices
+ False, because 0.1, 0.2 and 0.3 cannot be represented exactly in binary
- True, because doubles have 16 digits of precision
- True, but only on some CPUs
- It raises an overflow error
--- solution
0.1 is a repeating fraction in binary, so it is stored rounded, and so are 0.2 and 0.3. The rounding errors do not cancel: `0.1 + 0.2` is `0.30000000000000004`. Compare floats with a tolerance, and represent money in integer ticks or decimal types.
:::

:::problem
id: algo-memory-latency
title: Cache vs Memory
difficulty: 2
tags: performance, hardware, low latency
source: Developer interview
added: 0.2.0
--- prompt
Roughly how much slower is reading from main memory (a cache miss to DRAM) than reading from the L1 cache on a modern CPU?
--- choices
+ About 100 times slower
- About 2 times slower
- About a million times slower
- The same speed
--- solution
An L1 hit takes about a nanosecond (a few cycles); a DRAM access takes on the order of 100 ns. That factor of roughly 100 is why cache-friendly data layouts (contiguous arrays, struct-of-arrays) dominate low-latency engineering.
:::
