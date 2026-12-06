---
id: cpu-pipeline
title: "Inside the CPU: Pipelines, Branches & ILP"
summary: The performance equation, pipelining and out-of-order execution, branch prediction and its penalties, branchless code, and dependency chains — how to write code the processor can run fast.
minutes: 38
xp: 90
tags: performance, cpu, branch prediction, instruction-level parallelism, assembly, c++
added: 0.3.0
requires: memory-hierarchy
---

Once the data is in cache, speed depends on how many instructions the processor can push through each cycle. Modern cores are astonishingly parallel inside, but only when your code lets them be. This lesson shows what goes on in there, and how to write code that keeps it busy.

## The performance equation

An **instruction** is one basic step the processor carries out: load a number from memory, add two numbers, compare them, or jump to another part of the program. Hennessy and Patterson's **processor performance equation** splits a program's running time into three factors:

$$\text{CPU time} = \text{instruction count} \times \text{CPI} \times \text{clock period}$$

:::symbols
**In words:** the time is how many instructions run, times how many cycles each takes on average, times how long a cycle lasts.
$\text{instruction count}$ — how many instructions the program executes
$\text{CPI}$ — cycles per instruction: the average number of clock cycles each instruction takes
$\text{clock period}$ — the length of one cycle: 0.25 ns at 4 GHz
:::

For example, 2 billion instructions at a CPI of 0.5 on a 4 GHz core take $2 \times 10^9 \times 0.5 \times 0.25\text{ ns} = 0.25$ seconds. Halve the CPI and the time halves.

Compilers mostly take care of the instruction count, and the clock is fixed by the chip. **CPI** is where the structure of your code matters, and the culprits are memory stalls (the previous lesson), branch mispredictions and dependency chains.

## Pipelines and out-of-order execution

Each instruction passes through several stages: **fetch** it, **decode** what it means, **execute** it, and **write back** the result. A **pipelined** core overlaps these stages, like a car wash with several stations: while one car is being dried, the next is being rinsed and a third is being soaped. Each car takes as long as before, but a clean car comes out at every step.

Modern cores go much further:

- **Superscalar**: they fetch and decode 4–8 instructions per cycle, and have many execution units working side by side.
- **Out-of-order**: they look hundreds of instructions ahead for work whose inputs are ready, and do it early. They still **retire** the results (make them final) in program order, so the program behaves as if each instruction ran after the one before.

With enough independent work, a core completes several instructions per cycle: a CPI well below 1. People often quote the reciprocal, **IPC** (instructions per cycle): a CPI of 0.25 is an IPC of 4.

Two things break the assembly line: not knowing **which** instructions come next (branches), and instructions that must **wait** for each other (dependencies).

## Branch prediction

Every `if`, and every loop test, compiles to a **conditional branch**: a jump to one place or another depending on a value. The pipeline needs to know which instructions come next long before the comparison has been worked out. Rather than wait about 15 cycles, the CPU **predicts** the outcome and runs ahead **speculatively**. When the guess is right, nothing is lost. When it's wrong, all the speculative work is thrown away and the pipeline restarts on the right path: a **misprediction penalty** of roughly 15–20 cycles on modern x86 cores.

The average cost is the misprediction rate times the penalty. For example, a branch mispredicted 10% of the time with a 20-cycle penalty costs $0.10 \times 20 = 2$ extra cycles per iteration on average: enough to double the time of a tight loop that otherwise takes 2 cycles.

Predictors learn from history:

- A **1-bit** predictor guesses whatever the branch did last time.
- A **2-bit saturating counter** needs two surprises in a row to change its mind. It counts up (to at most 3) when the branch is taken and down (to at least 0) when it isn't, and predicts "taken" when the count is 2 or 3. A loop branch that's taken many times and then exits once costs one misprediction per loop, where a 1-bit predictor would pay two.
- **Global history** predictors (gshare, TAGE) link a branch to the outcomes of the most recent branches, so they learn repeating patterns such as taken, not taken, taken, not taken.

But no predictor can beat data that's genuinely random. `if (x >= 128)` over random bytes is a coin flip, mispredicted about half the time. Over **sorted** data the same branch is perfectly predictable: not taken for the first half of the array, taken for the second half.

Try it below. Choose the **Data the branch sees** and a **Predictor**. The tiles show the prediction accuracy and the average cost per iteration ($1 + \text{miss rate} \times \text{penalty}$ cycles), next to a branchless version.

- **Random data**: why can no predictor do much better than 50%?
- **Sorted data**: which predictors now do almost perfectly?
- **Loop exit**: compare the **1-bit** predictor with the **2-bit counter**. Why does needing two surprises help?
- **Alternating**: which predictor learns the pattern?

:::widget branch-predictor
:::

## Branchless code

When a branch is unpredictable, remove it:

```cpp
// branchy: 50% mispredictions on random data
for (int x : v) if (x >= 128) sum += x;

// branchless: the comparison becomes 0 or 1, a mask, or a conditional move (cmov)
for (int x : v) sum += (x >= 128) * x;
```

In the second loop, `(x >= 128)` is a `bool`, which converts to 1 or 0, so the loop adds either `x` or nothing. There's no jump, so there's nothing to mispredict. A **conditional move** (`cmov`) is an instruction that picks one of two values without jumping, and a **mask** does the same with bit operations.

Modern compilers often do this for you. GCC at `-O2` turns the branchy loop into conditional moves or SIMD masks, which is why the [C++ Playground](#/labs/cpp-sandbox)'s "Branch prediction" example shows a big gap at `-O0` and none at `-O2`. Use **Show assembly** to check: in the hot loop, look for `cmov`, `setg` or vector compares instead of conditional jumps such as `jg` ("jump if greater") or `jl` ("jump if less").

Branchless isn't always better: it always does the work of both paths, so a branch that's 99% predictable is usually faster left alone. C++20's `[[likely]]` and `[[unlikely]]` attributes tell the compiler which way a lopsided branch usually goes, so it can lay out the common path first.

## Dependency chains and instruction-level parallelism

Each kind of instruction has a **latency**, the number of cycles until its result is ready, and a **throughput**, how many of it the core can start each cycle. A floating-point add has a latency of about 4 cycles, but a modern core can start two adds every cycle. Think of a pizza oven that takes 4 minutes per pizza but has room for 8: bake one at a time and you get a pizza every 4 minutes; keep it full and you get two a minute.

```cpp
double sum = 0;
for (double x : v) sum += x;          // every add waits for the previous one
```

Every add needs the previous sum, so this loop is one long **dependency chain**: each add waits the full 4 cycles for the last. Only one add is ever in progress, while the core has room for about eight. Split the sum into independent chains:

```cpp
double s0 = 0, s1 = 0, s2 = 0, s3 = 0;
for (std::size_t i = 0; i + 3 < v.size(); i += 4) { s0 += v[i]; s1 += v[i+1]; s2 += v[i+2]; s3 += v[i+3]; }
double sum = (s0 + s1) + (s2 + s3);   // (plus the leftover elements)
```

The four sums don't depend on each other, so four adds can be in progress at once, which can be several times faster. Independent instructions running side by side inside one core like this are called **instruction-level parallelism** (ILP).

The compiler won't make this change on its own for floating point, because adding in a different order changes the rounding (see [Verifying Numerical Code](#/lesson/numerical-verification)). `-ffast-math` gives it permission, along with all of fast-math's other risks.

## Amdahl's law: speed up what matters

Optimising one part of a program speeds up the whole only in proportion to that part's share of the time:

$$\text{speedup} = \frac{1}{(1 - p) + p/s}$$

:::symbols
**In words:** the part you didn't touch still takes as long as before, and it limits the overall gain.
$p$ — the fraction of the original running time that you improve
$s$ — how many times faster that part becomes
$1 - p$ — the fraction you left alone
:::

For example, making 30% of the running time 5× faster gives only $1/(0.7 + 0.06) \approx 1.32$× overall. Even making that part infinitely fast gives at most $1/0.7 \approx 1.43$×.

So **profile first**. A **profiler** (`perf` on Linux, Intel VTune, or Instruments on a Mac) measures where the time actually goes. Then optimise what dominates.

:::reveal Going deeper: reading the hardware counters
- **Performance counters.** `perf stat` reports a run's instructions, cycles, IPC, branch misses and cache misses. An IPC well below 1 usually means memory stalls; a high branch-miss rate points at unpredictable branches.
- **Top-down analysis.** Intel's method sorts every pipeline slot into *retiring* (useful work), *bad speculation* (thrown away after mispredictions), *front-end bound* (instructions not arriving fast enough) or *back-end bound* (waiting on memory or on busy execution units). The biggest category tells you which fix to try.
- **Micro-operations.** Inside the core, x86 instructions are broken into simpler **micro-ops**, which run on execution **ports**. Throughput limits apply to the micro-ops and ports, and tools such as llvm-mca and uiCA predict a loop's cycles from its assembly.
- **Spectre.** Speculative work is thrown away, but it can leave traces in the cache that an attacker can measure. That discovery, in 2018, led to defences that cost some performance on systems that need them.
:::

Now write two branch-free loops, then check the assembly to confirm there are no conditional jumps left inside them.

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

:::callout key Key takeaways
- CPU time = instruction count × CPI × clock period. The structure of your code mostly changes the CPI.
- Pipelined, superscalar, out-of-order cores run several instructions per cycle when the code has independent work.
- A misprediction costs about 15–20 cycles, and a random branch is mispredicted half the time. Sort the data or go branchless, or let the compiler do it, and check the assembly.
- A long dependency chain is limited by latency; independent accumulators expose instruction-level parallelism.
- Amdahl's law: the part you don't improve limits the speedup. Profile first.
:::

:::quiz
Q: In the processor performance equation, which term does instruction-level parallelism reduce?
+ Cycles per instruction (CPI)
- Instruction count
- Clock period
- Memory size
H: Time = instruction count × cycles per instruction × clock period. Running several instructions at once in each cycle changes which factor?
E: Out-of-order, superscalar execution completes several instructions per cycle, pushing CPI below 1.

Q: A loop's branch is taken at random 50% of the time with a 16-cycle penalty. Roughly how many extra cycles per iteration do mispredictions cost?
= 8
H: A random 50/50 branch is mispredicted about half the time. Expected cost = misprediction rate × penalty.
E: About 0.5 × 16 = 8 cycles: half the iterations pay the full penalty.

Q: Why does the classic "sorted vs. unsorted data" benchmark often show no difference at `-O2`?
+ The compiler makes the loop branchless (conditional moves or SIMD), so there is nothing to mispredict
- Sorting is free at `-O2`
- The branch predictor is disabled at `-O2`
- The data is cached
H: If there is no branch, nothing can be mispredicted. What might an optimising compiler turn an `if` inside the loop into?
E: Check the assembly: no conditional jump means no misprediction.

Q: Why can summing an array with four separate accumulators be much faster than one?
+ Four independent dependency chains keep several floating-point adds in flight instead of waiting on each previous add
- It uses less memory
- It avoids cache misses
- The compiler skips every fourth element
H: With one accumulator, every add must wait for the previous add to finish. With four, how many additions can be in progress at the same time?
E: The single-accumulator loop is limited by add latency rather than throughput.

Q: You make a function that takes 20% of runtime 10× faster. What is the overall speedup?
= 1/(0.8 + 0.02) ~ 0.5%
H: Amdahl's law: speedup $= 1/\big((1 - f) + f/s\big)$, with $f = 0.2$ and $s = 10$.
E: Amdahl: $1/(0.8 + 0.2/10) \approx 1.22$×. Profile before optimising.
:::
