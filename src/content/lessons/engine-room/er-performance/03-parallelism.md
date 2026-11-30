---
id: parallelism
title: "Parallelism: SIMD, Multicore & GPUs"
summary: Data-level and thread-level parallelism — vectorisation, Amdahl and Gustafson, cache coherence and false sharing, and when a GPU is the right tool for quant workloads.
minutes: 28
xp: 90
tags: performance, simd, multithreading, false sharing, gpu, c++
added: 0.3.0
---

Clock speeds stopped rising around 2005. Since then, extra performance has come almost entirely from **parallelism**: wider vector units, more cores and GPUs with thousands of lanes. Hennessy and Patterson devote three chapters to it. This lesson distils what matters for quant workloads, which are often perfectly suited to it: Monte Carlo paths, scenario grids, portfolio revaluation and backtests over thousands of instruments.

## SIMD: one instruction, many numbers

Vector instructions apply one operation to several values at once:

| Instruction set | Register width | Doubles per instruction |
|---|---|---|
| SSE2 (all x86-64) | 128 bits | 2 |
| AVX2 | 256 bits | 4 |
| AVX-512 | 512 bits | 8 |
| ARM NEON | 128 bits | 2 |

Compilers **auto-vectorise** simple loops when they can prove it is safe. Help them:

- Use contiguous arrays (structure of arrays) and simple counted loops.
- Avoid loop-carried dependencies, pointer aliasing (`__restrict` helps), and function calls or branches inside the loop.
- Allow reordering for reductions (`-ffast-math`, or OpenMP `#pragma omp simd reduction(+:sum)`), since floating-point addition is not associative.
- Check the result. **Show assembly** in the [C++ Playground](#/labs/cpp-sandbox) reveals packed instructions (`vaddpd`, `vmulpd` on `ymm` registers), and GCC's `-fopt-info-vec` reports which loops vectorised.

Transcendental functions (`exp`, `log`) need vectorised maths libraries, which is why fast Monte Carlo code spends real effort on them.

## Multicore: the laws of scaling

**Amdahl's law** fixes the problem size. With serial fraction $f$ on $n$ cores,
$$S(n) = \frac{1}{f + (1 - f)/n} \;\xrightarrow{n\to\infty}\; \frac1f.$$
5% serial code caps you at 20×, no matter how many cores. **Gustafson's law** asks a different question: if the problem grows with the machine (more paths, more scenarios), the scaled speedup is $n - f(n - 1)$, which is nearly linear. Real systems also pay for coordination (locks, merging results, memory bandwidth), so beyond some core count, adding cores makes things slower. Explore all three in the [Parallel Speedup lab](#/labs/parallel-speedup).

## Cache coherence and false sharing

Each core has private caches, so a **coherence protocol** (MESI: Modified, Exclusive, Shared, Invalid) keeps them consistent. Before a core writes a line, every other copy must be invalidated. The unit of coherence is the **whole cache line**.

**False sharing** happens when threads write *different* variables that share one line:

```cpp
long counters[8];                         // 8 threads, one counter each, all in one 64-byte line
// every increment steals the line from whichever core wrote last: a coherence miss each time

struct alignas(64) PaddedCounter { long n; };   // one line per counter: no sharing
PaddedCounter counters[8];
```

The threads share no data logically, yet each write triggers cross-core traffic. Performance can collapse below that of a single thread. The fix is to pad hot per-thread data to separate lines with `alignas(64)`, or `std::hardware_destructive_interference_size` where available. Per-thread accumulators combined at the end are the standard pattern for parallel reductions.

## Threads in practice

- Prefer a **thread pool** or the parallel algorithms (`std::for_each(std::execution::par, …)`, OpenMP, Intel TBB) over spawning raw threads per task.
- Split work into **contiguous chunks**, one per thread, to keep caches and prefetchers effective.
- Watch **memory bandwidth**. When every core streams data, DRAM bandwidth, not core count, becomes the limit. Memory-bound loops stop scaling long before compute-bound ones.
- On multi-socket servers, **NUMA** matters: memory attached to the other socket is slower. Allocate data on the node that uses it ("first touch").

## GPUs

A GPU runs thousands of lightweight threads in lockstep groups (**warps** of 32 on NVIDIA hardware). It excels at massive, uniform, arithmetic-heavy work, which describes Monte Carlo pricing and XVA scenario revaluation, where a GPU can be one to two orders of magnitude faster than a CPU. It struggles with branchy code (threads in a warp that diverge are serialised), small problems (transfer and launch overheads dominate) and latency-critical paths. HFT systems use **CPUs and FPGAs** on the critical path; risk and pricing farms use GPUs.

:::callout tip Measure the right thing
Parallel speedup claims need care: time the whole job including setup and result merging, compare against the best *serial* code (not a parallel version run on one thread), and report the hardware.
:::

:::exercise
id: cpp-parallel-sum
title: A parallel sum without false sharing
lang: cpp
--- prompt
Implement `parallel_sum(data, threads)` with `std::thread`. Each thread sums one contiguous chunk into its **own** `PaddedSum`. Make `PaddedSum` occupy a full 64-byte cache line with `alignas(64)`, so neighbouring threads never share a line. After joining, combine the partial sums **in thread order** so the result is reproducible. Handle chunks of unequal size and more threads than elements.
--- starter
#include <thread>
#include <vector>

struct PaddedSum {
    double value = 0;
};

double parallel_sum(const std::vector<double>& data, int threads) {
    return 0.0;
}
--- solution
#include <thread>
#include <vector>

struct alignas(64) PaddedSum {
    double value = 0;
};

double parallel_sum(const std::vector<double>& data, int threads) {
    const std::size_t n = data.size();
    std::vector<PaddedSum> partial(threads);
    std::vector<std::thread> pool;
    for (int t = 0; t < threads; ++t) {
        const std::size_t begin = n * t / threads;
        const std::size_t end = n * (t + 1) / threads;
        pool.emplace_back([&data, &partial, t, begin, end] {
            double s = 0;
            for (std::size_t i = begin; i < end; ++i) s += data[i];
            partial[t].value = s;
        });
    }
    for (auto& th : pool) th.join();
    double total = 0;
    for (const auto& p : partial) total += p.value;
    return total;
}
--- tests
    QV_CHECK(alignof(PaddedSum) >= 64 && sizeof(PaddedSum) >= 64, "PaddedSum must fill a whole 64-byte cache line: use alignas(64)");
    std::vector<double> data(1'000'000);
    for (std::size_t i = 0; i < data.size(); ++i) data[i] = static_cast<double>(i + 1);
    const double expected = 1'000'000.0 * 1'000'001.0 / 2.0;
    for (int threads : {1, 2, 3, 4, 7}) QV_CHECK(parallel_sum(data, threads) == expected, "the parallel sum of 1..1,000,000 must be exact for any thread count");
    QV_CHECK(parallel_sum(std::vector<double>{}, 4) == 0.0, "an empty vector sums to 0");
    QV_CHECK(parallel_sum(std::vector<double>{1.5, 2.5}, 8) == 4.0, "more threads than elements must still work");
--- hint
Thread `t` handles indices `[n*t/threads, n*(t+1)/threads)`. Capture `t`, `begin` and `end` by value in the lambda, write the chunk's total to `partial[t].value`, join all threads, then add the partials in order.
:::

:::quiz
Q: How many doubles does one AVX2 instruction process?
= 4
E: AVX2 registers are 256 bits wide: four 64-bit doubles.

Q: With a 5% serial fraction, what is the maximum speedup Amdahl's law allows, however many cores you add?
= 20
E: $1/f = 1/0.05 = 20$.

Q: Eight threads each increment their own counter in `long counters[8]`. Why is this slow?
+ The counters share a cache line, so every write invalidates the other cores' copies (false sharing)
- `long` is not atomic
- The array is too small for eight threads
- Threads cannot write to arrays
E: Pad each counter to its own line with `alignas(64)`.

Q: Why does Gustafson's law paint a rosier picture than Amdahl's?
+ It assumes the problem grows with the number of cores, so the serial part shrinks as a fraction of the work
- It ignores the serial part
- It assumes faster cores
- It applies only to GPUs
E: More cores mean more paths or scenarios in the same wall time.

Q: Which workload suits a GPU best?
+ Pricing millions of Monte Carlo paths with the same arithmetic per path
- A branch-heavy order-matching engine on the latency-critical path
- Parsing one FIX message
- A single small matrix inversion
E: GPUs need massive, uniform parallel work to amortise their overheads.
:::
