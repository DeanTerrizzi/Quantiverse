---
id: memory-hierarchy
title: The Memory Hierarchy
summary: Why memory, not arithmetic, usually decides speed — latency numbers, cache lines, the three Cs of misses, associativity, prefetching, TLBs, and data layouts that keep the CPU fed.
minutes: 42
xp: 95
tags: performance, caches, memory, data layout, low latency, c++
added: 0.3.0
requires: cpp-modern-essentials, linear-algebra-code
---

A modern processor core can do several arithmetic operations every nanosecond (a billionth of a second). Fetching a single number from main memory takes about 100 nanoseconds. In the time it takes one value to arrive, the core could have done hundreds of calculations.

So most "slow code" isn't slow because it does too much arithmetic. It's slow because it's **waiting for memory**. Hennessy and Patterson's *Computer Architecture: A Quantitative Approach*, the standard textbook, builds its whole treatment of performance around this gap. This lesson covers the part every quant developer needs: how the hardware hides the gap, when it fails, and how to arrange your data so it doesn't.

## Caches: small, fast and close

Memory can be fast, or big and cheap, but not both. So computers use a **hierarchy**: a few tiny, very fast stores right next to the core, and bigger, slower ones further away.

- **Registers** hold the handful of values the core is working on right now.
- **Caches** are small memories on the processor chip that keep copies of recently used data. There are usually three levels: L1 (the smallest and fastest, one per core), L2, and L3 (the largest, shared by all the cores).
- **Main memory**, called **DRAM**, holds everything else: gigabytes, but far away.

When the core needs data, it checks L1, then L2, then L3, then main memory. Finding the data in a cache is a **hit**. Not finding it is a **miss**, and the request moves one level further out.

A useful picture: L1 is the papers on your desk, L3 is the filing cabinet across the room, and main memory is a warehouse across town.

## Latency numbers to know

**Latency** is how long one request takes to come back. Processors work in steps called **clock cycles**: a 3 GHz core runs 3 billion cycles per second, so one cycle lasts a third of a nanosecond. To convert, multiply nanoseconds by gigahertz. For example, an L3 hit taking 15 ns on a 3 GHz core costs about $15 \times 3 = 45$ cycles.

Approximate figures for a modern server core at 3–4 GHz (1 µs, a microsecond, is 1,000 ns):

| Where the data is | Latency | In cycles |
|---|---|---|
| Register | — | 0 |
| L1 cache (32–48 KB per core) | about 1 ns | about 4 |
| L2 cache (1–2 MB per core) | 3–5 ns | about 12–15 |
| L3 cache (tens of MB, shared) | 10–20 ns | about 40–70 |
| Main memory (DRAM) | 80–100 ns | 250–400 |
| NVMe SSD read (a fast solid-state drive) | 10–100 µs | tens of thousands and up |
| Network round trip in a data centre | 10–50 µs (1–5 µs with kernel bypass) | |

**Kernel bypass** lets a program talk to the network card directly, skipping the operating system ([Concurrency for Low-Latency Systems](#/lesson/concurrency-low-latency)).

One trip to main memory costs as much time as hundreds of arithmetic instructions. The art is to make sure the data you need is *already* in cache when you need it.

## Cache lines and locality

Caches don't fetch single numbers. They move data in fixed blocks called **cache lines**: 64 bytes on x86 processors (Intel and AMD), and 128 bytes on Apple's M-series chips. A `double` is 8 bytes, so when you read one `double`, its seven neighbours in the same line come along for free.

Programs run fast when they exploit two kinds of **locality**:

- **Spatial locality**: use the neighbours too, by walking through memory in order.
- **Temporal locality**: reuse data soon, while it's still in the cache.

The **stride** of a loop is the distance between consecutive reads. Read every double (stride 1), and each miss brings in a line that also serves the next seven reads: 1 miss in 8. Read every 2nd double, and each line serves 4 reads: 1 miss in 4. Once the stride reaches a full line (8 doubles), every read is a miss, and most of each fetched line is wasted.

The [Cache Simulator](#/labs/cache-sim) makes this visible; there's a copy at the end of this lesson.

## Why misses happen: the three Cs

Hennessy and Patterson sort misses into three kinds:

1. **Compulsory misses**: the first touch of a line. They're unavoidable, though prefetching (below) can hide them.
2. **Capacity misses**: the **working set**, the data a loop keeps coming back to, is bigger than the cache. When a cache is full it must **evict** (throw out) a line to make room, usually the **least recently used** one (**LRU**). Sweep a 64 KB array again and again through a 32 KB cache, and LRU evicts each line just before you come back to it, so *every* read on every pass misses. Performance falls off a **cache cliff** the moment the working set outgrows the cache.
3. **Conflict misses**: too many busy lines compete for the same small part of the cache, even though the rest of it has room.

Conflict misses need a word on how a cache is organised. A cache is divided into **sets**, and each memory address can be stored in only one particular set, chosen from bits of the address. Each set holds a few lines, called its **ways**. An 8-way cache lets 8 lines share a set; a **direct-mapped** cache has just one way per set. The number of ways is the cache's **associativity**. Think of a car park where each car may only park in the row matching its number plate: the car park can be half empty while one row is full.

A typical L1 cache holds 32 KB in 64-byte lines, with 8 ways: 512 lines in 64 sets. Because the set comes from the address, addresses exactly $64 \times 64 = 4{,}096$ bytes apart, or any multiple of that, land in the same set. Walk down a column of a 1,024 × 1,024 matrix of doubles stored row by row, and consecutive elements are 8 KB apart: all in the *same* set. Only 8 of them fit, however empty the rest of the cache is. These **power-of-two strides** are the classic trap. The fix is to **pad** each row by one cache line, so that consecutive rows start in different sets.

In multicore systems there's a fourth C: **coherence misses**, caused by other cores writing to lines you're using ([Parallelism: SIMD, Multicore & GPUs](#/lesson/parallelism)).

**Average memory access time** (AMAT) combines all of this into one number:

$$\text{AMAT} = \text{hit time} + \text{miss rate} \times \text{miss penalty}$$

:::symbols
**In words:** every access pays the hit time, and the fraction that miss also pay for the trip further out.
$\text{hit time}$ — how long a cache hit takes
$\text{miss rate}$ — the fraction of accesses that miss
$\text{miss penalty}$ — the extra time a miss costs
:::

For example, with a 4-cycle hit and a 200-cycle miss penalty, a 2% miss rate gives $4 + 0.02 \times 200 = 8$ cycles on average, and a 10% miss rate gives $4 + 0.10 \times 200 = 24$ cycles. A few extra percent of misses made the average access three times slower.

## The hardware helps, if you let it

- **Hardware prefetchers** spot loops that walk memory in order, or at a constant stride, and fetch lines before you ask for them. Linked lists, random hash-table lookups and other **pointer chasing**, where each address is known only after the previous read arrives, defeat them.
- **The TLB.** Programs don't use physical memory addresses directly. The operating system gives each program its own **virtual** addresses and maps them to physical memory in **pages**, usually 4 KB each. Translating an address means looking it up in a table, so processors keep recent translations in a small cache called the **TLB** (translation lookaside buffer). A TLB with about 1,500 entries covers only about 6 MB of 4 KB pages, so a big working set read in random order misses in the TLB as well as in the caches. **Huge pages** (2 MB or 1 GB) let the same entries cover gigabytes, which cuts TLB misses dramatically. They're a standard tuning step for low-latency systems and large in-memory datasets.

## Layouts that keep the CPU fed

- **Traverse in storage order.** C++ and NumPy store matrices **row-major**: row by row, with element $(i, j)$ at position `i * n + j` ([Linear Algebra in Code](#/lesson/linear-algebra-code)). Walk them row by row. The [C++ Playground](#/labs/cpp-sandbox)'s "Cache effects" example shows a column walk running several times slower than a row walk, on identical arithmetic.
- **Tile (block) your loops.** Matrix multiply, transpose and convolution work best on small blocks, called **tiles**, that fit in cache, reusing each line many times before it's evicted. Hennessy and Patterson list blocking among the key compiler optimisations for memory hierarchies.
- **Structure of arrays (SoA) over array of structs (AoS)** when hot loops read one field. An order book scanning prices shouldn't drag the quantity, timestamp, order id and flags of every order through the cache.
- **Contiguous containers.** `std::vector` and flat hash maps beat `std::list` and node-based containers such as `std::map`. Each node is a separate allocation somewhere else in memory, and a potential cache miss.
- **Keep hot data small.** Use 32-bit fields where they're enough, pack true/false values into bit flags, and move rarely used fields into a separate structure (the **hot/cold split**).

Here are the two layouts for a list of orders:

```cpp
// Array of structs: each order's fields sit together (40 bytes per order).
struct Order { double price, qty; std::int64_t ts, id; std::uint32_t flags; };
std::vector<Order> orders;

// Struct of arrays: each field gets its own contiguous array.
struct Orders {
    std::vector<double> price, qty;
    std::vector<std::int64_t> ts, id;
    std::vector<std::uint32_t> flags;
};
```

A loop summing prices uses 8 bytes out of every 40 in the first layout, so each 64-byte line delivers fewer than 2 prices. In the second layout every line delivers 8 prices: about five times fewer misses.

:::callout interview Interview favourite
"Why is iterating a `std::vector` so much faster than a `std::list`, even though both are O(n)?" Contiguity: the vector streams through cache lines that the prefetcher anticipates, while the list chases pointers to scattered addresses, often missing on every node.
:::

:::reveal Going deeper: bandwidth, the roofline and writes
- **Latency versus bandwidth.** Latency is how long one request takes; **bandwidth** is how many bytes per second can flow. A core can have roughly 10–20 misses in flight at once, so by **Little's law** the bandwidth it can pull is about (misses in flight × 64 bytes) ÷ latency. With 10 misses in flight and 100 ns latency, that's 6.4 GB/s. Prefetching raises it by keeping more requests in flight. Pointer chasing has only one request in flight at a time, so it pays the full latency on every read.
- **The roofline model.** A loop's **arithmetic intensity** is the number of floating-point operations it does per byte it moves from memory. If that's below the machine's peak operations per second divided by its memory bandwidth, the loop is **memory-bound**: faster arithmetic won't help, and only better locality will.
- **Writes.** Most caches are **write-back**: a write updates the cached line, which is copied to memory only when it's evicted. A large output that won't be read again soon can be written with **non-temporal (streaming) stores**, which bypass the cache instead of evicting useful data.
- **Cache-oblivious algorithms** split a problem in half, recursively, until the pieces fit in cache, whatever its size. They get good locality at every level of the hierarchy without being tuned to any particular cache.
:::

## Try it: the cache simulator

The simulator runs a model cache (32 KB, 64-byte lines and 8 ways to start) and measures the miss rate. It also shows the average access time, using a 4-cycle hit and a 200-cycle miss penalty. Its four views match this lesson:

- **Stride**: the miss rate as the loop skips more elements. Where does it reach 100%? Change **Line size** and watch that point move.
- **Working set**: the cache cliff. Set **Cache size** to 4 KB and see where the cliff moves.
- **Matrix walk**: row, column and tiled walks over a matrix. Pick a **Direct** (direct-mapped) cache, then turn on **Pad each row by 64 bytes**.
- **AoS vs SoA**: how big must a record get before every price read is a miss?

:::widget cache-sim
:::

Now put tiling to work. A transpose reads its input row by row, which is cache-friendly, but writes its output column by column, which isn't. Working tile by tile keeps both the rows being read and the rows being written in cache.

:::exercise
id: cpp-blocked-transpose
title: A cache-friendly transpose
lang: cpp
--- prompt
Transposing a matrix reads rows and writes columns, so a naive loop misses on almost every write. Implement `transpose_blocked`, which transposes an `n × n` row-major matrix (`out[j * n + i] = in[i * n + j]`) by processing `tile × tile` blocks, so both the rows being read and the rows being written stay in cache. `n` need not be a multiple of `tile`. `out` already has `n * n` elements. The tests also time naive and blocked versions on a 1024 × 1024 matrix. Timings on a shared server are noisy, but the blocked version is usually clearly faster.
--- starter
#include <algorithm>
#include <chrono>
#include <cstdio>
#include <vector>

void transpose_blocked(const std::vector<double>& in, std::vector<double>& out, int n, int tile) {
    // loop over tiles, then over the elements inside each tile
}
--- solution
#include <algorithm>
#include <chrono>
#include <cstdio>
#include <vector>

void transpose_blocked(const std::vector<double>& in, std::vector<double>& out, int n, int tile) {
    for (int ib = 0; ib < n; ib += tile)
        for (int jb = 0; jb < n; jb += tile)
            for (int i = ib; i < std::min(ib + tile, n); ++i)
                for (int j = jb; j < std::min(jb + tile, n); ++j)
                    out[static_cast<std::size_t>(j) * n + i] = in[static_cast<std::size_t>(i) * n + j];
}
--- tests
    for (int n : {64, 257}) {
        std::vector<double> in(static_cast<std::size_t>(n) * n), out(in.size(), 0.0);
        for (std::size_t k = 0; k < in.size(); ++k) in[k] = static_cast<double>(k) * 0.5 - 7.0;
        transpose_blocked(in, out, n, 16);
        bool ok = true;
        for (int i = 0; i < n; ++i)
            for (int j = 0; j < n; ++j) ok = ok && out[static_cast<std::size_t>(j) * n + i] == in[static_cast<std::size_t>(i) * n + j];
        QV_CHECK(ok, "out(j, i) must equal in(i, j) for every element, including when n is not a multiple of the tile");
    }
    {
        const int n = 1024;
        std::vector<double> in(static_cast<std::size_t>(n) * n, 1.0), out(in.size());
        auto t0 = std::chrono::steady_clock::now();
        for (int i = 0; i < n; ++i)
            for (int j = 0; j < n; ++j) out[static_cast<std::size_t>(j) * n + i] = in[static_cast<std::size_t>(i) * n + j];
        auto t1 = std::chrono::steady_clock::now();
        transpose_blocked(in, out, n, 32);
        auto t2 = std::chrono::steady_clock::now();
        std::printf("naive   transpose: %6.2f ms\nblocked transpose: %6.2f ms\n", std::chrono::duration<double, std::milli>(t1 - t0).count(), std::chrono::duration<double, std::milli>(t2 - t1).count());
    }
--- hint
Four nested loops: tile rows `ib`, tile columns `jb`, then `i` and `j` inside the tile, bounded by `std::min(ib + tile, n)` so the last partial tile is handled.
:::

:::callout key Key takeaways
- A trip to main memory costs hundreds of cycles. Most slow code is waiting for memory, not computing.
- Caches move 64-byte lines: walk memory in order (spatial locality) and reuse data soon (temporal locality).
- Misses are compulsory, capacity (the cache cliff) or conflict (power-of-two strides, fixed by padding). AMAT = hit time + miss rate × miss penalty.
- Prefetchers reward regular access patterns; huge pages cut TLB misses for big datasets.
- Prefer contiguous containers, structure-of-arrays for hot fields, and tiled loops.
:::

:::quiz
Q: Roughly how many CPU cycles does a main-memory (DRAM) access cost on a modern 3–4 GHz core?
+ A few hundred
- About 4
- About 20
- Millions
H: A trip to main memory takes about 80–100 nanoseconds. How many cycles is that at 3–4 billion cycles per second?
E: About 80–100 ns at 3–4 GHz is roughly 250–400 cycles, the time of hundreds of arithmetic operations.

Q: A loop reads every 16th `double` of a 100 MB array once. With 64-byte lines, what fraction of reads miss?
+ All of them
- One in eight
- One in sixteen
- None, because of prefetching
H: A `double` is 8 bytes, so every 16th one is 128 bytes apart. A cache line is 64 bytes. Can two of these reads ever land in the same line?
E: The stride is 128 bytes, larger than a line, so every read needs a new line.

Q: Repeatedly sweeping a working set slightly larger than an LRU cache causes…
+ A miss on every line on every pass: LRU evicts each line just before it is reused
- A miss rate equal to the overshoot fraction
- No misses after the first pass
- Only conflict misses
H: LRU throws out the line that was used longest ago. If you cycle through slightly more lines than fit, which line has just been thrown out every time you come back to it?
E: This "cache cliff" is why working-set size matters so much.

Q: Walking down a column of a 512 × 512 matrix of doubles thrashes an 8-way cache. Why?
+ Rows are exactly 4 KB apart, so every element maps to the same cache set: conflict misses
- The matrix is too small
- Doubles are not cache-aligned
- Column walks disable the cache
H: A row of 512 doubles is exactly 4 KB. Cache sets are chosen by address bits, so addresses exactly 4 KB apart compete for the same few slots.
E: Padding each row by a cache line spreads them across sets.

Q: Average memory access time with a 1 ns hit, a 5% miss rate and a 100 ns penalty?
= 6
H: Average access time = hit time + miss rate × miss penalty.
E: AMAT = 1 + 0.05 × 100 = 6 ns.

Q: Why do huge pages (2 MB) help large in-memory datasets?
+ Fewer, larger pages mean far fewer TLB misses for address translation
- They make the cache bigger
- They compress the data
- They disable prefetching
H: The TLB caches address translations, one entry per page. With bigger pages, how much memory can the same number of entries cover?
E: The TLB can then cover gigabytes instead of megabytes.
:::
