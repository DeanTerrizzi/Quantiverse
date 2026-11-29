---
id: calculus
title: Calculus for Quants
summary: Derivatives, exponentials and logs, Taylor expansions and integrals — with the finance applications that make them matter.
minutes: 20
xp: 55
tags: math, calculus, taylor series
---

You don't need to be a pure mathematician to be a quant, but calculus must feel like a native language. Every Greek is a derivative, every price an integral, and every risk approximation a Taylor expansion.

## Derivatives: sensitivity

The derivative $f'(x) = \lim_{h \to 0} \frac{f(x+h) - f(x)}{h}$ measures how fast $f$ changes. In finance, derivatives are **sensitivities**:

- **Delta** $= \partial V/\partial S$: how an option's value changes with the stock price.
- **Duration** $\approx -\frac{1}{P}\frac{dP}{dy}$: how a bond's price changes with its yield.

Rules you should apply without thinking:

| Function | Derivative |
|---|---|
| $x^n$ | $n x^{n-1}$ |
| $e^{ax}$ | $a e^{ax}$ |
| $\ln x$ | $1/x$ |
| $f(g(x))$ (chain rule) | $f'(g(x))\,g'(x)$ |
| $f g$ (product rule) | $f'g + fg'$ |

## The exponential and the logarithm

The number $e \approx 2.71828$ arises from continuous compounding:
$$\lim_{n \to \infty}\left(1 + \frac{r}{n}\right)^n = e^r.$$
\$1 invested at 5% compounded continuously for $T$ years grows to $e^{0.05T}$. Logs turn products into sums, which is why quants love **log returns**: the log return over many periods is the sum of the period log returns.

## Partial derivatives

Functions of several variables have **partial derivatives** — vary one input, hold the rest fixed. An option value $V(S, t, \sigma)$ has delta $\partial V/\partial S$, theta $\partial V/\partial t$ and vega $\partial V/\partial \sigma$. The **gradient** collects all partials; the **Hessian** collects second derivatives.

## Taylor expansion: the quant's approximation engine

Near a point $x_0$:
$$f(x_0 + h) \approx f(x_0) + f'(x_0)\,h + \tfrac12 f''(x_0)\,h^2.$$

This is how traders think about P&L. For an option position with value $V(S)$, a small stock move $\Delta S$ gives
$$\Delta V \approx \underbrace{\frac{\partial V}{\partial S}}_{\text{delta}}\Delta S + \frac12\underbrace{\frac{\partial^2 V}{\partial S^2}}_{\text{gamma}}(\Delta S)^2.$$

For a bond with yield change $\Delta y$:
$$\frac{\Delta P}{P} \approx -D\,\Delta y + \tfrac12 C\,(\Delta y)^2,$$
where $D$ is modified duration and $C$ is convexity.

:::callout example Worked example: approximating a log
For small $x$, $\ln(1+x) \approx x - \frac{x^2}{2}$. A 2% simple return has log return $\ln(1.02) \approx 0.02 - 0.0002 = 0.0198$. The exact value is 0.019803. This $-\frac{x^2}{2}$ term is the seed of "volatility drag" and the $-\frac{\sigma^2}{2}$ in Itô's lemma.
:::

## Integrals: adding up infinitely many pieces

The integral $\int_a^b f(x)\,dx$ is the area under $f$. In finance:

- **Expected values** of continuous variables are integrals: $\E[g(X)] = \int g(x) f(x)\,dx$.
- **Option prices** are integrals of payoffs against a probability density.
- **Continuously paid cash flows** are integrals over time: the value of \$1 per year paid continuously for $T$ years is $\int_0^T e^{-rt}\,dt = \frac{1 - e^{-rT}}{r}$.

## Optimization

At an interior maximum or minimum of a smooth function, $f'(x) = 0$; the sign of $f''$ tells you which. This simple fact powers portfolio optimization, maximum likelihood estimation and the Kelly criterion.

:::callout example Worked example: Kelly in one line of calculus
Betting a fraction $f$ of wealth on a fair-odds coin that wins with probability $p$, the long-run growth rate is $g(f) = p\ln(1+f) + (1-p)\ln(1-f)$. Setting $g'(f) = \frac{p}{1+f} - \frac{1-p}{1-f} = 0$ gives $f^* = 2p - 1$.
:::

:::quiz
Q: What is the derivative of $f(x) = e^{3x}$ at $x = 0$?
= 3 ~ 0
E: $f'(x) = 3e^{3x}$, so $f'(0) = 3$.

Q: An option has delta 0.6 and gamma 0.05. Using a second-order Taylor expansion, approximately how much does its value change if the stock rises by \$2?
= 1.3
E: $\Delta V \approx 0.6 \times 2 + \tfrac12 \times 0.05 \times 2^2 = 1.2 + 0.1 = 1.3$.

Q: Which is the best approximation of $\ln(1.05)$?
- 0.05
+ 0.04875
- 0.0525
- 0.045
E: $\ln(1+x) \approx x - x^2/2 = 0.05 - 0.00125 = 0.04875$ (exact: 0.04879).

Q: What is $\int_0^2 3x^2\,dx$?
= 8 ~ 0
E: The antiderivative is $x^3$, so the integral is $2^3 - 0 = 8$.

Q: A bond has modified duration 7 and convexity 60. Estimate its percentage price change if yields rise by 1% (0.01). Give the answer in % (e.g. −6.7).
= -6.7
E: $-7 \times 0.01 + \tfrac12 \times 60 \times 0.0001 = -0.07 + 0.003 = -0.067$, i.e. about $-6.7\%$.
:::
