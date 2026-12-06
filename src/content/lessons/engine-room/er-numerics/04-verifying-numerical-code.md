---
id: numerical-verification
title: Verifying Numerical Code
summary: Floating point, cancellation and compensated summation; the step-size trade-off in finite-difference Greeks; and convergence-order tests that catch bugs no unit test will.
minutes: 38
xp: 90
tags: floating point, numerical analysis, convergence, testing, greeks
added: 0.3.0
requires: monte-carlo-engine, tree-engines
---

Numerical code fails differently from ordinary code. It rarely crashes. Instead it returns a number that's *slightly* wrong, or right for most inputs and badly wrong for a few. Unit tests that check a handful of known values catch only the clumsiest bugs.

This lesson covers the tools quant developers use to know their numbers are right: how computer arithmetic loses accuracy, how to choose the bump size for a finite-difference Greek, and the convergence tests that catch bugs nothing else will.

## Floating point in one page

A `double` stores a number like scientific notation in binary: a sign, an exponent, and a 53-bit **significand** holding the digits. That's about 16 significant decimal digits. The gap between 1 and the next number a double can represent is called **machine epsilon**, $\varepsilon = 2^{-52} \approx 2.2 \times 10^{-16}$. Most decimal fractions can't be stored exactly, which is why `0.1 + 0.2` prints as `0.30000000000000004`. Three consequences matter every day:

1. **Addition is not associative.** $(a + b) + c$ and $a + (b + c)$ can differ, so a parallel sum gives a slightly different answer from a serial one.
2. **Catastrophic cancellation.** Subtracting nearly equal numbers wipes out significant digits, leaving mostly rounding noise. $1 - \cos x$ for $x = 10^{-8}$ computes as exactly 0, because $\cos x$ rounds to 1; the identity $2\sin^2(x/2)$ gives the right answer, $5 \times 10^{-17}$. Use `log1p(x)` for $\ln(1 + x)$, `expm1(x)` for $e^x - 1$, and other stable formulas where they exist.
3. **Equality is the wrong test.** Compare with a combined tolerance:

   $$|a - b| \le \text{atol} + \text{rtol}\cdot|b|$$

:::symbols
**In words:** two numbers count as equal if their gap is below a small fixed amount plus a small fraction of their size.
$\text{atol}$ — the absolute tolerance, which matters for numbers near zero
$\text{rtol}$ — the relative tolerance, which matters for large numbers
:::

## Summing many numbers

Naively adding $n$ numbers accumulates rounding error roughly in proportion to $n\varepsilon$. Small terms added to a large running total can vanish entirely: $1 + 10^{-16}$ is exactly $1$ in double precision. **Kahan (compensated) summation** keeps track of the low-order bits lost at each step in a correction variable, giving an error almost independent of $n$:

```text
sum = 0; c = 0
for x in values:
    y = x - c
    t = sum + y
    c = (t - sum) - y      # what got rounded away
    sum = t
```

Line by line: subtract the error carried from the last step; add to the total; then work out exactly what the addition rounded away, `(t - sum) - y`, which would be zero in exact arithmetic, and carry it into the next step.

**Pairwise summation**, which adds numbers in a tree of pairs so the error grows only like $\log n$, is another cheap fix and NumPy's default. Python's built-in `sum()` has used compensated (Neumaier) summation for floats since version 3.12. Long Monte Carlo accumulations and P&L aggregation across millions of trades are where this matters.

## Finite-difference Greeks: picking the step

A bumped derivative approximates the slope from prices at nearby points. The **forward** and **central** differences for delta are

$$\begin{aligned} \Delta_{\text{fwd}} &\approx \frac{V(S + h) - V(S)}{h}, \\[4pt] \Delta_{\text{central}} &\approx \frac{V(S + h) - V(S - h)}{2h} \end{aligned}$$

:::symbols
**In words:** bump the input by $h$ and divide the price change by the bump; the central version bumps both ways, which cancels more of the error.
$h$ — the bump size
$V(S)$ — the price at spot $S$
:::

Each carries two errors that pull in opposite directions:

- **Truncation error** shrinks as the bump $h$ shrinks: in proportion to $h$ for the forward difference, and to $h^2$ for the central difference, because a curve isn't a straight line.
- **Rounding error** *grows* as $h$ shrinks: the two prices are nearly equal, their difference cancels catastrophically, and the result is roughly $\varepsilon\,|V|/h$.

Plotted against $h$, the total error is U-shaped. For the central difference, minimising $Ch^2 + \varepsilon|V|/h$ puts the best $h$ around $\varepsilon^{1/3}$ times the size of the input. The optimum, relative to the size of the input, is about:

| Estimate | Truncation | Best relative step | Best accuracy |
|---|---|---|---|
| Forward difference (delta) | $O(h)$ | $\sqrt\varepsilon \approx 10^{-8}$ | about 8 digits |
| Central difference (delta) | $O(h^2)$ | $\varepsilon^{1/3} \approx 6\times10^{-6}$ | about 10–11 digits |
| Second difference (gamma) | $O(h^2)$ | $\varepsilon^{1/4} \approx 10^{-4}$ | about 8 digits |

For example, for a stock at \$100, the best central-difference bump is around $100 \times 6 \times 10^{-6} \approx 0.0006$ dollars. That's much smaller than the common "1% bump" of \$1, but nowhere near as small as the computer allows.

A Monte Carlo price adds noise far above $\varepsilon$, so its best bump is much larger, and **common random numbers** are essential ([Building a Monte Carlo Engine](#/lesson/monte-carlo-engine)). Automatic differentiation sidesteps the trade-off entirely ([Generic Programming & Automatic Differentiation](#/lesson/generic-numerics)).

## Convergence-order tests

The strongest single test of a numerical method: **does the error shrink at the rate theory predicts?** Compute prices at grid sizes $n, 2n, 4n, \ldots$, measure the errors against a reference, and fit the slope on a log–log plot:

$$\text{error}(n) \approx C\,n^{-p} \quad\Longrightarrow\quad \log\text{error} = \log C - p\log n$$

:::symbols
**In words:** if the error shrinks like a power of $n$, its logarithm falls on a straight line against $\log n$, with slope $-p$.
$n$ — the number of steps, grid points or paths
$p$ — the **order of convergence**: doubling $n$ divides the error by $2^p$
$C$ — a constant that depends on the problem
:::

For example, if the errors at $n = 100, 200, 400$ are 0.06, 0.03 and 0.015, each doubling halves the error, so $p = 1$. Without an exact reference, use three successive prices: $p \approx \log_2\frac{V(n) - V(2n)}{V(2n) - V(4n)}$.

| Method | Expected order $p$ |
|---|---|
| CRR binomial tree | 1 (with odd/even wobble) |
| Crank–Nicolson PDE (smooth payoff) | 2 in both time and space |
| Monte Carlo | ½ |
| Quasi-Monte Carlo (smooth integrand) | close to 1 |

Crank–Nicolson is the standard way to solve the Black–Scholes PDE on a grid, covered in [Finite-Difference Methods](#/lesson/finite-differences). If it converges at order 1, you have a bug, or a non-smooth payoff that needs **Rannacher smoothing**: a few fully implicit time steps at the start (a more heavily damped scheme) to smooth out the spurious oscillations that the kink at the strike creates.

Once you know $p$, **Richardson extrapolation** cancels the leading error term for free:

$$V^* \approx \frac{2^p\,V(2n) - V(n)}{2^p - 1}$$

:::symbols
**In words:** combine a coarse and a fine answer so that their leading errors cancel.
$V(n), V(2n)$ — the prices with $n$ and $2n$ steps
$V^*$ — the extrapolated, more accurate price
:::

For example, for a method of order 2 with prices 5.12 at $n$ steps and 5.03 at $2n$, the extrapolated price is $(4 \times 5.03 - 5.12)/3 = 5.00$.

## Statistical tests for random algorithms

For a Monte Carlo engine, the right assertion isn't "price equals 10.4506" but "the price is within a few standard errors of 10.4506". Run many seeds, and for each one compute the **z-score** $(\hat V - V)/\text{SE}$: the miss between the estimate $\hat V$ and the reference $V$, measured in standard errors. If the engine is right, the z-scores look standard normal: about 95% within ±2, and only about 1 in 370 beyond ±3. Too many large z-scores means a bias; too few means the standard error is overestimated.

## A verification checklist

1. **Analytic benchmarks** wherever they exist, and limiting cases (σ → 0, T → 0, deep in and out of the money).
2. **Identities**: put–call parity, monotonicity, convexity in strike.
3. **Convergence order** matches theory.
4. **Cross-method agreement**: tree, PDE and Monte Carlo agree within their error bars.
5. **Greeks** checked against bumped prices at a sensible step.
6. **Reproducibility**: the same inputs and seeds give the same bits.

:::reveal Going deeper: manufactured solutions and compiler traps
- **The method of manufactured solutions.** To test a PDE solver when no exact answer is known, *choose* an answer, say $V(S, t) = S^2 e^{t}$, plug it into the PDE to find what extra source term would make it exact, add that term to the solver, and check that the solver recovers your chosen function at the predicted order.
- **Differential testing.** Implement the same price two independent ways (a tree and a PDE, or C++ and Python) and compare them on thousands of random inputs. Bugs rarely agree.
- **`-ffast-math` breaks careful code.** It lets the compiler reorder arithmetic as if it were exact. It may then simplify Kahan's `c = (t - sum) - y` to zero, silently turning compensated summation back into a naive sum. Keep it out of numerically sensitive code.
- **Fused multiply–add.** Modern processors compute $ab + c$ with a single rounding, which is more accurate but can make results differ between builds and machines that do and don't use it.
:::

Now write three helpers: estimate a convergence order, extrapolate with Richardson, and sum with Kahan's algorithm.

:::exercise
id: numerics-convergence
title: Measure convergence and extrapolate
--- prompt
Write three helpers:

1. `convergence_order(ns, errors)`: fit $\log(\text{error}) = a - p\log n$ by least squares (`np.polyfit`) and return $p$.
2. `richardson(v_n, v_2n, p)`: return $(2^p v_{2n} - v_n)/(2^p - 1)$.
3. `kahan_sum(values)`: compensated summation, using the algorithm above.
--- starter
import numpy as np

def convergence_order(ns, errors):
    pass

def richardson(v_n, v_2n, p):
    pass

def kahan_sum(values):
    pass
--- solution
import numpy as np

def convergence_order(ns, errors):
    slope, _ = np.polyfit(np.log(ns), np.log(np.abs(errors)), 1)
    return -slope

def richardson(v_n, v_2n, p):
    return (2**p * v_2n - v_n) / (2**p - 1)

def kahan_sum(values):
    total, c = 0.0, 0.0
    for x in values:
        y = x - c
        t = total + y
        c = (t - total) - y
        total = t
    return total
--- tests
import numpy as np
ns = np.array([50, 100, 200, 400, 800])
p = convergence_order(ns, 3.0 / ns**2)
assert p is not None, "Return the estimated order"
assert abs(p - 2) < 1e-9, f"errors proportional to 1/n^2 have order 2, got {p}"
assert abs(convergence_order(ns, 0.7 / np.sqrt(ns)) - 0.5) < 1e-9, "Monte-Carlo-like errors have order 1/2"
exact = 5.0
v = lambda n: exact + 2.0 / n
assert abs(richardson(v(100), v(200), 1) - exact) < 1e-12, "Richardson with p = 1 should cancel a 1/n error exactly"
w = lambda n: exact + 2.0 / n**2
assert abs(richardson(w(10), w(20), 2) - exact) < 1e-12, "Richardson with p = 2 should cancel a 1/n^2 error"
assert kahan_sum([0.1] * 10) == 1.0, "Kahan summation of ten 0.1s should be exactly 1.0"
values = [1.0] + [1e-16] * 100_000
naive = 0.0
for x in values:
    naive += x
assert naive == 1.0, "sanity check: a plain loop loses every small term"
assert abs(kahan_sum(values) - (1.0 + 1e-11)) < 1e-15, "Kahan summation should keep the small terms"
--- hint
`np.polyfit(np.log(ns), np.log(errors), 1)` returns `[slope, intercept]`, and the order is minus the slope. For Kahan, keep a running correction `c` and subtract it from each new term.
:::

:::callout key Key takeaways
- A double carries about 16 digits ($\varepsilon \approx 2.2 \times 10^{-16}$); addition isn't associative, nearly equal numbers cancel catastrophically, and equality should be tested with tolerances.
- Kahan or pairwise summation keeps long sums accurate.
- Finite-difference Greeks balance truncation against rounding: the best central-difference bump is about $\varepsilon^{1/3}$ of the input's size.
- Convergence-order tests check that the error falls like $n^{-p}$ with the theoretical $p$; Richardson extrapolation then removes the leading error.
- Test random algorithms statistically, within a few standard errors, with fixed seeds.
:::

:::quiz
Q: Roughly how many significant decimal digits does a `double` carry?
= 16 ~ 1
H: A `double` has 53 binary digits of significand. Each decimal digit takes about 3.32 bits.
E: 53 bits of significand give about 15.95 decimal digits; machine epsilon is about $2.2\times10^{-16}$.

Q: For a central-difference delta of a smooth, noise-free pricer, what relative bump size minimises the total error?
+ About $\varepsilon^{1/3} \approx 10^{-5}$
- As small as possible, e.g. $10^{-15}$
- About 1%
- About $\varepsilon \approx 10^{-16}$
H: Two errors compete: truncation error grows like $h^2$, and round-off error like $\varepsilon/h$. Balancing them gives $h \approx \varepsilon^{1/3}$.
E: Truncation error ($h^2$) and rounding error ($\varepsilon/h$) balance at $h \sim \varepsilon^{1/3}$.

Q: Errors of a pricer at $n = 100, 200, 400$ are 0.08, 0.02, 0.005. What is the convergence order?
= 2
H: If error $\propto n^{-p}$, doubling $n$ divides the error by $2^p$. By what factor does the error shrink each time $n$ doubles here?
E: Each doubling of $n$ divides the error by 4 = $2^2$.

Q: A method has order $p = 1$. Prices at $n$ and $2n$ steps are 10.20 and 10.10. What is the Richardson-extrapolated price?
= 10.00
H: Richardson extrapolation for order $p$: $\dfrac{2^p\,V_{2n} - V_n}{2^p - 1}$. Here $p = 1$.
E: $(2^1 \times 10.10 - 10.20)/(2^1 - 1) = 10.00$.

Q: Your Crank–Nicolson pricer for a vanilla call converges at order 1 instead of 2, and its gamma wiggles near the strike. What is the likely cause?
+ The non-smooth payoff excites oscillations: add Rannacher smoothing (a few implicit steps first)
- The grid is too fine
- Floating-point summation error
- Crank–Nicolson is only first order
H: A call's payoff has a sharp kink at the strike. Crank–Nicolson doesn't damp the high-frequency wiggles that a kink creates. What fixes that early in the time-stepping?
E: The kink in the payoff makes CN oscillate; a few implicit steps damp it.

Q: A Monte Carlo test should assert that…
+ The estimate is within a few standard errors of the reference value
- The estimate equals the reference exactly
- The standard error is zero
- The estimate changes on every run
H: A Monte Carlo answer is random. It won't match exactly, but how far from the right answer should a correct estimate typically be?
E: Random algorithms need statistical assertions with reproducible seeds.
:::
