---
id: generic-numerics
title: Generic Programming & Automatic Differentiation
summary: Templates, function objects and lambdas for numerical code — and how operator overloading turns one templated pricer into exact Greeks via automatic differentiation.
minutes: 30
xp: 100
tags: c++, templates, lambdas, automatic differentiation, greeks, aad
added: 0.3.0
---

Numerical code is full of algorithms that should not care what they work on. A root finder should solve *any* function, and an integrator should integrate *any* integrand. C++ templates express that genericity with no run-time cost, and the same machinery powers one of the most valuable techniques in risk management: **automatic differentiation**.

## Templates are code generators

A function template is a recipe. Each time you call it with new types, the compiler stamps out a specialised copy and optimises it fully:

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

The lambda's type is a unique, unnamed class, so `bisect` is instantiated just for it. The call `f(mid)` is inlined, which makes this as fast as hand-writing the loop.

## Function objects, lambdas and `std::function`

A **function object** is any class with `operator()`. A **lambda** is shorthand for one, with captures becoming data members:

- `[x]` copies `x` in; `[&x]` refers to it. Capturing by reference in a lambda that outlives `x` is a classic dangling-reference bug.
- `[=]` and `[&]` capture everything used. Explicit captures document dependencies better.

`std::function<double(double)>` can hold *any* callable with that signature. It **type-erases**: the concrete type is hidden behind an indirect call, and large lambdas may be stored on the heap. That is perfect for callbacks and configuration, but costly in an inner loop. As with payoffs, pass callables to numerical kernels as template parameters.

| Parameter style | Inlined? | Heap allocation? | Use for |
|---|---|---|---|
| `template <class F> … F f` | yes | no | hot numerical kernels |
| `std::function<…>` | no | possibly | stored callbacks, plugin hooks |
| function pointer | rarely | no | C APIs |

## Automatic differentiation

Greeks by **bump-and-revalue** (finite differences) need an extra pricing per input, and their accuracy depends on picking a step size ([Verifying Numerical Code](#/lesson/numerical-verification) shows why). **Automatic differentiation (AD)** computes derivatives *exactly*, to machine precision, by applying the chain rule to every arithmetic operation the program performs.

**Forward mode** uses **dual numbers**: carry a value *and* its derivative.
$$(a, a') + (b, b') = (a + b,\ a' + b'), \qquad (a, a')\cdot(b, b') = (ab,\ a'b + ab'), \qquad f\big((a, a')\big) = \big(f(a),\ f'(a)\,a'\big).$$

Write the pricer once as a template. Call it with `double` and you get a price. Call it with `Dual`, seeding derivative 1 on spot, and the same code returns price *and* delta. Seed volatility instead and you get vega. The [C++ Playground](#/labs/cpp-sandbox) has a working example ("Automatic Greeks").

Forward mode costs roughly one extra pricing per input, like bumping, but without the step-size error. **Reverse mode** (the **adjoint** method, **AAD**) records the computation, then sweeps backwards through it. It delivers the derivative of one output with respect to **every** input for a small constant multiple of a single pricing, whether there are 5 inputs or 5,000. That is why banks run [XVA](#/lesson/xva) and portfolio risk on AAD: thousands of curve and volatility sensitivities in the time of a few revaluations.

:::callout note Expression templates
Libraries like Eigen go further. `a + b + c` on vectors returns a lightweight *expression object* instead of a result; the arithmetic happens in a single fused loop only when it is assigned. Operator overloading plus templates can remove the temporaries that would otherwise make high-level code slow.
:::

## The costs of templates

- **Compile time and binary size** grow with every instantiation.
- **Error messages** used to be legendary. Concepts ([Modern C++ Essentials](#/lesson/cpp-modern-essentials)) now report violations at the call site.
- **Everything lives in headers**, so a change recompiles every file that includes it. Large libraries use explicit instantiation to contain this.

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

:::quiz
Q: Why pass a callable to a numerical kernel as a template parameter rather than a `std::function`?
+ The template version can be inlined with no indirect call or heap allocation
- `std::function` cannot hold lambdas
- Templates check the code at run time
- `std::function` is not allowed in C++23
E: `std::function` type-erases the callable, which blocks inlining; templates generate specialised code.

Q: A lambda captures a local variable by reference and is stored to run later, after the function returns. What happens?
+ It holds a dangling reference: undefined behaviour when it runs
- The variable is automatically copied
- The compiler extends the variable's lifetime
- Nothing: references are always safe
E: Capture by value, or make sure the captured object outlives the lambda.

Q: With forward-mode dual numbers, what is the derivative part of $(a, a') \cdot (b, b')$?
+ $a'b + ab'$
- $a'b'$
- $a' + b'$
- $ab$
E: It is the product rule, applied automatically at every multiplication.

Q: A book has 2,000 risk inputs and one price. Which method gives all 2,000 sensitivities most cheaply?
+ Reverse-mode AAD: all gradients for a small constant multiple of one pricing
- Bump-and-revalue: 2,000 extra pricings
- Forward-mode AD: about 2,000 passes
- Symbolic differentiation by hand
E: Reverse mode's cost does not grow with the number of inputs, which is why it powers XVA and portfolio risk.

Q: What do expression templates (as in Eigen) avoid?
+ Temporary objects for intermediate results such as `a + b` inside `a + b + c`
- Virtual function calls
- Memory allocation for the final result
- Compile-time errors
E: The expression is evaluated in one fused loop when assigned.
:::
