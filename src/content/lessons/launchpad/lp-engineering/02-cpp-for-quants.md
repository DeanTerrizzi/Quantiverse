---
id: cpp-for-quants
title: C++ for Quants
summary: Why trading systems and pricing libraries run on C++, and how to read and reason about quant C++ code — memory, RAII, the STL and latency habits.
minutes: 26
xp: 80
tags: c++, performance, low latency, engineering
added: 0.2.0
---

Python is where research happens. **C++** is where much of it ends up: exchange gateways, order books, market-making engines, risk systems and pricing libraries such as QuantLib. Quant developer and HFT interviews test C++ directly, and even researchers are expected to read it. This lesson gives you the mental model. The exercise models a classic C++ data structure in Python, which you can run here.

## Why C++?

- **Predictable speed.** C++ compiles to machine code, with no interpreter and no garbage-collector pauses at the worst possible moment.
- **Control over memory.** You decide where data lives and how it is laid out, and memory layout often matters more than instruction count.
- **Zero-cost abstractions.** Templates and inlining let you write high-level code that compiles to what you would have written by hand.

The usual split: prototype in Python, port the hot path to C++, and glue the two together with **pybind11**.

## A first look

```cpp
#include <cmath>

double norm_cdf(double x) { return 0.5 * std::erfc(-x / std::sqrt(2.0)); }

double bs_call(double S, double K, double T, double r, double sigma) {
    const double sqrtT = std::sqrt(T);
    const double d1 = (std::log(S / K) + (r + 0.5 * sigma * sigma) * T) / (sigma * sqrtT);
    const double d2 = d1 - sigma * sqrtT;
    return S * norm_cdf(d1) - K * std::exp(-r * T) * norm_cdf(d2);
}
```

Every variable has a static type, `const` documents what does not change, and the standard library provides the maths.

## Values, references and pointers

| Syntax | Meaning | Use it for |
|---|---|---|
| `void f(Matrix m)` | **copy**: f gets its own Matrix | small types (`double`, `int`) |
| `void f(const Matrix& m)` | **reference**: no copy, read-only | big inputs, which is most of the time |
| `void f(Matrix& m)` | reference you may modify | output parameters |
| `Matrix* p` | **pointer**: an address, may be null | optional or re-seatable links |

Passing a large vector **by value** copies every element on every call. That one-character mistake (a missing `&`) is a classic performance bug.

## Stack, heap and RAII

Local variables live on the **stack**: allocation is essentially free and they disappear when the scope ends. `new` allocates on the **heap**, which is slower, and every allocation needs a matching release. Modern C++ automates the release with **RAII** (Resource Acquisition Is Initialisation): an object acquires a resource in its constructor and releases it in its destructor, so cleanup happens automatically and exception-safely when the object goes out of scope.

```cpp
#include <memory>
auto book = std::make_unique<OrderBook>("AAPL");   // freed automatically
auto shared = std::make_shared<Curve>(dates, rates); // reference-counted
```

Rule of thumb: **never write `delete` in modern code.** Use `std::unique_ptr` for single ownership and `std::shared_ptr` when ownership really is shared.

## The STL toolbox

| Container | Lookup | Notes |
|---|---|---|
| `std::vector` | O(1) by index | contiguous memory, the default choice |
| `std::map` | O(log n) | **sorted** keys (a red-black tree), natural for price levels |
| `std::unordered_map` | O(1) average | hash table, e.g. order id → order |
| `std::deque` | O(1) at both ends | queues, sliding windows |

Big-O hides the constant factors that matter in practice. Iterating a `std::vector` is far faster than walking a `std::list`, even though both are O(n), because contiguous memory uses the CPU cache and the prefetcher. A pointer chase can cost as much as a hundred arithmetic operations.

:::callout warning Iterator invalidation
`push_back` on a full vector allocates a bigger buffer and moves the elements. Any pointers, references or iterators into the old buffer are now **dangling**. Call `reserve()` up front when you know the size, which also avoids repeated reallocations.
:::

## Polymorphism: virtual vs templates

```cpp
struct Payoff {
    virtual ~Payoff() = default;               // virtual destructor!
    virtual double operator()(double S) const = 0;
};
struct Call : Payoff {
    double K;
    explicit Call(double k) : K(k) {}
    double operator()(double S) const override { return S > K ? S - K : 0.0; }
};
```

**Virtual functions** choose the implementation at run time. They are flexible, but each call goes through an indirect jump that the compiler cannot inline. **Templates** choose at compile time (`template <class Payoff> double price(const Payoff& p)`), so the compiler can inline everything. Hot loops in pricing and trading code favour templates.

The base class needs a **virtual destructor**: deleting a `Call` through a `Payoff*` without one is undefined behaviour.

## Low-latency habits

- **No allocation on the hot path.** Preallocate buffers and pools at start-up.
- **Data-oriented design.** Store arrays of prices and arrays of sizes (struct of arrays) so loops stream through memory.
- **Avoid unpredictable branches** in tight loops, and keep hot data small enough to stay in cache.
- **Measure.** Use profilers, `perf`, and timestamps at every stage. Intuition about performance is often wrong.
- **Beware undefined behaviour.** Signed integer overflow, out-of-bounds reads and dangling references compile cleanly, then fail in production.

## The classic: a fixed-size ring buffer

Market-data code constantly needs "the last N values" with an O(1) update, for rolling means, volumes and volatilities. The C++ answer is a **ring buffer**: a preallocated array plus a moving start index. It never allocates after construction, and a running sum makes the mean O(1).

:::exercise
id: ring-buffer
title: A ring buffer with O(1) rolling mean
--- prompt
Implement `RollingWindow(capacity)` the way you would in C++: preallocate a list of length `capacity` in the constructor and **never grow it**. `push(x)` adds a value, overwriting the oldest once the window is full. `mean()` returns the average of the values currently stored, in O(1) using a running sum. `len(w)` returns the number of stored values.
--- starter
class RollingWindow:
    def __init__(self, capacity):
        self.capacity = capacity
        self.buf = [0.0] * capacity   # preallocated: never append to this
        self.start = 0                # index of the oldest value
        self.size = 0
        self.total = 0.0

    def push(self, x):
        pass

    def mean(self):
        pass

    def __len__(self):
        return self.size

w = RollingWindow(3)
for x in [1, 2, 3, 4]:
    w.push(x)
print(w.mean())
--- solution
class RollingWindow:
    def __init__(self, capacity):
        self.capacity = capacity
        self.buf = [0.0] * capacity
        self.start = 0
        self.size = 0
        self.total = 0.0

    def push(self, x):
        if self.size < self.capacity:
            self.buf[(self.start + self.size) % self.capacity] = x
            self.size += 1
        else:
            self.total -= self.buf[self.start]
            self.buf[self.start] = x
            self.start = (self.start + 1) % self.capacity
        self.total += x

    def mean(self):
        return self.total / self.size if self.size else 0.0

    def __len__(self):
        return self.size

w = RollingWindow(3)
for x in [1, 2, 3, 4]:
    w.push(x)
print(w.mean())
--- tests
w = RollingWindow(3)
w.push(1); w.push(2)
assert len(w) == 2 and abs(w.mean() - 1.5) < 1e-12, "Partially filled window: mean of 1 and 2 is 1.5"
w.push(3)
assert abs(w.mean() - 2) < 1e-12, "Full window [1, 2, 3] has mean 2"
w.push(4)
assert len(w) == 3 and abs(w.mean() - 3) < 1e-12, "After pushing 4 the window is [2, 3, 4]"
w.push(10)
assert abs(w.mean() - 17 / 3) < 1e-12, "Window [3, 4, 10]"
assert len(w.buf) == 3, "Never grow the buffer: overwrite the oldest slot"
big = RollingWindow(100)
for i in range(1000):
    big.push(i)
assert abs(big.mean() - 949.5) < 1e-9, "Mean of the last 100 values 900..999 is 949.5"
--- hint
When full, subtract the value at `self.start` from the running total, overwrite it, then advance `self.start = (self.start + 1) % self.capacity`.
:::

## What interviews ask

- Pointer vs reference; `const` correctness; what `std::move` does (it *casts* to an rvalue so resources can be stolen instead of copied).
- Why a base class needs a virtual destructor; what a vtable is.
- `std::map` vs `std::unordered_map`: complexity, ordering, iterator stability.
- What happens on `push_back` when capacity runs out, and which references become invalid.
- Design an order book: price levels in a sorted structure (or an array indexed by tick), a FIFO queue per level, and a hash map from order id to order for O(1) cancels.

:::quiz
Q: Why can iterating a `std::vector` be much faster than iterating a `std::list`, even though both are O(n)?
+ Contiguous memory makes good use of the CPU cache and prefetcher
- Vectors use fewer bits per element
- Lists are interpreted at run time
- The compiler cannot optimise lists
E: Walking a linked list chases pointers to scattered addresses, causing cache misses at every step.

Q: What does RAII guarantee?
+ Resources are released automatically when the owning object goes out of scope
- Memory is always allocated on the stack
- Programs never leak file handles if you call `delete` correctly
- Objects are garbage-collected
E: Destructors run deterministically at scope exit, even when an exception is thrown.

Q: After `push_back` causes a vector to reallocate, iterators into it are…
+ Invalidated
- Still valid
- Automatically updated
- Converted to null pointers
E: The elements moved to a new buffer, so old iterators point at freed memory.

Q: Which container keeps its keys sorted, making it natural for order-book price levels?
+ `std::map`
- `std::unordered_map`
- `std::vector`
- `std::stack`
E: `std::map` is a balanced tree with O(log n) operations and ordered iteration.

Q: Why should a polymorphic base class have a virtual destructor?
+ So deleting a derived object through a base pointer runs the derived destructor
- To make the class abstract
- To make destruction faster
- Because constructors cannot be virtual
E: Without it, deleting through a base pointer is undefined behaviour and typically leaks the derived part.

Q: What is the average lookup complexity of `std::unordered_map`?
+ O(1)
- O(log n)
- O(n)
- O(n log n)
E: It is a hash table: constant time on average, linear in the worst case.
:::
