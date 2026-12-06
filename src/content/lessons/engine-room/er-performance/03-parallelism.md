---
id: parallelism
title: "Parallelism: SIMD, Multicore & GPUs"
summary: Data-level and thread-level parallelism — vectorisation, Amdahl and Gustafson, cache coherence and false sharing, and when a GPU is the right tool for quant workloads.
minutes: 40
xp: 90
tags: performance, simd, multithreading, false sharing, gpu, c++
added: 0.3.0
requires: memory-hierarchy, cpu-pipeline
---

Processor clock speeds stopped rising around 2005. Since then, extra performance has come almost entirely from **parallelism**: doing many things at once, through wider vector units, more cores, and GPUs with thousands of lanes. Hennessy and Patterson devote three chapters to it.

Quant workloads are often perfectly suited to parallelism: Monte Carlo paths, scenario grids, portfolio revaluation, and backtests over thousands of instruments are all made of many independent pieces. This lesson covers the three levels of parallel hardware, and the traps that can make parallel code slower than serial code.

## SIMD: one instruction, many numbers

**SIMD** stands for *single instruction, multiple data*. A **vector instruction** applies one operation to several values at once, held side by side in a wide **vector register**:

| Instruction set | Register width | Doubles per instruction |
|---|---|---|
| SSE2 (all x86-64) | 128 bits | 2 |
| AVX2 | 256 bits | 4 |
| AVX-512 | 512 bits | 8 |
| ARM NEON | 128 bits | 2 |

A `double` is 64 bits, so the number of doubles is the register width divided by 64. For example, with AVX-512, adding two arrays of 1,000 doubles takes 125 vector additions instead of 1,000.

You rarely write vector instructions by hand. Compilers **auto-vectorise** simple loops, turning them into vector code, when they can prove it's safe. Help them:

- Use contiguous arrays (structure of arrays, from [The Memory Hierarchy](#/lesson/memory-hierarchy)) and simple counted loops.
- Avoid **loop-carried dependencies**, where each iteration needs the previous iteration's result.
- Avoid **pointer aliasing**: if two pointers might point at overlapping memory, the compiler must assume a write through one changes what the other reads. Marking pointers `__restrict` promises they don't overlap.
- Avoid function calls and branches inside the loop.
- Allow reordering for **reductions**, loops that combine many values into one, such as a sum. Floating-point addition isn't associative, so the compiler needs permission: `-ffast-math`, or OpenMP's `#pragma omp simd reduction(+:sum)`.
- Check the result. **Show assembly** in the [C++ Playground](#/labs/cpp-sandbox) reveals packed instructions (`vaddpd` and `vmulpd` on `ymm` registers), and GCC's `-fopt-info-vec` reports which loops were vectorised.

Functions such as `exp` and `log` need vectorised maths libraries, which is why fast Monte Carlo code spends real effort on them.

## Multicore: the laws of scaling

A **core** is an independent processor on the chip, running its own stream of instructions. A **thread** is one such stream, which the operating system schedules onto a core. Splitting work across threads lets several cores work at once.

You met **Amdahl's law** in [Inside the CPU: Pipelines, Branches & ILP](#/lesson/cpu-pipeline). For parallel code, write it in terms of the **serial fraction** $f$, the part of the work that can't be split across cores:

$$S(n) = \frac{1}{f + (1 - f)/n} \;\xrightarrow{n\to\infty}\; \frac1f$$

:::symbols
**In words:** the parallel part shrinks as cores are added, but the serial part doesn't, so the speedup can never pass one over the serial fraction.
$S(n)$ — the speedup on $n$ cores, compared with one core
$f$ — the serial fraction of the running time on one core
$n$ — the number of cores
:::

For example, with 10% serial code, 8 cores give $1/(0.1 + 0.9/8) \approx 4.7$×, and 64 cores give only about 8.8×. No number of cores can beat $1/0.1 = 10$×.

**Gustafson's law** asks a different question. In practice, a bigger machine is often used for a *bigger* problem (more paths, more scenarios) in the same time. The serial part then stays about the same size while the parallel part grows, and the **scaled speedup** is

$$S(n) = n - f(n - 1)$$

which is nearly linear. With the same 10% serial fraction, 64 cores give a scaled speedup of $64 - 0.1 \times 63 = 57.7$×.

Real systems also pay for **coordination**: locks, merging results, and sharing memory bandwidth. Beyond some core count, adding more cores makes the program *slower*.

## Cache coherence and false sharing

Each core has its own private caches, so two cores can hold copies of the same line. A **coherence protocol** keeps those copies consistent. The classic one, **MESI**, labels each cached line with one of four states:

- **Modified**: this core has the only copy, and has changed it.
- **Exclusive**: this core has the only copy, unchanged.
- **Shared**: several cores hold read-only copies.
- **Invalid**: this copy is out of date and can't be used.

Before a core can write to a line, it must own it, so every other core's copy is invalidated. The next time another core touches that line, it misses and has to fetch the line back. The unit of coherence is the **whole cache line**, not the variable.

**False sharing** happens when threads write *different* variables that happen to sit in one line:

```cpp
struct Stats { long fills = 0; long cancels = 0; };   // 16 bytes: both counters in one 64-byte line
Stats stats;   // thread 1 counts fills, thread 2 counts cancels
// every increment steals the line from the other core: a coherence miss each time

struct PaddedStats { alignas(64) long fills = 0; alignas(64) long cancels = 0; };   // one line each
```

The threads share no data logically, yet every write triggers traffic between the cores, and performance can collapse below that of a single thread. The fix is to give hot per-thread data its own line with `alignas(64)`, or `std::hardware_destructive_interference_size` where your compiler provides it. Giving each thread its own accumulator, padded, and combining them at the end is the standard pattern for parallel reductions.

The lab below has both halves of this section. In **Scaling laws**, move the **Serial fraction f** and the **Coordination cost per extra core**, and watch the best core count. In **False sharing**, compare 8 threads on padded counters with 8 threads on a shared line, then raise the **Cost to steal a cache line**.

:::widget parallel-speedup
:::

## Threads in practice

- Prefer a **thread pool**, a fixed set of threads that take tasks from a queue, or the parallel algorithms (`std::for_each(std::execution::par, …)`, OpenMP, Intel TBB), over starting a new thread for every task. Creating a thread is slow compared with handing a task to one that already exists.
- Split the work into **contiguous chunks**, one per thread, to keep caches and prefetchers effective.
- Watch **memory bandwidth**. When every core streams data, the bandwidth of main memory, not the number of cores, becomes the limit. Memory-bound loops stop scaling long before compute-bound ones.
- On servers with two or more processor sockets, **NUMA** (non-uniform memory access) matters: memory attached to the other socket is slower to reach. Operating systems usually place each page of memory on the socket whose thread first writes to it (**first touch**), so initialise data from the thread that will use it.

## GPUs

A **GPU** (graphics processing unit) runs thousands of lightweight threads. They run in groups that move in lockstep, executing the same instruction at the same time: **warps** of 32 threads on NVIDIA hardware.

GPUs excel at massive, uniform, arithmetic-heavy work. That describes Monte Carlo pricing and the scenario revaluation behind XVA ([Counterparty Risk & XVA](#/lesson/xva)), where a GPU can be 10 to 100 times faster than a CPU. They struggle with:

- **Branchy code.** When threads in a warp take different sides of a branch, the warp runs both sides one after the other, with half its threads idle each time.
- **Small problems.** Copying data to and from the GPU, and launching work on it, cost microseconds that dominate a small job.
- **Latency-critical paths.** A GPU is built for throughput, not for reacting to one message fast.

So high-frequency trading systems put **CPUs and FPGAs** on the critical path. (An **FPGA** is a chip whose circuits can be rewired, so logic runs directly in hardware.) Risk and pricing farms use GPUs.

:::callout tip Measure the right thing
Parallel speedup claims need care: time the whole job including setup and result merging, compare against the best *serial* code (not a parallel version run on one thread), and report the hardware.
:::

:::reveal Going deeper: random numbers, work stealing and std::simd
- **Parallel random numbers.** Every thread in a parallel Monte Carlo run needs its own independent stream of random numbers, and results should be reproducible whatever the thread count. **Counter-based generators** such as Philox compute the $k$-th random number of stream $s$ directly from $(s, k)$, so any path's numbers can be generated anywhere, in any order ([Building a Monte Carlo Engine](#/lesson/monte-carlo-engine)).
- **Work stealing.** When tasks take uneven time, pools such as TBB let an idle thread take queued tasks from a busy one, balancing the load automatically.
- **Explicit SIMD.** When the compiler won't vectorise a loop, **intrinsics** such as `_mm256_add_pd` give direct access to vector instructions, at the cost of portability. C++26 adds `std::simd`, a portable vector type that compiles to whatever the target supports.
- **Deterministic reductions.** A parallel sum whose chunking depends on the thread count gives slightly different answers on different machines. Fixing the chunks, and combining the partial sums in a fixed order, makes the result reproducible bit for bit, which the exercise below does.
:::

Now write a parallel sum that avoids false sharing. Each thread sums its own contiguous chunk into its own padded slot, and the partial sums are combined in thread order.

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

:::callout key Key takeaways
- SIMD applies one instruction to 2–8 doubles at once. Help the compiler auto-vectorise with contiguous data and simple loops, and check the assembly.
- Amdahl: a serial fraction $f$ caps the speedup at $1/f$. Gustafson: if the problem grows with the machine, scaling stays nearly linear. Coordination costs eventually make more cores slower.
- Coherence works on whole cache lines, so threads writing different variables in one line cause false sharing. Pad per-thread data to 64 bytes.
- Use thread pools, contiguous chunks and per-thread accumulators; watch memory bandwidth and NUMA.
- GPUs win on massive, uniform arithmetic such as Monte Carlo; CPUs and FPGAs own the latency-critical path.
:::

:::quiz
Q: How many doubles does one AVX2 instruction process?
= 4
H: AVX2 registers are 256 bits wide and a `double` is 64 bits.
E: AVX2 registers are 256 bits wide: four 64-bit doubles.

Q: With a 5% serial fraction, what is the maximum speedup Amdahl's law allows, however many cores you add?
= 20
H: With infinitely many cores the parallel part takes no time, but the serial 5% still does. The speedup limit is $1/f$.
E: $1/f = 1/0.05 = 20$.

Q: Eight threads each increment their own counter in `long counters[8]`. Why is this slow?
+ The counters share a cache line, so every write invalidates the other cores' copies (false sharing)
- `long` is not atomic
- The array is too small for eight threads
- Threads cannot write to arrays
H: Eight `long`s take 64 bytes, exactly one cache line. What happens to the other cores' copies of that line when one core writes to it?
E: Pad each counter to its own line with `alignas(64)`.

Q: Why does Gustafson's law paint a rosier picture than Amdahl's?
+ It assumes the problem grows with the number of cores, so the serial part shrinks as a fraction of the work
- It ignores the serial part
- It assumes faster cores
- It applies only to GPUs
H: Amdahl fixes the problem size. Gustafson asks what happens if you use the extra cores to solve a *bigger* problem in the same time. What happens to the serial share?
E: More cores mean more paths or scenarios in the same wall time.

Q: Which workload suits a GPU best?
+ Pricing millions of Monte Carlo paths with the same arithmetic per path
- A branch-heavy order-matching engine on the latency-critical path
- Parsing one FIX message
- A single small matrix inversion
H: GPUs have thousands of simple cores that like doing the same arithmetic on lots of data at once. Which workload has that shape?
E: GPUs need massive, uniform parallel work to amortise their overheads.
:::
