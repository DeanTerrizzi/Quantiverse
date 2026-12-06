---
id: cpp-for-quants
title: C++ for Quants
summary: Why trading systems and pricing libraries run on C++, and how to read and reason about quant C++ code — memory, RAII, the STL and latency habits.
minutes: 38
xp: 80
tags: c++, performance, low latency, engineering
added: 0.2.0
requires: python-numpy
---

Python is where research happens. **C++** is where much of it ends up running for real: the software that connects to exchanges, order books, market-making engines, risk systems and pricing libraries such as QuantLib. Quant developer and high-frequency trading (HFT) interviews test C++ directly, and even researchers are expected to read it.

You won't need to write C++ in this lesson. The goal is a mental model: enough to read quant C++ code and understand *why* it's fast. The exercise builds a classic C++ data structure in Python, so you can run it here. The Engine Room track then teaches C++ properly.

## Why C++?

Python is **interpreted**: a program called the interpreter reads your code and carries it out step by step while it runs. That's flexible, but slow. C++ is **compiled**: before the program ever runs, a **compiler** translates it into the processor's own machine code, which then runs directly at full speed. That brings three advantages:

- **Predictable speed.** There's no interpreter, and no **garbage collector**: the automatic memory cleaner that languages like Python and Java run from time to time, which can pause a program at the worst possible moment, such as in the middle of sending an order.
- **Control over memory.** You decide where data lives and how it's arranged. Memory layout often matters more for speed than the number of instructions.
- **Zero-cost abstractions.** You can write tidy, high-level code, and the compiler turns it into what you'd have written by hand.

The usual workflow: prototype in Python, rewrite the **hot path** (the small part of the code where most of the time is spent) in C++, and glue the two together with **pybind11**, a library that lets Python call C++ functions.

## A first look

Here's the Black–Scholes price of a call option, which you'll derive in the Orbit track, in C++:

```cpp
#include <cmath>   // load the standard math functions

// Phi(x): the chance a standard normal comes out below x
double norm_cdf(double x) { return 0.5 * std::erfc(-x / std::sqrt(2.0)); }

double bs_call(double S, double K, double T, double r, double sigma) {
    const double sqrtT = std::sqrt(T);
    const double d1 = (std::log(S / K) + (r + 0.5 * sigma * sigma) * T) / (sigma * sqrtT);
    const double d2 = d1 - sigma * sqrtT;
    return S * norm_cdf(d1) - K * std::exp(-r * T) * norm_cdf(d2);
}
```

How to read it, coming from Python:
- `#include <cmath>` loads a library, like `import`. Comments start with `//` instead of `#`.
- **Every variable and function has a declared type.** `double` means a decimal number (`int` is a whole number). `double norm_cdf(double x)` is a function that takes a `double` and returns a `double`. Because the compiler knows every type before the program runs (**static typing**), it can catch mistakes early and produce fast machine code.
- `std::` marks the standard library, like `np.` for NumPy.
- `const` promises a value never changes after it's set. The compiler enforces the promise, and readers know they can rely on it.
- Statements end with `;`, and curly brackets `{ }` group lines where Python uses indentation.

## Values, references and pointers

When you hand a variable to a function, C++ makes you choose *how*. An analogy: you can give someone a **photocopy** of a document, tell them **where the original is**, or write its address **on a slip of paper**.

| Syntax | Meaning | Use it for |
|---|---|---|
| `void f(Matrix m)` | **copy** (the photocopy): `f` gets its own Matrix | small types (`double`, `int`) |
| `void f(const Matrix& m)` | **reference** (the original), read-only: no copy | big inputs, which is most of the time |
| `void f(Matrix& m)` | a reference `f` may modify | outputs |
| `Matrix* p` | **pointer** (the slip of paper): an address, which may be blank (`nullptr`) or changed to point elsewhere | optional or changeable links |

Here `Matrix` stands for any big object, and `void` means the function returns nothing.

Passing a large object **by value** copies all of it on every call. For example, `double average(std::vector<double> v)` copies every price in `v` each time it's called, where `double average(const std::vector<double>& v)` copies nothing. That one missing `&` is a classic performance bug.

## Stack, heap and RAII

A program uses two main areas of memory:
- The **stack** holds each function's local variables. Think of a stack of plates: each function call puts its variables on top, and they're removed automatically when the function ends. Using the stack is essentially free.
- The **heap** is a large pool for data that must outlive a function, or whose size isn't known in advance. Asking for heap memory (with `new`) is slower, and every piece must be handed back exactly once. Forget, and the program slowly eats memory (a **memory leak**); hand it back twice, or keep using it afterwards, and the program can crash or silently corrupt data.

Modern C++ makes the handing back automatic with **RAII** ("Resource Acquisition Is Initialisation"). The idea is to tie every resource (memory, a file, a network connection) to an object:
- the object grabs the resource when it's created, in its **constructor** (its setup function);
- it releases the resource in its **destructor** (its cleanup function), which runs automatically when the object goes **out of scope**, that is, when the `{ }` block it was created in ends.

Cleanup then always happens, even when an error (an **exception**) interrupts the code.

```cpp
#include <memory>
auto book = std::make_unique<OrderBook>("AAPL");       // one owner: freed automatically
auto shared = std::make_shared<Curve>(dates, rates);   // shared: freed when the last owner is gone
```

These are **smart pointers**. `std::unique_ptr`, made by `make_unique`, owns its object alone and frees it when it goes out of scope. `std::shared_ptr` counts how many owners exist and frees the object when the last one disappears. (`auto` asks the compiler to work out the type.)

Rule of thumb: **never write `delete` in modern C++.** Use `std::unique_ptr` for single ownership, and `std::shared_ptr` only when ownership really is shared.

## Big-O: how the cost grows

Programmers describe speed with **Big-O notation**: how the work grows as the amount of data, $n$, grows.

| Notation | Name | Steps for $n = 1{,}000{,}000$ | Example |
|---|---|---|---|
| $O(1)$ | constant | about 1 | reading `v[5]` from an array |
| $O(\log n)$ | logarithmic | about 20 | looking up a word in a dictionary by halving |
| $O(n)$ | linear | about 1,000,000 | adding up every element |

Big-O deliberately ignores constant factors: a loop that's 50 times faster per step is still $O(n)$. As you'll see next, those constant factors can matter enormously.

## The STL toolbox

The **Standard Template Library** (STL) is C++'s built-in collection of containers and algorithms:

| Container | Lookup | Notes |
|---|---|---|
| `std::vector` | O(1) by index | elements side by side in memory, like a NumPy array: the default choice |
| `std::map` | O(log n) | keys kept **sorted** (in a self-balancing tree called a red-black tree): natural for order-book price levels |
| `std::unordered_map` | O(1) on average | a **hash table**, which computes where a key is stored from the key itself, e.g. order id → order |
| `std::deque` | O(1) at both ends | a double-ended queue: fast to add or remove at the front and back |

Why is walking through a `std::vector` far faster than walking a `std::list` (a **linked list**, where each element holds a pointer to the next), even though both are $O(n)$? The processor keeps small, very fast memories called **caches** next to it, and it fetches memory in chunks of 64 bytes. A vector's next element is usually already in the cache, delivered with the previous chunk, and the **prefetcher** (hardware that guesses what you'll read next) fetches the following ones early. A list's elements are scattered around memory, so every step can be a **cache miss**: a trip to main memory that costs as much as a hundred arithmetic operations.

:::callout warning Iterator invalidation
An **iterator** is a C++ bookmark pointing at one element of a container. A vector has room for a fixed number of elements (its *capacity*). When `push_back` (append) finds it full, the vector allocates a bigger block, moves every element there and frees the old block. Any pointers, references or iterators into the old block now point at freed memory: they're **dangling**, and using them is a serious bug. Call `reserve(n)` up front when you know the size, which also avoids repeated reallocations.
:::

## Polymorphism: virtual vs templates

**Polymorphism** means one piece of code working with many types: a pricer that handles calls, puts or any other payoff, for example.

```cpp
struct Payoff {                                    // the base class: what every payoff can do
    virtual ~Payoff() = default;                   // virtual destructor!
    virtual double operator()(double S) const = 0; // every payoff must say what it pays at price S
};
struct Call : Payoff {                             // a Call is a kind of Payoff
    double K;                                      // the strike price
    explicit Call(double k) : K(k) {}              // constructor: set the strike
    double operator()(double S) const override { return S > K ? S - K : 0.0; }
};
```

- `struct` defines a new type with data and functions. `Call : Payoff` makes `Call` a **derived class** of the **base class** `Payoff`.
- `operator()` lets the object be called like a function: `Call c(100); c(105)` gives 5.
- `S > K ? S - K : 0.0` means "if $S > K$ then $S - K$, otherwise 0": the call payoff $\max(S - K, 0)$.
- `virtual … = 0` means every derived class must provide this function, and `override` confirms that `Call` does.

There are two ways to choose which payoff's code runs:
- **Virtual functions** choose *while the program runs*, by looking up the right function in a hidden table (the **vtable**). That's flexible, but every call is an indirect jump that the compiler can't **inline** (paste the function's body directly into the caller to skip the call).
- **Templates** choose *at compile time*. `template <class Payoff> double price(const Payoff& p)` makes the compiler write a separate, specialised `price` for each payoff type, so it can inline everything. Hot loops in pricing and trading code favour templates.

The base class needs a **virtual destructor**. Delete a `Call` through a `Payoff*` pointer without one, and only the `Payoff` part gets cleaned up properly: the C++ standard calls this **undefined behaviour**, and in practice it typically leaks the derived part.

## Low-latency habits

**Latency** is the delay between an event, such as a price change, and your response, such as an order. In high-frequency trading, microseconds (millionths of a second) matter, which leads to some distinctive habits:

- **No memory allocation on the hot path.** Asking the heap for memory takes an unpredictable amount of time. Preallocate buffers at start-up.
- **Data-oriented design.** Store an array of all the prices and a separate array of all the sizes (a *struct of arrays*), so loops stream through memory instead of hopping around it.
- **Avoid unpredictable branches** (`if`s whose outcome keeps changing) in tight loops. The processor guesses the outcome and runs ahead; every wrong guess throws that work away. And keep hot data small enough to stay in the cache.
- **Measure.** Use **profilers** (tools that show where time goes), such as `perf` on Linux, and timestamps at every stage. Intuition about performance is often wrong.
- **Beware undefined behaviour.** Some mistakes, like a whole number overflowing its range, reading past the end of an array, or using a dangling reference, have no defined meaning in C++. They compile without complaint, may even pass your tests, then fail in production.

## The classic: a fixed-size ring buffer

Market-data code constantly needs "the last $N$ values", updated in $O(1)$ as each new value arrives, for rolling means, volumes and volatilities. The C++ answer is a **ring buffer**: an array of $N$ slots, allocated once and used in a circle.

- A `start` index marks the oldest value.
- Until the buffer is full, new values fill the empty slots.
- Once it's full, each new value overwrites the oldest one, and `start` moves forward one slot, wrapping back to 0 after the last slot.
- A running total makes the mean $O(1)$: add the new value, subtract the one being overwritten, and divide by the number of values. No loop over the window is needed.

For example, with 3 slots: push 5, 7 and 9, and the total is 21 (mean 7). Push 11: it overwrites the oldest value, 5, so the total becomes $21 - 5 + 11 = 27$, and the mean of the window (7, 9, 11) is 9.

The exercise is in Python, written the way you would in C++. A few Python details you'll need:
- `class` defines a new type of object, like a C++ `struct`. `__init__` is its constructor.
- `self` is the object itself, so `self.total` is this window's running total.
- `__len__` makes `len(w)` work.
- `%` is the remainder after division: `4 % 3` is 1, so `(start + 1) % capacity` wraps back to 0 at the end.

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

- Pointers vs references; `const` correctness (marking everything that shouldn't change as `const`); what `std::move` does.
- Why a base class needs a virtual destructor; what a vtable is.
- `std::map` vs `std::unordered_map`: speed, ordering, and whether iterators stay valid when elements are added.
- What happens on `push_back` when the capacity runs out, and which references become invalid.
- Design an order book: price levels in a sorted structure (or an array indexed by **tick**, the smallest allowed price step), a first-in-first-out queue of orders at each level, and a hash map from order id to order so cancellations take $O(1)$.

:::reveal Going deeper: move semantics and std::move
Copying a `std::vector` of a million prices copies a million numbers. But often the original is about to be thrown away anyway, like a temporary result returned from a function. **Move semantics** let the new object simply take over the old one's memory: copy one pointer and a size, and leave the old object empty.

C++ calls such temporaries **rvalues** (roughly, values that can only appear on the right of `=`). `std::move(x)` doesn't move anything by itself: it's a *cast* that tells the compiler "treat `x` as an rvalue; I'm finished with it", so the cheap move constructor is chosen instead of the copy constructor. After a move, `x` is still valid but its contents are unspecified, so don't rely on its value again.
:::

:::callout key Key takeaways
- C++ is compiled to machine code: predictable speed, no garbage-collector pauses, full control of memory.
- Pass big objects by `const&` to avoid copies; a pointer is an address that may be null.
- RAII ties resources to object lifetimes: destructors clean up automatically. Never write `delete`; use smart pointers.
- `std::vector` is the default container; contiguous memory is cache-friendly. `std::map` is sorted; `std::unordered_map` is a hash table with $O(1)$ average lookup.
- `push_back` can reallocate and invalidate iterators; `reserve` up front.
- Virtual functions choose at run time; templates at compile time. Polymorphic bases need virtual destructors.
:::

:::quiz
Q: Why can iterating a `std::vector` be much faster than iterating a `std::list`, even though both are O(n)?
+ Contiguous memory makes good use of the CPU cache and prefetcher
- Vectors use fewer bits per element
- Lists are interpreted at run time
- The compiler cannot optimise lists
H: Think about where the elements sit in memory. A vector stores them side by side; a list scatters them and links them with pointers. Which layout suits a CPU that loads memory in chunks?
E: Walking a linked list chases pointers to scattered addresses, causing cache misses at every step.

Q: What does RAII guarantee?
+ Resources are released automatically when the owning object goes out of scope
- Memory is always allocated on the stack
- Programs never leak file handles if you call `delete` correctly
- Objects are garbage-collected
H: RAII stands for \"Resource Acquisition Is Initialisation\": an object takes hold of a resource when it is created. What happens automatically when the object's scope ends?
E: Destructors run deterministically at scope exit, even when an exception is thrown.

Q: After `push_back` causes a vector to reallocate, iterators into it are…
+ Invalidated
- Still valid
- Automatically updated
- Converted to null pointers
H: When a vector runs out of room it moves every element to a new, bigger block of memory and frees the old one. Where do iterators into the old block now point?
E: The elements moved to a new buffer, so old iterators point at freed memory.

Q: Which container keeps its keys sorted, making it natural for order-book price levels?
+ `std::map`
- `std::unordered_map`
- `std::vector`
- `std::stack`
H: An order book needs its price levels in order, so you can find the best price and step through the levels. Which container is a sorted tree rather than a hash table or a plain list?
E: `std::map` is a balanced tree with O(log n) operations and ordered iteration.

Q: Why should a polymorphic base class have a virtual destructor?
+ So deleting a derived object through a base pointer runs the derived destructor
- To make the class abstract
- To make destruction faster
- Because constructors cannot be virtual
H: If you `delete` an object through a pointer to its base class, the compiler only sees the base type. How can it reach the derived class's destructor unless that call is virtual?
E: Without it, deleting through a base pointer is undefined behaviour and typically leaks the derived part.

Q: What is the average lookup complexity of `std::unordered_map`?
+ O(1)
- O(log n)
- O(n)
- O(n log n)
H: `std::unordered_map` is a hash table: it computes where a key is stored instead of searching for it.
E: It is a hash table: constant time on average, linear in the worst case.
:::
