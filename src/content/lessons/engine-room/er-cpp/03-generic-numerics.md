---
id: generic-numerics
title: Generic Programming & Automatic Differentiation
summary: Templates, function objects and lambdas for numerical code — and how operator overloading turns one templated pricer into exact Greeks via automatic differentiation.
minutes: 40
xp: 100
tags: c++, templates, lambdas, automatic differentiation, greeks, aad
added: 0.3.0
requires: cpp-modern-essentials, greeks
---

Numerical code is full of algorithms that shouldn't care what they work on. A root finder should solve *any* equation, and an integrator should integrate *any* function. **Generic programming** means writing such an algorithm once, for every type it could be used with. C++ templates do this with no cost when the program runs.

The same machinery powers one of the most valuable techniques in risk management: **automatic differentiation**, which turns a pricing function into exact Greeks, for free, without changing a line of the pricer.

## Templates are code generators

A function template is a recipe. Each time you call it with new types, the compiler stamps out a specialised copy and optimises it fully. Here's a **bisection** root finder: it keeps halving an interval in which the function changes sign until the interval is tiny.

```cpp
template <class F>
double bisect(F f, double lo, double hi, double tol = 1e-12) {
    double flo = f(lo);
    while (hi - lo > tol) {
        const double mid = 0.5 * (lo + hi);
        const double fm = f(mid);
        if ((fm < 0) == (flo < 0)) { lo = mid; flo = fm; } else { hi = mid; }
    }
    return 0.5 * (lo + hi);
}

double vol = bisect([&](double s) { return bs_call(S, K, T, r, s) - market_price; }, 1e-4, 5.0);
```

The last line finds an implied volatility, as in *Delta Hedging & Implied Volatility*: the volatility at which the model price minus the market price is zero. The **lambda**, written `[&](double s) { ... }`, is a small unnamed function defined on the spot. Its type is a unique, unnamed class, so `bisect` is instantiated just for it. The call `f(mid)` is inlined, which makes this as fast as writing the loop by hand.

## Function objects, lambdas and `std::function`

A **function object** is any class with an `operator()`, so its objects can be called like functions. A lambda is shorthand for one, and the variables it **captures** from the surrounding code become its data members. These two lines define the same thing:

```cpp
struct Discount { double r; double operator()(double t) const { return std::exp(-r * t); } };
auto discount = [r](double t) { return std::exp(-r * t); };   // the same, written as a lambda
```

The capture list in square brackets says what the lambda takes from outside:

- `[x]` copies `x` in; `[&x]` refers to the original. Capturing by reference in a lambda that outlives `x` is a classic **dangling-reference** bug: the lambda points at memory that's gone.
- `[=]` and `[&]` capture everything used, by copy or by reference. Explicit captures document dependencies better.

```cpp
std::function<double()> make_rate_getter() {
    double rate = 0.05;
    return [&rate] { return rate; };   // bug: rate is destroyed when this function returns
}
```

`std::function<double(double)>` can hold *any* callable with that signature: a function, a lambda, a function object. It **type-erases**: the concrete type is hidden behind an indirect call, and large lambdas may be stored on the heap. That's perfect for callbacks and configuration, but costly in an inner loop. As with payoffs in [Designing a Pricing Library](#/lesson/pricing-library-design), pass callables to numerical kernels as template parameters.

| Parameter style | Inlined? | Uses the heap? | Use for |
|---|---|---|---|
| `template <class F> … F f` | yes | no | hot numerical kernels |
| `std::function<…>` | no | possibly | stored callbacks, plugin hooks |
| function pointer | rarely | no | C APIs |

## Automatic differentiation

The usual way to compute a Greek is **bump-and-revalue**, also called finite differences: price again with the input nudged, and divide the change by the nudge. Delta, for instance, is about $(V(S + h) - V(S - h))/(2h)$. That needs extra pricings for every input, and its accuracy depends on picking the step $h$: too big and the formula's approximation is poor, too small and rounding errors take over ([Verifying Numerical Code](#/lesson/numerical-verification) shows why).

**Automatic differentiation (AD)** computes derivatives *exactly*, to machine precision, by applying the chain rule from *Calculus for Quants* to every arithmetic operation the program performs. It isn't a formula for the derivative worked out by hand, and it isn't an approximation: the program itself is differentiated, one operation at a time.

**Forward mode** uses **dual numbers**: each number carries a value *and* its derivative, and every operation updates both.

$$\begin{gathered} (a, a') + (b, b') = (a + b,\ a' + b'), \\ (a, a')\cdot(b, b') = (ab,\ a'b + ab'), \\ f\big((a, a')\big) = \big(f(a),\ f'(a)\,a'\big) \end{gathered}$$

:::symbols
**In words:** add values and add derivatives; multiply values and use the product rule for the derivative; apply a function to the value and the chain rule to the derivative.
$(a, a')$ — a dual number: a value $a$ and its derivative $a'$ with respect to the chosen input
$f$ — any elementary function, such as $\exp$, $\ln$ or $\sqrt{\phantom{x}}$
:::

For example, to differentiate $f(x) = x\ln x$ at $x = 3$, start with $x = (3, 1)$: the value 3, and derivative 1, because $dx/dx = 1$. Then $\ln x = (\ln 3, 1/3) \approx (1.0986, 0.3333)$, and the product rule gives $x \ln x = (3 \times 1.0986,\ 1 \times 1.0986 + 3 \times 0.3333) \approx (3.296, 2.099)$. The exact answer is $f'(3) = \ln 3 + 1 \approx 2.099$.

Write the pricer once as a template. Call it with `double` and you get a price. Call it with `Dual`, **seeding** a derivative of 1 on spot and 0 on everything else, and the same code returns the price *and* delta. Seed volatility instead and you get vega. The [C++ Playground](#/labs/cpp-sandbox) has a working example ("Automatic Greeks").

Forward mode costs roughly one extra pricing per input, like bumping, but without the step-size error.

**Reverse mode**, called the **adjoint** method or **AAD** (adjoint algorithmic differentiation), records the computation on a "tape", then sweeps backwards through it, passing sensitivities from the output back to every input with the chain rule. For example, take $f = (x + y) \times y$ at $x = 1$, $y = 2$:
1. Forward, recording each step: $u = x + y = 3$, then $f = u \times y = 6$.
2. Backward: $\partial f/\partial u = y = 2$, and $y$'s direct effect is $\partial f/\partial y = u = 3$.
3. Pass them back through $u = x + y$: $\partial f/\partial x = 2$, and $\partial f/\partial y = 3 + 2 = 5$.

One backward sweep gave both sensitivities. In general, reverse mode delivers the derivative of one output with respect to **every** input for a small constant multiple of a single pricing, whether there are 5 inputs or 5,000. That's why banks run [Counterparty Risk & XVA](#/lesson/xva) and portfolio risk on AAD: thousands of curve and volatility sensitivities in the time of a few revaluations.

:::callout note Expression templates
Libraries like Eigen go further. `a + b + c` on vectors returns a lightweight *expression object* instead of a result; the arithmetic happens in a single fused loop only when it is assigned. Operator overloading plus templates can remove the temporaries that would otherwise make high-level code slow.
:::

Without that trick, `a + b + c` would first build a whole temporary vector for `a + b`, then a second one for the result: two passes through memory and two allocations instead of one loop.

## The costs of templates

- **Compile time and program size** grow with every instantiation.
- **Error messages** used to be legendary, running to pages. Concepts ([Modern C++ Essentials for Quant Code](#/lesson/cpp-modern-essentials)) now report violations at the call site.
- **Everything lives in headers**, so a change recompiles every file that includes it. Large libraries contain this with **explicit instantiation**: compiling the template once, for a fixed list of types, in a single source file.

:::reveal Going deeper: AAD in production
- **Origins in finance.** Giles and Glasserman's 2006 article "Smoking adjoints" brought adjoint methods to Monte Carlo Greeks, and Antoine Savine's book *Modern Computational Finance* (2018) describes industrial AAD in detail.
- **Memory.** The tape records every operation, so a large simulation can need gigabytes. **Checkpointing** stores only some intermediate states and recomputes the rest during the backward sweep, trading time for memory.
- **Non-smooth payoffs.** A digital payoff's derivative is zero almost everywhere, so AD on the raw payoff gives a delta of zero. Production code **smooths** such payoffs (replacing the jump with a steep ramp) or uses likelihood-ratio methods.
- **Second order.** Gamma needs derivatives of derivatives: nest dual numbers, or run forward mode over reverse mode.
:::

Now finish a dual-number type and get exact delta and vega from a templated Black–Scholes pricer.

:::exercise
id: cpp-dual-numbers
title: Exact Greeks with dual numbers
lang: cpp
--- prompt
The templated Black–Scholes pricer below works for any number type that supports `+ - * /`, `exp`, `log`, `sqrt` and `norm_cdf`. Addition and subtraction are done. Finish the `Dual` type: implement multiplication and division (product and quotient rules), and `exp`, `log` and `sqrt` (chain rule), so that pricing with a seeded `Dual` returns exact delta and vega.
--- starter
#include <cmath>
#include <numbers>

struct Dual { double v, d; };   // value and derivative
Dual operator+(Dual a, Dual b) { return {a.v + b.v, a.d + b.d}; }
Dual operator-(Dual a, Dual b) { return {a.v - b.v, a.d - b.d}; }
Dual operator*(Dual a, Dual b) { return {a.v * b.v, 0.0}; }          // TODO: product rule
Dual operator/(Dual a, Dual b) { return {a.v / b.v, 0.0}; }          // TODO: quotient rule
Dual exp(Dual a) { return {std::exp(a.v), 0.0}; }                    // TODO: chain rule
Dual log(Dual a) { return {std::log(a.v), 0.0}; }                    // TODO
Dual sqrt(Dual a) { return {std::sqrt(a.v), 0.0}; }                  // TODO
Dual norm_cdf(Dual a) {
    const double pdf = std::exp(-0.5 * a.v * a.v) / std::sqrt(2 * std::numbers::pi);
    return {0.5 * std::erfc(-a.v / std::numbers::sqrt2), pdf * a.d};
}
Dual c(double x) { return {x, 0.0}; }

template <class T>
T bs_call(T S, T K, T t, T r, T sigma) {
    T sd = sigma * sqrt(t);
    T d1 = (log(S / K) + (r + c(0.5) * sigma * sigma) * t) / sd;
    return S * norm_cdf(d1) - K * exp(c(0.0) - r * t) * norm_cdf(d1 - sd);
}
--- solution
#include <cmath>
#include <numbers>

struct Dual { double v, d; };
Dual operator+(Dual a, Dual b) { return {a.v + b.v, a.d + b.d}; }
Dual operator-(Dual a, Dual b) { return {a.v - b.v, a.d - b.d}; }
Dual operator*(Dual a, Dual b) { return {a.v * b.v, a.d * b.v + a.v * b.d}; }
Dual operator/(Dual a, Dual b) { return {a.v / b.v, (a.d * b.v - a.v * b.d) / (b.v * b.v)}; }
Dual exp(Dual a) { const double e = std::exp(a.v); return {e, e * a.d}; }
Dual log(Dual a) { return {std::log(a.v), a.d / a.v}; }
Dual sqrt(Dual a) { const double s = std::sqrt(a.v); return {s, a.d / (2 * s)}; }
Dual norm_cdf(Dual a) {
    const double pdf = std::exp(-0.5 * a.v * a.v) / std::sqrt(2 * std::numbers::pi);
    return {0.5 * std::erfc(-a.v / std::numbers::sqrt2), pdf * a.d};
}
Dual c(double x) { return {x, 0.0}; }

template <class T>
T bs_call(T S, T K, T t, T r, T sigma) {
    T sd = sigma * sqrt(t);
    T d1 = (log(S / K) + (r + c(0.5) * sigma * sigma) * t) / sd;
    return S * norm_cdf(d1) - K * exp(c(0.0) - r * t) * norm_cdf(d1 - sd);
}
--- tests
    QV_CLOSE((Dual{2, 1} * Dual{3, 0}).d, 3.0, 1e-12, "product rule: d/dx (3x) = 3");
    QV_CLOSE((Dual{3, 0} / Dual{2, 1}).d, -0.75, 1e-12, "quotient rule: d/dx (3/x) at x = 2 is -3/4");
    QV_CLOSE(exp(Dual{0, 1}).d, 1.0, 1e-12, "d/dx e^x at 0 is 1");
    QV_CLOSE(log(Dual{2, 1}).d, 0.5, 1e-12, "d/dx ln x at 2 is 1/2");
    QV_CLOSE(sqrt(Dual{4, 1}).d, 0.25, 1e-12, "d/dx sqrt(x) at 4 is 1/4");
    const Dual delta = bs_call(Dual{100, 1}, c(100), c(1), c(0.05), c(0.2));
    QV_CLOSE(delta.v, 10.450583572185565, 1e-9, "the price itself must not change");
    QV_CLOSE(delta.d, 0.6368306511756191, 1e-9, "seeding spot should give delta = N(d1) = 0.6368");
    const Dual vega = bs_call(c(100), c(100), c(1), c(0.05), Dual{0.2, 1});
    QV_CLOSE(vega.d, 37.52403469169379, 1e-7, "seeding sigma should give vega = 37.52");
--- hint
Product rule: $(uv)' = u'v + uv'$. Quotient rule: $(u/v)' = (u'v - uv')/v^2$. Chain rule: $(e^u)' = e^u u'$, $(\ln u)' = u'/u$, $(\sqrt u)' = u'/(2\sqrt u)$.
:::

:::callout key Key takeaways
- Templates generate specialised, fully optimised code for each type; pass callables to numerical kernels as template parameters so that they inline.
- Lambdas are function objects; captures by reference must not outlive what they refer to.
- `std::function` holds any callable through type erasure: flexible for callbacks, slow in hot loops.
- Automatic differentiation applies the chain rule to every operation, giving exact derivatives without step-size error.
- Forward mode (dual numbers) costs about one pass per input; reverse mode (AAD) gives every input's sensitivity for a few pricings' cost.
- Templates cost compile time, program size and header dependencies.
:::

:::quiz
Q: Why pass a callable to a numerical kernel as a template parameter rather than a `std::function`?
+ The template version can be inlined with no indirect call or heap allocation
- `std::function` cannot hold lambdas
- Templates check the code at run time
- `std::function` is not allowed in C++23
H: `std::function` hides the callable's real type behind an indirect call (and sometimes a heap allocation). What can the compiler do when the exact type is a template parameter?
E: `std::function` type-erases the callable, which blocks inlining; templates generate specialised code.

Q: A lambda captures a local variable by reference and is stored to run later, after the function returns. What happens?
+ It holds a dangling reference: undefined behaviour when it runs
- The variable is automatically copied
- The compiler extends the variable's lifetime
- Nothing: references are always safe
H: A reference doesn't own anything: it points to something else. What happens to the local variable when the function returns?
E: Capture by value, or make sure the captured object outlives the lambda.

Q: With forward-mode dual numbers, what is the derivative part of $(a, a') \cdot (b, b')$?
+ $a'b + ab'$
- $a'b'$
- $a' + b'$
- $ab$
H: A dual number carries a value and its derivative. Multiplying two of them must apply a familiar rule from calculus for the derivative of a product.
E: It is the product rule, applied automatically at every multiplication.

Q: A book has 2,000 risk inputs and one price. Which method gives all 2,000 sensitivities most cheaply?
+ Reverse-mode AAD: all gradients for a small constant multiple of one pricing
- Bump-and-revalue: 2,000 extra pricings
- Forward-mode AD: about 2,000 passes
- Symbolic differentiation by hand
H: Bumping and forward mode both cost one extra pass per input. Reverse mode (adjoint) runs backwards once from the single output. How does its cost depend on the number of inputs?
E: Reverse mode's cost does not grow with the number of inputs, which is why it powers XVA and portfolio risk.

Q: What do expression templates (as in Eigen) avoid?
+ Temporary objects for intermediate results such as `a + b` inside `a + b + c`
- Virtual function calls
- Memory allocation for the final result
- Compile-time errors
H: Naively, `a + b + c` first builds a temporary vector for `a + b` and then adds `c`. Expression templates delay the work until assignment. What does that let them skip?
E: The expression is evaluated in one fused loop when assigned.
:::
