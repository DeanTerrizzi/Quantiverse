---
id: numerical-verification
title: Verifying Numerical Code
summary: Floating point, cancellation and compensated summation; the step-size trade-off in finite-difference Greeks; and convergence-order tests that catch bugs no unit test will.
minutes: 28
xp: 90
tags: floating point, numerical analysis, convergence, testing, greeks
added: 0.3.0
---

Numerical code fails differently from ordinary code. It rarely crashes. It returns a number that is *slightly* wrong, or right for most inputs and badly wrong for a few. Unit tests on a handful of known values catch only the clumsiest bugs. This lesson covers the tools quant developers use to know their numbers are right.

## Floating point in one page

A `double` has a 53-bit significand: about 16 significant decimal digits, with **machine epsilon** $\varepsilon = 2^{-52} \approx 2.2 \times 10^{-16}$. Three consequences matter every day:

1. **Addition is not associative.** $(a + b) + c$ and $a + (b + c)$ can differ, so a parallel sum gives a slightly different answer from a serial one.
2. **Catastrophic cancellation.** Subtracting nearly equal numbers wipes out significant digits. $1 - \cos x$ for $x = 10^{-8}$ computes as 0; the identity $2\sin^2(x/2)$ gives the right answer. Use `log1p`, `expm1` and stable formulas where they exist.
3. **Equality is the wrong test.** Compare with a combined tolerance: $|a - b| \le \text{atol} + \text{rtol}\cdot|b|$.

## Summing many numbers

Naively adding $n$ terms accumulates rounding error roughly proportional to $n\varepsilon$. Small terms added to a large running total can vanish entirely: $1 + 10^{-16}$ is exactly $1$ in double precision. **Kahan (compensated) summation** carries the lost low-order bits in a correction variable, giving an error almost independent of $n$:

```text
sum = 0; c = 0
for x in values:
    y = x - c
    t = sum + y
    c = (t - sum) - y      # what got rounded away
    sum = t
```

Pairwise summation (NumPy's default) is another cheap fix, and Python's built-in `sum()` has used compensated (Neumaier) summation for floats since version 3.12. Long Monte Carlo accumulations and P&L aggregation across millions of trades are where this matters.

## Finite-difference Greeks: picking the step

A bumped derivative carries two errors that pull in opposite directions:

- **Truncation error** shrinks as the bump $h$ shrinks: $O(h)$ for a one-sided difference, $O(h^2)$ for a central difference.
- **Rounding error** *grows* as $h$ shrinks: the price difference cancels catastrophically, giving roughly $\varepsilon\,|V|/h$.

Plotted against $h$, the total error is U-shaped. The optimum, relative to the size of the input, is about:

| Estimate | Truncation | Best relative step | Best accuracy |
|---|---|---|---|
| Forward difference (delta) | $O(h)$ | $\sqrt\varepsilon \approx 10^{-8}$ | about 8 digits |
| Central difference (delta) | $O(h^2)$ | $\varepsilon^{1/3} \approx 6\times10^{-6}$ | about 10–11 digits |
| Second difference (gamma) | $O(h^2)$ | $\varepsilon^{1/4} \approx 10^{-4}$ | about 8 digits |

A Monte Carlo price adds noise far above $\varepsilon$, so the optimal bump is much larger, and **common random numbers** are essential ([Building a Monte Carlo Engine](#/lesson/monte-carlo-engine)). AD sidesteps the trade-off entirely ([Generic Programming & AD](#/lesson/generic-numerics)).

## Convergence-order tests

The strongest single test of a numerical method: **does the error shrink at the rate theory predicts?** Compute prices at grid sizes $n, 2n, 4n, \ldots$, measure the errors against a reference (or against each other), and fit the slope on a log–log plot:
$$\text{error}(n) \approx C\,n^{-p} \quad\Longrightarrow\quad \log\text{error} = \log C - p\log n.$$

| Method | Expected order $p$ |
|---|---|
| CRR tree | 1 (with odd/even wobble) |
| Crank–Nicolson PDE (smooth payoff) | 2 in both time and space |
| Monte Carlo | ½ |
| Quasi-Monte Carlo (smooth integrand) | close to 1 |

If Crank–Nicolson converges at order 1, you have a bug, or a non-smooth payoff that needs **Rannacher smoothing**: a few fully implicit steps at the start to damp the spurious oscillations near the strike ([Finite Differences](#/lesson/finite-differences)).

Once you know $p$, **Richardson extrapolation** cancels the leading error term for free:
$$V^* \approx \frac{2^p\,V(2n) - V(n)}{2^p - 1}.$$

## Statistical tests for random algorithms

For a Monte Carlo engine, the right assertion is not "price equals 10.4506" but "the price is within a few standard errors of 10.4506". Run many seeds and check that the z-scores $(\hat V - V)/\text{SE}$ look standard normal. Too many large z-scores means a bias; too few means the standard error is overestimated.

## A verification checklist

1. **Analytic benchmarks** wherever they exist, and limiting cases (σ → 0, T → 0, deep ITM/OTM).
2. **Identities**: put–call parity, monotonicity, convexity in strike.
3. **Convergence order** matches theory.
4. **Cross-method agreement**: tree, PDE and Monte Carlo agree within their error bars.
5. **Greeks** checked against bumped prices at a sensible step.
6. **Reproducibility**: the same inputs and seeds give the same bits.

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

:::quiz
Q: Roughly how many significant decimal digits does a `double` carry?
= 16 ~ 1
E: 53 bits of significand give about 15.95 decimal digits; machine epsilon is about $2.2\times10^{-16}$.

Q: For a central-difference delta of a smooth, noise-free pricer, what relative bump size minimises the total error?
+ About $\varepsilon^{1/3} \approx 10^{-5}$
- As small as possible, e.g. $10^{-15}$
- About 1%
- About $\varepsilon \approx 10^{-16}$
E: Truncation error ($h^2$) and rounding error ($\varepsilon/h$) balance at $h \sim \varepsilon^{1/3}$.

Q: Errors of a pricer at $n = 100, 200, 400$ are 0.08, 0.02, 0.005. What is the convergence order?
= 2
E: Each doubling of $n$ divides the error by 4 = $2^2$.

Q: A method has order $p = 1$. Prices at $n$ and $2n$ steps are 10.20 and 10.10. What is the Richardson-extrapolated price?
= 10.00
E: $(2^1 \times 10.10 - 10.20)/(2^1 - 1) = 10.00$.

Q: Your Crank–Nicolson pricer for a vanilla call converges at order 1 instead of 2, and its gamma wiggles near the strike. What is the likely cause?
+ The non-smooth payoff excites oscillations: add Rannacher smoothing (a few implicit steps first)
- The grid is too fine
- Floating-point summation error
- Crank–Nicolson is only first order
E: The kink in the payoff makes CN oscillate; a few implicit steps damp it.

Q: A Monte Carlo test should assert that…
+ The estimate is within a few standard errors of the reference value
- The estimate equals the reference exactly
- The standard error is zero
- The estimate changes on every run
E: Random algorithms need statistical assertions with reproducible seeds.
:::
