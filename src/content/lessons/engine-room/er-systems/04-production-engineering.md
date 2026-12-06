---
id: production-engineering
title: "Production Engineering: Deploy, Monitor, Survive"
summary: What Knight Capital's $440 million morning teaches, safe deployment, kill switches and circuit breakers, monitoring and reconciliation, model change control, and blameless incident response.
minutes: 36
xp: 85
tags: production, deployment, monitoring, kill switch, model risk, engineering
added: 0.3.0
requires: trading-system-architecture, numerical-verification
---

**Production** is the live system: the code that trades real money. **Deploying** means putting a new version of the software onto the production servers. Both sound routine. This lesson is about why they aren't.

On 1 August 2012, Knight Capital, then one of the largest traders of US stocks, deployed new trading code to its servers, but missed one of the eight. The new code reused an old **configuration flag**, a setting that switches a feature on or off, which had once switched on a test feature unused for years. On the server without the new code, the flag woke that long-dead code, and it began sending a flood of unintended orders. In about 45 minutes Knight made more than 4 million trades in 154 stocks and lost more than **\$440 million**, and the firm had to be rescued by outside investors.

No model was wrong and no strategy was bad. It was a **deployment** failure, and there was no automatic control to stop it. The SEC later fined Knight \$12 million, in the first case brought under the Market Access Rule from [Anatomy of a Trading System](#/lesson/trading-system-architecture).

Production engineering is the discipline of making sure good code stays good once it touches real money.

## Deploying safely

- **Automate deployments.** Every server gets the same build, verified by **checksum**, a fingerprint of a file: two files with the same checksum are identical. Knight's root cause was a manual rollout that reached only some of its servers.
- **Never repurpose flags or fields.** Delete dead code; don't leave it reachable behind a switch.
- **Stage rollouts.** First run in **shadow mode**, where the new version computes its orders without sending them, and compare them with what the old version actually sent. Then trade with small size or a few symbols, and only then in full, checking behaviour against expectations at each step.
- **Make rollback instant**, and rehearse it. **Rolling back** means returning to the previous version; you should be able to get back to yesterday's version in seconds.
- **Freeze windows**: no deployments around the market open, the close or major announcements.

## Kill switches and circuit breakers

Every automated strategy needs limits that halt it **automatically**. They sit above the per-order checks of [Anatomy of a Trading System](#/lesson/trading-system-architecture): those judge one order at a time, while a **kill switch** watches the strategy's overall behaviour.

- **Loss limits**: a maximum loss for the day, or a maximum fall in P&L during it.
- **Order and message rate limits**: a runaway loop can send thousands of orders a second.
- **Reject counts**: many rejections from the exchange usually mean something is badly wrong.
- **Position limits** per instrument, per sector and in total.
- **Staleness**: if market data stops updating or a feed goes stale, stop quoting.

For example, suppose a strategy normally sends about 5 orders a second and has a limit of 20. A bug that sends 500 orders a second trips the rate limit within its first second. Without the limit, the bug runs until a person notices, as it did at Knight.

A tripped switch should cancel all resting orders and refuse new ones until a **human** resets it. Firm-wide, there should also be one big red button that halts everything.

## Monitoring and reconciliation

- **Positions** in your OMS must match the exchange's records and the drop copies from your broker. **Reconcile** them, checking that they agree, continuously, not just at the end of the day.
- **Health metrics**: latency percentiles; message rates; **fill ratios** (the fraction of orders that trade); rejects; **queue depths** (how many messages are waiting in each queue); and P&L. Each has an alert threshold.
- **Heartbeats**: a process that silently hangs looks healthy unless something checks that it's still producing output.
- **Logging** must stay off the hot path. Write compact binary records into memory set aside in advance, and turn them into readable text in a separate process.

## Model change control

Models are code with extra risk: a pricing error can be silent and systematic, wrong in the same direction on every trade. Regulators call this **model risk**, and formalise how to manage it. The US Federal Reserve's **SR 11-7** guidance, from 2011, is the classic reference, and well-run firms apply the same discipline everywhere:

1. **Documentation**: what the model does, its assumptions, its limits, and when not to use it.
2. **Code review** and **tests**: unit tests, **regression** ("golden") tests, which store the outputs for a fixed set of inputs and check that every new version reproduces them, and convergence tests ([Verifying Numerical Code](#/lesson/numerical-verification)).
3. **Independent validation**: someone who didn't build the model re-implements key parts, compares it against alternatives, and stress-tests its assumptions.
4. **A change process**: versioned releases; **parallel runs**, with the old and new models priced on the same inputs side by side; every difference explained; and sign-off before switching.
5. **Ongoing monitoring**: how well the model fits market prices; **P&L explain**, splitting each day's P&L into the parts the model's Greeks predict and an unexplained remainder; and how well its hedges perform. Each comes with triggers for re-validation.

## When things go wrong

Incidents will happen. What matters is detecting them fast, containing them (kill switches) and learning from them.

A **post-mortem** is the write-up after an incident. A **blameless** post-mortem asks what in the *system* allowed the failure (a missing check, a confusing interface, an untested path), rather than who made a mistake, because the next person would make the same one. People who aren't afraid of blame also say what really happened. Every post-mortem should end with concrete fixes that make the failure impossible, not just less likely.

:::reveal Going deeper: reliability engineering for trading
- **Service-level objectives.** Site reliability engineering, the discipline Google popularised, sets explicit targets such as "99.9% of orders acknowledged within 50 µs", and treats the allowed failures as an **error budget**: while the budget lasts, teams can ship changes; once it's spent, they stop and fix reliability.
- **Game days.** Deliberately break things in a test environment (kill a process, cut a network link, freeze a feed) and check that the alarms fire, the kill switches trip and the failover works. A control that has never been tested probably doesn't work.
- **Feature flags done well.** Keep a register of flags with an owner and an expiry date for each, delete them after the rollout, and never reuse a flag's name or bit for something else.
- **The four-eyes rule.** Risky production changes need a second person to approve them, and every change is recorded in an audit log.
- **Disaster recovery.** A second data centre, regular rehearsed failovers, and stated recovery-time objectives: how long the firm can afford to be down.
:::

Now build a kill switch with three triggers: losses, order rate and rejects. The order-rate check uses a sliding one-second window. For example, with a limit of 2 orders per second and orders at 0.2, 0.7 and 1.1 seconds, at 1.1 seconds the window $(0.1, 1.1]$ holds all three orders, so the switch trips.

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

:::callout key Key takeaways
- Knight Capital lost more than \$440 million in 45 minutes through a deployment error and a reused flag, with nothing to stop it automatically.
- Deploy safely: automate, verify checksums, delete dead code, stage rollouts through shadow mode, and rehearse rollback.
- Kill switches on losses, order rates, rejects, positions and stale data cancel everything and wait for a human.
- Reconcile positions continuously, monitor health metrics and heartbeats, and keep logging off the hot path.
- Treat models as risky code: document, test, validate independently, run old and new in parallel, and monitor.
- Blameless post-mortems find the gaps in the system, and fix them so the failure can't recur.
:::

:::quiz
Q: What was the root cause of Knight Capital's 2012 loss?
+ A partial, manual deployment that left old code reachable on one server through a repurposed flag
- A flawed pricing model
- An exchange outage
- A cyber attack
H: Knight Capital's failure came from how new code was rolled out to its servers, not from a model. What went wrong on one server?
E: It is the canonical lesson in deployment discipline: automate, verify and delete dead code.

Q: What should happen when a strategy's kill switch trips?
+ Cancel resting orders, refuse new ones, and wait for a human to reset it
- Reduce order sizes by half and continue
- Restart the strategy automatically
- Nothing: log it and continue
H: A kill switch exists to stop trading when something is wrong. Should the system restart itself, or wait for a person?
E: Automatic resumption after a trip defeats the purpose.

Q: Why reconcile positions against exchange drop copies continuously rather than at end of day?
+ A divergence means you are trading on a wrong position; finding it in minutes rather than hours limits the damage
- Exchanges require it hourly
- It improves latency
- Drop copies are only available intraday
H: If your own records of positions are wrong, every decision based on them is wrong. How fast do you want to find out?
E: Your OMS can be wrong; an independent source catches it.

Q: Which regulatory guidance is the classic reference for model risk management in US banks?
+ SR 11-7
- Rule 15c3-5
- MiFID II
- Basel III
H: This 2011 guidance from the Federal Reserve has a short supervisory-letter name made of letters and numbers. The other options are about trading access, EU markets and bank capital.
E: SR 11-7 (2011) covers model development, independent validation and governance.

Q: What is the aim of a blameless post-mortem?
+ To find the systemic gaps that allowed the failure and fix them so it cannot recur
- To identify who to discipline
- To satisfy auditors only
- To avoid writing anything down
H: \"Blameless\" means no one gets punished. If people aren't afraid of blame, what are they more willing to share, and what can be fixed as a result?
E: Blame hides information; system fixes prevent repeats.
:::
