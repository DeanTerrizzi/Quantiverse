---
id: monte-carlo-engine
title: Building a Monte Carlo Engine
summary: Random number generators you can trust, quasi-Monte Carlo, path layouts, parallel reproducibility and Greeks from simulation — Monte Carlo as a piece of software.
minutes: 40
xp: 95
tags: monte carlo, random numbers, sobol, parallelism, greeks, c++
added: 0.3.0
requires: monte-carlo, generic-numerics
---

[Monte Carlo Methods](#/lesson/monte-carlo) explained the mathematics: price by averaging, error shrinking like $1/\sqrt N$, variance reduction. This lesson treats Monte Carlo as **software**: a production engine that thousands of trades flow through every night, which must be fast, reproducible and testable.

Most Monte Carlo bugs aren't in the formulas. They're in the plumbing: random numbers that aren't as random or as independent as they look, results that change from one machine to the next, and Greeks drowned in noise. This lesson is about getting the plumbing right.

## Anatomy of an engine

```text
seed ─► uniform RNG ─► normals ─► path generator ─► payoff ─► accumulator ─► price ± error
          (streams)     (transform)   (model + scheme)            (mean, variance, Greeks)
```

Reading left to right: a **seed** starts the **random number generator** (RNG), which produces uniform numbers between 0 and 1. A transform turns those into normal numbers. The path generator uses them to build price paths under a model, the payoff is evaluated on each path, and the accumulator keeps running totals.

Each box is a replaceable component behind an interface: swap Mersenne Twister for Sobol, Euler for exact simulation of GBM, a call for an Asian, and nothing else changes. The accumulator always reports a **standard error**. A Monte Carlo price without an error bar is not a result.

## Random numbers you can trust

Computers can't produce truly random numbers cheaply. They use **pseudo-random** generators: deterministic formulas whose output looks random. Each generator keeps a **state**, a few numbers it updates with every draw, and repeats itself after its **period**. The seed sets the starting state, so the same seed always gives the same sequence.

| Generator | State | Notes |
|---|---|---|
| `std::mt19937_64` (Mersenne Twister) | 2.5 KB | the standard default; huge period, slow to seed, fails a few statistical tests |
| PCG, xoshiro256** | 16–32 bytes | tiny, fast, excellent quality |
| Philox, Threefry (counter-based) | key + counter | number *i* is a pure function of (key, i): trivially parallel; used by cuRAND, JAX and many GPU engines |

"Statistical tests" here means batteries such as TestU01's BigCrush, which hunt for patterns a truly random sequence wouldn't have. A **counter-based** generator works like a scrambling function: feed it the key and the number $i$, and out comes draw number $i$, with no need to generate the draws before it.

Rules that prevent subtle bugs:

- **Seed explicitly and record the seed** with every result, so any number can be reproduced.
- **Never** give every thread the same seed, and never seed from the clock. Give each thread (or each path) its **own stream**, an independent sequence of draws: jump the generator ahead by a fixed huge amount, use a counter-based generator, or derive seeds with a hash.
- `std::normal_distribution` is **implementation-defined**: GCC, Clang/libc++ and MSVC produce different numbers from the same engine. For results reproducible across platforms, implement the normal transform yourself.

There are two standard transforms. The **inverse CDF** method sets $Z = \Phi^{-1}(U)$, where $\Phi$ is the standard normal CDF, as in *The Distribution Zoo*. **Box–Muller** turns two uniforms into two independent normals: $Z_1 = \sqrt{-2\ln U_1}\cos(2\pi U_2)$ and $Z_2 = \sqrt{-2\ln U_1}\sin(2\pi U_2)$.

## Quasi-Monte Carlo

Random points clump and leave gaps. **Low-discrepancy sequences** (Sobol, Halton) fill space evenly by design. For smooth problems the error falls almost like $1/N$ rather than $1/\sqrt N$:

$$\text{error}_{\text{MC}} = O\!\left(N^{-1/2}\right), \qquad \text{error}_{\text{QMC}} = O\!\left(\frac{(\log N)^d}{N}\right)$$

:::symbols
**In words:** ordinary Monte Carlo's error shrinks with the square root of the number of paths; quasi-Monte Carlo's shrinks almost in proportion to the number of paths, with a penalty that grows with the dimension.
$N$ — the number of paths
$d$ — the **dimension**: how many random numbers each path uses
$O(\ldots)$ — "grows like": the error is at most a constant times this, for large $N$
:::

To see the difference: going from 10,000 to 1,000,000 paths cuts ordinary Monte Carlo's error by a factor of 10, but can cut quasi-Monte Carlo's by a factor approaching 100. Two practical points:

- **Effective dimension matters.** A path with 252 daily steps is a 252-dimensional integral, and the $(\log N)^d$ penalty would be hopeless if all 252 dimensions mattered equally. The **Brownian bridge** construction first uses one number to decide where the path ends, then where it is halfway, then at the quarter points, and so on. The first, best-distributed Sobol coordinates then carry most of the variance, and the price behaves like a low-dimensional problem.
- **Randomise** the sequence (scrambling it, or adding a random shift) and repeat a few times to get an error estimate, since a deterministic sequence has no standard error of its own.

## Paths in memory

- **Path by path**: generate one path, evaluate the payoff, accumulate, repeat. Memory is $O(\text{steps})$. Fine for most payoffs.
- **Step-major arrays**, all paths at step 1, then all at step 2, and so on: a **structure-of-arrays** layout that lets the CPU apply the same arithmetic to 4–8 paths at once with SIMD instructions, and the natural layout on GPUs.
- **Never store all paths** if you only need running quantities: keep a running average for Asian options, a running maximum for lookback options (which pay off on the highest price reached), a flag for whether a barrier was hit.
- **American options** priced by least-squares Monte Carlo do need paths stored, for the backward regression ([American Options & Longstaff–Schwartz](#/lesson/american-lsm)).

## Parallelism and reproducibility

Monte Carlo is **embarrassingly parallel**: the paths don't interact, so you can split them across threads or GPU cores, each with its own stream, and combine the totals at the end.

One trap: floating-point addition is **not associative**, so summing the same numbers in a different order can give a slightly different answer. In double precision, $(10^{16} + 1) - 10^{16} = 0$, because $10^{16} + 1$ rounds back to $10^{16}$, while $(10^{16} - 10^{16}) + 1 = 1$. If threads finish in a random order and their partial sums are added as they arrive, the price can change in its last digits from run to run. For bit-for-bit reproducible results, which auditors and regression tests love, give each thread a fixed block of paths and combine the partial sums in a fixed order.

## Greeks from simulation

- **Bump and revalue with common random numbers.** Reprice with spot bumped up and down using the **same random numbers**. The noise is almost identical in both prices, so it cancels in the difference. Fresh numbers for each bump would bury the derivative in noise: as the bump shrinks, the difference of two independent noisy prices, divided by a tiny bump, explodes.
- **Pathwise derivatives**: differentiate the payoff along each path. For a call under GBM, $\partial S_T/\partial S_0 = S_T/S_0$, so

  $$\Delta = e^{-rT}\,\mathbb E\!\left[\mathbf 1_{\{S_T > K\}}\frac{S_T}{S_0}\right]$$

  computed in the same pass as the price. Here $\mathbf 1_{\{S_T > K\}}$ is 1 when the call finishes in the money and 0 otherwise.
- **Likelihood ratio**: differentiate the probability *density* of $S_T$ instead of the payoff. For GBM, $\Delta = e^{-rT}\,\mathbb E\!\left[\text{payoff} \times \frac{Z}{S_0\sigma\sqrt T}\right]$, where $Z$ is the normal draw behind each path. It works for digitals and barriers, where the payoff jumps and the pathwise method fails, but it's noisier.
- **AAD**: all sensitivities at once ([Generic Programming & Automatic Differentiation](#/lesson/generic-numerics)).

:::reveal Going deeper: testing a Monte Carlo engine
- **Statistical tests, not equality.** A Monte Carlo price is random, so test it against the exact answer with a tolerance of a few standard errors, as the exercise below does. With a 4-standard-error tolerance, a correct engine fails about once in 16,000 runs; a fixed seed makes the test deterministic.
- **Convergence tests.** Quadruple the paths and check that the standard error halves; refine the time step and check that the discretisation bias shrinks at the expected rate.
- **Moment checks.** Simulated $S_T$ should have mean $S_0e^{rT}$ under the risk-neutral measure, and the normals should have mean 0 and variance 1, within their standard errors.
- **Martingale tests.** Discounted simulated prices should average to today's price at every date on the grid, a check that catches drift errors in path generators.
:::

Now build a pricer that returns the price, its standard error and the pathwise delta from one set of paths.

:::exercise
id: cpp-mc-pathwise
title: Price and pathwise delta in one pass
lang: cpp
--- prompt
Implement `mc_call`, which simulates `paths` terminal prices under GBM, $S_T = S\exp\big((r - \tfrac12\sigma^2)T + \sigma\sqrt T Z\big)$, using `std::mt19937_64` seeded with `seed` and `std::normal_distribution<double>`. Return the discounted mean payoff, its standard error, and the **pathwise delta** $e^{-rT}\,\text{mean}\big(\mathbf 1_{\{S_T > K\}}\, S_T/S\big)$, all from the same simulated paths. The same seed must always give the same result.
--- starter
#include <cmath>
#include <cstdint>
#include <random>

struct McResult {
    double price;
    double std_error;
    double delta;
};

McResult mc_call(double S, double K, double T, double r, double sigma, int paths, std::uint64_t seed) {
    return {0.0, 0.0, 0.0};
}
--- solution
#include <cmath>
#include <cstdint>
#include <random>

struct McResult {
    double price;
    double std_error;
    double delta;
};

McResult mc_call(double S, double K, double T, double r, double sigma, int paths, std::uint64_t seed) {
    std::mt19937_64 rng(seed);
    std::normal_distribution<double> normal(0.0, 1.0);
    const double drift = (r - 0.5 * sigma * sigma) * T;
    const double vol = sigma * std::sqrt(T);
    const double df = std::exp(-r * T);
    double sum = 0, sumsq = 0, dsum = 0;
    for (int i = 0; i < paths; ++i) {
        const double ST = S * std::exp(drift + vol * normal(rng));
        const double payoff = ST > K ? ST - K : 0.0;
        sum += payoff;
        sumsq += payoff * payoff;
        if (ST > K) dsum += ST / S;
    }
    const double n = static_cast<double>(paths);
    const double mean = sum / n;
    const double var = (sumsq / n - mean * mean) * n / (n - 1);
    return {df * mean, df * std::sqrt(var / n), df * dsum / n};
}
--- tests
    const McResult a = mc_call(100, 100, 1, 0.05, 0.2, 200000, 42);
    QV_CHECK(a.std_error > 0 && a.std_error < 0.05, "the standard error should be positive and small for 200,000 paths");
    QV_CHECK(std::fabs(a.price - 10.4506) < 4 * a.std_error, "the price should be within 4 standard errors of Black-Scholes (10.4506)");
    QV_CLOSE(a.delta, 0.6368, 0.01, "the pathwise delta should be close to N(d1) = 0.6368");
    const McResult b = mc_call(100, 100, 1, 0.05, 0.2, 200000, 42);
    QV_CHECK(a.price == b.price && a.delta == b.delta, "the same seed must give exactly the same result");
    const McResult c = mc_call(100, 100, 1, 0.05, 0.2, 200000, 7);
    QV_CHECK(c.price != a.price, "a different seed should give a different estimate");
    const McResult deep = mc_call(100, 50, 1, 0.05, 0.2, 100000, 1);
    QV_CLOSE(deep.delta, 1.0, 0.01, "a deep in-the-money call has delta close to 1");
--- hint
Draw `Z = normal(rng)`, build `ST`, then accumulate `sum`, `sumsq` (for the variance) and, when `ST > K`, `ST / S` for the delta. Standard error = `sqrt(sample variance / n)`, discounted by `exp(-rT)`.
:::

:::callout key Key takeaways
- A Monte Carlo engine is a chain of replaceable parts: RNG, normal transform, path generator, payoff, accumulator. Always report a standard error.
- Seed explicitly, record the seed, and give every thread its own independent stream. `std::normal_distribution` differs between compilers, so write your own transform for portability.
- Quasi-Monte Carlo can approach $1/N$ convergence; the Brownian bridge keeps the effective dimension low, and randomisation restores an error estimate.
- Store only what the payoff needs, and use step-major layouts for SIMD and GPUs.
- Floating-point addition isn't associative: combine parallel results in a fixed order for reproducibility.
- Greeks: bump with common random numbers, pathwise derivatives, likelihood ratios for discontinuous payoffs, or AAD.
:::

:::quiz
Q: Why should each thread in a parallel Monte Carlo engine use its own random stream?
+ Shared or identical seeds make threads produce correlated (or identical) paths, which silently biases the error estimate
- Random number generators are not thread-safe to read
- It makes the code compile faster
- Each thread needs a different distribution
H: If two threads start their generators from the same seed, what do their \"random\" paths look like? And what does that do to an error estimate that assumes independent paths?
E: Use jump-ahead, counter-based generators or hashed seeds so streams are independent.

Q: Why can the same seed give different prices on different compilers?
+ `std::normal_distribution`'s algorithm is implementation-defined, so standard libraries transform the same uniforms differently
- Seeds are random by design
- The Mersenne Twister differs between compilers
- Floating point is not deterministic on one machine
H: The uniform generator (such as the Mersenne Twister) is fully specified by the standard. Is the step that turns uniforms into normals specified too?
E: For portable reproducibility, implement the normal transform yourself.

Q: What does the Brownian bridge construction do for quasi-Monte Carlo?
+ It assigns the most important variation (the terminal value, then midpoints) to the first, best-distributed coordinates
- It removes the need for random numbers
- It makes paths continuous
- It reduces memory use
H: Quasi-random sequences are most even in their first few coordinates. A Brownian bridge decides which part of the path each coordinate controls. Which parts matter most for a price?
E: QMC's advantage depends on the low effective dimension this creates.

Q: When bumping spot to estimate delta by simulation, why reuse the same random numbers for both bumped prices?
+ Common random numbers make the two prices' noise cancel in the difference
- It is required for the result to be unbiased
- It halves the run time
- Fresh numbers would make delta negative
H: Delta is a small difference of two noisy prices. If both share the same random numbers, what happens to the noise when you subtract them?
E: With independent noise, the variance of the difference explodes as the bump shrinks.

Q: Which Greek estimation method handles digital options, whose payoff is discontinuous?
+ The likelihood-ratio method
- The pathwise method
- Bumping with tiny steps and fresh random numbers
- None: digitals have no delta
H: The pathwise method differentiates the payoff, but a digital's payoff is a step whose slope is zero almost everywhere. Which method differentiates the probability density instead?
E: The pathwise derivative of a step function is zero almost everywhere; the likelihood ratio differentiates the density instead.
:::
