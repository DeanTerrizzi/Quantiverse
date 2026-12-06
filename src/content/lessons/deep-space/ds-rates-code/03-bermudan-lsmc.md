---
id: bermudan-lsmc
title: Bermudan Swaptions by Least-Squares Monte Carlo
summary: The most traded rates exotic: exercise schedules and the switch option, simulating Hull–White with closed-form bond prices, Longstaff–Schwartz in code, calibration, bias and Greeks.
minutes: 42
xp: 110
tags: rates, bermudan swaptions, monte carlo, longstaff-schwartz, hull-white
added: 0.5.0
requires: american-lsm, normal-vol-options, short-rate-models
---

A **Bermudan swaption** gives the right to enter a swap on any one of a set of dates. Banks hold enormous books of them, because they're embedded in **callable bonds** and callable swaps. A company that issues a 10-year bond it may repay early every year from year 2 has kept the right to stop paying its coupon: from the issuer's side, that's a receiver Bermudan, which the bondholders have sold it.

Bermudans are also among the hardest vanilla-looking products to price. [American Options & Longstaff–Schwartz](#/lesson/american-lsm) explained the regression method and its bounds; this lesson applies it to rates and implements it.

## The product

A "10-non-call-2" Bermudan payer swaption with strike $K$ can be exercised once a year from year 2 to year 9, each time into a swap paying $K$ that **ends at year 10**. Exercising later delivers a shorter swap. Swaps that all end on the same date are called **co-terminal**. At exercise date $t_j$, the exercise value is

$$E_j = A_j(t_j)\,\big(S_j(t_j) - K\big)^+$$

:::symbols
**In words:** exercising at $t_j$ is worth the annuity of the remaining swap times how far its par rate is above the strike, or nothing.
$S_j(t_j)$ — the par rate, at $t_j$, of the co-terminal swap that starts then
$A_j(t_j)$ — that swap's annuity at $t_j$
:::

- It's worth at least the most valuable of the **co-terminal European swaptions** it contains (2 years into 8, 3 years into 7, …). Those are priced with the formulas from [Caps, Floors & Swaptions with Normal Vols](#/lesson/normal-vol-options) and form a hard lower bound for testing. For example, if the three most valuable ones are worth 110, 125 and 105bp of notional, the Bermudan is worth at least 125bp.
- The excess over that lower bound is the **switch option**: the value of being able to wait and choose. It depends on how rates at different exercise dates move relative to each other, which no single European price reveals.
- As Kelliher's *Quantitative Finance with Case Studies in Python* notes, there's no single market-standard model for Bermudans: different models calibrated to the same Europeans give different prices. Model choice is a real, priced risk.

## A model of the whole curve

Exercise decisions depend on the entire future curve, so you need a term-structure model, not just one rate. The workhorse is **Hull–White one-factor** ([Short-Rate Models](#/lesson/short-rate-models)), often written in Andersen and Piterbarg's form, with the state $x(t) = r(t) - f(0, t)$, the short rate's deviation from today's forward curve:

$$dx = \big(y(t) - a\,x\big)\,dt + \sigma\,dW, \qquad y(t) = \frac{\sigma^2\,(1 - e^{-2at})}{2a}$$

under the risk-neutral measure, with $x(0) = 0$. Its great convenience is that every zero-coupon bond at every future date is a closed-form function of the simulated state:

$$\begin{aligned} P(t, T) &= \frac{P(0, T)}{P(0, t)}\exp\!\Big(-B(t, T)\,x(t) - \tfrac12 B(t, T)^2\,y(t)\Big), \\[4pt] B(t, T) &= \frac{1 - e^{-a(T - t)}}{a} \end{aligned}$$

:::symbols
**In words:** a future bond price is today's forward bond price, adjusted down when the state is above zero, plus a small convexity correction.
$a$ — the mean-reversion speed
$\sigma$ — the volatility of the short rate
$y(t)$ — the variance of the state built up by time $t$, which drives the convexity term
$B(t, T)$ — the bond's sensitivity to the state, as in Vasicek
:::

For example, with $a = 0.03$ and $\sigma = 1\%$, the eight-year bond at year 2 has $B \approx 7.11$. If rates have risen 50bp above the forward curve ($x = 0.005$), the exponential factor is about 0.960: that bond is about 4% cheaper than today's forward price for it.

So on each path you only simulate $x$ on the exercise dates (plus the bank account, for discounting), then compute every swap's annuity, par rate and value directly. The model reprices today's curve exactly by construction.

Richer models, such as two-factor Gaussian (G2++) or the market model (LMM), let rates of different maturities move partly independently, and that changes the switch value. De la Rosa's *Advanced Quantitative Finance with Modern C++* prices the same Bermudan under Hull–White, G2++ and Black–Karasinski to show how much the answer moves.

## Longstaff–Schwartz for Bermudans

1. Simulate $N$ paths of the state on the exercise dates, and compute on each path the exercise value $E_j$ and the discount factor between consecutive dates.
2. At the last date, the cash flow is the exercise value.
3. Step backwards. On paths **in the money** at $t_j$, regress the discounted future cash flow on basis functions of the state. For rates, polynomials in the co-terminal swap rate, scaled for example as $(S_j - K)/\sigma$, work better than polynomials in the raw state.
4. Exercise where the exercise value beats the fitted continuation value: replace that path's cash flow with $E_j$.
5. Discount to today and average.

Then estimate the price again on **fresh paths**, using the exercise rule just learned. That estimate is biased low, because the rule is suboptimal, while reusing the training paths is biased high, because the rule has seen their future. A dual (Andersen–Broadie) upper bound closes the bracket when you need certainty.

Now write the backward induction itself. The tests include Longstaff and Schwartz's own small example, so you can check your answer against the paper:

:::exercise
id: lsmc-core
title: The Longstaff–Schwartz backward induction
--- prompt
Write `lsmc_price(exercise, state, disc, degree=2)`. All inputs are NumPy arrays with one row per path and one column per exercise date:

- `exercise[n, j]`: the exercise value at date `j` on path `n` (0 when out of the money),
- `state[n, j]`: the regression variable at date `j`,
- `disc`: a single per-period discount factor (a float) applied between consecutive dates **and** from today to the first date.

Start with cash flows equal to the last column of `exercise`. For `j` from the second-to-last date down to the first: discount the cash flows one period; among paths with `exercise[:, j] > 0`, regress the cash flows on `1, x, …, x^degree` of `state[:, j]` (only if there are more such paths than `degree + 1`), and where the exercise value exceeds the fitted continuation value, replace the cash flow with the exercise value. Finally discount one more period and return the mean.
--- starter
import numpy as np

def lsmc_price(exercise, state, disc, degree=2):
    return 0.0
--- solution
import numpy as np

def lsmc_price(exercise, state, disc, degree=2):
    cash = exercise[:, -1].astype(float).copy()
    for j in range(exercise.shape[1] - 2, -1, -1):
        cash *= disc
        itm = exercise[:, j] > 0
        if itm.sum() > degree + 1:
            X = np.vander(state[itm, j], degree + 1)
            beta, *_ = np.linalg.lstsq(X, cash[itm], rcond=None)
            continuation = X @ beta
            idx = np.where(itm)[0][exercise[itm, j] > continuation]
            cash[idx] = exercise[idx, j]
    return float(np.mean(cash * disc))
--- tests
import numpy as np
S = np.array([
    [1.09, 1.08, 1.34], [1.16, 1.26, 1.54], [1.22, 1.07, 1.03], [0.93, 0.97, 0.92],
    [1.11, 1.56, 1.52], [0.76, 0.77, 0.90], [0.92, 0.84, 1.01], [0.88, 1.22, 1.34]])
put = np.maximum(1.10 - S, 0.0)
df = np.exp(-0.06)
price = lsmc_price(put, S, df)
assert abs(price - 0.1144) < 5e-4, f"Longstaff and Schwartz's 8-path example prices at 0.1144, got {price:.4f}"
european = float(np.mean(put[:, -1]) * df ** 3)
assert abs(european - 0.0564) < 5e-4 and price > european, "early exercise is worth something here"
one = lsmc_price(put[:, -1:], S[:, -1:], df ** 3)
assert abs(one - european) < 1e-12, "with a single exercise date the price is the European value"
rng = np.random.default_rng(0)
paths = 20_000
z = rng.standard_normal((paths, 4))
x = np.cumsum((0.05 - 0.5 * 0.2 ** 2) * 0.25 + 0.2 * np.sqrt(0.25) * z, axis=1)
ex = np.maximum(1.0 - np.exp(x), 0.0)
berm = lsmc_price(ex, x, np.exp(-0.05 * 0.25))
assert berm >= float(np.mean(ex[:, -1])) * np.exp(-0.05) - 1e-3, "a Bermudan is worth at least its last European"
--- hint
Copy the last column into `cash`. Loop backwards: multiply `cash` by `disc`, select in-the-money paths, fit `np.linalg.lstsq(np.vander(state[itm, j], degree + 1), cash[itm])`, and overwrite `cash` where exercising beats the fitted value. Return the mean of `cash * disc`.
:::

## Calibration and the mean-reversion question

Hull–White has a volatility $\sigma(t)$, usually piecewise constant, and a mean reversion $a$. The standard recipe for a Bermudan:

1. Choose the **co-terminal** European swaptions: one per exercise date, each into the swap ending at the Bermudan's final maturity.
2. Fit $\sigma(t)$ piece by piece, so the model reprices each of them exactly: the bootstrap idea yet again.
3. Set the mean reversion $a$ separately. European prices barely pin it down, yet it controls how correlated rates on different exercise dates are, and so the switch value. Desks set it from Bermudan quotes when available, or from history, and report the price's sensitivity to it.

## Numerics that bite

De la Rosa's chapter on the topic lists the pitfalls practitioners keep hitting. The main ones:

- **Ill-conditioned regressions.** Raw powers of a rate like 0.04 span many orders of magnitude ($0.04^3 = 0.000064$), which makes the regression numerically unstable. Centre and scale regressors, or use orthogonal polynomials.
- **Too many basis functions.** They overfit the exercise boundary on the training paths. Keep the basis small and price on fresh paths.
- **Discretisation bias.** Simulate the Gaussian state exactly between exercise dates, instead of with crude Euler steps.
- **Negative rates** are fine for Hull–White but break lognormal models such as Black–Karasinski.
- **Noisy Greeks.** Bump-and-revalue with **common random numbers** (the same random draws for the base and bumped runs) and the **same exercise boundary**, so the difference measures the bump, not simulation noise.
- **Report a standard error** with every Monte Carlo price, and sanity-check against the lower bound: the most valuable co-terminal European.

:::reveal Going deeper: frozen boundaries, lattices and multi-factor models
- **Why freezing the boundary works.** The Bermudan's price is the best value over all exercise rules, so small changes to the rule have no first-order effect on it: an envelope-theorem argument. Greeks can therefore be computed with the exercise boundary held fixed, including by pathwise differentiation and AAD (Piterbarg, 2004).
- **Lattices for one factor.** With a single Gaussian factor, a trinomial tree or a PDE solver on $x$ is often faster and more accurate than LSMC, and gives smooth Greeks. Monte Carlo earns its keep in multi-factor models, such as LMM, where grids become impossible.
- **Upper bounds.** The Andersen–Broadie duality method builds a martingale from the LSMC policy by nested simulation. A small gap between the lower and upper bounds certifies the price, which validation teams like to see for new models.
- **Choosing the basis.** Adding the value of the remaining co-terminal European swaption as a regressor often captures most of the continuation value's shape, much as the European price helps for American options.
:::

:::callout key Key takeaways
- A Bermudan swaption can be exercised on any of several dates into a co-terminal swap. It's worth at least the most valuable co-terminal European; the excess is the switch option.
- Hull–White in Andersen–Piterbarg form gives every future bond price in closed form from one simulated state, and reprices today's curve exactly.
- Longstaff–Schwartz regresses discounted future cash flows on scaled co-terminal swap rates, on in-the-money paths, and prices on fresh paths for a low-biased estimate.
- Calibrate $\sigma(t)$ to co-terminal Europeans; mean reversion barely affects Europeans but drives the switch value, so it's a key model risk.
- Scale regressors, keep the basis small, simulate exactly, and use common random numbers with a fixed boundary for Greeks.
:::

:::quiz
Q: What is the switch option in a Bermudan swaption?
+ The value of being able to choose the exercise date, above the most valuable single co-terminal European
- The right to switch from payer to receiver
- A cash-settlement adjustment
- The premium paid for the first exercise date
H: A Bermudan lets you choose *when* to exercise among several dates. Compare it with the best European that has a single exercise date. What is the extra flexibility worth called?
E: It depends on how rates at different exercise dates move together.

Q: Why is the price estimated on fresh paths after learning the exercise rule?
+ Reusing the training paths biases the price upward, because the rule has seen their future
- Fresh paths make the regression exact
- The training paths are too few to average
- It removes the need for discounting
H: An exercise rule fitted on certain paths has, in effect, seen how those paths end. If you price on the same paths, does it look better or worse than it really is?
E: Any fixed rule is suboptimal, so fresh-path prices are biased low, a conservative estimate.

Q: Which regression variable usually works better for a Bermudan swaption?
+ A scaled co-terminal swap rate, such as $(S_j - K)/\sigma$
- The raw short rate to high powers
- The path number
- The time to expiry
H: The regression should explain the value of continuing, which depends on how attractive the underlying swap is. Which variable measures that directly?
E: Swap rates are closely tied to exercise values, and scaling keeps the regression well conditioned.

Q: Hull–White is calibrated exactly to all co-terminal European swaptions. Which parameter still strongly affects the Bermudan price?
+ Mean reversion, which controls how correlated rates are across exercise dates
- The initial yield curve
- The swaption strikes
- The number of exercise dates
H: Each European swaption cares about one exercise date. The Bermudan's switch option depends on how rates at *different* dates move together. Which parameter controls that?
E: European prices barely pin down mean reversion, so it remains a key model risk.

Q: Longstaff and Schwartz's 8-path example values an American put at 0.1144 and the European at 0.0564. What fraction of the American price is the early-exercise premium? (2 decimals)
= (0.1144-0.0564)/0.1144 ~ 0.01
H: Early-exercise premium = American − European. Divide it by the American price.
E: About 0.51: early exercise more than doubles the value in that example.
:::
