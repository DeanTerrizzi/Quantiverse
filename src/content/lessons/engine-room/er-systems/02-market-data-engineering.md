---
id: market-data-engineering
title: Market Data Engineering
summary: Multicast feeds, sequence numbers and gap recovery, A/B line arbitration, building order books from messages, timestamps you can trust, and storing billions of ticks.
minutes: 28
xp: 90
tags: market data, order books, feeds, timestamps, tick data, engineering
added: 0.3.0
---

Every trading decision starts from market data, and market data is a firehose. A busy US equity day produces billions of messages across dozens of venues. Turning that stream into a correct, timely picture of the market is a core quant-developer skill, and a frequent source of the subtle bugs that cost money.

## How exchanges publish data

Exchanges broadcast **incremental updates** over **UDP multicast**. One packet reaches every subscriber at once, but UDP gives no delivery guarantee. Each message carries a **sequence number**, so receivers can detect loss:

- **A/B line arbitration.** Venues send identical streams on two independent networks (A and B). Take whichever copy of each sequence number arrives first and drop the duplicate. Loss on one line is covered by the other.
- **Gap recovery.** If a sequence number is missing from both lines, the book is now **unknown**, and trading on it is dangerous. Recover by requesting retransmission, or by loading a **snapshot** and replaying the messages after it. Until then, mark the instrument stale and stop quoting it.

## Levels of detail

| Feed | Contains | Typical use |
|---|---|---|
| Level 1 | best bid and offer, last trade | dashboards, slower strategies |
| Level 2 (market by price) | total quantity at each price level | most algorithmic trading |
| Level 3 (market by order) | every individual order: add, modify, cancel, execute | queue-position modelling, market making, HFT |

Order-by-order feeds (Nasdaq TotalView-ITCH, for example) let you reconstruct the full book, including **your own position in the queue** at each price, which matters enormously for whether passive orders fill ([Order Books](#/lesson/order-books)).

## Building the book

A book builder applies messages to state:

- **Add**: a new order with id, side, price and quantity.
- **Execute**: an order traded (partially or fully), so reduce its quantity.
- **Cancel / delete**: remove (part of) an order.
- **Replace**: change an order's price or size; at most venues it loses its time priority.

The data structures are those of the [sample developer interview](#/lesson/sample-interviews): a hash map from order id to order for O(1) updates, and per-side price levels kept sorted, or stored in an array indexed by price tick for speed. Production builders also validate as they go. A cancel for an unknown order id, or a crossed book (best bid ≥ best ask) that persists, is a sign that state has diverged.

## Timestamps you can trust

Market data carries several clocks: the exchange's matching-engine timestamp, its publication timestamp, and **your receive time**. They answer different questions. Exchange time orders events; receive time measures your latency and is the only time a backtest may use for decisions.

- Synchronise machines with **PTP** (Precision Time Protocol) and GPS-disciplined clocks. Regulation requires it: Europe's MiFID II demands business clocks within 100 µs of UTC for high-frequency trading.
- Timestamp in hardware at the network card where possible.
- Store timestamps as integer nanoseconds since the epoch, in UTC. Convert to local time only for display.

## Normalisation and storage

Every venue has its own formats, symbols and quirks, so firms **normalise** feeds into one internal model before strategies see them. For research, ticks are stored in **columnar** formats: kdb+/q, Parquet, ClickHouse, or custom binary files. Columns of similar values compress extremely well and scan fast ([SQL for Quants](#/lesson/sql-for-quants) discusses querying them). Keep **raw captures** (pcap files) too. When normalised data looks wrong, you will want to replay exactly what arrived.

:::callout warning The quiet bugs
Handled badly, market data produces wrong books that *look* fine. A dropped packet leaves a phantom order at the top of the book; a missed replace keeps a stale price. Cross-check periodically against snapshots, alert on crossed or locked books, and never let a stale instrument quote.
:::

:::exercise
id: book-builder
title: An order-book builder with gap detection
--- prompt
Implement `BookBuilder.on_message(msg)` for an order-by-order feed. Each message has a sequence number `seq` (starting at 1) and a `type`:

- `"add"`: new order `id` with `side` (`"bid"`/`"ask"`), `price` and `qty`;
- `"exec"`: order `id` traded `qty` (remove it when nothing is left);
- `"cancel"`: remove order `id`.

Sequence handling: a message with `seq` **below** the next expected number is a duplicate (as from A/B arbitration). Ignore it and return `True`. A message **above** the expected number means a gap: set `self.stale = True` and return `False`. Once stale, ignore everything and return `False`. Otherwise apply the message and return `True`.

`best_bid()` / `best_ask()` return `(price, total_qty_at_that_price)` or `None`.
--- starter
class BookBuilder:
    def __init__(self):
        self.orders = {}      # id -> (side, price, qty)
        self.next_seq = 1
        self.stale = False

    def on_message(self, msg):
        return True

    def _best(self, side, pick):
        levels = {}
        for s, price, qty in self.orders.values():
            if s == side:
                levels[price] = levels.get(price, 0) + qty
        if not levels:
            return None
        p = pick(levels)
        return p, levels[p]

    def best_bid(self):
        return self._best("bid", max)

    def best_ask(self):
        return self._best("ask", min)
--- solution
class BookBuilder:
    def __init__(self):
        self.orders = {}
        self.next_seq = 1
        self.stale = False

    def on_message(self, msg):
        if self.stale:
            return False
        if msg["seq"] < self.next_seq:
            return True
        if msg["seq"] > self.next_seq:
            self.stale = True
            return False
        self.next_seq += 1
        kind, oid = msg["type"], msg["id"]
        if kind == "add":
            self.orders[oid] = (msg["side"], msg["price"], msg["qty"])
        elif kind == "exec":
            side, price, qty = self.orders[oid]
            left = qty - msg["qty"]
            if left > 0:
                self.orders[oid] = (side, price, left)
            else:
                del self.orders[oid]
        elif kind == "cancel":
            self.orders.pop(oid, None)
        return True

    def _best(self, side, pick):
        levels = {}
        for s, price, qty in self.orders.values():
            if s == side:
                levels[price] = levels.get(price, 0) + qty
        if not levels:
            return None
        p = pick(levels)
        return p, levels[p]

    def best_bid(self):
        return self._best("bid", max)

    def best_ask(self):
        return self._best("ask", min)
--- tests
b = BookBuilder()
msgs = [
    {"seq": 1, "type": "add", "id": 1, "side": "bid", "price": 99.9, "qty": 300},
    {"seq": 2, "type": "add", "id": 2, "side": "bid", "price": 100.0, "qty": 200},
    {"seq": 3, "type": "add", "id": 3, "side": "ask", "price": 100.1, "qty": 500},
    {"seq": 4, "type": "add", "id": 4, "side": "bid", "price": 100.0, "qty": 100},
]
for m in msgs:
    assert b.on_message(m) is True, f"message {m['seq']} should apply"
assert b.best_bid() == (100.0, 300), f"best bid should aggregate both orders at 100.0, got {b.best_bid()}"
assert b.best_ask() == (100.1, 500), "best ask should be 100.1 x 500"
assert b.on_message({"seq": 5, "type": "exec", "id": 3, "qty": 200}) is True
assert b.best_ask() == (100.1, 300), "a partial execution reduces the order"
assert b.on_message({"seq": 6, "type": "cancel", "id": 2}) is True
assert b.best_bid() == (100.0, 100), "after cancelling order 2, 100 remains at 100.0"
assert b.on_message({"seq": 5, "type": "cancel", "id": 1}) is True, "a duplicate (old sequence number) is ignored"
assert b.best_bid() == (100.0, 100) and 1 in b.orders, "the duplicate must not be applied"
assert b.on_message({"seq": 7, "type": "exec", "id": 4, "qty": 100}) is True
assert b.best_bid() == (99.9, 300), "a fully executed order disappears"
assert b.on_message({"seq": 9, "type": "add", "id": 5, "side": "ask", "price": 100.05, "qty": 10}) is False, "seq 8 is missing: that is a gap"
assert b.stale is True, "the book must be marked stale after a gap"
assert b.on_message({"seq": 10, "type": "add", "id": 6, "side": "bid", "price": 1.0, "qty": 1}) is False, "a stale book ignores further messages"
--- hint
Compare `msg["seq"]` with `self.next_seq` first: smaller means duplicate (ignore), larger means gap (mark stale). Only when they are equal, increment `next_seq` and apply the add, exec or cancel to `self.orders`.
:::

:::quiz
Q: Why do exchanges publish the same feed on two lines (A and B)?
+ So a packet lost on one line can be taken from the other: receivers arbitrate by sequence number
- To double the bandwidth
- One line is for bids, the other for asks
- To encrypt the data
E: Take the first copy of each sequence number and drop the duplicate.

Q: Your feed handler detects a sequence gap on both lines. What should happen to that instrument?
+ Mark it stale, stop trading it, and recover via retransmission or a snapshot plus replay
- Keep trading: one missing message rarely matters
- Guess the missing message
- Restart the whole trading system
E: A wrong book looks plausible; trading on it is how phantom liquidity costs money.

Q: Which feed level shows every individual order, letting you track queue position?
+ Level 3 (market by order)
- Level 1
- Level 2 (market by price)
- The trade tape
E: Order-by-order data reconstructs the full book, including the orders ahead of yours.

Q: For backtesting decisions, which timestamp should a strategy use?
+ The receive time: when the data actually reached the system
- The exchange matching-engine time
- The time the bar was closed in the database
- Any of them: they are identical
E: Decisions can only depend on data you have actually received.

Q: How close to UTC must high-frequency traders' business clocks be under MiFID II, in microseconds?
= 100
E: MiFID II's clock-synchronisation rules (RTS 25) set 100 µs for HFT, with fine timestamp granularity.
:::
