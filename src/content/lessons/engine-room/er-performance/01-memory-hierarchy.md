---
id: memory-hierarchy
title: The Memory Hierarchy
summary: Why memory, not arithmetic, usually decides speed — latency numbers, cache lines, the three Cs of misses, associativity, prefetching, TLBs, and data layouts that keep the CPU fed.
minutes: 30
xp: 95
tags: performance, caches, memory, data layout, low latency, c++
added: 0.3.0
---

A modern core can do several floating-point operations per nanosecond, but fetching one value from main memory takes about 100 nanoseconds. Most "slow code" is not doing too much arithmetic. It is **waiting for memory**. Hennessy and Patterson's *Computer Architecture: A Quantitative Approach* builds its whole treatment of performance on this gap. This lesson is the part every quant developer needs.

## Latency numbers to know

Approximate figures for a modern server core at 3–4 GHz:

| Where the data is | Latency | In cycles |
|---|---|---|
| Register | — | 0 |
| L1 cache (32–48 KB per core) | about 1 ns | about 4 |
| L2 cache (1–2 MB per core) | 3–5 ns | about 12–15 |
| L3 cache (tens of MB, shared) | 10–20 ns | about 40–70 |
| Main memory (DRAM) | 80–100 ns | 250–400 |
| NVMe SSD read | 10–100 µs | tens of thousands and up |
| Network round trip in a data centre | 10–50 µs (1–5 µs with kernel bypass) | |

One DRAM miss costs as much time as hundreds of arithmetic instructions. The art is to make the data you need *already be* in cache.

## Cache lines and locality

Caches move data in fixed **lines** of 64 bytes on x86 (128 bytes on Apple's M-series chips). Read one `double` and its seven neighbours come along for free. Programs run fast when they exploit:

- **Spatial locality**: use the neighbours too, by walking memory contiguously.
- **Temporal locality**: reuse data soon, while it is still cached.

The [Cache Simulator](#/labs/cache-sim) makes this visible. At stride 1, one miss serves eight reads. Once the stride reaches a full line, every read is a miss and seven-eighths of each fetched line is wasted.

## Why misses happen: the three Cs

Hennessy and Patterson classify misses as:

1. **Compulsory**: the first touch of a line. Unavoidable, though prefetching hides them.
2. **Capacity**: the working set is bigger than the cache. Sweep a 64 KB array repeatedly through a 32 KB cache and LRU evicts each line just before you return to it, so *every* pass misses. This is the **cache cliff**.
3. **Conflict**: too many hot lines map to the same **set**. A cache is divided into sets, and a line can only live in its own set (one of 8 or 12 **ways**). Power-of-two strides are the classic trap: walk down a column of a 512 × 512 matrix of doubles and every row is exactly 4 KB apart, so all those lines compete for the *same* set. Padding each row by one cache line spreads them out.

In multicore systems there is a fourth C: **coherence** misses, caused by other cores writing to your lines ([Parallelism](#/lesson/parallelism)).

**Average memory access time** combines these: $\text{AMAT} = \text{hit time} + \text{miss rate} \times \text{miss penalty}$. With a 4-cycle hit and a 200-cycle penalty, moving the miss rate from 1% to 10% makes the average access over four times slower.

## The hardware helps, if you let it

- **Hardware prefetchers** detect sequential and constant-stride streams and fetch lines before you ask. Linked lists, random hash-table probes and pointer chasing defeat them.
- **The TLB** caches virtual-to-physical address translations. With 4 KB pages, a large random working set misses in the TLB as well as in the caches. **Huge pages** (2 MB or 1 GB) cut TLB misses dramatically, a standard tuning step for low-latency systems and large in-memory datasets.

## Layouts that keep the CPU fed

- **Traverse in storage order.** Row-major arrays (C++, NumPy) should be walked row by row. The [C++ Playground](#/labs/cpp-sandbox)'s "Cache effects" example shows the column walk running several times slower on identical arithmetic.
- **Tile (block) your loops.** Matrix multiply, transpose and convolution process small blocks that fit in cache, reusing each line many times before it is evicted. Hennessy and Patterson list blocking among the key compiler optimisations for memory hierarchies.
- **Structure of arrays (SoA) over array of structs (AoS)** when hot loops read one field. An order book scanning prices should not drag the quantity, timestamp, order id and flags of every order through the cache.
- **Contiguous containers.** `std::vector` and flat hash maps beat `std::list` and node-based maps. Each node is a separate allocation and a potential cache miss.
- **Keep hot data small.** Use 32-bit fields where they suffice, pack booleans into flags, and separate rarely used fields (the "hot/cold split").

:::callout interview Interview favourite
"Why is iterating a `std::vector` so much faster than a `std::list`, even though both are O(n)?" Contiguity: the vector streams through cache lines that the prefetcher anticipates, while the list chases pointers to scattered addresses, often missing on every node.
:::

:::widget cache-sim
:::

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

:::quiz
Q: Roughly how many CPU cycles does a main-memory (DRAM) access cost on a modern 3–4 GHz core?
+ A few hundred
- About 4
- About 20
- Millions
E: About 80–100 ns at 3–4 GHz is roughly 250–400 cycles, the time of hundreds of arithmetic operations.

Q: A loop reads every 16th `double` of a 100 MB array once. With 64-byte lines, what fraction of reads miss?
+ All of them
- One in eight
- One in sixteen
- None, because of prefetching
E: The stride is 128 bytes, larger than a line, so every read needs a new line.

Q: Repeatedly sweeping a working set slightly larger than an LRU cache causes…
+ A miss on every line on every pass: LRU evicts each line just before it is reused
- A miss rate equal to the overshoot fraction
- No misses after the first pass
- Only conflict misses
E: This "cache cliff" is why working-set size matters so much.

Q: Walking down a column of a 512 × 512 matrix of doubles thrashes an 8-way cache. Why?
+ Rows are exactly 4 KB apart, so every element maps to the same cache set: conflict misses
- The matrix is too small
- Doubles are not cache-aligned
- Column walks disable the cache
E: Padding each row by a cache line spreads them across sets.

Q: Average memory access time with a 1 ns hit, a 5% miss rate and a 100 ns penalty?
= 6
E: AMAT = 1 + 0.05 × 100 = 6 ns.

Q: Why do huge pages (2 MB) help large in-memory datasets?
+ Fewer, larger pages mean far fewer TLB misses for address translation
- They make the cache bigger
- They compress the data
- They disable prefetching
E: The TLB can then cover gigabytes instead of megabytes.
:::
