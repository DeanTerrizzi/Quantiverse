---
id: pricing-library-design
title: Designing a Pricing Library
summary: Instruments, models, market data and engines — how production pricing libraries are structured, when to use virtual dispatch, templates or variants, and how QuantLib wires it all together.
minutes: 38
xp: 95
tags: c++, software design, payoffs, quantlib, design patterns
added: 0.3.0
requires: cpp-modern-essentials, black-scholes-formula
---

A pricing function is easy: a few lines of Black–Scholes. A pricing **library** that hundreds of people extend for years without breaking is a design problem. Banks and funds price thousands of different products, under many models, with several numerical methods, and new ones arrive every month.

Most quant developer work happens inside such a library, so it pays to recognise the shapes they share. This lesson covers how they're organised, three ways to handle many kinds of payoff, how the open-source library QuantLib does it, and how to test it all.

## Separate *what* from *how*

Every mature library pulls apart four concerns:

| Concept | Answers | Examples |
|---|---|---|
| **Instrument** | What is the contract? | strike, expiry, payment schedule, notional, exercise style |
| **Model** | How does the world move? | Black–Scholes σ, Heston parameters, Hull–White a and σ |
| **Market data** | What do we observe today? | spot, discount curves, volatility surface |
| **Engine** | Which numerical method? | closed form, Monte Carlo, PDE, tree |

A few of those words: the **notional** is the amount a contract's payments are calculated on; the **exercise style** says when an option can be used (European: only at expiry; American: any time); a **closed form** is an exact formula, like Black–Scholes. In code, the split looks like this:

```cpp
double price = engine.price(instrument, model, market);
```

and the pieces might start as simply as

```cpp
struct EuropeanOption    { double strike; double expiry; bool is_call; };   // instrument: the contract
struct BlackScholesModel { double vol; };                                   // model: how prices move
struct Market            { double spot; double rate; };                     // market data: today's inputs

struct AnalyticEngine   { double price(const EuropeanOption&, const BlackScholesModel&, const Market&) const; };
struct MonteCarloEngine { int paths; std::uint64_t seed;
                          double price(const EuropeanOption&, const BlackScholesModel&, const Market&) const; };
```

This split pays off immediately. The same European option can be priced by the closed-form engine in production and by a Monte Carlo engine in a test, which validates both. A new payoff needs no new engine, and a faster engine needs no change to any instrument.

## Payoffs: three ways to be polymorphic

**Polymorphism** means one interface working with many types: the engine shouldn't care whether it's pricing a call, a put or a digital. As in [C++ for Quants](#/lesson/cpp-for-quants), C++ offers several ways to get it, each with different costs.

**1. Runtime polymorphism (virtual functions).** The classic payoff hierarchy, still the right default for things chosen while the program runs, such as a product read from a trade file:

```cpp
struct Payoff {
    virtual ~Payoff() = default;
    virtual double operator()(double spot) const = 0;
    virtual std::unique_ptr<Payoff> clone() const = 0;   // the "virtual copy constructor"
};
```

The `= 0` makes each function **pure virtual**: every concrete payoff must supply its own. The virtual destructor makes it safe to delete a derived payoff through a `Payoff` pointer. And `clone()` exists because you can't copy an object you only know through a base-class pointer: the object has to copy itself.

A **factory** maps names from configuration files (`"call"`, `"digital"`) to code that builds the right object, so new products are added without touching the code that builds them. Larger libraries use a **registry**: each payoff registers itself under its name when the program starts.

**2. Static polymorphism (templates).** Inside a Monte Carlo loop that evaluates the payoff a hundred million times, a virtual call on every path is an indirect jump the compiler can't see through. It blocks **inlining** (pasting the function's body in place of the call) and **vectorisation** (processing several paths with each machine instruction). Instead, template the engine on the payoff type, constrained by a concept like the `Payoff` concept from [Modern C++ Essentials for Quant Code](#/lesson/cpp-modern-essentials), and the compiler generates a specialised, fully inlined loop for each payoff. The cost is longer compile times and larger programs.

**3. Closed sets (`std::variant` + `std::visit`).** When the set of types is fixed and known, a variant stores the object inline (no heap allocation, no pointer chasing), and `std::visit` dispatches with a **jump table**, a small array of addresses indexed by which type is held:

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

[QuantLib](https://www.quantlib.org), the open-source C++ library started in 2000 and used across the industry, is worth studying even if you never use it:

- `Instrument` describes the contract. `PricingEngine` holds the method. Calling `instrument.NPV()` (net present value: today's price) runs the engine.
- Market inputs (`Quote`s, term structures such as discount curves) are wrapped in `Handle`s: a pointer to a pointer, so every instrument holding the handle can be switched to new data in one step.
- The **Observer pattern**: instruments *observe* their inputs. When a quote changes, everything that depends on it is *notified*, but only recalculates **lazily**, the next time someone asks for a price (`LazyObject`). Thousands of instruments can depend on one curve without all recomputing on every tick.
- A global evaluation date (`Settings::instance().evaluationDate()`) sets "today". It's convenient, but also a lesson in the hidden costs of global state: two threads that want different "todays" collide.

## Market data and threads

A pricing request should see a consistent **snapshot** of the market: spot, curves and volatilities from the same instant. If a curve were updated halfway through pricing a swap, the first half of its cash flows would use old rates and the second half new ones.

The simplest thread-safe design is **immutable snapshots**. Never modify a market object once it's published. When data changes, build a new one and share it through a `std::shared_ptr<const Market>`, a reference-counted pointer that keeps the object alive until its last user lets go:

```cpp
std::atomic<std::shared_ptr<const Market>> current;              // C++20

void on_new_data(Market m) {                                     // writer: publish a new snapshot
    current.store(std::make_shared<const Market>(std::move(m)));
}

double price_trade(const Trade& t) {                             // reader: any thread
    auto snapshot = current.load();                              // keeps this snapshot alive
    return engine.price(t, *snapshot);                           // even if a new one is published
}
```

Calculations already in progress finish on the old snapshot, which is freed when the last of them is done. Readers never lock the market or see a half-finished update; the only coordination is the swap of a single pointer.

## Testing a pricing library

Pricing code is unusually testable, because mathematics supplies the answers:

- **Identities:** put–call parity, $C - P = S - Ke^{-rT}$, from *Put–Call Parity & Price Bounds*; a digital call plus a digital put with the same strike paying the discount factor $e^{-rT}$; call prices falling as the strike rises.
- **Limits:** zero volatility (the option is worth its discounted intrinsic value on the forward), expiry today (it's worth its payoff), deep in and out of the money.
- **Cross-engine agreement:** Monte Carlo within about 3 standard errors of the closed form, as in *Monte Carlo Methods*; PDE and tree engines converging to it as the grid is refined.
- **Golden files:** today's prices for a fixed book of trades, stored and compared on every code change, so any drift is flagged and explained.

For example, a parity test needs no reference prices at all:

```cpp
for (double strike : {80.0, 100.0, 120.0}) {
    const double c = engine.price(call(strike), model, market);
    const double p = engine.price(put(strike), model, market);
    assert(std::abs((c - p) - (spot - strike * std::exp(-rate * expiry))) < 1e-10);
}
```

[Git, Tests & Reproducible Research](#/lesson/reproducible-research) covers the tooling. In a pricing library, these tests are the specification.

:::reveal Going deeper: patterns, CRTP and type erasure
- **The patterns by name.** Engines are the *Strategy* pattern (swap the algorithm, keep the interface); the factory and registry are *Factory* patterns; QuantLib's notifications are *Observer*; `std::visit` is a modern *Visitor*. Knowing the names makes design discussions, and interviews, quicker.
- **CRTP.** In the "curiously recurring template pattern", a base class template takes the derived class as a parameter, `struct Call : PayoffBase<Call>`, so the base can call derived functions with no virtual dispatch. It was the standard way to get static polymorphism before concepts.
- **Type erasure.** A fourth option combines value semantics with run-time flexibility: a small wrapper class holds any type with the right interface, hiding a virtual call inside, the way `std::function` holds any callable. Users copy payoffs like plain values and never see a pointer. Sean Parent's talks on this style are worth watching.
:::

Now build a payoff hierarchy and a factory.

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

:::callout key Key takeaways
- Separate the instrument (what), the model (how the world moves), market data (what we observe) and the engine (how to compute), so each can change without touching the others.
- Virtual functions and factories suit types chosen at run time; templates and concepts suit hot loops; `std::variant` suits small closed sets.
- QuantLib wraps market data in relinkable handles and recalculates lazily through the Observer pattern.
- Give each pricing request an immutable market snapshot, shared through `shared_ptr<const Market>`.
- Test with identities, limits, cross-engine agreement and golden files: mathematics supplies the answers.
:::

:::quiz
Q: In a well-designed pricing library, what is the pricing engine responsible for?
+ The numerical method that values an instrument under a model
- The contractual terms of the trade
- Storing market quotes
- Choosing the model parameters
H: Split the jobs: the instrument says *what* is being priced and the model says *how the market moves*. What is left for the engine?
E: Instruments say what, models say how the world moves, engines say how to compute.

Q: Why template a Monte Carlo engine on the payoff type instead of calling a virtual payoff in the inner loop?
+ The compiler can inline the payoff and vectorise the loop, with no indirect call per path
- Virtual functions cannot return doubles
- Templates use less memory
- It makes the code compile faster
H: A virtual call in the inner loop is an indirect jump the compiler can't see through, millions of times. What can the compiler do when it knows the exact payoff type?
E: Static polymorphism trades compile time and binary size for speed in hot loops.

Q: When is `std::variant` with `std::visit` the best fit for payoffs?
+ When the set of payoff types is small, closed and known at compile time
- When users add new payoff types at run time from plugins
- When payoffs need to be shared between processes
- Never: it is slower than virtual functions
H: A `std::variant` can only hold one of the types listed when it is compiled. When is a fixed list of types a good fit?
E: Variants store objects inline and dispatch via a jump table, with no heap allocation.

Q: What does QuantLib's Observer pattern achieve?
+ Instruments learn that an input changed and recalculate lazily the next time a price is requested
- Every instrument recalculates immediately on every tick
- Quotes are copied into each instrument
- Engines are chosen automatically
H: With the Observer pattern, an instrument is told \"one of your inputs changed\". Does it recompute straight away, or only when someone next asks for its price?
E: Lazy recalculation means one curve can feed thousands of instruments cheaply.

Q: What is a simple, lock-free way to give pricing threads a consistent market?
+ Publish immutable market snapshots via `shared_ptr<const Market>` and swap in a new one when data changes
- Let every thread update the shared market object in place
- Use a global variable for the spot price
- Copy every quote into every instrument
H: If nobody ever changes a market object after it is published, readers don't need locks. How do you deliver new data then?
E: Readers never block; in-flight calculations keep their old snapshot alive.
:::
