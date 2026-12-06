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
--- hint
Look for the algorithm that always splits the work evenly, whatever the input. Quicksort with a naive pivot can split very badly, for example on data that is already sorted.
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
--- hint
For each number $x$ you're looking for its partner, $\text{target} - x$. Which data structure answers “have I seen this value before?” in constant time?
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
--- hint
Each of the $n$ trades is compared with the heap's smallest element, and possibly inserted. What does one insertion into a heap of size $k$ cost?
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
--- hint
A single pop can be slow when it moves everything across. Follow one element instead: how many times is it pushed, moved and popped during its whole life?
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
--- hint
Draw the recursion tree. Each level halves the problem size, and the work on each level adds up to $n$. How many levels are there?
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
--- hint
Check small cases. With 2 items each must end up stored with probability $\tfrac12$; with 3 items, $\tfrac13$ each. What chance must the newest item get?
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
--- hint
Try a few values in binary. For $x = 8$ (1000), $x - 1 = 7$ (0111). For $x = 6$ (110), $x - 1 = 5$ (101). When does the AND come out as 0?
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
--- hint
Computers store numbers in binary. Can 0.1 be written exactly as a finite sum of halves, quarters, eighths and so on, the way 0.5 or 0.25 can?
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
--- hint
The L1 cache sits right next to the CPU core and answers in a few clock cycles. A trip out to main memory takes hundreds of cycles.
--- solution
An L1 hit takes about a nanosecond (a few cycles); a DRAM access takes on the order of 100 ns. That factor of roughly 100 is why cache-friendly data layouts (contiguous arrays, struct-of-arrays) dominate low-latency engineering.
:::

:::problem
id: algo-max-subarray
title: The Best Run of Days
difficulty: 2
tags: arrays, dynamic programming, kadane
answer: 6
tolerance: 0
source: Developer interview
added: 0.3.0
--- prompt
A strategy's daily P&L is `[3, −5, 4, −1, 2, 1, −5, 4]`. What is the largest total P&L over any run of **consecutive** days?
--- hint
Kadane's algorithm: keep the best sum of a run ending today, `best_here = max(x, best_here + x)`.
--- solution
The run `[4, −1, 2, 1]` sums to **6**. Kadane's algorithm finds it in one pass: at each day, either extend the current run or start a new one at today, whichever is larger, and track the best value seen. That is $O(n)$ time and $O(1)$ memory, instead of $O(n^2)$ for checking every run.
:::

:::problem
id: algo-poisoned-barrels
title: The Poisoned Barrel
difficulty: 2
tags: bits, binary encoding, puzzles
answer: 10
tolerance: 0
source: Developer interview
added: 0.3.0
--- prompt
One of 1,000 barrels is poisoned. A test strip reveals overnight whether any of the samples dripped on it contains poison. You have one night. What is the minimum number of strips needed to identify the poisoned barrel?
--- hint
Number the barrels in binary.
--- solution
Number the barrels 0–999 in binary and give strip $k$ a drop from every barrel whose bit $k$ is 1. The pattern of strips that react spells out the poisoned barrel's number in binary. Ten bits cover $2^{10} = 1024 \ge 1000$ barrels, and nine ($512$) would not, so the answer is **10**.
:::

:::problem
id: algo-missing-number
title: The Missing Number
difficulty: 1
tags: arrays, arithmetic
answer: 50
tolerance: 0
source: Developer interview
added: 0.3.0
--- prompt
An unsorted array contains every integer from 1 to 100 except one. Its elements sum to 5,000. Which number is missing?
--- hint
The numbers 1 to 100 add up to $\frac{100 \times 101}{2}$. Compare that with the sum you were given.
--- solution
The full sum is $100 \times 101/2 = 5050$, so the missing number is $5050 - 5000 = $ **50**. This takes one pass and $O(1)$ memory. XOR-ing all the numbers with $1 \oplus 2 \oplus \cdots \oplus 100$ does the same without any risk of overflow.
:::

:::problem
id: algo-xor-single
title: The Odd One Out
difficulty: 2
tags: bits, xor, arrays
source: Developer interview
added: 0.3.0
--- prompt
Every value in an array of integers appears exactly twice, except one value that appears once. How do you find it in $O(n)$ time and $O(1)$ extra memory?
--- choices
+ XOR all the values together: pairs cancel, leaving the single value
- Sort the array and scan for a value without a neighbour
- Count occurrences in a hash map
- Sum the values and divide by two
--- hint
$O(1)$ extra memory rules out a hash map, and $O(n)$ time rules out sorting. Which operation makes a value cancel out with its own copy?
--- solution
$x \oplus x = 0$ and $x \oplus 0 = x$, and XOR is associative and commutative, so XOR-ing everything cancels every pair and leaves the lone value. Sorting takes $O(n\log n)$ time and a hash map takes $O(n)$ memory.
:::

:::problem
id: algo-horner
title: Horner's Rule
difficulty: 1
tags: polynomials, numerical methods
answer: 10
tolerance: 0
source: Developer interview
added: 0.3.0
--- prompt
How many multiplications does Horner's method need to evaluate a polynomial of degree 10 at one point?
--- hint
Horner's method rewrites the polynomial as $(\cdots((a_{10}x + a_9)x + a_8)x + \cdots)x + a_0$. Count the multiplications by $x$.
--- solution
Horner rewrites $a_{10}x^{10} + \cdots + a_1x + a_0$ as $(\cdots((a_{10}x + a_9)x + a_8)x \cdots)x + a_0$: one multiplication and one addition per degree, so **10** multiplications. Evaluating each power separately would take dozens. Horner is also numerically stable, which is why it is used inside the rational approximations for $N(x)$ and $N^{-1}(x)$.
:::

:::problem
id: algo-fair-shuffle
title: A Fair Shuffle
difficulty: 2
tags: randomised algorithms, permutations
source: Developer interview
added: 0.3.0
--- prompt
Which loop produces a **uniformly** random permutation of an array `a` of length $n$?
--- choices
+ For i from n−1 down to 1: swap `a[i]` with `a[j]`, where j is uniform in [0, i]
- For i from 0 to n−1: swap `a[i]` with `a[j]`, where j is uniform in [0, n−1]
- Sort the array using a comparator that returns a random result
- Swap two random positions n times
--- hint
A fair shuffle makes every one of the $n!$ orderings equally likely. For each loop, count the equally likely sequences of random choices: can that number be shared out evenly among $n!$ orderings?
--- solution
That is the Fisher–Yates (Knuth) shuffle: each of the $n!$ permutations arises from exactly one sequence of choices. The "swap with any position" loop has $n^n$ equally likely sequences, and since $n^n$ is not divisible by $n!$ for $n > 2$, some permutations must be more likely than others. A random comparator violates sorting's assumptions, and $n$ random swaps leave the result far from uniform.
:::

:::problem
id: algo-fibonacci-fast
title: Fibonacci at Scale
difficulty: 2
tags: recursion, matrix exponentiation, complexity
source: Developer interview
added: 0.3.0
--- prompt
You need $F(n) \bmod m$ for $n = 10^{18}$. What is the best approach?
--- choices
+ Matrix exponentiation (or fast doubling) by repeated squaring: $O(\log n)$ multiplications
- A loop from 1 to n: $O(n)$
- Naive recursion with memoisation
- Binet's formula in double precision
--- hint
$10^{18}$ steps is far too many for any loop. Fibonacci numbers come from powers of a 2×2 matrix. How few multiplications does repeated squaring need to reach the $n$-th power?
--- solution
$\begin{pmatrix}1&1\\1&0\end{pmatrix}^n$ contains $F(n)$, and squaring computes the power in about $\log_2 n \approx 60$ steps, reducing mod $m$ along the way. A loop of $10^{18}$ steps would take decades, and Binet's formula loses all precision long before $n = 10^{18}$.
:::

:::problem
id: algo-times-seven
title: Multiply by Seven With Shifts
difficulty: 1
tags: bits, low level
source: Developer interview
added: 0.3.0
--- prompt
Without the multiplication operator, which expression computes `7 * x` for an integer `x`?
--- choices
+ `(x << 3) - x`
- `(x << 7)`
- `(x << 2) + 3`
- `x ^ 7`
--- hint
Shifting left by $k$ places multiplies by $2^k$. Which power of two is close to 7?
--- solution
`x << 3` is $8x$, and $8x - x = 7x$. Compilers do this kind of strength reduction automatically. The trick matters more for understanding generated assembly than for writing code.
:::

:::problem
id: algo-rolling-mean
title: A Rolling Mean on Every Tick
difficulty: 1
tags: streaming, data structures
source: Developer interview
added: 0.3.0
--- prompt
Each new trade price must update the mean of the last $k$ prices. What is the best achievable cost per update?
--- choices
+ $O(1)$: keep a running sum and a ring buffer, add the new price and subtract the one leaving the window
- $O(k)$: re-sum the window each time
- $O(\log k)$ with a balanced tree
- $O(k \log k)$ by sorting the window
--- hint
When a new price arrives, one price enters the window and one leaves; all the others stay the same. Do you really need to add them all up again?
--- solution
A ring buffer of size $k$ plus a running sum gives constant time and memory proportional to $k$. A rolling **median** is harder; it needs two heaps or an order-statistic tree, at $O(\log k)$ per update. For very long streams of floating-point sums, recompute the sum periodically or use compensated summation to stop error drifting.
:::

:::problem
id: algo-dice-from-coin
title: A Die From a Coin
difficulty: 3
tags: probability, rejection sampling, randomised algorithms
answer: 4
tolerance: 0.001
source: Developer interview
added: 0.3.0
--- prompt
You simulate a fair six-sided die with a fair coin: flip three times to get a number from 0 to 7, accept 0–5 as the roll, and start again on 6 or 7. What is the expected number of coin flips per die roll?
--- hint
Each attempt uses 3 flips and succeeds when the number is 0–5, which happens with probability $6/8$.
--- hint
The number of attempts is geometric, so on average you need $1/p$ attempts. Multiply by 3 flips per attempt.
--- solution
Each attempt uses 3 flips and succeeds with probability $6/8 = 3/4$, so the number of attempts is geometric with mean $4/3$. Expected flips $= 3 \times 4/3 = $ **4**. Rejection sampling like this is how uniform integers are drawn from random bits without bias.
:::
