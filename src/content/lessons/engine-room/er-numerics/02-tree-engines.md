---
id: tree-engines
title: Tree Engines in Practice
summary: From backward induction to production lattice code — O(n) memory, convergence oscillations and how to fix them, American exercise, trinomial trees and Hull–White trees for rates.
minutes: 26
xp: 85
tags: binomial trees, trinomial trees, american options, hull-white, c++
added: 0.3.0
---

[The Binomial Model](#/lesson/binomial-model) showed why backward induction prices options. Trees remain workhorses in production, for American and Bermudan exercise, callable bonds and convertibles, because they are simple, robust and easy to debug. This lesson is about building one well.

## Backward induction in O(n) memory

A recombining tree with $n$ steps has $(n+1)(n+2)/2$ nodes, but you never need more than one time slice at once. Keep a single array of $n + 1$ option values and overwrite it as you step back:

```cpp
std::vector<double> v(n + 1);
for (int j = 0; j <= n; ++j) v[j] = payoff(S * std::pow(u, 2 * j - n));    // terminal slice
for (int i = n - 1; i >= 0; --i)
    for (int j = 0; j <= i; ++j)
        v[j] = disc * (p * v[j + 1] + (1 - p) * v[j]);                      // overwrite in place
return v[0];
```

Precompute $u$, $d$, $p$ and the one-step discount factor outside the loops, and update node prices multiplicatively ($S_{j+1} = S_j u^2$) instead of calling `pow` at every node.

## Convergence and its wobble

CRR prices converge to Black–Scholes like $O(1/n)$, but **not smoothly**. The error oscillates between odd and even $n$, depending on where the strike falls between terminal nodes. A naive convergence test can mislead you. Standard fixes:

- **Average** the prices for $n$ and $n + 1$ steps.
- **Black–Scholes smoothing** (the BBS method): replace the last step with the analytic Black–Scholes value, which removes the payoff's kink from the grid.
- **Leisen–Reimer** trees choose $u$, $d$ and $p$ so the strike sits at a node. Convergence becomes smooth and second-order: about 100 steps match 2,000 CRR steps.
- **Richardson extrapolation** combines two smooth estimates to cancel the leading error term ([Verifying Numerical Code](#/lesson/numerical-verification)).

## American exercise and Greeks from the tree

At each node, take the larger of holding and exercising:
$$V_{i,j} = \max\big(\text{continuation}_{i,j},\ \text{exercise value}_{i,j}\big).$$
The nodes where exercise wins trace out the **early-exercise boundary**. A useful sanity check: without dividends, an American call is never exercised early, so its price must equal the European price.

The tree gives Greeks almost for free. Delta comes from the two nodes at step 1, gamma from the three at step 2, and theta from comparing the middle node at step 2 with the root. No extra pricing is needed.

## Trinomial trees

Each node branches up, middle and down. The extra degree of freedom makes trinomial trees more flexible: they can match a mean-reverting drift, keep nodes away from barriers, and are equivalent to an explicit finite-difference scheme. As with explicit schemes, the probabilities must stay between 0 and 1, which constrains the step sizes.

## Trees for interest rates: Hull–White

Bermudan swaptions and callable bonds are priced on short-rate trees. The Hull–White tree is built in two stages:

1. **Shape.** Build a trinomial tree for a mean-reverting variable $x$ with spacing $\Delta x = \sigma\sqrt{3\Delta t}$. Where mean reversion would push branching probabilities negative, switch to up-skewed or down-skewed branching. That caps the tree's width at about $j_{\max} \approx 0.184/(a\Delta t)$ nodes either side.
2. **Fit.** Shift each time level by $\alpha_i$ so the tree exactly reprices today's discount curve. Roll **Arrow–Debreu prices** (the value today of \$1 paid at each node) forward one level at a time and solve for each $\alpha_i$ in closed form.

The result reprices every zero-coupon bond exactly and has realistic mean-reverting dynamics. Exotic rate products are then valued by backward induction on the same tree.

:::exercise
id: cpp-crr-american
title: An American option engine
lang: cpp
--- prompt
Implement `crr_price` for a Cox–Ross–Rubinstein tree with `n` steps: $u = e^{\sigma\sqrt{\Delta t}}$, $d = 1/u$, $p = (e^{r\Delta t} - d)/(u - d)$. Use a **single** vector of `n + 1` values (O(n) memory). Support calls and puts, European and American exercise.
--- starter
#include <algorithm>
#include <cmath>
#include <vector>

double crr_price(double S, double K, double T, double r, double sigma, int n, bool american, bool call) {
    // terminal payoffs, then backward induction in one vector
    return 0.0;
}
--- solution
#include <algorithm>
#include <cmath>
#include <vector>

double crr_price(double S, double K, double T, double r, double sigma, int n, bool american, bool call) {
    const double dt = T / n;
    const double u = std::exp(sigma * std::sqrt(dt));
    const double d = 1.0 / u;
    const double p = (std::exp(r * dt) - d) / (u - d);
    const double disc = std::exp(-r * dt);
    auto exercise = [&](double s) { return call ? std::max(s - K, 0.0) : std::max(K - s, 0.0); };

    std::vector<double> v(n + 1);
    double s = S * std::pow(d, n);                      // lowest terminal node
    for (int j = 0; j <= n; ++j, s *= u * u) v[j] = exercise(s);
    for (int i = n - 1; i >= 0; --i) {
        double si = S * std::pow(d, i);                 // lowest node at step i
        for (int j = 0; j <= i; ++j, si *= u * u) {
            const double cont = disc * (p * v[j + 1] + (1 - p) * v[j]);
            v[j] = american ? std::max(cont, exercise(si)) : cont;
        }
    }
    return v[0];
}
--- tests
    QV_CLOSE(crr_price(100, 100, 1, 0.05, 0.2, 1000, true, false), 6.0896, 2e-3, "the American put should be worth about 6.0896");
    QV_CLOSE(crr_price(100, 100, 1, 0.05, 0.2, 1000, false, false), 5.5715, 2e-3, "the European put with 1,000 steps should be about 5.5715");
    QV_CLOSE(crr_price(100, 110, 0.5, 0.03, 0.3, 1000, true, false), 13.8741, 2e-3, "an in-the-money American put should be about 13.8741");
    QV_CLOSE(crr_price(100, 100, 1, 0.05, 0.2, 500, true, true), crr_price(100, 100, 1, 0.05, 0.2, 500, false, true), 1e-9, "without dividends an American call equals the European call");
    QV_CHECK(crr_price(80, 100, 1, 0.05, 0.2, 400, true, false) >= 20.0, "an American put is worth at least its exercise value");
--- hint
Fill `v[j]` with the payoff at $S d^{n-j} u^j$, then for `i = n-1 … 0` overwrite `v[j] = disc*(p*v[j+1] + (1-p)*v[j])`, taking the max with the exercise value at $S d^{i-j} u^j$ when American.
:::

:::quiz
Q: How much memory does backward induction on an $n$-step recombining tree need?
+ $O(n)$: one array overwritten slice by slice
- $O(n^2)$: every node stored
- $O(2^n)$: every path stored
- $O(1)$
E: Only the current time slice is needed to compute the previous one.

Q: Why do CRR tree prices oscillate as $n$ increases?
+ The position of the strike relative to the terminal nodes changes between odd and even $n$
- Floating-point rounding errors
- The risk-neutral probability exceeds 1
- Trees do not converge
E: Averaging $n$ and $n+1$, BBS smoothing or Leisen–Reimer trees fix it.

Q: Without dividends, how should an American call's tree price compare with the European call's?
+ They should be equal: early exercise of a call on a non-dividend stock is never optimal
- The American call should be worth more
- The American call should be worth less
- It depends on the number of steps
E: This makes a cheap and useful regression test.

Q: In a Hull–White trinomial tree, what is each level shifted by $\alpha_i$ to achieve?
+ An exact fit to today's discount curve
- Positive branching probabilities
- A match to the volatility smile
- Faster convergence
E: Arrow–Debreu prices rolled forward give each $\alpha_i$ in closed form.

Q: How can a tree provide delta without an extra pricing?
+ From the option values at the two nodes after the first step
- It cannot; you must bump and reprice
- From the terminal payoff only
- From the risk-neutral probability
E: $\Delta \approx (V_{1,1} - V_{1,0})/(S_{1,1} - S_{1,0})$, and gamma similarly from step 2.
:::
