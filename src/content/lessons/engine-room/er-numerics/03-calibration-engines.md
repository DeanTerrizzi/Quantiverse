---
id: calibration-engines
title: Root Finding & Calibration Engines
summary: Bisection, Newton, Brent and safeguarded hybrids; implied-volatility solvers that never fail silently; and calibration as an engineering problem — objectives, transforms, warm starts and monitoring.
minutes: 28
xp: 90
tags: root finding, implied volatility, calibration, optimisation, c++
added: 0.3.0
---

Every morning a desk calibrates its models to the market: thousands of implied volatilities, curve points and model parameters, solved before trading starts. A solver that is fast 99.9% of the time but diverges on the remaining 0.1% is a production incident waiting to happen. This lesson is about solvers that are fast **and** robust.

## The root-finding toolbox

| Method | Speed | Needs | Failure mode |
|---|---|---|---|
| Bisection | linear: one bit per step | a bracket $[a, b]$ with a sign change | none, if the bracket is valid |
| Newton–Raphson | quadratic near the root | the derivative | diverges or cycles from a bad start; dies when $f' \approx 0$ |
| Secant | superlinear | two starting points | like Newton |
| Brent's method | superlinear, guaranteed | a bracket | none: the standard library choice |

The production pattern is a **safeguarded hybrid**: keep a bracket, take the fast Newton (or interpolation) step when it lands inside the bracket, and fall back to bisection when it does not. You get Newton's speed in the easy cases and bisection's guarantee in the hard ones. Brent's method is the classic polished version.

## Implied volatility without surprises

Inverting Black–Scholes looks easy, since price rises monotonically with σ, but the edge cases bite:

- **No solution exists** if the price breaks the no-arbitrage bounds: for a call, $\max(S - Ke^{-rT}, 0) < C < S$. Return an *error*, never a silent garbage number. This is exactly what `std::expected` is for ([Modern C++ Essentials](#/lesson/cpp-modern-essentials)).
- **Vega vanishes** for deep out-of-the-money or very short-dated options. A Newton step $\Delta\sigma = -(\text{BS} - C)/\text{vega}$ then shoots off to infinity.
- **The starting guess matters.** Brenner–Subrahmanyam's ATM approximation, $\sigma_0 \approx \sqrt{2\pi/T}\,C/S$, is a good default.
- **Tolerances must be relative.** A deep OTM option worth $10^{-5}$ needs a far tighter absolute price tolerance than an ATM option worth 10.

The industry standard is Peter Jäckel's "Let's Be Rational" (2015). Rational approximations give an initial guess so good that two Householder steps reach full machine precision for *any* input. Know that it exists; for most purposes a safeguarded Newton is enough.

## Calibration is optimisation

Calibrating a model (Heston, SABR, Hull–White) means minimising a misfit:
$$\min_\theta \sum_i w_i\,\big(\text{model}_i(\theta) - \text{market}_i\big)^2.$$
The engineering decisions:

- **What to fit.** Implied-vol errors, or price errors divided by vega, treat cheap OTM options fairly. Raw price errors let expensive ITM options dominate.
- **Parameter transforms.** Optimise unconstrained variables mapped to the valid domain: $\kappa = e^{x}$ for positive parameters, $\rho = \tanh(y)$ for correlations. Optimisers then cannot step outside it.
- **The optimiser.** Levenberg–Marquardt for least squares, with a Jacobian from AD or finite differences; Nelder–Mead when derivatives are unavailable (as in the [Heston lab](#/labs/heston)); a global search such as differential evolution, followed by local polishing, for nasty landscapes.
- **Stability.** Many parameter sets fit equally well. Regularise towards yesterday's parameters and **warm-start** from them, so parameters do not jump day to day. Traders hedge with these parameters.
- **Speed.** Reuse expensive pieces. A Heston characteristic-function grid serves every strike at one maturity, and quotes can be priced in parallel.

## Monitoring: calibration fails quietly

A calibration that "succeeds" with a terrible fit is worse than one that throws an error. Log and alert on fit error (RMSE in vol points), parameters hitting their bounds, large day-on-day parameter moves, and iteration counts. **Test** the engine by generating prices from known parameters, calibrating, and checking that you recover them.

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

:::quiz
Q: What is the main advantage of a safeguarded Newton method over plain Newton–Raphson?
+ It keeps a bracket and falls back to bisection, so it cannot diverge, while staying fast near the root
- It does not need a starting point
- It converges cubically
- It avoids computing the function
E: Fast steps when they are safe, guaranteed progress when they are not.

Q: A call trades below $\max(S - Ke^{-rT}, 0)$. What should an implied-vol solver return?
+ An error: no volatility can produce a price below the no-arbitrage lower bound
- Zero volatility
- The last iterate
- A negative volatility
E: Failing loudly (for example with `std::expected`) prevents garbage from flowing into risk systems.

Q: Why does plain Newton often fail for deep out-of-the-money options?
+ Vega is nearly zero, so the step $-(\text{BS} - C)/\text{vega}$ becomes enormous
- Deep OTM options have no implied volatility
- The price is not monotonic in volatility
- Newton cannot handle small numbers
E: A bracket and bisection fallback keep the iteration on track.

Q: Why fit implied volatilities (or vega-weighted prices) rather than raw prices when calibrating?
+ Raw price errors let expensive in-the-money options dominate the fit while cheap OTM options are ignored
- Implied volatilities are easier to compute
- Prices cannot be negative
- Optimisers only accept percentages
E: Vol space puts every quote on a comparable scale.

Q: Why regularise a daily calibration towards yesterday's parameters?
+ Many parameter sets fit almost equally well; regularisation keeps parameters, and the hedges based on them, stable from day to day
- To make the fit more accurate
- Because yesterday's parameters are always right
- To avoid computing a Jacobian
E: Unstable parameters cause spurious hedge P&L even when the fit looks fine.
:::
