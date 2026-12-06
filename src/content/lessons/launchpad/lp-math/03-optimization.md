---
id: optimization
title: Optimization & Lagrange Multipliers
summary: Finding the best decision under constraints — the minimum-variance portfolio, convexity and gradient descent.
minutes: 26
xp: 55
tags: math, optimization, portfolios
requires: calculus, linear-algebra
---

Quant finance is full of "best" questions. Which portfolio has the least risk? Which hedge leaves the smallest error? Which model settings fit the data best? **Optimisation** is the maths of answering them: finding the inputs that make something as small (or as large) as possible.

Real problems usually come with rules the answer must obey, called **constraints**: "invest all the money", "don't short anything", "hold at most 10% in any one stock". This lesson covers the tools for problems with and without them, and the way optimisers can fool you.

## Optimising without constraints

From *Calculus for Quants*: at the bottom of a smooth valley, the ground is flat, so the derivative is zero. With several inputs, the ground must be flat in *every* direction: all the partial derivatives are zero at once. Collected into one vector, that's the **first-order condition**:
$$\nabla f(x) = 0.$$
(The **gradient** $\nabla f$, said "grad f" or "del f", is the list of partial derivatives.)

Flat ground could be the bottom of a bowl, the top of a dome, or a **saddle point**: a mountain pass, which goes up in one direction and down in another. The **Hessian**, the table of second derivatives, tells them apart:

- curving up in every direction (a **positive definite** Hessian): a **minimum**;
- curving down in every direction (**negative definite**): a **maximum**;
- up in some directions and down in others: a saddle.

## Convexity: when the bottom you find is the bottom

A function is **convex** if it's shaped like a bowl: the straight line between any two points on its graph never dips below the graph. For a convex function, any valley you find is *the* lowest point overall. Drop a ball anywhere and it rolls to the same bottom; there are no smaller dips to get stuck in.

Portfolio variance $w^\top \Sigma w$ is convex, which is why minimising portfolio risk is a well-behaved problem, and why practitioners love rewriting problems in convex form.

## Constraints and Lagrange multipliers

Often you want the lowest point *along a path*, not the lowest point anywhere: minimise $f(x)$ while keeping a constraint $g(x) = c$ true. At the best point on the path, sliding along the path in either direction can't improve things. The method of **Lagrange multipliers** turns that idea into equations:

1. Form the **Lagrangian**, the function plus a multiple $\lambda$ of the constraint:
   $$\mathcal{L}(x, \lambda) = f(x) - \lambda\,(g(x) - c)$$
2. Set all its partial derivatives to zero, including the one with respect to $\lambda$ (which just gives back the constraint).
3. Solve the equations.

:::symbols
**In words:** fold the constraint into the thing you're minimising, then treat the combined function as if it had no constraint.
$f(x)$ — what you want to make as small as possible
$g(x) = c$ — the rule the answer must obey
$\lambda$ — the **Lagrange multiplier**, an extra unknown solved for along the way
:::

:::callout example Worked example: a simple constrained minimum
Minimise $x^2 + y^2$ subject to $x + y = 1$.
1. $\mathcal{L} = x^2 + y^2 - \lambda(x + y - 1)$.
2. Partial derivatives: $2x - \lambda = 0$ and $2y - \lambda = 0$, so $x = y = \lambda/2$.
3. The constraint $x + y = 1$ gives $x = y = \tfrac12$ and $\lambda = 1$. The minimum value is $\tfrac14 + \tfrac14 = \tfrac12$.
:::

The multiplier has a meaning of its own: it's how much the best achievable value changes if you loosen the constraint a little, called its **shadow price**. Above, the minimum of $x^2 + y^2$ when $x + y = c$ turns out to be $c^2/2$, whose slope at $c = 1$ is exactly 1: that's $\lambda$.

:::callout example Worked example: the minimum-variance portfolio
Find the weights $w$ with the smallest portfolio variance $w^\top \Sigma w$ that invest all the money, $\1^\top w = 1$. (Here $\1$ is a vector of ones, so $\1^\top w$ is just the sum of the weights.)
1. Lagrangian: $\mathcal{L} = w^\top\Sigma w - \lambda(\1^\top w - 1)$.
2. Setting the derivatives with respect to $w$ to zero gives $2\Sigma w = \lambda \1$, so $w$ is proportional to $\Sigma^{-1}\1$.
3. Scale it so the weights add up to one:
   $$w_{\min} = \frac{\Sigma^{-1}\1}{\1^\top\Sigma^{-1}\1}.$$
:::

For two assets this boils down to a formula worth memorising:

$$w_1^* = \frac{\sigma_2^2 - \rho\sigma_1\sigma_2}{\sigma_1^2 + \sigma_2^2 - 2\rho\sigma_1\sigma_2}, \qquad w_2^* = 1 - w_1^*$$

:::symbols
**In words:** the riskier asset gets a smaller share; how much smaller depends on both volatilities and their correlation.
$w_1^*$, $w_2^*$ — the minimum-risk weights of assets 1 and 2
$\sigma_1$, $\sigma_2$ — their volatilities
$\rho$ — their correlation
:::

With $\sigma_1 = 20\%$, $\sigma_2 = 10\%$ and $\rho = 0$: $w_1^* = \frac{0.01}{0.04 + 0.01} = 0.2$. The calmer asset gets 80% of the money.

In the lab below, each point is a possible portfolio, plotted by its risk and expected return. The left edge of the cloud, the **efficient frontier**, is the best return available at each level of risk; its leftmost tip is the minimum-variance portfolio.

:::widget efficient-frontier
:::

## Inequality constraints

Real portfolios have rules like "no short selling" ($w_i \ge 0$) or position limits ($w_i \le 0.1$). These are inequalities, not equations, and they're handled by the **KKT conditions**, a generalisation of Lagrange multipliers: a constraint either binds (the answer sits right at its limit, and it acts like an equation) or it doesn't (and it can be ignored). Software called **quadratic-programming solvers** finds the answer numerically. The neat formulas disappear, but convexity still guarantees a single best answer.

## Numerical optimisation

Most real problems have no formula for the answer, so computers search for it. **Gradient descent** is like walking downhill in fog: you can't see the bottom, but you can feel which way the ground slopes, so you take a step that way and repeat:

$$x_{k+1} = x_k - \eta\,\nabla f(x_k)$$

:::symbols
**In words:** your next position is your current one, moved a little in the downhill direction.
$x_k$ — where you are after $k$ steps
$\nabla f(x_k)$ — the gradient: the uphill direction, so subtracting it goes downhill
$\eta$ — "eta", the step size, also called the **learning rate**
:::

:::callout example Worked example: stepping down $f(x) = x^2$
The slope is $2x$. Start at $x_0 = 4$.
1. With $\eta = 0.25$: $x_1 = 4 - 0.25 \times 8 = 2$, then $x_2 = 1$, then $x_3 = 0.5$. Each step halves the distance to the minimum at 0.
2. With $\eta = 1.1$: $x_1 = 4 - 1.1 \times 8 = -4.8$, then $x_2 = 5.76$. Each step overshoots further: the search blows up.
:::

Too large a step overshoots; too small a step crawls. **Newton's method** uses the curvature as well as the slope to choose the step, $x_{k+1} = x_k - H^{-1}\nabla f$, which converges much faster near the answer. On $f(x) = x^2$ it lands on 0 in a single step. You'll use its one-dimensional version to calculate implied volatility.

:::callout warning Optimisers are error maximisers
An optimiser exploits every quirk of its inputs. Feed it noisy estimates of expected returns, and it will produce extreme, concentrated portfolios built on the estimation errors, betting heavily on whichever asset happened to look best in the sample. Constraints, shrinkage and robust optimisation tame this behaviour.
:::

:::callout key Key takeaways
- At a smooth minimum or maximum, every partial derivative is zero; the Hessian tells you which kind of point you've found.
- Convex problems are bowl-shaped: any minimum you find is the global one. Portfolio variance is convex.
- Lagrange multipliers handle equality constraints; the multiplier is the constraint's shadow price.
- The minimum-variance portfolio is $\Sigma^{-1}\1$, scaled to sum to one.
- Gradient descent steps downhill; the step size must be neither too big nor too small.
- Optimisers amplify estimation errors, so constrain them.
:::

:::quiz
Q: Two uncorrelated assets have volatilities 30% and 10%. What weight does the minimum-variance portfolio put on the 30%-volatility asset? (decimal)
= 0.01/0.1 ~ 0.001
H: For two uncorrelated assets, the minimum-variance weight on asset 1 is $\sigma_2^2/(\sigma_1^2 + \sigma_2^2)$: each asset is weighted by the *other* asset's variance.
E: $w_1 = \sigma_2^2/(\sigma_1^2 + \sigma_2^2) = 0.01/(0.09 + 0.01) = 0.1$.

Q: Why is convexity valuable in optimization?
- Convex functions have no minimum
+ Any local minimum is a global minimum
- Convex problems need no constraints
- Gradients of convex functions are always zero
H: Picture a bowl-shaped function. Once you have walked downhill to a point where you can't go any lower, can there be a deeper valley somewhere else?
E: Convexity rules out spurious local minima, so solvers find the true optimum reliably.

Q: In a Lagrangian, what does the multiplier $\lambda$ represent?
- The step size of the optimizer
+ The sensitivity of the optimal value to relaxing the constraint
- The number of constraints
- The curvature of the objective
H: Ask how the best achievable value changes if you loosen the constraint a little. Economists call $\lambda$ a \"shadow price\".
E: $\lambda$ is the shadow price: how much the objective improves per unit relaxation of the constraint.

Q: Gradient descent on $f(x) = x^2$ starts at $x_0 = 4$ with learning rate $\eta = 0.25$. What is $x_1$?
= 2 ~ 0
H: One step of gradient descent is $x_1 = x_0 - \eta\,f'(x_0)$. Start by computing $f'(4)$.
E: $f'(x) = 2x$, so $x_1 = 4 - 0.25 \times 8 = 2$.

Q: Where is $f(x) = x^3 - 3x$ at a local minimum?
= 1 ~ 0
H: Set $f'(x) = 0$ to find the turning points, then check the sign of $f''(x)$ at each one. A positive second derivative means a minimum.
E: $f'(x) = 3x^2 - 3 = 0$ at $x = \pm1$; $f''(x) = 6x$ is positive at $x = 1$, so that's the local minimum.
:::
