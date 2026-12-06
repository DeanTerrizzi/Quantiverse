---
topic: systems
---

:::problem
id: sys-doubles-per-line
title: Doubles per Cache Line
difficulty: 1
tags: caches, memory
answer: 8
tolerance: 0
source: Developer interview
added: 0.3.0
--- prompt
How many `double` values fit in one 64-byte cache line?
--- hint
A `double` takes 8 bytes. Divide the cache line's 64 bytes by that.
--- solution
A `double` is 8 bytes, so **8** per line. Reading one array element brings its seven neighbours into cache for free, which is why contiguous traversal is so fast.
:::

:::problem
id: sys-amdahl
title: Amdahl's Law
difficulty: 1
tags: parallelism, scaling
answer: 1/(0.1 + 0.9/8)
tolerance: 0.5%
source: Developer interview
added: 0.3.0
--- prompt
10% of a job is inherently serial and the rest parallelises perfectly. What speedup do 8 cores give? (2 decimals)
--- hint
Amdahl's law: speedup $= 1/(f + (1 - f)/n)$, where $f$ is the serial fraction and $n$ the number of cores.
--- solution
$1/(0.1 + 0.9/8) = 1/0.2125 \approx 4.71$. Even with infinitely many cores, the limit is $1/0.1 = 10$.
:::

:::problem
id: sys-gustafson
title: Gustafson's Law
difficulty: 2
tags: parallelism, scaling
answer: 14.5
tolerance: 0.1%
source: Developer interview
added: 0.3.0
--- prompt
With a 10% serial fraction, what is the **scaled** speedup on 16 cores according to Gustafson's law, where the problem grows with the machine?
--- hint
Gustafson's law, for problems that grow with the machine: scaled speedup $= n - f(n - 1)$, with serial fraction $f$ and $n$ cores.
--- solution
$S = n - f(n - 1) = 16 - 0.1 \times 15 = 14.5$. Growing the problem (more Monte Carlo paths, more scenarios) keeps the serial part small relative to the total.
:::

:::problem
id: sys-amat
title: Average Memory Access Time
difficulty: 1
tags: caches, performance
answer: 3
tolerance: 0.001
source: Developer interview
added: 0.3.0
--- prompt
A cache hit takes 1 ns, 2% of accesses miss, and a miss costs an extra 100 ns. What is the average memory access time, in ns?
--- hint
Average access time = hit time + miss rate × miss penalty.
--- solution
AMAT = hit time + miss rate × miss penalty $= 1 + 0.02 \times 100 = 3$ ns. Halving the miss rate saves more than doubling the speed of the cache hit itself.
:::

:::problem
id: sys-mispredict-time
title: The Price of Mispredictions
difficulty: 2
tags: branch prediction, performance
answer: 0.25*16*1e9/4e9
tolerance: 0.1%
source: Developer interview
added: 0.3.0
--- prompt
A loop executes $10^9$ branches, 25% of which are mispredicted, each costing 16 cycles, on a 4 GHz core. How many seconds do mispredictions alone cost?
--- hint
First count the wasted cycles: number of branches × share mispredicted × cycles lost per misprediction.
--- hint
A 4 GHz core runs $4 \times 10^9$ cycles per second. Divide the wasted cycles by that.
--- solution
$0.25 \times 16 \times 10^9 = 4 \times 10^9$ cycles, which at $4 \times 10^9$ cycles per second is **1 second**, likely more than the useful work. Sorting the data or making the loop branchless can remove most of it.
:::

:::problem
id: sys-vector-growth
title: Vector Reallocations
difficulty: 2
tags: c++, data structures, amortised analysis
answer: 10
tolerance: 0
source: Developer interview
added: 0.3.0
--- prompt
A `std::vector` starts with capacity 1 and doubles its capacity whenever it is full. How many reallocations happen while you `push_back` 1,000 elements?
--- hint
List the capacities: 1, 2, 4, 8, … Each step up to a bigger capacity is one reallocation. How many doublings does it take to reach at least 1,000?
--- solution
Capacity goes 1 → 2 → 4 → … → 1024: that is **10** reallocations. Doubling makes `push_back` amortised $O(1)$ (each element is moved a constant number of times on average). If you know the size in advance, `reserve(1000)` avoids all of them. (Real growth factors are implementation details: libstdc++ doubles, MSVC grows by 1.5×.)
:::

:::problem
id: sys-ring-mask
title: Ring-Buffer Index
difficulty: 1
tags: data structures, bits
answer: 5
tolerance: 0
source: Developer interview
added: 0.3.0
--- prompt
A ring buffer has capacity 1,024 and uses `index & (capacity − 1)` to find a slot. Which slot does index 1,029 use?
--- hint
For a power-of-two capacity, `index & (capacity − 1)` equals `index % capacity`: the remainder after dividing by 1,024.
--- solution
$1029 \,\&\, 1023 = 1029 - 1024 = 5$. With power-of-two capacities, the mask replaces a slow modulo with a one-cycle AND.
:::

:::problem
id: sys-std-move
title: What std::move Does
difficulty: 1
tags: c++, move semantics
source: Developer interview
added: 0.3.0
--- prompt
What does `std::move(x)` actually do?
--- choices
+ It casts `x` to an rvalue reference, allowing a move constructor or move assignment to be selected
- It moves `x`'s memory to a new address
- It deletes `x`
- It copies `x` into a temporary
--- hint
Despite its name, `std::move` doesn't move anything by itself. It only changes how the compiler treats `x`, so that a different overload can be chosen. What kind of operation is that?
--- solution
`std::move` is just a cast. The resource transfer happens in whichever move constructor or assignment operator the cast allows the compiler to choose, which leaves `x` valid but unspecified.
:::

:::problem
id: sys-release-acquire
title: Publishing Data Between Threads
difficulty: 2
tags: concurrency, atomics, memory model
source: Developer interview
added: 0.3.0
--- prompt
Thread A fills a buffer, then sets an atomic flag. Thread B waits for the flag, then reads the buffer. Which memory orders make this correct with minimal cost?
--- choices
+ A stores the flag with `memory_order_release`; B loads it with `memory_order_acquire`
- Both use `memory_order_relaxed`
- A uses `acquire` and B uses `release`
- No atomic is needed if the flag is a `volatile bool`
--- hint
The writer must make its buffer writes visible before the flag is seen, and the reader must not read the buffer until after it sees the flag. Which ordering suits a store that publishes, and which a load that receives?
--- solution
Release on the store and acquire on the load create a happens-before relationship: everything A wrote before the release is visible to B after its acquire reads the flag. Relaxed gives no ordering, and `volatile` is not a synchronisation primitive in C++.
:::

:::problem
id: sys-false-sharing
title: When More Threads Are Slower
difficulty: 2
tags: concurrency, caches, false sharing
source: Developer interview
added: 0.3.0
--- prompt
Four threads each increment their own element of `long counts[4]`. Adding threads makes the program *slower*. What is the most likely cause?
--- choices
+ False sharing: the counters sit in one cache line, which bounces between cores on every write
- The counters overflow
- Threads cannot run in parallel on one array
- The compiler serialises array writes
--- hint
Caches move data in 64-byte lines. How many bytes do four `long` counters take up, and what happens when several cores keep writing to the same line?
--- solution
Coherence works on whole 64-byte lines, so independent counters in one line still contend. Pad them apart with `alignas(64)`, or accumulate in local variables and combine at the end.
:::

:::problem
id: sys-virtual-calls
title: Virtual Calls in a Hot Loop
difficulty: 2
tags: c++, performance, polymorphism
source: Developer interview
added: 0.3.0
--- prompt
Why can calling a virtual function per element in a tight loop be much slower than calling a templated function object?
--- choices
+ The indirect call usually cannot be inlined, which blocks further optimisations such as vectorisation
- Virtual functions run in a separate thread
- Each virtual call allocates memory
- Virtual functions are interpreted
--- hint
CPUs predict indirect calls well, so the call itself is cheap. What can the compiler do with a call it can see into, such as a template, that it can't do through a virtual call?
--- solution
The indirect branch itself is usually well predicted. The real cost is that the compiler cannot see through it to inline and vectorise. Templates (or `final` classes the compiler can devirtualise) restore those optimisations.
:::

:::problem
id: sys-signed-overflow
title: Signed Overflow
difficulty: 1
tags: c++, undefined behaviour
source: Developer interview
added: 0.3.0
--- prompt
In C++, what happens when `int x = INT_MAX; x = x + 1;` runs?
--- choices
+ Undefined behaviour: the optimiser may assume it never happens
- `x` wraps around to `INT_MIN`
- An exception is thrown
- `x` saturates at `INT_MAX`
--- hint
The C++ standard says what happens when *unsigned* integers overflow, but not when signed ones do. What is behaviour the standard doesn't define called?
--- solution
Signed overflow is undefined behaviour, and optimisers exploit that, for example by assuming `x + 1 > x`. Unsigned arithmetic wraps by definition. Use `-fsanitize=undefined` in tests to catch overflows.
:::

:::problem
id: sys-endianness
title: Bytes in Memory
difficulty: 1
tags: low level, binary protocols
source: Developer interview
added: 0.3.0
--- prompt
On an x86-64 machine, in what order are the bytes of the 32-bit integer `0x01020304` stored, from the lowest address up?
--- choices
+ 04 03 02 01 (little-endian)
- 01 02 03 04 (big-endian)
- 02 01 04 03
- It varies between runs
--- hint
x86 processors are little-endian: they store the least significant byte first. Which byte of `0x01020304` is the least significant?
--- solution
x86 and most ARM systems are little-endian: least significant byte first. Network protocols are traditionally big-endian ("network byte order"), so binary market-data and order-entry decoders must convert explicitly.
:::

:::problem
id: sys-tick-to-trade
title: Tick-to-Trade
difficulty: 1
tags: latency, trading systems
source: Developer interview
added: 0.3.0
--- prompt
What does a firm's **tick-to-trade** latency measure?
--- choices
+ The time from a market-data packet arriving to the resulting order leaving the system
- The time for an exchange to confirm a trade
- The time between two market-data ticks
- How long a strategy takes to backtest
--- hint
A “tick” is an incoming market-data update, and the “trade” is the order you send in reaction. The measure covers the time in between.
--- solution
It covers decoding, book building, the decision, risk checks and sending, ideally timestamped in hardware at the network card at both ends. Top firms measure it in single-digit microseconds or less.
:::

:::problem
id: code-cpp-rolling-vwap
title: A Rolling VWAP in C++
difficulty: 2
tags: c++, ring buffer, vwap
lang: cpp
source: Developer interview
added: 0.3.0
--- prompt
Implement `RollingVwap`, the volume-weighted average price of the **last `window` trades**, with $O(1)$ work per trade. Preallocate a ring buffer in the constructor, keep running sums of `price × qty` and `qty`, and when the window is full subtract the trade being evicted. `vwap()` returns 0 when no volume has traded.
--- starter
#include <cstddef>
#include <vector>

class RollingVwap {
public:
    explicit RollingVwap(std::size_t window) : window_(window) {}
    void add(double price, double qty) {}
    double vwap() const { return 0.0; }
private:
    std::size_t window_;
};
--- reference
#include <cstddef>
#include <vector>

class RollingVwap {
public:
    explicit RollingVwap(std::size_t window) : window_(window), prices_(window), qtys_(window) {}
    void add(double price, double qty) {
        const std::size_t slot = count_ % window_;
        if (count_ >= window_) {
            notional_ -= prices_[slot] * qtys_[slot];
            volume_ -= qtys_[slot];
        }
        prices_[slot] = price;
        qtys_[slot] = qty;
        notional_ += price * qty;
        volume_ += qty;
        ++count_;
    }
    double vwap() const { return volume_ > 0 ? notional_ / volume_ : 0.0; }
private:
    std::size_t window_;
    std::vector<double> prices_, qtys_;
    std::size_t count_ = 0;
    double notional_ = 0, volume_ = 0;
};
--- tests
    RollingVwap v(3);
    QV_CHECK(v.vwap() == 0.0, "no trades means a VWAP of 0");
    v.add(10, 100);
    v.add(12, 300);
    QV_CLOSE(v.vwap(), 11.5, 1e-12, "VWAP of 100 @ 10 and 300 @ 12 is 11.5");
    v.add(11, 100);
    QV_CLOSE(v.vwap(), (1000.0 + 3600.0 + 1100.0) / 500.0, 1e-12, "three trades in the window");
    v.add(20, 100);
    QV_CLOSE(v.vwap(), (3600.0 + 1100.0 + 2000.0) / 500.0, 1e-12, "the first trade must leave the window");
    for (int i = 0; i < 1000; ++i) v.add(50, 1);
    QV_CLOSE(v.vwap(), 50.0, 1e-9, "after many trades only the last three count");
--- hint
Store prices and quantities in vectors of size `window`. The slot for trade number `count` is `count % window`; once `count >= window`, subtract the old trade in that slot from both sums before overwriting it.
--- solution
A ring buffer plus running sums gives $O(1)$ updates and no allocation after construction: exactly the shape of the rolling statistics in market-data and execution systems. Over very long runs, periodically recompute the sums from the buffer to stop floating-point drift.
:::

:::problem
id: sys-varint-bytes
title: How Many Varint Bytes?
difficulty: 1
tags: encoding, compression, storage
answer: 2
tolerance: 0
added: 0.5.0
--- prompt
A price delta of $-70$ ticks is zigzag-encoded ($z = -2d - 1$ for negative $d$) and written as a varint (7 bits per byte). How many bytes does it take?
--- hint
Zigzag first, then count 7-bit groups.
--- solution
$z = 139$, which needs 8 bits. One varint byte carries 7, so it takes **2 bytes**. Deltas within $\pm 63$ fit in one byte, which is why tick-by-tick prices compress so well.
:::

:::problem
id: sys-dollar-bars
title: Dollar Bars per Day
difficulty: 1
tags: bars, market data
answer: 80
tolerance: 0
added: 0.5.0
--- prompt
A stock trades \$3.2 billion a day. You build dollar bars with a threshold of \$40 million. How many bars per day do you get on average?
--- hint
A new bar closes each time another 40 million dollars has traded. Divide the daily dollar volume by that threshold.
--- solution
$3.2\text{bn} / 40\text{m} = 80$ bars. If the price doubled with the same *share* volume, dollar volume would double and so would the bar count. Recalibrate thresholds from a trailing estimate of dollar volume.
:::

:::problem
id: sys-tick-imbalance
title: Tick-Rule Imbalance
difficulty: 2
tags: microstructure, bars, tick rule
answer: 3
tolerance: 0
added: 0.5.0
--- prompt
Trades print at 10.00, 10.01, 10.01, 10.00, 10.00, 10.02, 10.03, 10.03. Sign each trade after the first with the **tick rule** (+1 for an uptick, −1 for a downtick, and the previous sign when the price is unchanged). What is the cumulative signed imbalance $\sum b_t$ over those seven trades?
--- hint
Unchanged prices inherit the sign of the previous trade.
--- solution
Signs: +1, +1 (unchanged), −1, −1 (unchanged), +1, +1, +1 (unchanged). The sum is **3**. Tick imbalance bars close when this running sum exceeds its expected size.
:::

:::problem
id: sys-asof-join
title: Joining Trades to Quotes
difficulty: 2
tags: joins, algorithms, time series
added: 0.5.0
--- prompt
You need the prevailing quote for each of 50 million trades from a table of 2 billion quotes, both sorted by time. Which approach is best?
--- choices
+ A two-pointer as-of merge: walk both tables once, linear in their combined size
- For each trade, scan the quotes from the start
- A hash join on the timestamp column
- Sort both tables again by price, then join
--- hint
Both tables are already sorted by time. How can you use that to match each trade with the latest quote at or before it, in a single pass?
--- solution
Both inputs are already sorted, so one linear pass assigns every trade its latest earlier quote. A hash join can't do "latest at or before" matches, and rescanning is quadratic. kdb+'s `aj`, pandas' `merge_asof` and DuckDB's `ASOF JOIN` all exploit sortedness the same way.
:::
