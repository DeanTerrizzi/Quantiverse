---
id: trading-system-architecture
title: Anatomy of a Trading System
summary: Feed handlers, books, strategies, risk gates, order management and gateways — the components of an electronic trading system, the order types it speaks, and the protocols that connect it to exchanges.
minutes: 38
xp: 90
tags: trading systems, architecture, order types, fix, risk checks
added: 0.3.0
requires: how-markets-work, concurrency-low-latency
---

Strategies get the headlines, but most quant developers spend their time on the machine around them: the code that hears the market, decides, checks and acts, safely, thousands of times a second. This lesson maps that machine: its components, the orders it sends, the protocols it speaks, and the risk checks that stop it doing damage.

## The pipeline

Information flows from left to right, from the exchange's market data to your orders going back to the exchange:

```text
exchange feeds ─► feed handler ─► book builder ─► strategy ─► pre-trade risk ─► order manager ─► gateway ─► exchange
                    (decode)       (per symbol)     (signals)      (limits)        (state machine)    (FIX/binary)
                                                                                         │
                                         drop copy · positions · P&L · monitoring ◄──────┘
```

- **Feed handlers** receive **market data**, the exchange's stream of messages about orders and trades, and decode it. It often arrives by **UDP multicast**, a network method that sends one copy of each packet to many listeners at once, without checking that it arrived, in binary formats such as Nasdaq's ITCH. [Market Data Engineering](#/lesson/market-data-engineering) covers feed handlers in depth.
- **Book builders** maintain each instrument's **order book**, the list of resting buy and sell orders from [How Markets Work](#/lesson/how-markets-work), by applying the stream of new orders, cancellations and trades.
- **Strategies** turn changes in the book, and other signals, into the orders they want to have in the market.
- **Pre-trade risk** checks every order before it leaves the building. This is the last line of defence.
- **The order manager**, or **order management system (OMS)**, tracks every order's life cycle: new → acknowledged by the exchange → partially filled → filled, cancelled or rejected. It also **reconciles** positions, checking its own record against the fills the exchange reports.
- **Gateways** speak each exchange's protocol. They manage the connection, called a **session**, and handle sequence numbers, **throttles** (limits on how many messages per second can be sent) and reconnections.
- **Drop copies** send an independent stream of executions to the risk and **back-office** (settlement and accounting) systems, so positions can be checked against a second source.

Latency-critical firms collapse several stages into one thread, or into FPGAs, so the path from packet to order takes microseconds or less. Slower strategies keep the components as separate services that talk over queues. The logical structure is the same either way.

## Order types the system must speak

Recall from [How Markets Work](#/lesson/how-markets-work) that the **best bid** is the highest price a buyer is offering, the **best ask** the lowest price a seller is asking, and that a **taker** trades immediately against resting orders, while a **maker** posts an order that waits in the book.

| Type | Behaviour |
|---|---|
| Market | execute now at the best available prices: certain execution, uncertain price |
| Limit | execute only at the limit price or better: certain price, uncertain execution |
| Stop / stop-limit | becomes a market (or limit) order once the price touches a trigger |
| Pegged | price follows the bid, ask or midpoint automatically |
| Market-if-touched | a market order triggered when the price trades *favourably* through a level |
| Trailing stop | the stop level follows the price by a fixed offset |
| Iceberg / reserve | shows only part of the size; the rest refills as the visible part trades |
| Post-only | rejected (or repriced) if it would take liquidity, so it always rests in the book as a maker order |

For example, suppose a stock's best bid is \$49.98 and its best ask is \$50.02:

- A **market** buy for 100 shares trades right away at \$50.02, or at worse prices if fewer than 100 shares are offered there.
- A **limit** buy at \$50.00 can only trade at \$50.00 or better. Nobody is selling that low right now, so it rests in the book as the new best bid, and waits.
- A **stop** sell at \$48.00, a typical **stop-loss**, does nothing until the price trades down to \$48.00, then becomes a market sell.
- A **market-if-touched** buy at \$48.00 also waits for \$48.00, then becomes a market buy. It triggers when the price moves *in your favour* to the level, where a stop triggers when it moves against you.
- A **pegged** order at the midpoint would sit at \$50.00, and move whenever the bid or ask moves.

Each order also carries a **time in force**: day, good-till-cancelled (GTC), immediate-or-cancel (IOC: fill what you can now, cancel the rest) or fill-or-kill (FOK: all now or nothing). Not every exchange supports every type. Some, such as stops, may be simulated by the broker or by your own OMS, which holds the order and sends it when the trigger is hit.

## Protocols

- **FIX** (Financial Information eXchange) is the industry's common language. A FIX message is text made of `tag=value` pairs, where each tag is a number with an agreed meaning. For example, `35=D` is a new order, `35=8` an execution report and `35=F` a cancel request. FIX is universal and flexible, but relatively slow to parse.
- **Native binary protocols** (Nasdaq's OUCH for orders and ITCH for data, and similar formats at every major exchange) put each field at a fixed position in a fixed-size message, so a message decodes in nanoseconds.
- **Sessions** add sequence numbers, so lost messages can be detected; **heartbeats**, regular "I'm still here" messages; resend requests; and throttles. A large share of gateway code handles recovery when things go wrong.

Here's a limit order to buy 200 shares of XYZ at \$41.05, in FIX (the fields are really separated by an invisible character, shown here as `|`, and the header and checksum fields are trimmed):

```text
8=FIX.4.4|35=D|11=ORD-1001|55=XYZ|54=1|38=200|40=2|44=41.05|59=0|
```

Reading the tags: `11` is your own order id, `55` the symbol, `54=1` means buy (`2` is sell), `38` is the quantity, `40=2` means a limit order (`1` is market), `44` is the limit price, and `59=0` means a day order.

## Pre-trade risk: the last line of defence

In the US, the SEC's **Market Access Rule (Rule 15c3-5)** requires firms with access to an exchange to apply risk controls *before* orders reach it. Every serious system checks:

- **Order size** and **notional** (quantity × price) against maximums. This is **fat-finger** protection, against typing an extra zero.
- **Price bands**: reject limit prices too far from a reference price, such as the last trade.
- **Position and exposure limits**, as they would stand after the order fills.
- **Message rates**: a runaway loop can send thousands of orders a second.
- **Credit and capital** thresholds, and duplicate-order detection.

For example, with a reference price of \$25.00 and a price band of ±3%, an order to buy 400 shares at \$26.10 has a notional of \$10,440, which may be well within limits, but its price is $26.10/25.00 - 1 = 4.4\%$ above the reference, so it's rejected.

These checks sit on the critical path, so they must be both correct and fast: limits computed in advance, no memory allocation, no locks. [Production Engineering: Deploy, Monitor, Survive](#/lesson/production-engineering) covers the kill switches that sit above them, and what happens when a firm gets this wrong.

:::reveal Going deeper: deterministic cores, order ids and co-location
- **Deterministic state machines.** Many trading systems are built so that every input (each market-data message, fill and command) is stamped with a sequence number and written to a log before it's processed, and the core logic depends on nothing else: no clock reads, no randomness. Replaying the log then rebuilds the exact state, which makes recovery, debugging and audits possible.
- **Order ids and uncertain states.** Every order needs a unique client id (FIX tag 11), and a cancel or amend refers back to it. After a disconnect, an order's state can be unknown: did the cancel arrive before the fill? The OMS must treat such orders as possibly live until the exchange confirms, and never assume.
- **Self-trade prevention.** A firm running several strategies can end up with its own buy order matching its own sell order, which can look like a **wash trade**, a fake trade that is banned. Exchanges and firms offer controls that cancel one side instead.
- **Co-location.** Exchanges rent rack space inside their own data centres, with equal-length cables to every customer, so the fastest firms can sit metres from the matching engine.
:::

Now build the risk gate: five checks in a fixed order, returning the first that fails.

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

:::callout key Key takeaways
- A trading system is a pipeline: feed handler → book builder → strategy → pre-trade risk → order manager → gateway, with drop copies, positions and monitoring alongside.
- Order types trade price certainty against execution certainty, and the time in force says how long an order lives.
- FIX is the universal `tag=value` text protocol; binary protocols such as ITCH and OUCH decode far faster.
- Pre-trade risk checks (size, notional, price bands, positions, message rates) are legally required, and must be both correct and fast.
:::

:::quiz
Q: Which component tracks each order from new to acknowledged, partially filled and finally filled or cancelled?
+ The order management system (OMS)
- The feed handler
- The book builder
- The drop copy
H: Which component \"manages orders\" through their whole life, from new to filled or cancelled?
E: The OMS is the system's source of truth for order state and positions.

Q: An immediate-or-cancel (IOC) order…
+ Fills whatever it can right away and cancels the rest
- Must fill completely or not at all
- Rests in the book until cancelled
- Is only valid at the open
H: \"Immediate or cancel\": whatever can trade immediately does. What happens to the rest?
E: Fill-or-kill is the all-or-nothing variant.

Q: In FIX, which tag identifies the message type (e.g. `D` for a new order)?
= 35
H: FIX messages are tag=value pairs. The message-type tag is the one written in front of `D` (new order) and `8` (execution report). It's a two-digit number in the 30s.
E: `35=D` is NewOrderSingle and `35=8` an ExecutionReport.

Q: Why do latency-sensitive venues offer binary protocols such as ITCH and OUCH alongside FIX?
+ Fixed binary layouts decode in nanoseconds, while text tag=value parsing is slower
- FIX cannot express orders
- Binary messages are encrypted
- FIX is deprecated
H: FIX is text that must be parsed field by field. Binary protocols put every field at a fixed position. Which is faster to decode?
E: Speed of decoding matters when microseconds decide queue position.

Q: What does the SEC's Market Access Rule (15c3-5) require?
+ Pre-trade risk controls on orders before they reach the market
- That all orders use FIX
- That every algorithm is approved by the exchange
- That firms trade only during regular hours
H: The rule is about *market access*: brokers must check orders before they leave for the exchange. What kind of controls are those?
E: Size, price, credit and exposure checks must sit in front of the market.
:::
