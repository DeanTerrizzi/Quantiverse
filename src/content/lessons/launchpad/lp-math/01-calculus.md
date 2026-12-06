---
id: calculus
title: Calculus for Quants
summary: Derivatives, exponentials and logs, Taylor expansions and integrals — with the finance applications that make them matter.
minutes: 30
xp: 55
tags: math, calculus, taylor series
requires: powers-and-logs, reading-math
---

Calculus is the mathematics of **change** and **accumulation**. It rests on two ideas, and a car's dashboard shows both:

- The speedometer shows how fast your position is changing *right now*. That's a **derivative**.
- The odometer adds up all the little distances you've covered at every speed. That's an **integral**.

You don't need to be a pure mathematician to be a quant, but calculus has to feel like a native language. Every option "Greek" is a derivative, every price is an integral, and every quick risk estimate is a Taylor expansion. This lesson builds each idea from the ground up.

## Derivatives: how fast things change

For a straight line, the **slope** is "rise over run": how much the height goes up for each step to the right. A line rising 6 units for every 2 across has slope 3.

A curve's steepness changes from place to place. The **derivative** $f'(x)$ is its slope at one point. To find it, take two points on the curve very close together, a tiny distance $h$ apart, measure the slope between them, and see what that slope settles on as $h$ shrinks to zero:

$$f'(x) = \lim_{h \to 0} \frac{f(x+h) - f(x)}{h}$$

:::symbols
**In words:** the derivative is the rise divided by the run, between two points so close together that the curve looks straight.
$f(x+h) - f(x)$ — the rise: how much $f$ changes when $x$ moves a little
$h$ — the run: a tiny step in $x$
$\lim_{h \to 0}$ — "what this settles on as $h$ gets closer and closer to 0"
$f'(x)$ — "f prime of x", also written $\frac{df}{dx}$
:::

:::callout example Worked example: the slope of $x^2$ at 3
1. Take $f(x) = x^2$ and a tiny step $h = 0.01$: $\frac{f(3.01) - f(3)}{0.01} = \frac{9.0601 - 9}{0.01} = 6.01$.
2. With $h = 0.001$, you get $6.001$. The slope is settling on **6**.
3. In general: $\frac{(3+h)^2 - 9}{h} = \frac{6h + h^2}{h} = 6 + h$, which becomes 6 as $h \to 0$.
:::

You rarely need the limit itself, because a handful of rules cover almost everything:

| Function | Derivative | Example |
|---|---|---|
| $x^n$ | $n x^{n-1}$ | $x^2 \to 2x$; $x^3 \to 3x^2$ |
| $e^{ax}$ | $a e^{ax}$ | $e^{2x} \to 2e^{2x}$ |
| $\ln x$ | $1/x$ | |
| $f(g(x))$ (**chain rule**) | $f'(g(x))\,g'(x)$ | $(1 + x)^{10} \to 10(1 + x)^9$ |
| $f(x)\,g(x)$ (**product rule**) | $f'g + fg'$ | $x e^x \to e^x + x e^x$ |

In words, the chain rule says: when one function sits inside another, multiply the outer function's slope by the inner function's slope. The rule for $e^{ax}$ says something special: exponential growth changes at a rate proportional to its own size, which is exactly how compound interest behaves.

In finance, derivatives are **sensitivities**: how much one thing moves when another changes a little.

- **Delta**, $\partial V / \partial S$: how much an option's value $V$ changes when the stock price $S$ rises by \$1.
- **Duration**, roughly $-\frac{1}{P}\frac{dP}{dy}$: the percentage drop in a bond's price $P$ when its yield $y$ rises by one unit. The minus sign is there because bond prices fall when yields rise.

## The second derivative: curvature

The derivative of the derivative, $f''(x)$, measures how the slope itself is changing: the **curvature** of the graph. For $f(x) = x^2$, the slope is $2x$ and the second derivative is 2. Positive means the curve bends upward, like a bowl; negative means it bends downward, like a hill.

Curvature matters because straight-line approximations miss it. An option's **gamma** is its second derivative with respect to the stock price; a bond's **convexity** is the second derivative of its price with respect to its yield.

## Exponentials and logarithms

You met $e$ in *Powers, Roots & Logarithms*: it's what compounding approaches when interest is added continuously,
$$\lim_{n \to \infty}\left(1 + \frac{r}{n}\right)^n = e^r,$$
so \$1 invested at 5% compounded continuously for $T$ years grows to $e^{0.05T}$.

Two facts make them central to calculus: $e^x$ is its own derivative, and the derivative of $\ln x$ is $1/x$. Logs also turn products into sums, which is why quants love **log returns**: the log return over many periods is just the sum of the log returns of each period.

## Partial derivatives

Most quantities depend on several inputs at once. An option's value $V(S, t, \sigma)$ depends on the stock price $S$, the time $t$ and the volatility $\sigma$. A **partial derivative** measures the effect of changing *one* input while holding all the others fixed. It's written with a curly $\partial$:

- delta $= \partial V/\partial S$, the sensitivity to the stock price;
- theta $= \partial V/\partial t$, the sensitivity to time passing;
- vega $= \partial V/\partial \sigma$, the sensitivity to volatility.

You calculate one by treating every other input as a constant. For $f(x, y) = x^2 y$: $\partial f/\partial x = 2xy$ (treat $y$ as a fixed number), and $\partial f/\partial y = x^2$ (treat $x$ as fixed).

The **gradient** is the list of all the partial derivatives; it points in the direction in which the function climbs fastest. The **Hessian** is the table of all the second derivatives; it describes the curvature in every direction.

## Taylor expansion: the quant's approximation engine

Close to a point $x_0$, any smooth curve looks almost like a straight line, and even more like a gently bending one. The **Taylor expansion** uses exactly that:

$$f(x_0 + h) \approx f(x_0) + f'(x_0)\,h + \tfrac12 f''(x_0)\,h^2$$

:::symbols
**In words:** the new value is roughly the old value, plus the slope times the step, plus a correction for the curvature.
$f(x_0)$ — where you start
$f'(x_0)\,h$ — the straight-line change: slope times the size of the step
$\tfrac12 f''(x_0)\,h^2$ — the curvature correction, which matters more as the step grows
:::

:::callout example Worked example: $\sqrt{4.1}$ without a calculator
Take $f(x) = \sqrt{x}$ near $x_0 = 4$, with a step of $h = 0.1$.
1. $f(4) = 2$.
2. The slope is $f'(x) = \frac{1}{2\sqrt x}$, so $f'(4) = \tfrac14$, and the straight-line part is $\tfrac14 \times 0.1 = 0.025$.
3. The curvature is $f''(x) = -\frac{1}{4x^{3/2}}$, so $f''(4) = -\tfrac{1}{32}$, and the correction is $\tfrac12 \times (-\tfrac{1}{32}) \times 0.01 \approx -0.00016$.
4. Total: $2 + 0.025 - 0.00016 = 2.02484$. The true value is $2.024846$.
:::

This is how traders think about profit and loss. For an option position worth $V(S)$, a small stock move $\Delta S$ changes its value by about

$$\Delta V \approx \underbrace{\frac{\partial V}{\partial S}}_{\text{delta}}\Delta S + \frac12\underbrace{\frac{\partial^2 V}{\partial S^2}}_{\text{gamma}}(\Delta S)^2$$

For example, with delta 0.5 and gamma 0.04, a \$2 rise in the stock gives $\Delta V \approx 0.5 \times 2 + \tfrac12 \times 0.04 \times 2^2 = 1 + 0.08 = 1.08$ dollars.

For a bond whose yield changes by $\Delta y$:
$$\frac{\Delta P}{P} \approx -D\,\Delta y + \tfrac12 C\,(\Delta y)^2,$$
where $D$ is the **modified duration** (the slope part) and $C$ is the **convexity** (the curvature part).

:::callout example Worked example: approximating a log
For small $x$, $\ln(1+x) \approx x - \frac{x^2}{2}$: that's Taylor's formula for $\ln$ around 1, since its slope there is 1 and its curvature is −1. A 2% simple return has log return $\ln(1.02) \approx 0.02 - 0.0002 = 0.0198$; the exact value is 0.019803. That little $-\frac{x^2}{2}$ term is the seed of "volatility drag", and of the $-\frac{\sigma^2}{2}$ you'll meet in Itô's lemma.
:::

## Integrals: adding up infinitely many pieces

The **integral** $\int_a^b f(x)\,dx$ is the area under the graph of $f$ between $a$ and $b$. To picture it, chop the area into many thin rectangles, each of width $dx$ and height $f(x)$, and add up their areas. As the rectangles get thinner, the sum settles on the exact area. (The $\int$ sign is a stretched S, for "sum".)

The two halves of calculus undo each other, which is called the **fundamental theorem of calculus**. Integrating a rate of change gives the total change, just as the odometer adds up the speedometer's readings. So to integrate a function, you look for a function whose derivative it is.

In finance, integrals are everywhere:

- **Expected values** of continuous random variables are integrals: $\E[g(X)] = \int g(x) f(x)\,dx$.
- **Option prices** are integrals: the payoff in every possible future, weighted by how likely that future is.
- **Cash paid continuously** over time is an integral. \$1 a year paid continuously for $T$ years is worth today
  $$\int_0^T e^{-rt}\,dt = \frac{1 - e^{-rT}}{r}.$$
  At $r = 5\%$ for 10 years, that's $(1 - e^{-0.5})/0.05 \approx 7.87$ dollars: less than the \$10 paid, because later money is worth less today.

## Optimisation: finding the best value

At the top of a smooth hill, the ground is flat. So at any peak or valley of a smooth function (away from the edges of the range), the slope is zero: $f'(x) = 0$. The second derivative tells you which you've found: negative curvature (a hill) means a maximum; positive (a bowl) means a minimum. This simple fact powers portfolio optimisation, maximum likelihood estimation and the Kelly criterion.

:::callout example Worked example: Kelly in one line of calculus
You bet a fraction $f$ of your money on a coin that wins with probability $p$ and pays even money. Over many bets, your money grows at an average rate of
$$g(f) = p\ln(1+f) + (1-p)\ln(1-f)$$
per bet (log growth when you win, log shrinkage when you lose).
1. Take the derivative: $g'(f) = \frac{p}{1+f} - \frac{1-p}{1-f}$.
2. Set it to zero: $p(1 - f) = (1 - p)(1 + f)$, which simplifies to $f^* = 2p - 1$.
3. With $p = 0.6$, bet $2 \times 0.6 - 1 = 20\%$ of your money each time.
:::

:::callout key Key takeaways
- A derivative is a slope: how fast something changes. In finance, it's a sensitivity (delta, duration).
- The second derivative is curvature (gamma, convexity).
- A partial derivative changes one input and holds the rest fixed.
- Taylor: new value ≈ old value + slope × step + ½ × curvature × step².
- An integral adds up infinitely many thin slices; it undoes the derivative.
- At a smooth maximum or minimum, the derivative is zero.
:::

:::quiz
Q: What is the derivative of $f(x) = e^{3x}$ at $x = 0$?
= 3 ~ 0
H: Use the chain rule: the derivative of $e^{ax}$ is $a\,e^{ax}$. Then put in $x = 0$ (remember $e^0 = 1$).
E: $f'(x) = 3e^{3x}$, so $f'(0) = 3$.

Q: An option has delta 0.6 and gamma 0.05. Using a second-order Taylor expansion, approximately how much does its value change if the stock rises by \$2?
= 1.3
H: Second-order Taylor expansion: $\Delta V \approx \Delta \cdot \Delta S + \tfrac12\,\Gamma\,(\Delta S)^2$, with a stock move of $\Delta S = 2$.
E: $\Delta V \approx 0.6 \times 2 + \tfrac12 \times 0.05 \times 2^2 = 1.2 + 0.1 = 1.3$.

Q: Which is the best approximation of $\ln(1.05)$?
- 0.05
+ 0.04875
- 0.0525
- 0.045
H: For small $x$, $\ln(1+x) \approx x - \tfrac{x^2}{2}$. Put in $x = 0.05$.
E: $\ln(1+x) \approx x - x^2/2 = 0.05 - 0.00125 = 0.04875$ (exact: 0.04879).

Q: What is $\int_0^2 3x^2\,dx$?
= 8 ~ 0
H: Find a function whose derivative is $3x^2$, then evaluate it at 2 and at 0 and subtract.
E: The antiderivative is $x^3$, so the integral is $2^3 - 0 = 8$.

Q: A bond has modified duration 7 and convexity 60. Estimate its percentage price change if yields rise by 1% (0.01). Give the answer in % (e.g. −6.7).
= -6.7
H: Percentage price change $\approx -D\,\Delta y + \tfrac12\,C\,(\Delta y)^2$, with $D = 7$, $C = 60$ and $\Delta y = 0.01$. Turn the result into a percentage at the end.
E: $-7 \times 0.01 + \tfrac12 \times 60 \times 0.0001 = -0.07 + 0.003 = -0.067$, i.e. about $-6.7\%$.
:::
