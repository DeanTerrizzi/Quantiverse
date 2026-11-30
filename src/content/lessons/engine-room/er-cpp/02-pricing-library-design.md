---
id: pricing-library-design
title: Designing a Pricing Library
summary: Instruments, models, market data and engines — how production pricing libraries are structured, when to use virtual dispatch, templates or variants, and how QuantLib wires it all together.
minutes: 30
xp: 95
tags: c++, software design, payoffs, quantlib, design patterns
added: 0.3.0
---

A pricing function is easy. A pricing **library** that hundreds of people extend for years without breaking is a design problem. Most quant developer work happens inside one, so it pays to recognise the shapes they share.

## Separate *what* from *how*

Every mature library pulls apart four concerns:

| Concept | Answers | Examples |
|---|---|---|
| **Instrument** | What is the contract? | strike, expiry, schedule, notional, exercise style |
| **Model** | How does the world move? | Black–Scholes σ, Heston parameters, Hull–White a and σ |
| **Market data** | What do we observe today? | spot, discount curves, volatility surface |
| **Engine** | Which numerical method? | closed form, Monte Carlo, PDE, tree |

```cpp
double price = engine.price(instrument, model, market);
```

This split pays off immediately. The same European option can be priced by the closed-form engine in production and by a Monte Carlo engine in a test, which validates both. A new payoff needs no new engine, and a faster engine needs no change to any instrument.

## Payoffs: three ways to be polymorphic

**1. Runtime polymorphism (virtual functions).** The classic payoff hierarchy, still the right default for things chosen at run time, such as a product read from a trade file:

```cpp
struct Payoff {
    virtual ~Payoff() = default;
    virtual double operator()(double spot) const = 0;
    virtual std::unique_ptr<Payoff> clone() const = 0;   // the "virtual copy constructor"
};
```

A **factory** maps names from configuration (`"call"`, `"digital"`) to constructors, so new products are added without touching the code that builds them. Larger libraries use a **registry**: each payoff registers itself under its name at start-up.

**2. Static polymorphism (templates).** Inside a Monte Carlo loop that evaluates the payoff a hundred million times, a virtual call per path blocks inlining and vectorisation. Template the engine on the payoff type, constrained by a concept, and the compiler generates a specialised, fully inlined loop for each payoff. The cost is longer compile times and larger binaries.

**3. Closed sets (`std::variant` + `std::visit`).** When the set of types is fixed and known, a variant stores the object inline (no heap allocation, no pointer chasing), and `std::visit` dispatches with a jump table:

```cpp
using AnyPayoff = std::variant<Call, Put, Digital>;
double value = std::visit([&](const auto& p) { return p(spot); }, payoff);
```

| Need | Choose |
|---|---|
| Types decided at run time, open for extension | virtual functions + factory |
| Hot inner loops, types known at compile time | templates + concepts |
| A small closed set, no heap allocation | `std::variant` |

## How QuantLib does it

[QuantLib](https://www.quantlib.org), the open-source C++ library used across the industry, is worth studying even if you never use it:

- `Instrument` describes the contract. `PricingEngine` holds the method. Calling `instrument.NPV()` runs the engine.
- Market inputs (`Quote`s, term structures) are wrapped in `Handle`s, which can be relinked to new data.
- The **Observer pattern**: instruments observe their inputs. When a quote changes, dependants are *notified* but only recalculate **lazily**, the next time someone asks for a price (`LazyObject`). Thousands of instruments can depend on one curve without recomputing on every tick.
- A global evaluation date (`Settings::instance().evaluationDate()`) sets "today". It is convenient, but also a lesson in the hidden costs of global state in multi-threaded systems.

## Market data and threads

A pricing request should see a consistent **snapshot** of the market: spot, curves and vols from the same instant. The simplest thread-safe design is **immutable snapshots**: build a new market object when data changes, share it via `std::shared_ptr<const Market>`, and let in-flight calculations finish on the old one. No locks are needed on the read path.

## Testing a pricing library

Pricing code is unusually testable, because mathematics supplies the answers:

- **Identities:** put–call parity, digitals summing to discount factors, prices monotone in strike.
- **Limits:** zero volatility, expiry today, deep in and out of the money.
- **Cross-engine agreement:** Monte Carlo within about 3 standard errors of the closed form; PDE and tree converging to it as the grid refines.
- **Golden files:** today's prices for a fixed book, compared on every change, so any drift is flagged and explained.

[Git, Tests & Reproducible Research](#/lesson/reproducible-research) covers the tooling. In a pricing library, these tests are the specification.

:::exercise
id: cpp-payoff-factory
title: A payoff hierarchy and factory
lang: cpp
--- prompt
Complete the payoff hierarchy. Add `CallPayoff`, `PutPayoff` and `DigitalCallPayoff` (pays 1 if the spot is strictly above the strike) deriving from `Payoff`. Then implement the factory `make_payoff(name, strike)` for the names `"call"`, `"put"` and `"digital"`, returning `nullptr` for anything else. `price()` is written for you: it averages the payoff over simulated terminal spots and discounts.
--- starter
#include <algorithm>
#include <memory>
#include <string_view>
#include <vector>

struct Payoff {
    virtual ~Payoff() = default;
    virtual double operator()(double spot) const = 0;
};

// TODO: CallPayoff, PutPayoff, DigitalCallPayoff

std::unique_ptr<Payoff> make_payoff(std::string_view name, double strike) {
    return nullptr;
}

double price(const Payoff& payoff, const std::vector<double>& terminal_spots, double discount) {
    double sum = 0;
    for (double s : terminal_spots) sum += payoff(s);
    return discount * sum / static_cast<double>(terminal_spots.size());
}
--- solution
#include <algorithm>
#include <memory>
#include <string_view>
#include <vector>

struct Payoff {
    virtual ~Payoff() = default;
    virtual double operator()(double spot) const = 0;
};

struct CallPayoff : Payoff {
    double strike;
    explicit CallPayoff(double k) : strike(k) {}
    double operator()(double spot) const override { return std::max(spot - strike, 0.0); }
};

struct PutPayoff : Payoff {
    double strike;
    explicit PutPayoff(double k) : strike(k) {}
    double operator()(double spot) const override { return std::max(strike - spot, 0.0); }
};

struct DigitalCallPayoff : Payoff {
    double strike;
    explicit DigitalCallPayoff(double k) : strike(k) {}
    double operator()(double spot) const override { return spot > strike ? 1.0 : 0.0; }
};

std::unique_ptr<Payoff> make_payoff(std::string_view name, double strike) {
    if (name == "call") return std::make_unique<CallPayoff>(strike);
    if (name == "put") return std::make_unique<PutPayoff>(strike);
    if (name == "digital") return std::make_unique<DigitalCallPayoff>(strike);
    return nullptr;
}

double price(const Payoff& payoff, const std::vector<double>& terminal_spots, double discount) {
    double sum = 0;
    for (double s : terminal_spots) sum += payoff(s);
    return discount * sum / static_cast<double>(terminal_spots.size());
}
--- tests
    const std::vector<double> spots{80, 95, 100, 105, 130};
    auto call = make_payoff("call", 100);
    auto put = make_payoff("put", 100);
    auto dig = make_payoff("digital", 100);
    QV_CHECK(call && put && dig, "make_payoff should create call, put and digital payoffs");
    QV_CLOSE((*call)(130), 30, 1e-12, "the call pays 30 at a spot of 130");
    QV_CLOSE((*put)(80), 20, 1e-12, "the put pays 20 at a spot of 80");
    QV_CLOSE((*dig)(100), 0, 1e-12, "the digital pays nothing exactly at the strike");
    QV_CLOSE(price(*call, spots, 1.0), 7.0, 1e-12, "the average call payoff is (5 + 30) / 5 = 7");
    QV_CLOSE(price(*put, spots, 0.9), 4.5, 1e-12, "the put averages (20 + 5) / 5 = 5, discounted by 0.9");
    QV_CLOSE(price(*dig, spots, 1.0), 0.4, 1e-12, "two of five scenarios finish above the strike");
    QV_CHECK(make_payoff("straddle", 100) == nullptr, "unknown names should return nullptr");
--- hint
Each payoff stores its strike and overrides `double operator()(double spot) const override`. In the factory, compare the `string_view` with `==` and return `std::make_unique<CallPayoff>(strike)` and so on.
:::

:::quiz
Q: In a well-designed pricing library, what is the pricing engine responsible for?
+ The numerical method that values an instrument under a model
- The contractual terms of the trade
- Storing market quotes
- Choosing the model parameters
E: Instruments say what, models say how the world moves, engines say how to compute.

Q: Why template a Monte Carlo engine on the payoff type instead of calling a virtual payoff in the inner loop?
+ The compiler can inline the payoff and vectorise the loop, with no indirect call per path
- Virtual functions cannot return doubles
- Templates use less memory
- It makes the code compile faster
E: Static polymorphism trades compile time and binary size for speed in hot loops.

Q: When is `std::variant` with `std::visit` the best fit for payoffs?
+ When the set of payoff types is small, closed and known at compile time
- When users add new payoff types at run time from plugins
- When payoffs need to be shared between processes
- Never: it is slower than virtual functions
E: Variants store objects inline and dispatch via a jump table, with no heap allocation.

Q: What does QuantLib's Observer pattern achieve?
+ Instruments learn that an input changed and recalculate lazily the next time a price is requested
- Every instrument recalculates immediately on every tick
- Quotes are copied into each instrument
- Engines are chosen automatically
E: Lazy recalculation means one curve can feed thousands of instruments cheaply.

Q: What is a simple, lock-free way to give pricing threads a consistent market?
+ Publish immutable market snapshots via `shared_ptr<const Market>` and swap in a new one when data changes
- Let every thread update the shared market object in place
- Use a global variable for the spot price
- Copy every quote into every instrument
E: Readers never block; in-flight calculations keep their old snapshot alive.
:::
