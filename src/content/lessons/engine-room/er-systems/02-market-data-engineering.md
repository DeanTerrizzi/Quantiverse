---
id: market-data-engineering
title: Market Data Engineering
summary: Multicast feeds, sequence numbers and gap recovery, A/B line arbitration, building order books from messages, timestamps you can trust, and storing billions of ticks.
minutes: 38
xp: 90
tags: market data, order books, feeds, timestamps, tick data, engineering
added: 0.3.0
requires: trading-system-architecture
---

Every trading decision starts from market data, and market data is a firehose. A busy US stock-market day produces billions of messages across dozens of exchanges. Turning that stream into a correct, timely picture of the market is a core quant-developer skill, and a frequent source of the subtle bugs that cost money.

This lesson follows the data from the exchange to your strategy and your research database: how it's sent, how lost messages are caught, how an order book is rebuilt from it, and how to timestamp and store it.

## How exchanges publish data

Exchanges don't resend the whole order book every time something changes. They broadcast **incremental updates**, one message per change ("new order", "order cancelled", "trade"), over **UDP multicast**. One packet reaches every subscriber at once, but UDP gives no delivery guarantee: packets can be lost. So each message carries a **sequence number**, counting up by one, and receivers can detect loss:

- **A/B line arbitration.** Exchanges send identical streams over two independent networks, lines A and B. Take whichever copy of each sequence number arrives first and drop the duplicate. Loss on one line is then covered by the other.
- **Gap recovery.** If a sequence number is missing from both lines, your copy of the book is now **unknown**, and trading on it is dangerous. Recover by requesting a **retransmission** of the missing messages, or by loading a **snapshot** (a full copy of the book at some sequence number) and replaying the messages after it. Until then, mark the instrument **stale** and stop quoting it.

For example, suppose line A delivers messages 101, 102 and 104, and line B delivers 101, 103 and 104. Take 101 from whichever line delivers it first and drop the other copy, take 102 from A and 103 from B, and take 104 from whichever arrives first. Nothing is missing. If both lines had skipped 103, the next message you'd see after 102 would be 104: a gap.

## Levels of detail

| Feed | Contains | Typical use |
|---|---|---|
| Level 1 | best bid and offer, last trade | dashboards, slower strategies |
| Level 2 (market by price) | total quantity at each price level | most algorithmic trading |
| Level 3 (market by order) | every individual order: add, modify, cancel, execute | queue-position modelling, market making, HFT |

(The **offer** is another word for the ask.)

Order-by-order feeds, such as Nasdaq TotalView-ITCH, let you rebuild the full book, including **your own position in the queue** at each price. Most exchanges fill orders at the same price in time order, first come, first served. So if you join the bid at \$20.00 behind 5,000 shares already waiting, your order fills only after those 5,000 shares have traded or been cancelled. Queue position matters enormously for whether passive orders fill ([Limit Order Books & Microstructure](#/lesson/order-books)).

## Building the book

A **book builder** applies each message to its copy of the book:

- **Add**: a new order with an id, side, price and quantity.
- **Execute**: an order traded, partly or fully, so reduce its quantity.
- **Cancel / delete**: remove part or all of an order.
- **Replace**: change an order's price or size. At most exchanges this loses its place in the queue.

For example:

| Message | Best bid | Best ask |
|---|---|---|
| add order 7: bid 500 at \$20.00 | \$20.00 × 500 | — |
| add order 8: ask 300 at \$20.05 | \$20.00 × 500 | \$20.05 × 300 |
| add order 9: bid 200 at \$20.01 | \$20.01 × 200 | \$20.05 × 300 |
| execute 100 of order 8 | \$20.01 × 200 | \$20.05 × 200 |
| cancel order 9 | \$20.00 × 500 | \$20.05 × 200 |

The data structures are the ones from [Three Full Sample Interviews](#/lesson/sample-interviews): a hash map from order id to order, for constant-time updates, and each side's price levels kept sorted. For speed, levels can live in an array indexed by price **tick** (the smallest allowed price step). Prices are best stored as integers: ITCH, for instance, sends prices as whole numbers of \$0.0001, which avoids floating-point rounding entirely.

Production builders also check as they go. A cancel for an unknown order id is a warning sign, and so is a **crossed book** (best bid above best ask) or a **locked book** (best bid equal to best ask) that persists. Either means your state has probably drifted from the exchange's.

## Timestamps you can trust

Market data carries several clocks: the exchange's matching-engine time (when the event happened), its publication time (when the message was sent), and **your receive time** (when it reached you). They answer different questions. Exchange time puts events in order. Receive time measures your latency, and it's the only time a backtest may use for decisions, because a strategy can't act on data before it arrives.

- Synchronise your machines' clocks with **PTP** (Precision Time Protocol), which keeps clocks on a network within a microsecond or better of a master clock, itself set by GPS. Regulation requires accurate clocks: under **MiFID II**, the EU's main rulebook for financial markets, high-frequency traders' business clocks must be within 100 µs of **UTC** (Coordinated Universal Time, the world's reference time).
- Timestamp in hardware at the network card where possible.
- Store timestamps as integer nanoseconds since the **epoch** (midnight UTC on 1 January 1970), in UTC. A signed 64-bit count of nanoseconds lasts until the year 2262. Convert to local time only for display.

## Normalisation and storage

Every exchange has its own formats, symbols and quirks: one might write a share class as `ABC.B` and another as `ABC/B`. So firms **normalise** all feeds into one internal model before strategies see them.

For research, ticks are stored in **columnar** formats: kdb+/q, Parquet, ClickHouse, or custom binary files. A row-based store keeps each tick's fields together; a columnar store keeps all the prices together, all the sizes together, and so on, just like the structure of arrays from [The Memory Hierarchy](#/lesson/memory-hierarchy). A query averaging prices reads only the price column, and columns of similar values compress extremely well ([SQL for Quants](#/lesson/sql-for-quants) covers querying them).

Keep **raw captures** too: **pcap** files that record every network packet exactly as it arrived. When normalised data looks wrong, you'll want to replay exactly what was received.

:::callout warning The quiet bugs
Handled badly, market data produces wrong books that *look* fine. A dropped packet leaves a phantom order at the top of the book; a missed replace keeps a stale price. Cross-check periodically against snapshots, alert on crossed or locked books, and never let a stale instrument quote.
:::

:::reveal Going deeper: direct feeds, conflation and messy ticks
- **Direct feeds versus the consolidated tape.** In US stocks, an official **securities information processor** (SIP) collects quotes from every exchange and publishes the national best bid and offer. Firms that take each exchange's **direct feed** and build the picture themselves see price changes microseconds to milliseconds sooner, a gap that latency-sensitive strategies exploit and regulators have long debated.
- **Conflation.** A consumer that can't keep up, such as a screen or a slower strategy, can be sent only the latest state of each instrument instead of every update. Conflation must never hide a gap: the consumer still needs to know whether its picture is complete.
- **Messy ticks.** Raw trade data includes corrections, cancelled ("busted") trades, odd lots (fewer than 100 shares), and opening and closing auction prints, each flagged with **condition codes**. Research that ignores them computes prices that never really traded.
- **Hardware feed handlers.** The fastest firms decode feeds and build books on FPGAs inside the network card, so the strategy receives a ready-made book update.
:::

Now build an order-book builder that applies adds, executions and cancels, ignores duplicates, and marks the book stale at the first gap.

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

:::callout key Key takeaways
- Exchanges multicast numbered incremental updates. Arbitrate the A and B lines by sequence number, and treat a gap on both as a stale book until you've recovered.
- Level 1 shows the best prices, Level 2 the size at each price, and Level 3 every order, including your place in the queue.
- A book builder applies add, execute, cancel and replace messages, using a hash map of orders and sorted price levels, and checks itself as it goes.
- Make decisions on receive time; synchronise clocks with PTP; store integer nanoseconds in UTC.
- Normalise every exchange into one model, store ticks in columnar formats, and keep the raw captures.
:::

:::quiz
Q: Why do exchanges publish the same feed on two lines (A and B)?
+ So a packet lost on one line can be taken from the other: receivers arbitrate by sequence number
- To double the bandwidth
- One line is for bids, the other for asks
- To encrypt the data
H: The two lines carry identical, numbered packets. If one line drops a packet, where can the receiver find it?
E: Take the first copy of each sequence number and drop the duplicate.

Q: Your feed handler detects a sequence gap on both lines. What should happen to that instrument?
+ Mark it stale, stop trading it, and recover via retransmission or a snapshot plus replay
- Keep trading: one missing message rarely matters
- Guess the missing message
- Restart the whole trading system
H: If you've missed a message, your copy of the book may be wrong while still looking believable. Is it safe to keep trading on it?
E: A wrong book looks plausible; trading on it is how phantom liquidity costs money.

Q: Which feed level shows every individual order, letting you track queue position?
+ Level 3 (market by order)
- Level 1
- Level 2 (market by price)
- The trade tape
H: Level 1 is the best prices, Level 2 adds the total size at each price, and the next level shows every individual order.
E: Order-by-order data reconstructs the full book, including the orders ahead of yours.

Q: For backtesting decisions, which timestamp should a strategy use?
+ The receive time: when the data actually reached the system
- The exchange matching-engine time
- The time the bar was closed in the database
- Any of them: they are identical
H: A strategy can only react to data it actually has. Which timestamp says when the data reached your system?
E: Decisions can only depend on data you have actually received.

Q: How close to UTC must high-frequency traders' business clocks be under MiFID II, in microseconds?
= 100
H: MiFID II's clock rules (RTS 25) set the tightest tolerance for high-frequency traders: a tenth of a millisecond. How many microseconds is that?
E: MiFID II's clock-synchronisation rules (RTS 25) set 100 µs for HFT, with fine timestamp granularity.
:::
