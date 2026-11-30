---
id: concurrency-low-latency
title: Concurrency for Low-Latency Systems
summary: The C++ memory model, atomics and memory ordering, the lock-free single-producer queue that connects trading threads, thread pinning, and how to measure latency honestly.
minutes: 32
xp: 100
tags: concurrency, atomics, lock-free, memory model, latency, c++
added: 0.3.0
---

A trading system is a pipeline of threads: a feed handler decodes market data, a strategy thread decides, an order gateway sends. The hand-offs between them must be **correct** under any interleaving and **fast**, measured in nanoseconds. This is the hardest and most interview-tested corner of C++.

## Data races and the memory model

If two threads access the same variable without synchronisation and at least one writes, that is a **data race**, which is undefined behaviour in C++. It is not just "you might read a stale value": the compiler and CPU are allowed to reorder, cache or tear the accesses.

Hardware reorders memory operations for speed. x86 is relatively strict ("total store order": it never reorders stores with other stores), while ARM and POWER reorder far more. Code that "works" on an Intel laptop can fail on an ARM server. The C++ **memory model** gives you portable guarantees through `std::atomic` and memory orders:

| Order | Guarantees | Typical use |
|---|---|---|
| `memory_order_relaxed` | atomicity only, no ordering | statistics counters |
| `memory_order_release` (store) + `memory_order_acquire` (load) | everything written before the release is visible after the acquire that reads it | publishing data to another thread |
| `memory_order_seq_cst` (default) | one global order of all such operations | the safe default; can cost extra fences |

The acquire/release pair is the workhorse. The producer writes data, then *releases* a flag or index. The consumer *acquires* it, then reads the data, which is now guaranteed visible.

## Locks, spinning and lock-free code

- A **mutex** is correct and simple. Uncontended, it is cheap, but contention can put a thread to sleep in the kernel, costing microseconds to wake. Fine for most code; deadly on a hot path.
- A **spinlock** busy-waits instead of sleeping. It is fast when critical sections are tiny and each thread has a dedicated core.
- **Lock-free** structures use atomic operations (compare-and-swap) so some thread always makes progress. They are hard to write correctly, with pitfalls like the **ABA problem**, where a value changes and changes back between your read and your CAS. Use proven implementations.

Even uncontended atomic read-modify-write instructions cost tens of cycles, and a contended cache line bounces between cores (see [Parallelism](#/lesson/parallelism)). The fastest synchronisation is the one you do not need.

## The SPSC queue: the workhorse of trading systems

With exactly **one producer and one consumer**, a ring buffer needs no locks and no compare-and-swap, just two atomic indices:

```text
producer: write slot[tail % N]  →  tail.store(tail + 1, release)
consumer: head != tail.load(acquire)?  →  read slot[head % N]  →  head.store(head + 1, release)
```

Design details that matter:

- **Capacity is a power of two**, so `index % N` becomes `index & (N - 1)`, with no division on the hot path.
- **Head and tail live on separate cache lines** (`alignas(64)`). Otherwise producer and consumer falsely share a line.
- **Indices grow without wrapping**; the buffer is full when `tail - head == N`.
- Production versions cache the other side's index locally to avoid reading the shared atomic on every operation.

## Taming the operating system

Microsecond latency means keeping the kernel out of the hot path:

- **Pin threads to cores** and **isolate** those cores from the scheduler (`isolcpus`, `taskset`), so the OS never preempts a critical thread.
- **Busy-poll** instead of blocking. A sleeping thread takes microseconds to wake; a spinning one reacts in nanoseconds, at the cost of a core.
- **Avoid system calls, allocation and page faults** after start-up. Preallocate pools, lock memory (`mlock`), pre-fault pages, and use huge pages.
- **Kernel bypass networking** (DPDK, or Solarflare/AMD Onload and `ef_vi`) delivers packets straight to user space. The most latency-critical logic may move to **FPGAs**.

## Measuring latency honestly

- Use **percentiles**, not averages. p50 says what is typical; p99 and p99.9 say what hurts. A trading system is judged by its tail.
- Measure with low-overhead clocks (`rdtsc`, or `std::chrono::steady_clock` calibrated against it) and record into preallocated **histograms** (HdrHistogram), not logs on the hot path.
- Beware **coordinated omission**. If the load generator waits for each response before sending the next request, slow responses suppress the very samples that would reveal them, and the tail looks far better than reality.
- For **tick-to-trade**, the time from a market-data packet arriving to the resulting order leaving, timestamp in hardware at the network card where possible.

:::exercise
id: cpp-spsc-queue
title: A lock-free SPSC ring buffer
lang: cpp
--- prompt
Implement the single-producer, single-consumer queue. `push` (producer only) returns `false` when full; `pop` (consumer only) returns `std::nullopt` when empty. Use the indices as described: they only grow; full means `tail - head == N`; the slot is `index & (N - 1)`. Order matters. The producer must write the slot **before** releasing the new `tail`, and the consumer must acquire `tail` **before** reading the slot. The tests include a real two-thread run moving 200,000 items.
--- starter
#include <array>
#include <atomic>
#include <cstddef>
#include <optional>
#include <thread>

template <class T, std::size_t N>
class SpscQueue {
    static_assert((N & (N - 1)) == 0, "capacity must be a power of two");
public:
    bool push(const T& item) { return false; }
    std::optional<T> pop() { return std::nullopt; }
    std::size_t size() const { return 0; }
private:
    std::array<T, N> buf_{};
    alignas(64) std::atomic<std::size_t> head_{0};   // next slot to read (written by the consumer)
    alignas(64) std::atomic<std::size_t> tail_{0};   // next slot to write (written by the producer)
};
--- solution
#include <array>
#include <atomic>
#include <cstddef>
#include <optional>
#include <thread>

template <class T, std::size_t N>
class SpscQueue {
    static_assert((N & (N - 1)) == 0, "capacity must be a power of two");
public:
    bool push(const T& item) {
        const std::size_t t = tail_.load(std::memory_order_relaxed);
        if (t - head_.load(std::memory_order_acquire) == N) return false;
        buf_[t & (N - 1)] = item;
        tail_.store(t + 1, std::memory_order_release);
        return true;
    }
    std::optional<T> pop() {
        const std::size_t h = head_.load(std::memory_order_relaxed);
        if (h == tail_.load(std::memory_order_acquire)) return std::nullopt;
        T item = buf_[h & (N - 1)];
        head_.store(h + 1, std::memory_order_release);
        return item;
    }
    std::size_t size() const { return tail_.load(std::memory_order_acquire) - head_.load(std::memory_order_acquire); }
private:
    std::array<T, N> buf_{};
    alignas(64) std::atomic<std::size_t> head_{0};
    alignas(64) std::atomic<std::size_t> tail_{0};
};
--- tests
    SpscQueue<int, 4> q;
    QV_CHECK(!q.pop().has_value(), "a new queue is empty");
    QV_CHECK(q.push(1) && q.push(2) && q.push(3) && q.push(4), "four items fit in a queue of capacity 4");
    QV_CHECK(!q.push(5), "a full queue must reject the fifth item");
    QV_CHECK(q.size() == 4, "size should be 4 when full");
    QV_CHECK(q.pop().value_or(-1) == 1 && q.pop().value_or(-1) == 2, "items come out in FIFO order");
    QV_CHECK(q.push(5) && q.push(6), "freed slots can be reused (wrap-around)");
    QV_CHECK(q.pop().value_or(-1) == 3 && q.pop().value_or(-1) == 4 && q.pop().value_or(-1) == 5 && q.pop().value_or(-1) == 6, "FIFO order across the wrap-around");
    QV_CHECK(!q.pop().has_value() && q.size() == 0, "empty again");
    {
        static SpscQueue<long, 1024> pipe;
        const long n = 200000;
        std::thread producer([&] { for (long i = 1; i <= n; ++i) while (!pipe.push(i)) {} });
        long sum = 0, last = 0, count = 0;
        bool ordered = true;
        while (count < n) {
            if (auto v = pipe.pop()) { ordered = ordered && *v == last + 1; last = *v; sum += *v; ++count; }
        }
        producer.join();
        QV_CHECK(ordered, "the consumer must see every item exactly once, in order");
        QV_CHECK(sum == n * (n + 1) / 2, "the two-thread transfer lost or duplicated items");
    }
--- hint
`push`: load `tail` (relaxed) and `head` (acquire); if `tail - head == N` it is full; write `buf_[tail & (N-1)]`, then `tail_.store(tail + 1, release)`. `pop` mirrors it: load `head` (relaxed) and `tail` (acquire), read the slot, then release `head + 1`.
:::

:::quiz
Q: Two threads read and write the same plain `int` without synchronisation. What does C++ say?
+ It is a data race: undefined behaviour
- One of the two values wins
- The program is correct on x86
- The compiler inserts a lock automatically
E: Use `std::atomic` or a mutex; "it works on my machine" is not a guarantee.

Q: A producer fills a buffer and then publishes an index with `store(release)`. What must the consumer use to safely read the buffer after seeing the new index?
+ An `acquire` load of the index
- A `relaxed` load of the index
- No atomic at all
- A mutex around the whole buffer
E: The release–acquire pair makes the producer's earlier writes visible to the consumer.

Q: Why does an SPSC ring buffer use a power-of-two capacity?
+ So `index % N` can be computed as `index & (N - 1)`, avoiding a slow division
- Memory must be allocated in powers of two
- The atomics require it
- It prevents the ABA problem
E: Bit masking costs about one cycle; integer division costs tens.

Q: Why put the queue's head and tail indices on separate cache lines?
+ The producer writes one and the consumer the other; sharing a line causes false sharing
- Atomics must be 64 bytes long
- To make the queue larger
- The compiler requires it
E: `alignas(64)` keeps each side's hot index private to its core.

Q: Why report latency percentiles such as p99 rather than the mean?
+ The tail is what hurts: rare slow events dominate risk, and averages hide them
- Means are hard to compute
- Percentiles are always smaller
- Exchanges require p99
E: Combine percentiles with care about coordinated omission when generating load.

Q: What does pinning a thread to an isolated core achieve?
+ The OS scheduler never preempts or migrates the critical thread, removing a major source of latency spikes
- It makes the core run at a higher clock speed
- It gives the thread more memory
- It enables hyper-threading
E: Combined with busy-polling, this keeps reaction times consistently low.
:::
