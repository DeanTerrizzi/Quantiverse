---
id: production-engineering
title: "Production Engineering: Deploy, Monitor, Survive"
summary: What Knight Capital's $440 million morning teaches, safe deployment, kill switches and circuit breakers, monitoring and reconciliation, model change control, and blameless incident response.
minutes: 26
xp: 85
tags: production, deployment, monitoring, kill switch, model risk, engineering
added: 0.3.0
---

On 1 August 2012, Knight Capital deployed new trading code to its servers, but missed one of the eight. A repurposed configuration flag woke long-dead code on that server, which began sending a flood of unintended orders. In about 45 minutes Knight lost roughly **\$440 million**, and the firm had to be rescued. No model was wrong and no strategy was bad. It was a **deployment** failure.

Production engineering is the discipline of making sure good code stays good once it touches real money.

## Deploying safely

- **Automate deployments.** Every server gets the same build, verified by checksum. Knight's root cause was a manual, partial rollout.
- **Never repurpose flags or fields.** Delete dead code; do not leave it reachable behind a switch.
- **Stage rollouts.** Run in **shadow mode** (computing orders without sending them), then with small size or a subset of symbols, then in full, comparing behaviour at each step against expectations.
- **Make rollback instant** and rehearse it. Know how to get back to yesterday's version in seconds.
- **Freeze windows**: no deployments around market open, close or major announcements.

## Kill switches and circuit breakers

Every automated strategy needs limits that halt it **automatically**, sitting above the per-order checks of [Anatomy of a Trading System](#/lesson/trading-system-architecture):

- **Loss limits**: daily or intraday P&L drawdown.
- **Order and message rate limits**: a runaway loop sends thousands of orders a second.
- **Reject counts**: many exchange rejects usually mean something is badly wrong.
- **Position limits** per instrument, sector and in total.
- **Staleness**: market data stops updating or a feed goes stale, so stop quoting.

A tripped switch should cancel all resting orders and refuse new ones until a **human** resets it. Firm-wide, there should be one big red button that halts everything.

## Monitoring and reconciliation

- **Positions** from your OMS must match the exchange's and the broker's drop copies. Reconcile continuously, not just at the end of the day.
- **Health metrics**: latency percentiles, message rates, fill ratios, rejects, queue depths and P&L, against alert thresholds.
- **Heartbeats**: a process that silently hangs looks healthy unless something checks that it is still producing output.
- **Logging** must stay off the hot path. Write binary records to preallocated buffers and format them elsewhere.

## Model change control

Models are code with extra risk: a pricing error can be silent and systematic. Regulators formalise this as **model risk management** (the US Federal Reserve's SR 11-7 guidance is the classic reference), and well-run firms apply the same discipline everywhere:

1. **Documentation**: what the model does, its assumptions, its limits and when not to use it.
2. **Code review** and **tests**: unit, regression ("golden") and convergence tests ([Verifying Numerical Code](#/lesson/numerical-verification)).
3. **Independent validation**: someone who did not build the model re-implements key parts, benchmarks it against alternatives and stress-tests its assumptions.
4. **A change process**: versioned releases, parallel runs of the old and new model on the same inputs, explained differences and sign-off before switching.
5. **Ongoing monitoring**: fit quality, P&L explain and hedge performance, with triggers for re-validation.

## When things go wrong

Incidents will happen. What matters is detecting them fast, containing them (kill switches) and learning from them. **Blameless post-mortems** ask what in the *system* allowed the failure (a missing check, a confusing interface, an untested path) rather than who made a mistake, because the next person would make the same one. Every post-mortem should end with concrete fixes that make the failure impossible, not just less likely.

:::exercise
id: kill-switch
title: A trading kill switch
--- prompt
Implement `KillSwitch.on_event(t, kind, value)`. `t` is a time in seconds and `kind` is one of:

- `"pnl"`: `value` is the current total P&L. Trip with reason `"loss"` if `value <= -max_loss`.
- `"order"`: an order was sent at time `t`. Trip with reason `"rate"` if more than `max_orders_per_sec` orders were sent in the last second, i.e. with time in `(t − 1, t]`.
- `"reject"`: the exchange rejected an order. Trip with reason `"rejects"` once the total number of rejects exceeds `max_rejects`.

Return `True` while trading is allowed and `False` once tripped. A tripped switch **stays** tripped and keeps its first reason.
--- starter
from collections import deque

class KillSwitch:
    def __init__(self, max_loss, max_orders_per_sec, max_rejects):
        self.max_loss = max_loss
        self.max_orders = max_orders_per_sec
        self.max_rejects = max_rejects
        self.tripped = False
        self.reason = None

    def on_event(self, t, kind, value=0.0):
        return True
--- solution
from collections import deque

class KillSwitch:
    def __init__(self, max_loss, max_orders_per_sec, max_rejects):
        self.max_loss = max_loss
        self.max_orders = max_orders_per_sec
        self.max_rejects = max_rejects
        self.tripped = False
        self.reason = None
        self.recent = deque()
        self.rejects = 0

    def _trip(self, reason):
        if not self.tripped:
            self.tripped, self.reason = True, reason

    def on_event(self, t, kind, value=0.0):
        if self.tripped:
            return False
        if kind == "pnl" and value <= -self.max_loss:
            self._trip("loss")
        elif kind == "order":
            self.recent.append(t)
            while self.recent and self.recent[0] <= t - 1:
                self.recent.popleft()
            if len(self.recent) > self.max_orders:
                self._trip("rate")
        elif kind == "reject":
            self.rejects += 1
            if self.rejects > self.max_rejects:
                self._trip("rejects")
        return not self.tripped
--- tests
k = KillSwitch(max_loss=10_000, max_orders_per_sec=3, max_rejects=2)
assert k.on_event(0.0, "pnl", -2_000) is True, "a small loss is fine"
assert all(k.on_event(t, "order") for t in (0.1, 0.5, 0.9)), "three orders in a second are allowed"
assert k.on_event(1.2, "order") is True, "the order at 0.1 has left the one-second window"
assert k.on_event(1.3, "order") is False and k.reason == "rate", "four orders within (0.3, 1.3] should trip the rate limit"
assert k.on_event(2.0, "pnl", 500) is False, "a tripped switch stays tripped"
assert k.reason == "rate", "the first reason is kept"
k2 = KillSwitch(max_loss=10_000, max_orders_per_sec=100, max_rejects=2)
assert k2.on_event(0, "reject") and k2.on_event(1, "reject"), "two rejects are tolerated"
assert k2.on_event(2, "reject") is False and k2.reason == "rejects", "the third reject trips the switch"
k3 = KillSwitch(max_loss=10_000, max_orders_per_sec=100, max_rejects=5)
assert k3.on_event(5, "pnl", -9_999) is True
assert k3.on_event(6, "pnl", -10_000) is False and k3.reason == "loss", "a loss of exactly max_loss trips the switch"
--- hint
Keep a deque of recent order times: append the new time, pop from the left while the oldest is `<= t - 1`, then compare the length with the limit. Keep a running reject count. Once tripped, return `False` immediately.
:::

:::quiz
Q: What was the root cause of Knight Capital's 2012 loss?
+ A partial, manual deployment that left old code reachable on one server through a repurposed flag
- A flawed pricing model
- An exchange outage
- A cyber attack
E: It is the canonical lesson in deployment discipline: automate, verify and delete dead code.

Q: What should happen when a strategy's kill switch trips?
+ Cancel resting orders, refuse new ones, and wait for a human to reset it
- Reduce order sizes by half and continue
- Restart the strategy automatically
- Nothing: log it and continue
E: Automatic resumption after a trip defeats the purpose.

Q: Why reconcile positions against exchange drop copies continuously rather than at end of day?
+ A divergence means you are trading on a wrong position; finding it in minutes rather than hours limits the damage
- Exchanges require it hourly
- It improves latency
- Drop copies are only available intraday
E: Your OMS can be wrong; an independent source catches it.

Q: Which regulatory guidance is the classic reference for model risk management in US banks?
+ SR 11-7
- Rule 15c3-5
- MiFID II
- Basel III
E: SR 11-7 (2011) covers model development, independent validation and governance.

Q: What is the aim of a blameless post-mortem?
+ To find the systemic gaps that allowed the failure and fix them so it cannot recur
- To identify who to discipline
- To satisfy auditors only
- To avoid writing anything down
E: Blame hides information; system fixes prevent repeats.
:::
