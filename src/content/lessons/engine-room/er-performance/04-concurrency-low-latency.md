---
id: concurrency-low-latency
title: Concurrency for Low-Latency Systems
summary: The C++ memory model, atomics and memory ordering, the lock-free single-producer queue that connects trading threads, thread pinning, and how to measure latency honestly.
minutes: 44
xp: 100
tags: concurrency, atomics, lock-free, memory model, latency, c++
added: 0.3.0
requires: parallelism
---

A trading system is a pipeline of threads. A **feed handler** thread decodes market data from the exchange, a **strategy** thread decides what to do, and an **order gateway** thread sends orders out. The hand-offs between these threads must be **correct**, however the threads' steps happen to interleave, and **fast**, measured in nanoseconds.

This is the hardest corner of C++, and the one interviewers probe most. This lesson builds it up from the basic rules to the lock-free queue at the heart of most trading systems, then covers how to keep the operating system out of the way and how to measure latency honestly.

## Data races and the memory model

When two threads use the same variable, they need **synchronisation**: some agreed way to make sure one thread's writes are seen properly by the other. If two threads access the same variable without synchronisation, and at least one of them writes, that's a **data race**. In C++ a data race is **undefined behaviour**: the language makes no promises at all about what the program does.

It's not just "you might read a slightly old value". Even `counter++` is three steps: read the value, add 1, write it back. If two threads each add 1 to a shared counter a million times, increments that overlap overwrite each other, and the total often comes out well short of 2 million. The compiler and the processor are also allowed to reorder, cache or split up the unsynchronised accesses.

Hardware reorders memory operations for speed. x86 is relatively strict: under its "total store order", stores are never reordered with other stores. ARM and POWER processors reorder far more, so code that "works" on an Intel laptop can fail on an ARM server.

The C++ **memory model** gives portable guarantees through `std::atomic` variables, whose operations are indivisible, and **memory orders**, which say what ordering each operation guarantees:

| Order | Guarantees | Typical use |
|---|---|---|
| `memory_order_relaxed` | atomicity only, no ordering | statistics counters |
| `memory_order_release` (store) + `memory_order_acquire` (load) | everything written before the release is visible after the acquire that reads it | publishing data to another thread |
| `memory_order_seq_cst` (default) | one global order of all such operations | the safe default; can cost extra fences |

A **fence** (or memory barrier) is an instruction that stops the processor moving memory operations across it, and it costs time.

The acquire/release pair is the workhorse. The producer writes the data, then *releases* a flag or index. The consumer *acquires* the flag, then reads the data, which is now guaranteed to be visible:

```cpp
int data = 0;
std::atomic<bool> ready{false};

// producer thread
data = 42;
ready.store(true, std::memory_order_release);    // publish

// consumer thread
while (!ready.load(std::memory_order_acquire)) {}  // wait for the flag
assert(data == 42);                                 // guaranteed: the acquire saw the release
```

With `relaxed` on either side, the consumer could see `ready == true` and still read the old `data`.

:::callout interview Interview favourite
"Can you use `volatile` instead of `std::atomic` to share a flag between threads?" No. In C++, `volatile` only stops the compiler from removing or merging accesses, which matters for hardware registers. It makes nothing indivisible and orders nothing between threads, so sharing a `volatile` variable is still a data race.
:::

## Locks, spinning and lock-free code

- A **mutex** (from *mutual exclusion*) lets only one thread at a time into a **critical section** of code. It's correct and simple. Uncontended, it's cheap. But when threads **contend** for it (several want it at once), a waiting thread is put to sleep by the **kernel**, the core of the operating system, and waking it takes microseconds. Fine for most code; deadly on a hot path.
- A **spinlock** **busy-waits**, checking again and again in a loop instead of sleeping. It's fast when critical sections are tiny and each thread has a core to itself.
- **Lock-free** data structures use atomic instructions instead of locks, so that some thread always makes progress. The key instruction is **compare-and-swap** (CAS): "if this variable still holds the value I read, replace it with my new value; otherwise tell me it changed". Lock-free structures are hard to get right. A classic pitfall is the **ABA problem**: a value changes from A to B and back to A between your read and your CAS, so the CAS succeeds even though the structure changed underneath you. Use proven implementations.

Even an uncontended atomic **read-modify-write** instruction (such as an atomic increment or a CAS) costs tens of cycles, and a contended cache line bounces between cores (see [Parallelism: SIMD, Multicore & GPUs](#/lesson/parallelism)). The fastest synchronisation is the one you don't need.

## The SPSC queue: the workhorse of trading systems

The threads in a trading pipeline usually talk through queues, and the most common is the **SPSC queue**: single producer, single consumer. With exactly one thread writing and one thread reading, a **ring buffer** (a fixed array used in a circle) needs no locks and no compare-and-swap, just two atomic counters. `tail` counts the items written so far and `head` counts the items read:

```text
producer: write slot[tail % N]  →  tail.store(tail + 1, release)
consumer: head != tail.load(acquire)?  →  read slot[head % N]  →  head.store(head + 1, release)
```

The producer writes the item first, then releases the new `tail`, so the consumer can't see the new item's slot before the item is in it. Releasing the new `head` tells the producer, in the same way, that the slot is free to reuse.

Design details that matter:

- **The capacity $N$ is a power of two**, so `index % N` becomes `index & (N - 1)`: a bit mask instead of a division on the hot path. With $N = 8$, index 10 lands in slot 2, because `10 & 7` and `10 % 8` both equal 2.
- **Head and tail live on separate cache lines** (`alignas(64)`). Otherwise the producer and consumer falsely share a line.
- **The counters only grow**, never wrapping back to zero; the number of items in the queue is `tail - head`, and the buffer is full when that equals $N$. A 64-bit counter incremented a billion times a second would take about 585 years to overflow.
- Production versions keep a local copy of the other side's counter, and only reread the shared atomic when that copy says the queue looks full (or empty), to avoid touching the shared line on every operation.

## Taming the operating system

Microsecond latency means keeping the operating system out of the hot path:

- **Pin threads to cores**, and **isolate** those cores from the scheduler (`isolcpus`, `taskset`). The **scheduler** decides which thread runs on which core, and normally it can **preempt** your thread (pause it to run something else) or move it to another core at any moment. Isolated, the critical thread keeps its core to itself.
- **Busy-poll** instead of blocking. A sleeping thread takes microseconds to wake; a spinning one reacts in nanoseconds, at the cost of a whole core.
- **Avoid system calls, allocation and page faults** after start-up. A **system call** asks the kernel to do something, which is slow. A **page fault** happens the first time a new page of memory is touched, when the kernel steps in to map it. So allocate all memory up front, lock it into RAM (`mlock`) so it's never swapped out, touch every page during start-up, and use huge pages.
- **Kernel bypass networking** (DPDK, or Solarflare/AMD Onload and `ef_vi`) delivers network packets straight to your program, skipping the kernel's network stack. The most latency-critical logic may move to **FPGAs**, chips whose circuits are configured to run the logic directly in hardware.

## Measuring latency honestly

- Use **percentiles**, not averages. The **p99** latency is the value that 99% of measurements fall below; the median is p50. p50 says what's typical; p99 and p99.9 say what hurts. A trading system is judged by its **tail**, the rare slow cases.
- Measure with low-overhead clocks (`rdtsc`, which reads the processor's time-stamp counter in a few nanoseconds, or `std::chrono::steady_clock`). Record into preallocated **histograms** (HdrHistogram), not into log files on the hot path.
- Beware **coordinated omission**. If the load generator waits for each response before sending the next request, a stall also stops the requests that would have measured it. The tail then looks far better than reality.
- For **tick-to-trade**, the time from a market-data packet arriving to the resulting order leaving, take timestamps in hardware at the network card where possible.

For example, suppose 1,000 orders are measured: 980 take 5 µs and 20 take 1 ms (1,000 µs). The mean is $(980 \times 5 + 20 \times 1{,}000)/1{,}000 = 24.9$ µs, a time no order actually took. The median, 5 µs, describes the typical order, and p99, 1 ms, shows that 2% of orders are 200 times slower.

Coordinated omission works like this. A load generator meant to send one request per millisecond waits for each reply. The system freezes for 100 ms once. The generator records a single 100 ms sample, but the roughly 99 requests that should have gone out during the freeze, each of which would have waited up to 99 ms, are never sent, so they're never recorded.

:::reveal Going deeper: progress guarantees, seqlocks and memory reclamation
- **Progress guarantees.** A **blocking** algorithm can stall every thread if one thread is paused while holding a lock. **Lock-free** means some thread always makes progress. **Wait-free** means every thread finishes each operation in a bounded number of its own steps. The SPSC queue above is wait-free.
- **Linearisability** is the standard correctness condition for concurrent data structures: every operation must appear to take effect instantly at some moment between its start and its end, so the history can be explained by some one-at-a-time order.
- **Seqlocks** suit one writer and many readers of small data, such as the best bid and ask. The writer increments a version counter before and after each update; a reader copies the data and retries if the version was odd or changed meanwhile. Readers never block the writer.
- **Memory reclamation.** A lock-free structure can't free a node while another thread might still be reading it. **Hazard pointers** and **RCU** (read-copy-update) solve this, and C++26 adds both to the standard library.
- **Tools.** ThreadSanitizer (`-fsanitize=thread`) detects data races at run time. Model checkers such as CDSChecker explore every allowed reordering of small concurrent programs.
:::

Now implement the SPSC ring buffer. The order of operations matters as much as the operations themselves.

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

:::callout key Key takeaways
- A data race (unsynchronised access, at least one write) is undefined behaviour in C++. Use `std::atomic` or a mutex.
- Release/acquire is the workhorse ordering: write the data, release the flag; acquire the flag, read the data.
- Mutexes can put threads to sleep for microseconds; lock-free code avoids that but is hard to write, so use proven designs.
- The SPSC ring buffer needs only two atomic counters: power-of-two capacity, counters on separate cache lines, write then release.
- Pin and isolate critical threads, busy-poll, and avoid system calls, allocation and page faults on the hot path.
- Judge latency by percentiles and the tail, and watch out for coordinated omission.
:::

:::quiz
Q: Two threads read and write the same plain `int` without synchronisation. What does C++ say?
+ It is a data race: undefined behaviour
- One of the two values wins
- The program is correct on x86
- The compiler inserts a lock automatically
H: The C++ memory model has a name for two threads accessing the same plain variable, at least one of them writing, with no synchronisation. What does the standard say such a program does?
E: Use `std::atomic` or a mutex; "it works on my machine" is not a guarantee.

Q: A producer fills a buffer and then publishes an index with `store(release)`. What must the consumer use to safely read the buffer after seeing the new index?
+ An `acquire` load of the index
- A `relaxed` load of the index
- No atomic at all
- A mutex around the whole buffer
H: `release` and `acquire` come as a pair. A release store \"publishes\" earlier writes; what kind of load is needed to \"receive\" them?
E: The release–acquire pair makes the producer's earlier writes visible to the consumer.

Q: Why does an SPSC ring buffer use a power-of-two capacity?
+ So `index % N` can be computed as `index & (N - 1)`, avoiding a slow division
- Memory must be allocated in powers of two
- The atomics require it
- It prevents the ABA problem
H: With a power-of-two capacity $N$, wrapping an index around is just keeping its low bits. Which cheap operation keeps low bits, compared with a division?
E: Bit masking costs about one cycle; integer division costs tens.

Q: Why put the queue's head and tail indices on separate cache lines?
+ The producer writes one and the consumer the other; sharing a line causes false sharing
- Atomics must be 64 bytes long
- To make the queue larger
- The compiler requires it
H: One core writes the head and another writes the tail. If both live in the same 64-byte line, what happens every time either core writes?
E: `alignas(64)` keeps each side's hot index private to its core.

Q: Why report latency percentiles such as p99 rather than the mean?
+ The tail is what hurts: rare slow events dominate risk, and averages hide them
- Means are hard to compute
- Percentiles are always smaller
- Exchanges require p99
H: If 99 orders take 5 µs and 1 takes 5 ms, the average looks fine. Which number tells you about the slow ones that actually lose money?
E: Combine percentiles with care about coordinated omission when generating load.

Q: What does pinning a thread to an isolated core achieve?
+ The OS scheduler never preempts or migrates the critical thread, removing a major source of latency spikes
- It makes the core run at a higher clock speed
- It gives the thread more memory
- It enables hyper-threading
H: Normally the operating system can pause your thread or move it to another core at any moment. What does dedicating a core to the thread prevent?
E: Combined with busy-polling, this keeps reaction times consistently low.
:::
