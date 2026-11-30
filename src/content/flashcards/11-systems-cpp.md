---
id: systems-cpp
title: Systems & C++ for Quant Devs
description: Latency numbers, caches, branches, concurrency and modern C++ — the facts quant-developer interviews expect.
icon: Cpu
---

Q: Rough latencies: L1, L2, L3, DRAM
A: About 1 ns (4 cycles), 3–5 ns, 10–20 ns, and 80–100 ns (hundreds of cycles).

Q: Cache-line size on x86, and how many doubles it holds
A: 64 bytes, so 8 doubles. (Apple M-series chips use 128-byte lines.)

Q: The three Cs of cache misses
A: Compulsory (first touch), capacity (working set too big), conflict (too many lines map to one set). Multicore adds a fourth: coherence.

Q: Average memory access time
A: AMAT = hit time + miss rate × miss penalty.

Q: Why can a power-of-two matrix width be slow to walk by columns?
A: Every row maps to the same cache set, causing conflict misses. Pad each row by a cache line.

Q: Structure of arrays vs array of structs
A: SoA packs each field contiguously, so loops that read one field use every byte of every cache line fetched.

Q: Typical branch misprediction penalty
A: About 15–20 cycles on modern x86. Branchless code (cmov, masks) avoids it, at the cost of always computing both paths.

Q: Processor performance equation
A: CPU time = instruction count × cycles per instruction × clock period.

Q: Amdahl's and Gustafson's laws
A: Amdahl: $S = 1/(f + (1-f)/n)$, capped at $1/f$. Gustafson (problem grows with machine): $S = n - f(n-1)$.

Q: False sharing
A: Threads writing different variables in the same cache line force the line to bounce between cores. Fix with `alignas(64)` padding.

Q: Release/acquire in one sentence
A: Everything written before a release store is visible to a thread whose acquire load reads that store.

Q: Why SPSC ring buffers use power-of-two capacities
A: `index & (N-1)` replaces a slow modulo, and indices can grow freely; full means `tail - head == N`.

Q: What `std::move` does
A: Casts to an rvalue reference so a move constructor or assignment can be chosen. A moved-from object is valid but unspecified.

Q: Why mark move constructors `noexcept`?
A: `std::vector` only moves elements on reallocation if their move constructor cannot throw; otherwise it copies them.

Q: `std::optional` vs `std::expected`
A: `optional<T>`: a value or nothing. `expected<T, E>` (C++23): a value or an error explaining why.

Q: Virtual functions vs templates for payoffs
A: Virtual: flexible at run time, but blocks inlining. Templates: inlined and vectorisable, at the cost of compile time and binary size. `std::variant` suits closed sets.

Q: Forward vs reverse automatic differentiation
A: Forward (dual numbers): about one pass per input. Reverse (AAD): all input sensitivities for a small multiple of one pricing.

Q: Best relative bump for a central-difference delta
A: About $\varepsilon^{1/3} \approx 10^{-5}$ for noise-free pricers: it balances truncation $O(h^2)$ against rounding $O(\varepsilon/h)$.

Q: Signed integer overflow in C++
A: Undefined behaviour. Unsigned arithmetic wraps. Catch it in tests with `-fsanitize=undefined`.

Q: Tick-to-trade
A: Time from a market-data packet arriving to the resulting order leaving, ideally timestamped in hardware.

Q: SEC Rule 15c3-5
A: The Market Access Rule: pre-trade risk controls (size, price, credit, exposure) before orders reach the market.

Q: Knight Capital, 1 August 2012
A: A partial manual deployment left dead code reachable via a repurposed flag; about \$440 million was lost in some 45 minutes.
