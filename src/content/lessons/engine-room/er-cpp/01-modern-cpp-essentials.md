---
id: cpp-modern-essentials
title: Modern C++ Essentials for Quant Code
summary: Move semantics, value categories, std::expected, constexpr, concepts and ranges — the C++17/20/23 features quant libraries are built on, and the tools that keep them safe.
minutes: 32
xp: 100
tags: c++, c++23, move semantics, std::expected, concepts, ranges
added: 0.3.0
---

[C++ for Quants](#/lesson/cpp-for-quants) covered the mental model: values and references, RAII and the standard containers. This lesson covers the **modern** language: the features added since C++11 that make quant code fast *and* hard to misuse. Every example runs in the [C++ Playground](#/labs/cpp-sandbox), so try them as you read.

## Value categories and move semantics

Every expression is either an **lvalue** (it has a name and an address you can take: `prices`) or an **rvalue** (a temporary about to disappear: `load_prices()`, `a + b`). That distinction lets C++ **move** instead of copy. When the source is about to die anyway, its resources can simply be stolen:

```cpp
std::vector<double> load_prices();          // returns millions of doubles

std::vector<double> a = load_prices();      // no copy: the result is moved (or constructed in place)
std::vector<double> b = a;                  // deep copy: a is still needed
std::vector<double> c = std::move(a);       // a's buffer is stolen; a is left valid but unspecified
```

Moving a `std::vector` copies three pointers instead of every element. Two facts that interviewers probe:

- **`std::move` moves nothing.** It is a cast to an rvalue reference, which *permits* a move constructor to be chosen.
- **A moved-from object is valid but unspecified.** You may assign to it or destroy it. Do not read from it.

Since C++17, returning a local object by value is free: **guaranteed copy elision** constructs it directly in the caller's storage. Write `return result;`, never `return std::move(result);`, which actually blocks the optimisation.

:::callout key The rule of zero
Classes that hold their resources in members that already manage themselves (`std::vector`, `std::unique_ptr`, `std::string`) need **no** hand-written copy or move constructors, assignment operators or destructor. The compiler generates correct ones. Write the "big five" only when a class owns a raw resource directly: a file handle, a socket, a block of memory from a custom allocator.
:::

If you do write a move constructor, mark it `noexcept`. When a `std::vector` grows, it moves its elements only if their move constructor cannot throw. Otherwise it copies them to keep its strong exception guarantee, which turns an O(n) pointer shuffle into a deep copy of every element.

## Errors without exceptions

Exceptions are fine for genuinely exceptional events. They are a poor fit for expected failures in hot paths, and many low-latency codebases avoid them entirely. Modern C++ gives you types that make failure part of the signature:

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

C++23 also gives `expected` monadic helpers (`and_then`, `transform`, `or_else`), so a pipeline of fallible steps can be chained without nested `if`s.

## Work at compile time

`constexpr` functions run at compile time when their arguments are constants, and at run time otherwise. `consteval` insists on compile time; `static_assert` checks facts during the build.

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

Anything decided at compile time costs nothing at run time, which is why low-latency code pushes configuration (message layouts, table sizes, enabled features) into templates and `constexpr`.

## Concepts: templates with contracts

Unconstrained templates accept anything and fail with pages of errors deep inside the instantiation. **Concepts** (C++20) state the requirements up front:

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

Pass something that is not callable with a `double` and the compiler says exactly that, at the call site.

## Ranges and views

The ranges library (C++20, extended in C++23) composes algorithms lazily:

```cpp
#include <ranges>
namespace rv = std::views;

auto big_trades = trades
                | rv::filter([](const Trade& t) { return t.qty >= 10'000; })
                | rv::transform(&Trade::price);           // a lazy view: nothing computed yet

double notional = std::ranges::fold_left(trades | rv::transform([](const Trade& t) { return t.price * t.qty; }), 0.0, std::plus{});
```

`std::span<T>` is a non-owning view of contiguous memory (pointer + length), the right parameter type for "some doubles, from wherever". C++23 adds `std::mdspan` for multi-dimensional views over a flat buffer, the natural type for matrices and volatility grids. Library support for `mdspan` is still arriving, so check your compiler.

## Formatting and printing

`std::format` (C++20) and `std::print`/`std::println` (C++23) give type-safe, fast formatting with Python-like syntax: `std::println("{} {:.4f}", symbol, price)`. They replace both `printf`'s lack of type safety and the verbosity of iostreams.

## Undefined behaviour and your safety net

C++ trusts you. Reading past the end of an array, overflowing a signed integer or using a dangling reference is **undefined behaviour**. The program may appear to work, then fail in production, or the optimiser may delete code you thought was running. Build the habit early:

- Compile with warnings as errors: `-Wall -Wextra -Wpedantic -Werror`.
- Run tests under **sanitizers**: `-fsanitize=address,undefined` catches out-of-bounds reads, use-after-free and signed overflow at the moment they happen.
- Use `clang-tidy` and look at the generated assembly ([Compiler Explorer](#/labs/cpp-sandbox)) when performance matters.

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

:::quiz
Q: After `auto b = std::move(a);` where `a` is a `std::vector`, what can you rely on?
+ `a` is valid but unspecified: you may assign to it or destroy it, but should not read it
- `a` is guaranteed to still hold its elements
- `a` has been destroyed
- Reading `a` is a compile error
E: `std::move` only casts; the move constructor leaves the source in some valid state, typically empty.

Q: Why should a move constructor be marked `noexcept`?
+ `std::vector` only moves elements when it grows if their move constructor cannot throw; otherwise it copies them
- It makes the move faster at run time
- The compiler refuses to call non-`noexcept` moves
- It enables copy elision
E: The vector's strong exception guarantee forces copies when moves might throw.

Q: What does `std::expected<double, std::string>` hold?
+ Either a `double` or an error `std::string`
- A `double` and a `std::string`
- An optional `double` with no error information
- A `std::string` that may be converted to a `double`
E: It is a value-or-error type: check `has_value()`, then use `*e` or `e.error()`.

Q: Which feature states the requirements on a template parameter, giving clear errors at the call site?
+ Concepts
- Macros
- Virtual functions
- `auto` return types
E: Concepts (C++20) constrain templates, e.g. `template <std::floating_point T>`.

Q: Since C++17, `return result;` of a local `std::vector` typically…
+ Constructs the object directly in the caller (copy elision) or moves it: never a deep copy
- Deep-copies the vector
- Requires `std::move(result)` to avoid a copy
- Returns a dangling reference
E: Writing `return std::move(result);` can actually prevent the elision.

Q: Which build flags catch out-of-bounds reads and signed overflow while tests run?
+ `-fsanitize=address,undefined`
- `-O3`
- `-march=native`
- `-ffast-math`
E: AddressSanitizer and UndefinedBehaviorSanitizer instrument the program and report the bug where it happens.
:::
