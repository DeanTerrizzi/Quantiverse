---
id: tree-engines
title: Tree Engines in Practice
summary: From backward induction to production lattice code — O(n) memory, convergence oscillations and how to fix them, American exercise, trinomial trees and Hull–White trees for rates.
minutes: 36
xp: 85
tags: binomial trees, trinomial trees, american options, hull-white, c++
added: 0.3.0
requires: binomial-model, cpp-modern-essentials
---

[The Binomial Model](#/lesson/binomial-model) showed why backward induction prices options: start from the payoffs at expiry and work back one step at a time, discounting risk-neutral averages. Trees remain workhorses in production for products with early exercise (American and **Bermudan** options, which can be exercised on a set of dates), **callable bonds** (which the issuer may repay early) and **convertibles** (bonds that can be swapped for shares). They're simple, robust and easy to debug.

This lesson is about building one well: using little memory, converging smoothly, handling early exercise, and extending trees to interest rates.

## Backward induction in O(n) memory

In a **recombining** tree, up-then-down reaches the same price as down-then-up, so step $i$ has only $i + 1$ nodes. An $n$-step tree has $(n+1)(n+2)/2$ nodes in total: over 500,000 for $n = 1{,}000$. But you never need more than one time slice at once. Keep a single array of $n + 1$ option values and overwrite it as you step back:

```cpp
std::vector<double> v(n + 1);
for (int j = 0; j <= n; ++j) v[j] = payoff(S * std::pow(u, 2 * j - n));    // terminal slice
for (int i = n - 1; i >= 0; --i)
    for (int j = 0; j <= i; ++j)
        v[j] = disc * (p * v[j + 1] + (1 - p) * v[j]);                      // overwrite in place
return v[0];
```

Node $j$ at step $i$ is reached by $j$ up-moves and $i - j$ down-moves, so its stock price is $S u^j d^{i-j}$; with $d = 1/u$ that's $S u^{2j - i}$. Overwriting in place is safe because each new `v[j]` needs only `v[j]` and `v[j + 1]` from the later step, and as `j` counts upwards, `v[j + 1]` hasn't been overwritten yet.

Precompute $u$, $d$, $p$ and the one-step discount factor outside the loops, and update node prices by multiplying ($S_{j+1} = S_j u^2$) instead of calling `pow` at every node, which is far slower.

## Convergence and its wobble

**CRR** trees (Cox, Ross and Rubinstein's choice of $u$, $d$ and $p$) converge to the Black–Scholes price with an error that shrinks like $1/n$, but **not smoothly**. The error swings between odd and even $n$, depending on where the strike falls between the terminal nodes.

For example, for the at-the-money call from *The Black–Scholes Formula* (exact price \$10.4506), CRR gives \$10.4306 with 100 steps but \$10.4680 with 101, and \$10.4406 with 200 but \$10.4593 with 201. Adding steps doesn't steadily improve the answer, so a naive convergence test can mislead you. Standard fixes:

- **Average** the prices for $n$ and $n + 1$ steps. Here, averaging 100 and 101 steps gives \$10.4493, much closer than either.
- **Black–Scholes smoothing** (the BBS method): replace the last step with the exact Black–Scholes value, which removes the payoff's kink from the grid.
- **Leisen–Reimer** trees choose $u$, $d$ and $p$ so that the strike sits at a node. Convergence becomes smooth and much faster: about 100 steps match 2,000 CRR steps.
- **Richardson extrapolation** combines two smooth estimates to cancel the leading error term ([Verifying Numerical Code](#/lesson/numerical-verification)).

## American exercise and Greeks from the tree

At each node, take the larger of holding on and exercising:

$$V_{i,j} = \max\big(\text{continuation}_{i,j},\ \text{exercise value}_{i,j}\big)$$

:::symbols
**In words:** at every node, the option is worth whichever is more: keeping it alive, or cashing it in now.
$V_{i,j}$ — the option's value at step $i$, node $j$
$\text{continuation}_{i,j}$ — the discounted risk-neutral average of the two values one step later
$\text{exercise value}_{i,j}$ — what exercising pays right now, such as $K - S$ for a put
:::

The nodes where exercise wins trace out the **early-exercise boundary**: the stock price below which an American put should be exercised, at each date. A useful sanity check: without dividends, an American call is never exercised early, so its price must equal the European price.

The tree gives Greeks almost for free, with no extra pricing. Delta comes from the two nodes at step 1, gamma from the three at step 2:

$$\Delta \approx \frac{V_{1,1} - V_{1,0}}{S_{1,1} - S_{1,0}}, \qquad \Gamma \approx \frac{\frac{V_{2,2} - V_{2,1}}{S_{2,2} - S_{2,1}} - \frac{V_{2,1} - V_{2,0}}{S_{2,1} - S_{2,0}}}{\tfrac12\left(S_{2,2} - S_{2,0}\right)}$$

:::symbols
**In words:** delta is the slope of the option value between the two nodes after one step; gamma is how much that slope changes across the three nodes after two steps.
$S_{i,j}, V_{i,j}$ — the stock price and option value at step $i$, node $j$
:::

Theta comes from comparing the middle node at step 2, which has the same stock price as today in a CRR tree, with the root: $\Theta \approx (V_{2,1} - V_{0,0})/(2\Delta t)$.

## Trinomial trees

In a **trinomial** tree, each node branches up, middle and down. The extra branch makes trinomial trees more flexible: they can match a mean-reverting drift, keep nodes away from barriers, and are equivalent to an explicit finite-difference scheme for the pricing PDE ([Finite-Difference Methods](#/lesson/finite-differences)). As with explicit schemes, the three probabilities must stay between 0 and 1, which limits how the step sizes can be chosen.

## Trees for interest rates: Hull–White

Bermudan swaptions (options to enter an interest-rate swap on any of several dates) and callable bonds are priced on trees for the **short rate**, the interest rate for borrowing over the next instant. The Hull–White model makes the short rate **mean-reverting**: pulled towards a target level at speed $a$, like the OU process in *AR, MA & ARMA Models*. Its tree is built in two stages:

1. **Shape.** Build a trinomial tree for a mean-reverting variable $x$ with spacing $\Delta x = \sigma\sqrt{3\Delta t}$. Far from the centre, mean reversion would push branching probabilities negative, so the tree switches there to branches that point back towards the centre. That caps the tree's width at about $j_{\max} \approx 0.184/(a\Delta t)$ nodes either side.
2. **Fit.** Shift each time level by an amount $\alpha_i$ so that the tree exactly reprices today's discount curve. Roll **Arrow–Debreu prices**, the value today of \$1 paid only if a particular node is reached, forward one level at a time, and solve for each $\alpha_i$ in closed form.

The result reprices every zero-coupon bond exactly and has realistic mean-reverting dynamics. Exotic rate products are then valued by backward induction on the same tree. [Short-Rate Models](#/lesson/short-rate-models) covers the model itself.

:::reveal Going deeper: the fitting formula and better trees
- **Hull–White fitting.** With Arrow–Debreu prices $Q_{m,j}$ at level $m$, spacing $\Delta x$, and today's zero-coupon bond price $P(0, t_{m+1})$, each shift is
  $$\alpha_m = \frac{1}{\Delta t}\ln\frac{\sum_j Q_{m,j}\,e^{-j\Delta x\,\Delta t}}{P(0, t_{m+1})}$$
  and the next level's Arrow–Debreu prices follow by discounting each node's prices along its branches.
- **Leisen–Reimer's trick.** They choose the up-probability with a "Peizer–Pratt inversion", an accurate approximation that turns the normal probabilities $N(d_1)$ and $N(d_2)$ into binomial ones. With an odd number of steps, the European error falls like $1/n^2$ instead of $1/n$.
- **Adaptive meshes.** For barriers and discrete dividends, place nodes exactly on the barrier or the dividend date, or add finer branches near the trouble spot, rather than refining the whole tree.
:::

Now build a CRR engine for European and American calls and puts, in one vector.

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

:::callout key Key takeaways
- Backward induction needs only one time slice: a single array of $n + 1$ values, overwritten in place.
- CRR prices converge like $1/n$ but oscillate between odd and even $n$; average neighbouring $n$, smooth the last step, use Leisen–Reimer, or extrapolate.
- American exercise takes the maximum of continuation and exercise value at each node; an American call without dividends must equal the European one.
- Delta, gamma and theta come straight from the first few steps of the tree.
- Trinomial trees handle mean reversion; Hull–White trees fit today's discount curve exactly and price Bermudan and callable rate products.
:::

:::quiz
Q: How much memory does backward induction on an $n$-step recombining tree need?
+ $O(n)$: one array overwritten slice by slice
- $O(n^2)$: every node stored
- $O(2^n)$: every path stored
- $O(1)$
H: Backward induction only needs the next time slice to compute the current one. How many values must you keep at once?
E: Only the current time slice is needed to compute the previous one.

Q: Why do CRR tree prices oscillate as $n$ increases?
+ The position of the strike relative to the terminal nodes changes between odd and even $n$
- Floating-point rounding errors
- The risk-neutral probability exceeds 1
- Trees do not converge
H: As $n$ changes, the terminal nodes move. Where does the strike land relative to the nearest nodes when $n$ is odd versus even?
E: Averaging $n$ and $n+1$, BBS smoothing or Leisen–Reimer trees fix it.

Q: Without dividends, how should an American call's tree price compare with the European call's?
+ They should be equal: early exercise of a call on a non-dividend stock is never optimal
- The American call should be worth more
- The American call should be worth less
- It depends on the number of steps
H: Without dividends, exercising a call early gives up its time value and pays the strike sooner, for no benefit. Is the right to exercise early worth anything then?
E: This makes a cheap and useful regression test.

Q: In a Hull–White trinomial tree, what is each level shifted by $\alpha_i$ to achieve?
+ An exact fit to today's discount curve
- Positive branching probabilities
- A match to the volatility smile
- Faster convergence
H: Hull–White has a time-dependent drift chosen to match one market object exactly. Which object must every short-rate model reproduce before pricing anything else?
E: Arrow–Debreu prices rolled forward give each $\alpha_i$ in closed form.

Q: How can a tree provide delta without an extra pricing?
+ From the option values at the two nodes after the first step
- It cannot; you must bump and reprice
- From the terminal payoff only
- From the risk-neutral probability
H: Delta is the change in option value over the change in stock price. After one step, the tree already has two nodes with different stock prices and known option values.
E: $\Delta \approx (V_{1,1} - V_{1,0})/(S_{1,1} - S_{1,0})$, and gamma similarly from step 2.
:::
