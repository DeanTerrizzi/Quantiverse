---
id: optimization
title: Optimization & Lagrange Multipliers
summary: Finding the best decision under constraints — the minimum-variance portfolio, convexity and gradient descent.
minutes: 18
xp: 55
tags: math, optimization, portfolios
---

Quant finance is full of "best" questions: the portfolio with the least risk, the hedge that minimises error, the parameters that best fit the data. **Optimization** answers them.

## Unconstrained optimization

For a smooth function $f(x)$ of several variables, an interior minimum satisfies the **first-order condition** $\nabla f(x) = 0$. Whether it's a minimum, maximum or saddle depends on the Hessian (matrix of second derivatives):

- positive definite Hessian → local **minimum**;
- negative definite → local **maximum**.

## Convexity: when local means global

A function is **convex** if the line between any two points on its graph lies above it. For convex functions, every local minimum is a global minimum — no traps. Portfolio variance $w^\top\Sigma w$ is convex, which is why mean–variance optimization is well behaved, and why practitioners love reformulating problems as convex programs.

## Constraints and Lagrange multipliers

To minimise $f(x)$ subject to $g(x) = c$, form the **Lagrangian**
$$\mathcal{L}(x, \lambda) = f(x) - \lambda\,(g(x) - c)$$
and set all its partial derivatives to zero. The multiplier $\lambda$ measures how much the optimum improves if the constraint is relaxed — its **shadow price**.

:::callout example Worked example: the minimum-variance portfolio
Minimise portfolio variance $w^\top \Sigma w$ subject to fully investing, $\mathbf{1}^\top w = 1$:
$$\mathcal{L} = w^\top\Sigma w - \lambda(\mathbf{1}^\top w - 1) \quad\Rightarrow\quad 2\Sigma w = \lambda \mathbf{1} \quad\Rightarrow\quad w \propto \Sigma^{-1}\mathbf{1}.$$
Normalising to sum to one:
$$w_{\min} = \frac{\Sigma^{-1}\mathbf{1}}{\mathbf{1}^\top\Sigma^{-1}\mathbf{1}}.$$
:::

For two assets this reduces to a formula worth memorising:
$$w_1^* = \frac{\sigma_2^2 - \rho\sigma_1\sigma_2}{\sigma_1^2 + \sigma_2^2 - 2\rho\sigma_1\sigma_2}, \qquad w_2^* = 1 - w_1^*.$$

With $\sigma_1 = 20\%$, $\sigma_2 = 10\%$ and $\rho = 0$: $w_1^* = \frac{0.01}{0.05} = 0.2$. The low-volatility asset gets 80% of the weight.

:::widget efficient-frontier
:::

## Inequality constraints

Real portfolios have constraints like "no short selling" ($w_i \ge 0$) or position limits. These are handled by the **KKT conditions**, a generalisation of Lagrange multipliers, and solved numerically by quadratic-programming solvers. With inequality constraints the clean closed forms disappear — but convexity still guarantees a unique optimum.

## Numerical optimization

Most real problems have no closed form. **Gradient descent** repeatedly steps downhill:
$$x_{k+1} = x_k - \eta\,\nabla f(x_k),$$
with step size (learning rate) $\eta$. Too large and it overshoots; too small and it crawls. **Newton's method** uses curvature, $x_{k+1} = x_k - H^{-1}\nabla f$, converging much faster near the optimum — you'll use its one-dimensional version to compute implied volatility.

:::callout warning Optimizers are error maximizers
An optimizer exploits every quirk of its inputs. Feed it noisy expected returns and it will produce extreme, concentrated portfolios built on estimation error. Constraints, shrinkage and robust optimization tame this behaviour.
:::

:::quiz
Q: Two uncorrelated assets have volatilities 30% and 10%. What weight does the minimum-variance portfolio put on the 30%-volatility asset? (decimal)
= 0.01/0.1 ~ 0.001
E: $w_1 = \sigma_2^2/(\sigma_1^2 + \sigma_2^2) = 0.01/(0.09 + 0.01) = 0.1$.

Q: Why is convexity valuable in optimization?
- Convex functions have no minimum
+ Any local minimum is a global minimum
- Convex problems need no constraints
- Gradients of convex functions are always zero
E: Convexity rules out spurious local minima, so solvers find the true optimum reliably.

Q: In a Lagrangian, what does the multiplier $\lambda$ represent?
- The step size of the optimizer
+ The sensitivity of the optimal value to relaxing the constraint
- The number of constraints
- The curvature of the objective
E: $\lambda$ is the shadow price: how much the objective improves per unit relaxation of the constraint.

Q: Gradient descent on $f(x) = x^2$ starts at $x_0 = 4$ with learning rate $\eta = 0.25$. What is $x_1$?
= 2 ~ 0
E: $f'(x) = 2x$, so $x_1 = 4 - 0.25 \times 8 = 2$.

Q: Where is $f(x) = x^3 - 3x$ at a local minimum?
= 1 ~ 0
E: $f'(x) = 3x^2 - 3 = 0$ at $x = \pm1$; $f''(x) = 6x$ is positive at $x = 1$, so that's the local minimum.
:::
