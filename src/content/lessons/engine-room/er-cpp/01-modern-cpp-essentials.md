---
id: cpp-modern-essentials
title: Modern C++ Essentials for Quant Code
summary: Move semantics, value categories, std::expected, constexpr, concepts and ranges — the C++17/20/23 features quant libraries are built on, and the tools that keep them safe.
minutes: 42
xp: 100
tags: c++, c++23, move semantics, std::expected, concepts, ranges
added: 0.3.0
requires: cpp-for-quants
---

[C++ for Quants](#/lesson/cpp-for-quants) covered the mental model: values and references, RAII and the standard containers. This lesson covers the **modern** language. C++ gets a new standard every three years (C++11, 14, 17, 20, 23), and the features added since C++11 make quant code fast *and* hard to misuse. Job interviews probe them, and every serious pricing library uses them.

Every example runs in the [C++ Playground](#/labs/cpp-sandbox), so try them as you read.

## Value categories and move semantics

Copying a `std::vector` of a million prices means allocating 8 MB of fresh memory and duplicating every number. Often that's pure waste, because the original is about to be thrown away anyway. **Move semantics** lets C++ hand over the original's memory instead of copying it.

To know when that's safe, C++ sorts every expression into a **value category**. An **lvalue** has a name and an address you can take, and it sticks around: `prices`. An **rvalue** is a temporary that's about to disappear: `load_prices()`, `a + b`. When the source is an rvalue, nobody can use it afterwards, so its resources can simply be stolen:

```cpp
std::vector<double> load_prices();          // returns millions of doubles

std::vector<double> a = load_prices();      // no copy: the result is moved (or constructed in place)
std::vector<double> b = a;                  // deep copy: a is still needed
std::vector<double> c = std::move(a);       // a's buffer is stolen; a is left valid but unspecified
```

Inside, a `std::vector` is just three pointers into a block of memory on the heap: where the data starts, where it ends, and where the reserved space ends. Moving one copies those three pointers instead of every element, then empties the source. Two facts that interviewers probe:

- **`std::move` moves nothing.** It's a cast to an rvalue reference: it labels its argument "you may steal from this", which *permits* a move constructor to be chosen.
- **A moved-from object is valid but unspecified.** You may assign to it or destroy it. Don't read from it.

Returning a local object by value is cheap too. Compilers construct it directly in the caller's storage, which is called **copy elision**, and when they can't, the return moves it automatically. Since C++17, elision is guaranteed when you return a temporary, such as `return std::vector<double>(n);`. So write `return result;`, never `return std::move(result);`, which actually blocks the optimisation.

:::callout key The rule of zero
Classes that hold their resources in members that already manage themselves (`std::vector`, `std::unique_ptr`, `std::string`) need **no** hand-written copy or move constructors, assignment operators or destructor. The compiler generates correct ones. Write the "big five" only when a class owns a raw resource directly: a file handle, a socket, a block of memory from a custom allocator.
:::

The "big five" are the copy constructor, copy assignment, move constructor, move assignment and destructor. For example, this class copies, moves and cleans up correctly with no extra code, because its members already know how:

```cpp
struct PriceSeries {
    std::string symbol;
    std::vector<double> prices;   // copying, moving and freeing all handled by the members
};
```

If you do write a move constructor, mark it `noexcept`, a promise that it can't throw an exception. When a `std::vector` grows, it moves its elements to a bigger block of memory. It also guarantees that if anything goes wrong halfway, the vector is left exactly as it was (the **strong exception guarantee**). A move that might throw could leave elements half-moved, so the vector moves only if the move constructor is `noexcept`. Otherwise it copies every element instead, turning a quick pointer shuffle into a deep copy of everything.

## Errors without exceptions

An **exception** is C++'s built-in way of reporting failure: `throw` jumps out of the current function, through as many callers as necessary, to the nearest `catch`. Exceptions are fine for genuinely exceptional events. They're a poor fit for *expected* failures in **hot paths**, the code that runs on every market-data update or order, because throwing is slow and unpredictable, and many low-latency codebases avoid exceptions entirely. Modern C++ gives you types that make failure part of the function's signature instead:

| Type | Holds | Use it for |
|---|---|---|
| `std::optional<T>` | a `T`, or nothing | "maybe a value": a cache lookup, a root that may not exist |
| `std::expected<T, E>` (C++23) | a `T`, or an error `E` | operations that fail for a reason you want to report |
| `std::variant<A, B, C>` | exactly one of a closed set | "one of these payoff types", parser tokens |

```cpp
#include <expected>

std::expected<double, std::string> implied_vol(double price, const Option& o) {
    if (price <= intrinsic(o)) return std::unexpected("price below intrinsic value");
    return solve_for_vol(price, o);           // a double converts to the success state
}

if (auto vol = implied_vol(4.2, opt)) use(*vol);
else log_warning(vol.error());
```

`std::unexpected(...)` builds the error state. The `if` tests whether a value is present; inside, `*vol` is the `double`, and `vol.error()` is the message. The caller can't forget that the function might fail: the type says so.

C++23 also gives `expected` chaining helpers: `and_then` runs the next fallible step only if the last one succeeded, `transform` changes the value, and `or_else` handles the error. A pipeline of fallible steps then reads top to bottom, without nested `if`s:

```cpp
auto cents = parse_price(text)                // std::expected<double, std::string>
                 .and_then(check_positive)    // also returns std::expected<double, std::string>
                 .transform([](double p) { return std::lround(p * 100); });
```

## Work at compile time

`constexpr` functions run at compile time when their arguments are constants, and at run time otherwise. `consteval` insists on compile time; `static_assert` checks a fact during the build and stops compilation if it's false.

```cpp
constexpr double year_fraction(int days) { return days / 365.0; }
static_assert(year_fraction(365) == 1.0);

constexpr auto make_factorials() {
    std::array<double, 21> f{1.0};
    for (int i = 1; i < 21; ++i) f[i] = f[i - 1] * i;
    return f;
}
constexpr auto FACT = make_factorials();      // a lookup table baked into the binary
```

Here the compiler runs `make_factorials` itself, and the finished table of $0!$ to $20!$ is stored in the program: no time is spent computing it when the program runs. Anything decided at compile time costs nothing at run time, which is why low-latency code pushes configuration (message layouts, table sizes, enabled features) into templates and `constexpr`.

## Concepts: templates with contracts

A **template** is code with a placeholder type, which the compiler fills in, or **instantiates**, for each type you use it with. Unconstrained templates accept anything, and when you pass the wrong type they fail with pages of errors from deep inside the instantiation. **Concepts** (C++20) state the requirements up front:

```cpp
#include <concepts>

template <class P>
concept Payoff = requires(const P& p, double spot) {
    { p(spot) } -> std::convertible_to<double>;
};

template <Payoff P>
double expected_payoff(const P& payoff, std::span<const double> spots) {
    double sum = 0;
    for (double s : spots) sum += payoff(s);
    return sum / spots.size();
}
```

The `requires` block reads: "for a `P` called `p` and a `double` called `spot`, the expression `p(spot)` must compile and give something convertible to `double`". Any function, lambda or object that can be called with a spot price qualifies. Pass something that isn't callable with a `double` and the compiler says exactly that, at the call site. The standard library supplies ready-made concepts such as `std::floating_point` and `std::integral`.

## Ranges and views

The ranges library (C++20, extended in C++23) chains algorithms with the `|` operator, and does so **lazily**: a view describes a computation, and nothing is computed until you loop over it.

```cpp
#include <ranges>
namespace rv = std::views;

auto big_trades = trades
                | rv::filter([](const Trade& t) { return t.qty >= 10'000; })
                | rv::transform(&Trade::price);           // a lazy view: nothing computed yet

double notional = std::ranges::fold_left(trades | rv::transform([](const Trade& t) { return t.price * t.qty; }), 0.0, std::plus{});
```

`big_trades` holds no prices yet; looping over it filters and converts one trade at a time, with no temporary vectors. `fold_left` (C++23) adds up the values, starting from 0.0. A view doesn't own its data: if `trades` is destroyed while a view of it still exists, the view **dangles**, pointing at memory that's gone.

`std::span<T>` is a non-owning view of a block of contiguous memory (a pointer plus a length), the right parameter type for "some doubles, from wherever": a vector, an array or part of a buffer. C++23 adds `std::mdspan` for multi-dimensional views over a flat buffer, the natural type for matrices and volatility grids. Library support for `mdspan` is still arriving, so check your compiler.

## Formatting and printing

`std::format` (C++20) and `std::print`/`std::println` (C++23) give type-safe, fast formatting with Python-like syntax: `std::println("{} {:.4f}", symbol, price)` prints the symbol and the price to 4 decimal places. They replace both C's `printf`, which can't check that the types match the format, and the wordy `std::cout << ...` style of iostreams.

## Undefined behaviour and your safety net

C++ trusts you. Reading past the end of an array, overflowing a signed integer or using a reference to an object that no longer exists is **undefined behaviour** (UB): the language makes no promises at all about what happens. The program may appear to work, then fail in production. Worse, the optimiser is allowed to assume UB never happens, so it may delete code you thought was running: a check like `if (x + 1 < x)`, meant to catch overflow, can legally be removed. Build the habit early:

- Compile with warnings as errors: `-Wall -Wextra -Wpedantic -Werror`.
- Run tests under **sanitizers**: `-fsanitize=address,undefined` catches out-of-bounds reads, use-after-free and signed overflow at the moment they happen. The instrumented program runs perhaps twice as slowly, which is fine for tests.
- Use `clang-tidy`, a tool that flags suspicious code, and when performance matters, read the **assembly**, the machine instructions the compiler actually produced: the [C++ Playground](#/labs/cpp-sandbox) can show it, using Compiler Explorer.

:::reveal Going deeper: the full value categories and perfect forwarding
- **Five categories, not two.** C++ actually has *prvalues* (pure temporaries, like `a + b`), *xvalues* ("expiring" values, like the result of `std::move(a)`) and *lvalues*. Lvalues and xvalues together are *glvalues* (they have an identity); prvalues and xvalues together are *rvalues* (they can be moved from).
- **Forwarding references.** In a template, `T&&` with a deduced `T` binds to anything, lvalue or rvalue. `std::forward<T>(x)` then passes `x` on in its original category, so a wrapper can hand a temporary to a constructor without copying it. This **perfect forwarding** is how `emplace_back` and `std::make_unique` build objects in place.
- **Moves aren't always cheap.** A `std::string` short enough to fit inside the object itself (often up to 15 characters, the *small-string optimisation*) has no heap buffer to steal, so moving it copies its characters. A `std::array` move copies every element.
:::

Now practise `std::expected`, `std::string_view` (a non-owning view of text: a pointer plus a length, like `std::span` for characters) and `std::from_chars`.

:::exercise
id: cpp-parse-trade
title: Parse a trade with std::expected
lang: cpp
--- prompt
Market data often arrives as text. Implement `parse_trade`, which turns `"SYMBOL,PRICE,QTY"` (for example `"AAPL,189.25,300"`) into a `Trade`. Return `std::unexpected` with exactly these messages on failure:

- `"expected 3 fields"` when there are not exactly three comma-separated fields,
- `"empty symbol"`,
- `"bad price"` when the price does not parse completely or is not positive,
- `"bad quantity"` when the quantity does not parse completely or is not positive.

Use `std::string_view` (no copies while parsing) and `std::from_chars`, which parses numbers without allocating or using locales.
--- starter
#include <charconv>
#include <expected>
#include <string>
#include <string_view>

struct Trade {
    std::string symbol;
    double price;
    long qty;
};

std::expected<Trade, std::string> parse_trade(std::string_view line) {
    // 1. find the two commas (and make sure there is no third)
    // 2. check the symbol, then parse price and quantity with std::from_chars
    return std::unexpected("not implemented");
}
--- solution
#include <charconv>
#include <expected>
#include <string>
#include <string_view>

struct Trade {
    std::string symbol;
    double price;
    long qty;
};

std::expected<Trade, std::string> parse_trade(std::string_view line) {
    const auto c1 = line.find(',');
    if (c1 == std::string_view::npos) return std::unexpected("expected 3 fields");
    const auto c2 = line.find(',', c1 + 1);
    if (c2 == std::string_view::npos || line.find(',', c2 + 1) != std::string_view::npos) return std::unexpected("expected 3 fields");

    const std::string_view sym = line.substr(0, c1);
    const std::string_view px = line.substr(c1 + 1, c2 - c1 - 1);
    const std::string_view qt = line.substr(c2 + 1);
    if (sym.empty()) return std::unexpected("empty symbol");

    double price = 0;
    auto [pend, perr] = std::from_chars(px.data(), px.data() + px.size(), price);
    if (perr != std::errc{} || pend != px.data() + px.size() || price <= 0) return std::unexpected("bad price");

    long qty = 0;
    auto [qend, qerr] = std::from_chars(qt.data(), qt.data() + qt.size(), qty);
    if (qerr != std::errc{} || qend != qt.data() + qt.size() || qty <= 0) return std::unexpected("bad quantity");

    return Trade{std::string(sym), price, qty};
}
--- tests
    auto t = parse_trade("AAPL,189.25,300");
    QV_CHECK(t.has_value(), "a valid line should parse");
    QV_CHECK(t->symbol == "AAPL" && t->qty == 300, "symbol and quantity should match the input");
    QV_CLOSE(t->price, 189.25, 1e-12, "price should be 189.25");
    QV_CHECK(!parse_trade("AAPL,189.25").has_value() && parse_trade("AAPL,189.25").error() == "expected 3 fields", "two fields is an error");
    QV_CHECK(parse_trade("A,1,2,3").error() == "expected 3 fields", "four fields is an error");
    QV_CHECK(parse_trade(",10,5").error() == "empty symbol", "an empty symbol is an error");
    QV_CHECK(parse_trade("AAPL,abc,300").error() == "bad price", "an unparseable price is an error");
    QV_CHECK(parse_trade("AAPL,-1,300").error() == "bad price", "a negative price is an error");
    QV_CHECK(parse_trade("MSFT,410.5,12x").error() == "bad quantity", "trailing junk in the quantity is an error");
--- hint
`line.find(',')` and `line.find(',', start)` locate the commas; `substr` gives views without copying. `std::from_chars(first, last, value)` returns `{ptr, ec}`: success means `ec == std::errc{}` and `ptr == last`.
:::

:::callout key Key takeaways
- Moving steals a temporary's resources instead of copying them. `std::move` is only a cast; a moved-from object is valid but unspecified.
- Return locals by value: copy elision or an automatic move makes it cheap. Never write `return std::move(result);`.
- Follow the rule of zero, and mark any move constructor you do write `noexcept`.
- Use `std::optional`, `std::expected` and `std::variant` to make failure and alternatives part of the type, especially on hot paths.
- `constexpr` moves work to compile time; concepts give templates clear contracts; ranges compose lazy views; `std::span` passes contiguous data without owning it.
- Undefined behaviour is silent and dangerous: use warnings as errors, sanitizers and `clang-tidy`.
:::

:::quiz
Q: After `auto b = std::move(a);` where `a` is a `std::vector`, what can you rely on?
+ `a` is valid but unspecified: you may assign to it or destroy it, but should not read it
- `a` is guaranteed to still hold its elements
- `a` has been destroyed
- Reading `a` is a compile error
H: `std::move` doesn't move anything by itself; it lets the vector's move constructor steal `a`'s buffer. After a theft, what state is the victim allowed to be in?
E: `std::move` only casts; the move constructor leaves the source in some valid state, typically empty.

Q: Why should a move constructor be marked `noexcept`?
+ `std::vector` only moves elements when it grows if their move constructor cannot throw; otherwise it copies them
- It makes the move faster at run time
- The compiler refuses to call non-`noexcept` moves
- It enables copy elision
H: When a vector grows it must transfer its elements to new memory, and it promises not to lose them if something throws halfway. When is moving them safe enough to keep that promise?
E: The vector's strong exception guarantee forces copies when moves might throw.

Q: What does `std::expected<double, std::string>` hold?
+ Either a `double` or an error `std::string`
- A `double` and a `std::string`
- An optional `double` with no error information
- A `std::string` that may be converted to a `double`
H: The name says it: you *expected* a `double`, but something might have gone wrong instead. Does it hold both, or one or the other?
E: It is a value-or-error type: check `has_value()`, then use `*e` or `e.error()`.

Q: Which feature states the requirements on a template parameter, giving clear errors at the call site?
+ Concepts
- Macros
- Virtual functions
- `auto` return types
H: C++20 added a way to name requirements such as \"T must be a floating-point type\" and attach them to a template. Which option is that language feature?
E: Concepts (C++20) constrain templates, e.g. `template <std::floating_point T>`.

Q: Since C++17, `return result;` of a local `std::vector` typically…
+ Constructs the object directly in the caller (copy elision) or moves it: never a deep copy
- Deep-copies the vector
- Requires `std::move(result)` to avoid a copy
- Returns a dangling reference
H: Since C++17 the compiler may build the returned object directly in the caller's space. Even when it can't, which is cheaper for a local vector: a copy or a move?
E: Writing `return std::move(result);` can actually prevent the elision.

Q: Which build flags catch out-of-bounds reads and signed overflow while tests run?
+ `-fsanitize=address,undefined`
- `-O3`
- `-march=native`
- `-ffast-math`
H: You want tools that watch memory accesses and arithmetic while the program runs and stop at the first bug. Which flags turn on the \"sanitizers\"?
E: AddressSanitizer and UndefinedBehaviorSanitizer instrument the program and report the bug where it happens.
:::
