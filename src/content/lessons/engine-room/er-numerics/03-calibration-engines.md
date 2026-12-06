---
id: calibration-engines
title: Root Finding & Calibration Engines
summary: Bisection, Newton, Brent and safeguarded hybrids; implied-volatility solvers that never fail silently; and calibration as an engineering problem — objectives, transforms, warm starts and monitoring.
minutes: 38
xp: 90
tags: root finding, implied volatility, calibration, optimisation, c++
added: 0.3.0
requires: hedging-implied-vol, cpp-modern-essentials
---

Every morning a trading desk **calibrates** its models to the market: it solves for thousands of implied volatilities, curve points and model parameters so that the models reproduce today's prices, all before trading starts. A solver that is fast 99.9% of the time but goes haywire on the remaining 0.1% is a production incident waiting to happen.

This lesson is about solvers that are fast **and** robust: the classic root-finding methods, an implied-volatility solver that never fails silently, and calibration treated as an engineering problem.

## The root-finding toolbox

A **root** of a function $f$ is a value $x$ where $f(x) = 0$. Finding an implied volatility means finding the root of $f(\sigma) = \text{BS}(\sigma) - C_{\text{market}}$. The methods differ in how fast they close in:

- **Linear** convergence gains a fixed amount of accuracy per step. Bisection halves the interval each time, one binary digit per step: narrowing $[0, 5]$ down to $10^{-12}$ takes about 42 steps.
- **Quadratic** convergence roughly *doubles* the number of correct digits per step: 2, 4, 8, 16. From a decent start, Newton's method reaches full precision in four or five steps.
- **Superlinear** is in between.

Newton's method, from *Delta Hedging & Implied Volatility*, follows the slope to where it predicts the root:

$$x_{n+1} = x_n - \frac{f(x_n)}{f'(x_n)}$$

:::symbols
**In words:** from the current guess, slide down the tangent line to where it crosses zero.
$x_n$ — the current guess
$f'(x_n)$ — the slope of $f$ at that guess (for implied volatility, vega)
:::

| Method | Speed | Needs | Failure mode |
|---|---|---|---|
| Bisection | linear: one bit per step | a bracket $[a, b]$ with a sign change | none, if the bracket is valid |
| Newton–Raphson | quadratic near the root | the derivative | diverges or cycles from a bad start; dies when $f' \approx 0$ |
| Secant | superlinear | two starting points | like Newton |
| Brent's method | superlinear, guaranteed | a bracket | none: the standard library choice |

A **bracket** is an interval $[a, b]$ where $f(a)$ and $f(b)$ have opposite signs, so a root must lie between them. The **secant** method is Newton with the slope estimated from the last two guesses, for when the derivative is unavailable.

The production pattern is a **safeguarded hybrid**: keep a bracket, take the fast Newton (or interpolation) step when it lands inside the bracket, and fall back to bisection when it doesn't. You get Newton's speed in the easy cases and bisection's guarantee in the hard ones. Brent's method (1973) is the classic polished version.

## Implied volatility without surprises

Inverting Black–Scholes looks easy, since the price rises steadily with σ, but the edge cases bite:

- **No solution exists** if the price breaks the no-arbitrage bounds: for a call, $\max(S - Ke^{-rT}, 0) < C < S$. Even zero volatility gives at least the lower bound, and no call can be worth more than the stock. Return an *error*, never a silent garbage number. This is exactly what `std::expected` is for ([Modern C++ Essentials for Quant Code](#/lesson/cpp-modern-essentials)).
- **Vega vanishes** for deep out-of-the-money or very short-dated options. A Newton step $\Delta\sigma = -(\text{BS} - C)/\text{vega}$ then shoots off towards infinity.
- **The starting guess matters.** Brenner and Subrahmanyam's (1988) at-the-money approximation, $\sigma_0 \approx \sqrt{2\pi/T}\,C/S$, is a good default. For example, a 1-year at-the-money call on a \$100 stock, priced at \$7.97 with zero interest rates, gives $\sigma_0 \approx 2.507 \times 0.0797 \approx 0.200$: almost exactly the true 20%.
- **Tolerances must be relative.** A deep out-of-the-money option worth $10^{-5}$ needs a far tighter price tolerance than an at-the-money option worth 10. Stopping when the price error is below 0.001 would accept almost any volatility for the cheap option.

The industry standard is Peter Jäckel's "Let's Be Rational" (2015). Carefully built approximations give an initial guess so good that two steps of a higher-order Newton-type method (**Householder** steps) reach full machine precision for *any* input. Know that it exists; for most purposes a safeguarded Newton is enough.

## Calibration is optimisation

Calibrating a model (Heston, SABR, Hull–White) means choosing its parameters to minimise the misfit to market quotes:

$$\min_\theta \sum_i w_i\,\big(\text{model}_i(\theta) - \text{market}_i\big)^2$$

:::symbols
**In words:** find the parameters that make the weighted sum of squared differences between model and market as small as possible.
$\theta$ — "theta": the model's parameters, such as Heston's five
$\text{model}_i(\theta), \text{market}_i$ — the model's and the market's values for quote $i$
$w_i$ — a weight saying how much quote $i$ matters
:::

The engineering decisions:

- **What to fit.** Implied-volatility errors, or price errors divided by vega, treat cheap out-of-the-money options fairly. Raw price errors let expensive in-the-money options dominate. For example, if an in-the-money option has vega \$0.40 per vol point and an out-of-the-money one \$0.05, a 1-point miss costs \$0.40 on the first and \$0.05 on the second: squared, the first counts 64 times as much, though both are equally wrong in volatility terms.
- **Parameter transforms.** Optimise unconstrained variables mapped to the valid domain: $\kappa = e^{x}$ for positive parameters, $\rho = \tanh(y)$ for correlations ($\tanh$ turns any number into one between −1 and 1). The optimiser can then roam freely, and it can never step outside the valid region.
- **The optimiser.** Levenberg–Marquardt for least squares, with a **Jacobian** (the table of how each model price moves with each parameter) from automatic differentiation or finite differences; Nelder–Mead when derivatives are unavailable, as in the [Heston lab](#/labs/heston); a global search such as differential evolution, followed by local polishing, for awkward landscapes with many local minima.
- **Stability.** Many parameter sets fit almost equally well. Regularise towards yesterday's parameters and **warm-start** from them, so parameters don't jump from day to day. Traders hedge with these parameters.
- **Speed.** Reuse expensive pieces. A grid of Heston characteristic-function values serves every strike at one maturity, and quotes can be priced in parallel.

## Monitoring: calibration fails quietly

A calibration that "succeeds" with a terrible fit is worse than one that throws an error, because nobody notices. Log and alert on fit error (root-mean-square error in vol points), parameters hitting their bounds, large day-on-day parameter moves, and iteration counts. **Test** the engine with a round trip: generate prices from known parameters, calibrate, and check that you recover them.

:::reveal Going deeper: identifiability and regularisation
- **Identifiability.** Some parameters can't be told apart by the data. In Heston, a faster mean reversion $\kappa$ with a higher vol of vol $\xi$ can produce almost the same smile as slower, calmer dynamics, so the objective has a long flat valley. In SABR, practitioners usually fix $\beta$ by convention and calibrate the rest.
- **Tikhonov regularisation.** Add a penalty $\lambda\,\|\theta - \theta_{\text{yesterday}}\|^2$ to the objective. The weight $\lambda$ trades a slightly worse fit for much more stable parameters, and choosing it is a judgement about how much hedge stability is worth.
- **Inside Brent's method.** It combines bisection, the secant method and **inverse quadratic interpolation** (fitting a parabola through three points, with $x$ as a function of $f$), choosing at each step the fastest one that's provably safe.
:::

Now write an implied-volatility solver that handles the hard cases and fails loudly when it must.

:::exercise
id: cpp-implied-vol
title: An implied-vol solver that never fails silently
lang: cpp
--- prompt
Implement `implied_vol` for a European call. Return `std::unexpected("price outside no-arbitrage bounds")` unless $\max(S - Ke^{-rT}, 0) < C < S$. Otherwise run a **safeguarded Newton** iteration on the bracket $[10^{-6}, 5]$: take the Newton step when it stays inside the bracket, bisect otherwise, and shrink the bracket using the sign of the pricing error. It must handle a deep out-of-the-money option worth less than $10^{-5}$, and a short-dated in-the-money option whose vega is tiny. `bs_call` and `bs_vega` are provided.
--- starter
#include <algorithm>
#include <cmath>
#include <expected>
#include <numbers>
#include <string>

double norm_cdf(double x) { return 0.5 * std::erfc(-x / std::numbers::sqrt2); }
double bs_call(double S, double K, double T, double r, double sigma) {
    const double sd = sigma * std::sqrt(T);
    const double d1 = (std::log(S / K) + (r + 0.5 * sigma * sigma) * T) / sd;
    return S * norm_cdf(d1) - K * std::exp(-r * T) * norm_cdf(d1 - sd);
}
double bs_vega(double S, double K, double T, double r, double sigma) {
    const double sd = sigma * std::sqrt(T);
    const double d1 = (std::log(S / K) + (r + 0.5 * sigma * sigma) * T) / sd;
    return S * std::sqrt(T) * std::exp(-0.5 * d1 * d1) / std::sqrt(2 * std::numbers::pi);
}

std::expected<double, std::string> implied_vol(double price, double S, double K, double T, double r) {
    return std::unexpected("not implemented");
}
--- solution
#include <algorithm>
#include <cmath>
#include <expected>
#include <numbers>
#include <string>

double norm_cdf(double x) { return 0.5 * std::erfc(-x / std::numbers::sqrt2); }
double bs_call(double S, double K, double T, double r, double sigma) {
    const double sd = sigma * std::sqrt(T);
    const double d1 = (std::log(S / K) + (r + 0.5 * sigma * sigma) * T) / sd;
    return S * norm_cdf(d1) - K * std::exp(-r * T) * norm_cdf(d1 - sd);
}
double bs_vega(double S, double K, double T, double r, double sigma) {
    const double sd = sigma * std::sqrt(T);
    const double d1 = (std::log(S / K) + (r + 0.5 * sigma * sigma) * T) / sd;
    return S * std::sqrt(T) * std::exp(-0.5 * d1 * d1) / std::sqrt(2 * std::numbers::pi);
}

std::expected<double, std::string> implied_vol(double price, double S, double K, double T, double r) {
    const double lower = std::max(S - K * std::exp(-r * T), 0.0);
    if (!(price > lower && price < S)) return std::unexpected("price outside no-arbitrage bounds");
    double lo = 1e-6, hi = 5.0;
    double sigma = std::clamp(std::sqrt(2 * std::numbers::pi / T) * price / S, 0.05, 1.0);
    for (int i = 0; i < 300; ++i) {
        const double diff = bs_call(S, K, T, r, sigma) - price;
        if (std::fabs(diff) <= 1e-12 * price || hi - lo < 1e-14) return sigma;
        if (diff > 0) hi = sigma; else lo = sigma;
        const double vega = bs_vega(S, K, T, r, sigma);
        double next = vega > 0 ? sigma - diff / vega : 0.5 * (lo + hi);
        if (!(next > lo && next < hi)) next = 0.5 * (lo + hi);
        sigma = next;
    }
    return std::unexpected("did not converge");
}
--- tests
    auto atm = implied_vol(10.450583572185565, 100, 100, 1, 0.05);
    QV_CHECK(atm.has_value(), "an at-the-money price should invert");
    QV_CLOSE(*atm, 0.2, 1e-8, "the ATM implied vol should be 20%");
    auto otm = implied_vol(8.759856201108441e-06, 100, 200, 0.25, 0.01);
    QV_CHECK(otm.has_value(), "a deep out-of-the-money price should still invert");
    QV_CLOSE(*otm, 0.3, 1e-6, "the deep OTM implied vol should be 30%");
    auto itm = implied_vol(20.001378754848062, 100, 80, 0.02, 0.0);
    QV_CHECK(itm.has_value(), "a short-dated in-the-money price should invert");
    QV_CLOSE(*itm, 0.5, 1e-5, "the short-dated ITM implied vol should be 50%");
    QV_CHECK(!implied_vol(19.5, 100, 80, 0.5, 0.0).has_value(), "a price below intrinsic value has no implied vol");
    QV_CHECK(!implied_vol(120, 100, 100, 1, 0.0).has_value(), "a call cannot be worth more than the stock");
--- hint
Inside the loop: compute `diff = bs_call(...) - price`; stop when `|diff|` is tiny relative to the price; set `hi = sigma` if `diff > 0`, else `lo = sigma`; try `sigma - diff / vega`, and if it falls outside `(lo, hi)` use the midpoint instead.
:::

:::callout key Key takeaways
- Bisection is slow but guaranteed; Newton is fast near the root but can diverge; safeguarded hybrids and Brent's method get both speed and safety.
- An implied-volatility solver must reject prices outside $\max(S - Ke^{-rT}, 0) < C < S$, survive tiny vega, start from a good guess and use relative tolerances.
- Calibration minimises a weighted misfit: fit in volatility terms, transform parameters into valid ranges, and pick the optimiser for the landscape.
- Regularise towards yesterday's parameters and warm-start, so hedges stay stable.
- Monitor fit error, parameters at bounds and day-on-day jumps, and test by recovering known parameters.
:::

:::quiz
Q: What is the main advantage of a safeguarded Newton method over plain Newton–Raphson?
+ It keeps a bracket and falls back to bisection, so it cannot diverge, while staying fast near the root
- It does not need a starting point
- It converges cubically
- It avoids computing the function
H: Plain Newton can shoot off to nonsense when the slope is small. What does keeping a bracket around the root, with bisection as a fallback, guarantee?
E: Fast steps when they are safe, guaranteed progress when they are not.

Q: A call trades below $\max(S - Ke^{-rT}, 0)$. What should an implied-vol solver return?
+ An error: no volatility can produce a price below the no-arbitrage lower bound
- Zero volatility
- The last iterate
- A negative volatility
H: Even zero volatility gives a call price of at least the no-arbitrage lower bound. If the market price is below that, is there any volatility that matches it?
E: Failing loudly (for example with `std::expected`) prevents garbage from flowing into risk systems.

Q: Why does plain Newton often fail for deep out-of-the-money options?
+ Vega is nearly zero, so the step $-(\text{BS} - C)/\text{vega}$ becomes enormous
- Deep OTM options have no implied volatility
- The price is not monotonic in volatility
- Newton cannot handle small numbers
H: Newton's step divides by vega. What is a deep out-of-the-money option's vega, and what happens when you divide by something tiny?
E: A bracket and bisection fallback keep the iteration on track.

Q: Why fit implied volatilities (or vega-weighted prices) rather than raw prices when calibrating?
+ Raw price errors let expensive in-the-money options dominate the fit while cheap OTM options are ignored
- Implied volatilities are easier to compute
- Prices cannot be negative
- Optimisers only accept percentages
H: A \$30 in-the-money option and a \$0.10 out-of-the-money option might both be off by \$0.05. Which one does a price-error fit care about more, and is that fair?
E: Vol space puts every quote on a comparable scale.

Q: Why regularise a daily calibration towards yesterday's parameters?
+ Many parameter sets fit almost equally well; regularisation keeps parameters, and the hedges based on them, stable from day to day
- To make the fit more accurate
- Because yesterday's parameters are always right
- To avoid computing a Jacobian
H: If many different parameter sets fit almost equally well, the optimiser may jump between them every day. What would that do to hedges computed from those parameters?
E: Unstable parameters cause spurious hedge P&L even when the fit looks fine.
:::
