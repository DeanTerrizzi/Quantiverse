---
id: cpu-pipeline
title: "Inside the CPU: Pipelines, Branches & ILP"
summary: The performance equation, pipelining and out-of-order execution, branch prediction and its penalties, branchless code, and dependency chains — how to write code the processor can run fast.
minutes: 28
xp: 90
tags: performance, cpu, branch prediction, instruction-level parallelism, assembly, c++
added: 0.3.0
---

Once data is in cache, speed depends on how many instructions the processor can push through per cycle. Modern cores are astonishingly parallel internally, but only when your code lets them be. Hennessy and Patterson's "processor performance equation" is the frame:
$$\text{CPU time} = \text{instruction count} \times \text{cycles per instruction (CPI)} \times \text{clock period}.$$
Compilers mostly handle the instruction count. **CPI** is where code structure matters, and the culprits are memory stalls, branch mispredictions and dependency chains.

## Pipelines and out-of-order execution

A pipelined core overlaps the stages of many instructions (fetch, decode, execute, write back), like an assembly line. Modern **superscalar, out-of-order** cores go much further. They decode 4–8 instructions per cycle, look hundreds of instructions ahead for work whose inputs are ready, execute it early, and retire the results in program order. With enough independent work, a core sustains several instructions per cycle (CPI well below 1).

Two things break the assembly line: not knowing **which** instructions come next (branches), and instructions that must **wait** for each other (dependencies).

## Branch prediction

At a conditional branch, the CPU cannot wait 15 cycles to learn which way to go, so it **predicts** and runs ahead speculatively. When the guess is wrong, all that speculative work is thrown away: a **misprediction penalty** of roughly 15–20 cycles on modern x86 cores.

Predictors learn from history:

- A **2-bit saturating counter** per branch tolerates one surprise. A loop that exits once every few iterations stays predicted as "taken".
- **Global history** predictors (gshare, TAGE) correlate a branch with the outcomes of recent branches and learn repeating patterns.

But no predictor can beat data that is genuinely random. `if (x >= 128)` over random bytes is a coin flip, mispredicted half the time. Over **sorted** data the same branch is perfectly predictable. The [Branch Predictor lab](#/labs/branch-predictor) simulates these predictors.

## Branchless code

When a branch is unpredictable, remove it:

```cpp
// branchy: 50% mispredictions on random data
for (int x : v) if (x >= 128) sum += x;

// branchless: the comparison becomes 0 or 1, a mask, or a conditional move (cmov)
for (int x : v) sum += (x >= 128) * x;
```

Modern compilers often do this for you. GCC at `-O2` turns the branchy loop into conditional moves or SIMD masks, which is why the [C++ Playground](#/labs/cpp-sandbox)'s "Branch prediction" example shows a big gap at `-O0` and none at `-O2`. Use **Show assembly** to check: look for `cmov`, `setg` or vector compares instead of conditional jumps (`jg`, `jl`) in the hot loop. Branchless is not always better: it always pays for both paths, so a branch that is 99% predictable is usually faster left alone. C++20's `[[likely]]` and `[[unlikely]]` can guide code layout for skewed branches.

## Dependency chains and instruction-level parallelism

```cpp
double sum = 0;
for (double x : v) sum += x;          // every add waits for the previous one
```

A floating-point add takes about 4 cycles of **latency**, but the core can *start* two adds per cycle (its **throughput**). This loop is limited by latency, since each add depends on the last. Split it into independent chains:

```cpp
double s0 = 0, s1 = 0, s2 = 0, s3 = 0;
for (std::size_t i = 0; i + 3 < v.size(); i += 4) { s0 += v[i]; s1 += v[i+1]; s2 += v[i+2]; s3 += v[i+3]; }
double sum = (s0 + s1) + (s2 + s3);   // (plus the leftover elements)
```

Four chains keep several adds in flight, which can be several times faster. The compiler will not do this on its own for floating point, because reordering additions changes rounding (see [Verifying Numerical Code](#/lesson/numerical-verification)). `-ffast-math` gives it permission, which comes with all of fast-math's other risks.

## Amdahl's law, again

Optimising one part of a program speeds up the whole only in proportion to that part's share of the time:
$$\text{speedup} = \frac{1}{(1 - p) + p/s},$$
where $p$ is the fraction of time improved and $s$ its speedup. Making 20% of the runtime 10× faster gives only $1/(0.8 + 0.02) \approx 1.22$×. **Profile first** (`perf`, VTune, Instruments) and optimise what dominates.

:::exercise
id: cpp-branchless
title: Branch-free counting and clamping
lang: cpp
--- prompt
Write both functions **without `if` statements or the ternary operator** in the loop body:

1. `count_at_least(v, threshold)`: count elements `>= threshold`, using the fact that a comparison converts to 0 or 1.
2. `clamp_all(v, lo, hi)`: clamp every element into `[lo, hi]` in place using `std::min` and `std::max`, which compile to branch-free `minsd`/`maxsd` instructions for doubles.

After the tests pass, press **Show assembly** and check there are no conditional jumps inside the loops.
--- starter
#include <algorithm>
#include <vector>

long long count_at_least(const std::vector<int>& v, int threshold) {
    long long n = 0;
    return n;
}

void clamp_all(std::vector<double>& v, double lo, double hi) {
}
--- solution
#include <algorithm>
#include <vector>

long long count_at_least(const std::vector<int>& v, int threshold) {
    long long n = 0;
    for (int x : v) n += (x >= threshold);
    return n;
}

void clamp_all(std::vector<double>& v, double lo, double hi) {
    for (double& x : v) x = std::min(std::max(x, lo), hi);
}
--- tests
    std::vector<int> data;
    for (int i = 0; i < 1000; ++i) data.push_back((i * 37) % 256);
    long long expected = 0;
    for (int x : data) expected += x >= 128 ? 1 : 0;
    QV_CHECK(count_at_least(data, 128) == expected, "count_at_least should count values >= 128");
    QV_CHECK(count_at_least(data, 0) == 1000, "every value is >= 0");
    QV_CHECK(count_at_least(data, 256) == 0, "no value is >= 256");
    std::vector<double> xs{-5.0, 0.2, 0.5, 1.7, 3.0};
    clamp_all(xs, 0.0, 1.0);
    QV_CHECK(xs[0] == 0.0 && xs[1] == 0.2 && xs[2] == 0.5 && xs[3] == 1.0 && xs[4] == 1.0, "values should be clamped into [0, 1]");
--- hint
`n += (x >= threshold);` adds 1 or 0. For clamping, `x = std::min(std::max(x, lo), hi);`.
:::

:::quiz
Q: In the processor performance equation, which term does instruction-level parallelism reduce?
+ Cycles per instruction (CPI)
- Instruction count
- Clock period
- Memory size
E: Out-of-order, superscalar execution completes several instructions per cycle, pushing CPI below 1.

Q: A loop's branch is taken at random 50% of the time with a 16-cycle penalty. Roughly how many extra cycles per iteration do mispredictions cost?
= 8
E: About 0.5 × 16 = 8 cycles: half the iterations pay the full penalty.

Q: Why does the classic "sorted vs. unsorted data" benchmark often show no difference at `-O2`?
+ The compiler makes the loop branchless (conditional moves or SIMD), so there is nothing to mispredict
- Sorting is free at `-O2`
- The branch predictor is disabled at `-O2`
- The data is cached
E: Check the assembly: no conditional jump means no misprediction.

Q: Why can summing an array with four separate accumulators be much faster than one?
+ Four independent dependency chains keep several floating-point adds in flight instead of waiting on each previous add
- It uses less memory
- It avoids cache misses
- The compiler skips every fourth element
E: The single-accumulator loop is limited by add latency rather than throughput.

Q: You make a function that takes 20% of runtime 10× faster. What is the overall speedup?
= 1/(0.8 + 0.02) ~ 0.5%
E: Amdahl: $1/(0.8 + 0.2/10) \approx 1.22$×. Profile before optimising.
:::
