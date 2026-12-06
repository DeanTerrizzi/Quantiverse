---
id: reading-math
title: How to Read Math Notation
summary: Greek letters, subscripts, sums, functions and the symbols of probability and calculus, decoded so formulas stop looking like a foreign language.
minutes: 22
xp: 45
tags: math basics, notation, beginner
added: 0.5.0
requires: powers-and-logs
---

A formula is a sentence written in shorthand. $FV = PV(1 + r)^T$ says: "the future value equals today's value, grown by one plus the interest rate, once for every year." Once you know the shorthand, you can read any formula in this course out loud, and reading it out loud is most of the way to understanding it.

Think of this lesson as a phrasebook. You don't need to memorise it. Come back whenever a symbol stops you, and look for the **Reading the formula** boxes under important formulas in every lesson.

## Letters stand for numbers

In a formula, a letter is a placeholder for a number. A **variable** can change; a **constant** stays fixed for the problem at hand. Quant finance has naming habits that save a lot of words:

| Letter | Usually means |
|---|---|
| $S$ or $S_t$ | a stock price (at time $t$) |
| $K$ | the strike price of an option: the price it lets you buy or sell at |
| $r$ | an interest rate |
| $t$ and $T$ | the time now, and a final time such as an expiry date |
| $X$, $Y$ | **random variables**: numbers whose value depends on chance |
| $n$, $N$ | a count, such as the number of trades or days |
| $i$, $j$, $k$ | a position in a list: "the $i$th trade" |
| $w$ | a weight: the share of a portfolio held in one asset |

Two letters side by side are multiplied: $rT$ means $r \times T$. Brackets mean "work this out first": in $PV(1 + r)$, you add first, then multiply.

## Greek letters

When the alphabet runs out, mathematicians borrow from Greek. These are the letters you'll meet most, with the meaning they usually carry in this course:

| Symbol | Name | Usually means |
|---|---|---|
| $\alpha$ | alpha | return beyond what the market explains; a cut-off in statistical tests |
| $\beta$ | beta | how strongly something moves with the market; a coefficient in a regression |
| $\gamma$, $\Gamma$ | gamma | how fast an option's delta changes (Γ) |
| $\delta$, $\Delta$ | delta | a change in something (Δ); an option's sensitivity to the stock price |
| $\varepsilon$ | epsilon | a very small number; the random noise in a model |
| $\theta$, $\Theta$ | theta | a model's settings (parameters); an option's time decay (Θ) |
| $\lambda$ | lambda | how often events happen; the strength of a penalty |
| $\mu$ | mu | an average, or the drift (the trend) of a price |
| $\nu$ | nu | an option's vega; a setting of some distributions |
| $\pi$ | pi | 3.14159…; sometimes a portfolio or a trading policy |
| $\rho$ | rho | correlation: how closely two things move together |
| $\sigma$, $\Sigma$ | sigma | volatility or standard deviation (σ); a sum, or a covariance matrix (Σ) |
| $\tau$ | tau | the time left until expiry |
| $\phi$, $\Phi$ | phi | the bell-shaped normal curve (φ); the chance of landing below a point on it (Φ) |
| $\omega$, $\Omega$ | omega | a weight; the set of all possible outcomes (Ω) |

Capital and small letters are different symbols: $\sigma$ and $\Sigma$ mean different things. Every term in that last column is explained properly later in the course; for now it's enough to know the names, so you can say a formula out loud.

## Small labels: subscripts, superscripts and hats

- A **subscript** (small, low) is a label. $S_t$ is "S at time t", $S_0$ is "S at time zero" (usually today), $x_i$ is "the $i$th x", and $\sigma_X$ is "the sigma that belongs to X".
- A **superscript** (small, high) is usually a power: $x^2$ is "x squared". Occasionally it's a label in brackets instead, like $x^{(3)}$ for "the third example". A star, as in $w^*$, marks a special value, usually the best one.
- A **hat** marks an estimate made from data: $\hat\mu$ ("mu hat") is our best guess at the true average $\mu$, which we can't observe directly.
- A **bar** marks an average: $\bar{x}$ ("x bar") is the average of a list of x values.

## Functions

A **function** turns an input into an output. $f(x)$, said "f of x", is the output of the function $f$ when you put in $x$. If $f(x) = x^2$, then $f(3) = 9$.

Here's a function you'll use constantly: the amount a **call option** pays when it expires. A call option is the right to buy a stock at a fixed price $K$, so it's worth the stock price minus $K$ if that's positive, and nothing otherwise:

$$\text{payoff}(S_T) = \max(S_T - K,\ 0)$$

:::symbols
**In words:** at expiry, a call pays the stock price minus the strike, or zero if that would be negative.
$S_T$ — the stock price at the expiry time $T$
$K$ — the strike price
$\max(a,\ b)$ — whichever of $a$ and $b$ is bigger
:::

With $K = 100$: if the stock ends at 120, the payoff is $\max(20, 0) = 20$. If it ends at 90, it's $\max(-10, 0) = 0$.

Other functions you'll see often: $|x|$, the **absolute value** (the size of $x$ without its sign, so $|-3| = 3$); $\exp(x)$, another way to write $e^x$; $\ln x$; $\sqrt{x}$; and $\min$, the smaller of its inputs.

## Sums and products

Adding up a long list is so common that it has its own symbol, a capital sigma:

$$\sum_{i=1}^{n} x_i = x_1 + x_2 + \cdots + x_n$$

:::symbols
**In words:** "the sum of $x_i$ for $i$ from 1 to $n$": add up every $x$ in the list.
$\sum$ — "add up" (a capital Greek sigma)
$i = 1$ — the counter $i$ starts at 1…
$n$ — …and goes up to $n$, one step at a time
$x_i$ — the item in position $i$
:::

The **average** (or **mean**) of a list is its sum divided by how many items there are:

$$\bar{x} = \frac{1}{n}\sum_{i=1}^{n} x_i$$

:::callout example Worked example: an average and a weighted sum
1. Three daily returns: 2%, −1% and 3%. Their sum is $2 - 1 + 3 = 4\%$, so their average is $\bar{x} = \tfrac13 \times 4\% \approx 1.33\%$.
2. A portfolio holds 60% in a stock that returned 10% and 40% in a bond that returned 5%. Its return is the **weighted sum** $\sum_i w_i r_i = 0.6 \times 10\% + 0.4 \times 5\% = 8\%$.
:::

Sometimes the limits are left off: $\sum_i$ just means "over every $i$". A capital pi does the same job for multiplication:
$$\prod_{i=1}^{n} (1 + r_i) = (1 + r_1)(1 + r_2)\cdots(1 + r_n),$$
which is the total growth factor after $n$ returns in a row. (Remember: moves multiply.)

## Comparisons and approximations

| Symbol | Read as |
|---|---|
| $=$ and $\neq$ | equals; does not equal |
| $<$ and $\le$ | is less than; is less than or equal to |
| $>$ and $\ge$ | is greater than; is greater than or equal to |
| $\approx$ | is approximately equal to |
| $\propto$ | is proportional to: grows in step with |
| $:=$ | is defined as |
| $\to$ | tends to: gets closer and closer to |
| $\infty$ | infinity: bigger than any number |
| $\pm$ | plus or minus |
| $\Rightarrow$ | implies: if the left is true, so is the right |

So "$\text{risk} \propto \sqrt{T}$" reads "risk is proportional to the square root of time", and "$n \to \infty$" reads "as $n$ grows without limit".

## Sets and ranges

- $\{1, 2, 3, 4, 5, 6\}$ is a **set**, a collection of things: here, the faces of a die.
- $x \in A$ says "$x$ is in $A$". For example, $6 \in \{1, \dots, 6\}$.
- $[a, b]$ is every number from $a$ to $b$, ends included. $(a, b)$ leaves the ends out. Probabilities always live in $[0, 1]$.
- $\R$ is the set of all real numbers: every point on the number line.
- $A \cap B$ means "both $A$ and $B$"; $A \cup B$ means "$A$ or $B$ (or both)".

## Probability shorthand

The next module teaches probability from scratch. Here's how its symbols read:

- $P(A)$ (sometimes $\Prob(A)$) is the probability of the event $A$: $P(\text{rolling a six}) = \tfrac16$.
- $P(A \mid B)$ is the probability of $A$ **given** that $B$ happened. The vertical bar is read "given".
- $\E[X]$ is the **expected value** of $X$: its long-run average.
- $\Var(X)$ is the **variance** of $X$: how spread out it is. Its square root is the standard deviation, $\sigma$.
- $X \sim N(\mu, \sigma^2)$ reads "$X$ follows a normal distribution with mean $\mu$ and variance $\sigma^2$". The $\sim$ means "is distributed as".
- $N(x)$, or $\Phi(x)$, is the chance that a standard normal variable comes out below $x$. You'll see it as $N(d_1)$ in the Black–Scholes formula.

## Calculus shorthand

Calculus is the mathematics of change; the Math Toolkit module teaches it. Here's how its notation reads:

- $\Delta x$ is "delta x": a change in $x$. If a price goes from 100 to 103, then $\Delta S = 3$.
- $\dfrac{df}{dx}$ or $f'(x)$ is the **derivative** of $f$: how fast $f$ changes as $x$ changes, which is the slope of its graph. For $f(x) = x^2$, $f'(x) = 2x$.
- $\dfrac{\partial f}{\partial x}$ is a **partial derivative**: the same idea when $f$ depends on several inputs and only $x$ moves. Option Greeks are partial derivatives; delta is $\partial V / \partial S$.
- $\displaystyle\int_a^b f(x)\,dx$ is an **integral**: the area under the graph of $f$ between $a$ and $b$. The $\int$ sign is a stretched S for "sum": an integral adds up infinitely many thin slices.
- $\lim_{n \to \infty}$ is a **limit**: the value something settles on as $n$ grows. For example, $e = \lim_{n \to \infty} (1 + \tfrac1n)^n$.

## Vectors and matrices

- A **vector** is a list of numbers handled as one object, usually written in bold: $\mathbf{w} = (0.6,\ 0.4)$ could be portfolio weights.
- A **matrix** is a grid of numbers, usually a capital letter. $\Sigma$ often names the covariance matrix: the same symbol as "sum", so let the context tell you which.
- $\mathbf{w}^\top$ ("w transpose") is the vector written as a row instead of a column. You'll meet $\mathbf{w}^\top \Sigma\, \mathbf{w}$, the risk of a portfolio, in the Linear Algebra lesson.

## How to read any formula in five steps

Try this routine on the formula for money compounded $m$ times a year:
$$FV = PV\left(1 + \frac{r}{m}\right)^{mT}$$

1. **Find the output.** The left side: $FV$, the future value.
2. **Name every input.** $PV$ is today's amount, $r$ the yearly rate, $m$ how many times a year interest is added, $T$ the number of years.
3. **Read it aloud, from the inside out.** "Divide the yearly rate by the number of payments a year and add one. Raise that to the total number of payments. Multiply by today's amount."
4. **Plug in easy numbers.** $PV = 100$, $r = 0.12$, $m = 12$, $T = 1$ gives $100 \times 1.01^{12} \approx 112.68$: the 12.68% from the last lesson.
5. **Push inputs to extremes.** With $T = 0$, $FV = PV$: no time, no growth. With $r = 0$, $FV = PV$ as well. Larger $r$ or $T$ gives a larger $FV$. All sensible.

If a formula fails a sanity check like step 5, you've misread it (or it's wrong). Interviewers love candidates who check answers against extreme cases, so make it a habit now.

:::callout key Key takeaways
- Letters are placeholders for numbers, and finance reuses the same letters for the same things: $S$ price, $K$ strike, $r$ rate, $T$ time, $\sigma$ volatility, $\mu$ mean.
- A subscript is a label ($S_0$ is today's price); a superscript is usually a power. A hat is an estimate; a bar is an average.
- $\sum$ means "add up"; $\prod$ means "multiply together".
- $P(A \mid B)$, $\E[X]$ and $X \sim N(\mu, \sigma^2)$ are probability; $f'(x)$, $\partial f/\partial x$ and $\int$ are calculus.
- To read any formula: find the output, name the inputs, say it aloud, try easy numbers, and test the extremes.
:::

:::quiz
Q: How do you read $S_0$?
+ "S at time zero": usually today's stock price
- "S to the power zero", which equals 1
- "S times zero"
- "S percent"
H: A small number written low (a subscript) is a label, not a power.
E: Subscripts are labels, so $S_0$ is the price at time 0, usually today. $S^0$, with the 0 written high, would be a power, and would equal 1.

Q: What is $\displaystyle\sum_{i=1}^{4} i$?
= 10
H: Here the thing being added is the counter itself: add $i$ for $i = 1, 2, 3, 4$.
E: $1 + 2 + 3 + 4 = 10$.

Q: Three returns are 4%, −2% and 1%. What is their average, $\bar{x} = \frac{1}{n}\sum_i x_i$? (Type 1 for 1%.)
= 1
H: Add the three returns, then divide by how many there are.
E: $(4 - 2 + 1)/3 = 3/3 = 1\%$.

Q: A call option has strike $K = 50$. What is its payoff $\max(S_T - K,\ 0)$ if the stock ends at $S_T = 42$?
= 0
H: Work out $S_T - K$ first, then take whichever is bigger: that number or 0.
E: $42 - 50 = -8$, and $\max(-8, 0) = 0$. The option expires worthless: nobody uses the right to buy at 50 when the stock costs 42.

Q: Which Greek letter is usually used for correlation?
+ $\rho$ (rho)
- $\mu$ (mu)
- $\tau$ (tau)
- $\lambda$ (lambda)
H: It's the letter that sounds like "row".
E: $\rho$ is correlation. $\mu$ is an average, $\tau$ the time to expiry, and $\lambda$ a rate of events.

Q: What does $X \sim N(0, 1)$ say?
+ $X$ is a random variable with a normal distribution, mean 0 and variance 1
- $X$ is roughly between 0 and 1
- $X$ always equals 0 or 1
- $X$ is approximately $N$ times 1
H: The symbol $\sim$ is read "is distributed as", and $N$ stands for the normal distribution.
E: It reads "$X$ follows a normal distribution with mean 0 and variance 1", the standard normal. Values near 0 are most likely, but any value is possible.

Q: Which statements about $\mu$ and $\hat\mu$ are true? (Select all that apply.)
+ $\mu$ is the true average, which we usually can't observe
+ $\hat\mu$ is an estimate of $\mu$ calculated from data
- $\hat\mu$ and $\mu$ are always equal
H: A hat marks an estimate.
E: The hat marks a number computed from data that tries to get close to the true value. With limited, noisy data, the estimate and the truth differ, and much of statistics is about how far apart they might be.

Q: A portfolio has weights 0.7 and 0.3 in two assets whose returns were 10% and 20%. What is the portfolio's return, $\sum_i w_i r_i$? (Type 13 for 13%.)
= 13
H: Multiply each weight by its asset's return, then add the results.
E: $0.7 \times 10\% + 0.3 \times 20\% = 7\% + 6\% = 13\%$.
:::
