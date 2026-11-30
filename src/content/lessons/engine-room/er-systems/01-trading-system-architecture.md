---
id: trading-system-architecture
title: Anatomy of a Trading System
summary: Feed handlers, books, strategies, risk gates, order management and gateways — the components of an electronic trading system, the order types it speaks, and the protocols that connect it to exchanges.
minutes: 28
xp: 90
tags: trading systems, architecture, order types, fix, risk checks
added: 0.3.0
---

Strategies get the headlines, but most quant developers spend their time on the machine around them: the code that hears the market, decides, checks and acts, safely, thousands of times a second. This lesson maps that machine.

## The pipeline

```text
exchange feeds ─► feed handler ─► book builder ─► strategy ─► pre-trade risk ─► order manager ─► gateway ─► exchange
                    (decode)       (per symbol)     (signals)      (limits)        (state machine)    (FIX/binary)
                                                                                         │
                                         drop copy · positions · P&L · monitoring ◄──────┘
```

- **Feed handlers** receive market data, often as UDP multicast in binary formats such as Nasdaq's ITCH, and decode it. [Market Data Engineering](#/lesson/market-data-engineering) covers them in depth.
- **Book builders** maintain each instrument's order book from the stream of adds, cancels and executions.
- **Strategies** turn book changes and signals into desired orders.
- **Pre-trade risk** checks every order before it leaves the building. This is the last line of defence.
- **The order manager (OMS)** tracks every order's life cycle: new → acknowledged → partially filled → filled, cancelled or rejected. It also reconciles positions.
- **Gateways** speak each venue's protocol and handle sessions, sequence numbers, throttles and reconnections.
- **Drop copies** send an independent stream of executions to risk and back-office systems, so positions can be checked against a second source.

Latency-critical firms collapse several stages into one thread, or into hardware (FPGAs), so the path from packet to order takes microseconds or less. Slower strategies keep components as separate services that communicate over queues. The logical structure is the same either way.

## Order types the system must speak

| Type | Behaviour |
|---|---|
| Market | execute now at the best available prices: certain execution, uncertain price |
| Limit | execute only at the limit price or better: certain price, uncertain execution |
| Stop / stop-limit | becomes a market (or limit) order once the price touches a trigger |
| Pegged | price follows the bid, ask or midpoint automatically |
| Market-if-touched | a market order triggered when the price trades *favourably* through a level |
| Trailing stop | the stop level follows the price by a fixed offset |
| Iceberg / reserve | shows only part of the size; the rest refills as the visible part trades |
| Post-only | rejected (or repriced) if it would take liquidity; guarantees maker fees |

Each order also carries a **time in force**: day, good-till-cancelled (GTC), immediate-or-cancel (IOC: fill what you can now, cancel the rest) or fill-or-kill (FOK: all now or nothing). Not every venue supports every type. Some, such as stops, may be simulated by the broker or your own OMS.

## Protocols

- **FIX** (Financial Information eXchange) is the industry's lingua franca: text messages of `tag=value` pairs. For example, `35=D` is a new order, `35=8` an execution report, `35=F` a cancel request. It is universal, flexible and relatively slow to parse.
- **Native binary protocols** (Nasdaq OUCH for orders, ITCH for data, and similar formats at every major venue) use fixed-layout messages that decode in nanoseconds.
- **Sessions** add sequence numbers, heartbeats, resend requests and throttles. A large share of gateway code handles recovery when things go wrong.

## Pre-trade risk: the last line of defence

In the US, the SEC's **Market Access Rule (Rule 15c3-5)** requires firms with market access to apply risk controls *before* orders reach the exchange. Every serious system checks:

- **Order size** and **notional** against maximums (fat-finger protection).
- **Price bands**: reject limit prices too far from a reference price.
- **Position and exposure limits** after the order would fill.
- **Message rates**: runaway loops can send thousands of orders a second.
- **Credit and capital** thresholds, and duplicate-order detection.

These checks sit on the critical path, so they must be both correct and fast: precomputed limits, no allocation, no locks. [Production Engineering](#/lesson/production-engineering) covers the kill switches that sit above them.

:::exercise
id: risk-gate
title: A pre-trade risk gate
--- prompt
Write `check_order(order, state, limits)`. `order` has `side` (`"buy"` or `"sell"`), `qty` and `price`. `state` has the current `position`, a reference price `ref_price` and `orders_last_second`. `limits` has `max_qty`, `max_notional`, `max_position`, `price_band` (a fraction, e.g. 0.05 for ±5%) and `max_orders_per_second`.

Return `(True, "ok")` if the order passes. Otherwise return `(False, reason)` for the **first** failing check, in this order:

1. `"qty"`: quantity above `max_qty`;
2. `"notional"`: `qty × price` above `max_notional`;
3. `"position"`: the absolute position after a full fill above `max_position`;
4. `"price"`: `|price / ref_price − 1|` above `price_band`;
5. `"rate"`: `orders_last_second` already at or above `max_orders_per_second`.
--- starter
def check_order(order, state, limits):
    return True, "ok"
--- solution
def check_order(order, state, limits):
    qty, price = order["qty"], order["price"]
    if qty > limits["max_qty"]:
        return False, "qty"
    if qty * price > limits["max_notional"]:
        return False, "notional"
    signed = qty if order["side"] == "buy" else -qty
    if abs(state["position"] + signed) > limits["max_position"]:
        return False, "position"
    if abs(price / state["ref_price"] - 1) > limits["price_band"]:
        return False, "price"
    if state["orders_last_second"] >= limits["max_orders_per_second"]:
        return False, "rate"
    return True, "ok"
--- tests
limits = {"max_qty": 1000, "max_notional": 50_000, "max_position": 2000, "price_band": 0.05, "max_orders_per_second": 50}
state = {"position": 1500, "ref_price": 40.0, "orders_last_second": 3}
assert check_order({"side": "buy", "qty": 100, "price": 40.5}, state, limits) == (True, "ok"), "a normal order should pass"
assert check_order({"side": "buy", "qty": 5000, "price": 40.0}, state, limits) == (False, "qty"), "oversized quantity is the first check"
assert check_order({"side": "buy", "qty": 1000, "price": 60.0}, state, limits) == (False, "notional"), "1000 x 60 = 60,000 exceeds the notional limit"
assert check_order({"side": "buy", "qty": 600, "price": 40.0}, state, limits) == (False, "position"), "1500 + 600 would exceed the position limit"
assert check_order({"side": "sell", "qty": 600, "price": 40.0}, state, limits) == (True, "ok"), "selling reduces the position, so it passes"
assert check_order({"side": "sell", "qty": 100, "price": 43.0}, state, limits) == (False, "price"), "43 is 7.5% above the reference price"
busy = dict(state, orders_last_second=50)
assert check_order({"side": "sell", "qty": 100, "price": 40.0}, busy, limits) == (False, "rate"), "the message-rate limit should trip"
--- hint
Compute the signed quantity (`+qty` for buys, `-qty` for sells) for the position check, and return as soon as one check fails.
:::

:::quiz
Q: Which component tracks each order from new to acknowledged, partially filled and finally filled or cancelled?
+ The order management system (OMS)
- The feed handler
- The book builder
- The drop copy
E: The OMS is the system's source of truth for order state and positions.

Q: An immediate-or-cancel (IOC) order…
+ Fills whatever it can right away and cancels the rest
- Must fill completely or not at all
- Rests in the book until cancelled
- Is only valid at the open
E: Fill-or-kill is the all-or-nothing variant.

Q: In FIX, which tag identifies the message type (e.g. `D` for a new order)?
= 35
E: `35=D` is NewOrderSingle and `35=8` an ExecutionReport.

Q: Why do latency-sensitive venues offer binary protocols such as ITCH and OUCH alongside FIX?
+ Fixed binary layouts decode in nanoseconds, while text tag=value parsing is slower
- FIX cannot express orders
- Binary messages are encrypted
- FIX is deprecated
E: Speed of decoding matters when microseconds decide queue position.

Q: What does the SEC's Market Access Rule (15c3-5) require?
+ Pre-trade risk controls on orders before they reach the market
- That all orders use FIX
- That every algorithm is approved by the exchange
- That firms trade only during regular hours
E: Size, price, credit and exposure checks must sit in front of the market.
:::
