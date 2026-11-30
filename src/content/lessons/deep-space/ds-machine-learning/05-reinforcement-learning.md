---
id: reinforcement-learning
title: Reinforcement Learning for Trading
summary: MDPs, Bellman equations, Q-learning and policy gradients, applied to execution, market making and hedging — with honest caveats about markets.
minutes: 30
xp: 95
tags: reinforcement learning, q-learning, dynamic programming, execution, deep hedging
added: 0.2.0
---

Supervised learning predicts; **reinforcement learning** (RL) *decides*. An agent takes actions, the world responds, and the agent learns from rewards which actions lead to good outcomes. Trading is full of sequential decisions, such as how fast to sell, where to quote and how much to hedge, so RL is a natural fit. It is also easy to fool yourself with it, and this lesson covers both sides.

## Markov decision processes

An **MDP** has states $s$, actions $a$, transition probabilities $P(s' \mid s, a)$, rewards $r(s, a)$ and a discount factor $\gamma \in (0, 1]$. A **policy** $\pi(a \mid s)$ chooses actions. The goal is to maximise expected cumulative reward:
$$\max_\pi\; E_\pi\left[\sum_{t \ge 0}\gamma^t r_t\right].$$

For optimal execution, the state is (time left, shares left, and possibly market features); the action is how many shares to sell now; the reward is minus the trading cost and a risk penalty.

## Bellman equations

The **action-value** function $Q^\pi(s, a)$ is the expected reward from taking $a$ in state $s$ and following $\pi$ afterwards. The optimal $Q^*$ satisfies the **Bellman optimality equation**:
$$Q^*(s, a) = E\left[r + \gamma\max_{a'}Q^*(s', a') \;\middle|\; s, a\right].$$
When you know the model ($P$ and $r$), solve it by **dynamic programming**: backward induction over time, value iteration or policy iteration. The Almgren–Chriss schedule and American option pricing are both DP solutions.

## Q-learning: learning without a model

When the model is unknown, learn from experience. After each step $(s, a, r, s')$, Q-learning updates
$$Q(s, a) \leftarrow Q(s, a) + \alpha\left[r + \gamma\max_{a'}Q(s', a') - Q(s, a)\right].$$
The bracket is the **temporal-difference error**: the gap between what the agent expected and what it just saw, plus its own estimate of the future (**bootstrapping**).

- **Exploration.** An **ε-greedy** agent takes the best-looking action most of the time and a random one with probability ε. An agent that never explores can lock in a bad habit.
- **Off-policy.** Q-learning learns the value of the *greedy* policy while behaving exploratorily. SARSA, its on-policy cousin, learns the value of the policy it actually follows.
- **Convergence.** In a finite MDP, tabular Q-learning converges to $Q^*$ if every state–action pair is visited infinitely often and the learning rates satisfy $\sum\alpha_t = \infty$, $\sum\alpha_t^2 < \infty$.

The lab below trains a tabular agent to sell 12 lots over 6 periods, and checks it against the exact DP answer. Watch the learning curve, and try breaking it with zero exploration or a huge learning rate.

:::widget rl-execution
:::

## Deep RL in one paragraph

Tables only work for small state spaces. **Deep Q-networks** (Mnih et al., 2015) approximate $Q$ with a neural network and learned to play Atari games from pixels. **Policy-gradient** methods (REINFORCE, actor–critic, PPO) parametrise the policy directly and climb the gradient of expected reward. They handle continuous actions such as hedge ratios and quote offsets. Function approximation, bootstrapping and off-policy learning together form the "**deadly triad**" (Sutton and Barto), which can make learning unstable. Much of deep RL engineering is about taming it.

## Where RL meets finance

- **Optimal execution.** Nevmyvaka, Feng and Kearns (2006) used RL on order-book data to improve trade execution, an early and influential result. Benchmarks are clear: implementation shortfall against Almgren–Chriss or TWAP.
- **Market making.** The state is (inventory, spread, order-flow features) and the actions are quote placements. Avellaneda–Stoikov (2008) gives an analytic baseline to beat.
- **Deep hedging.** Buehler, Gonon, Teichmann and Wood (2019) train networks to hedge derivatives under transaction costs and market frictions, where Black–Scholes delta is no longer optimal. Banks use variants in production.
- **Portfolio allocation** with transaction costs, where the trade-off between trading towards a target and paying costs is sequential by nature.

## Why it is hard in markets

:::callout warning Read before you train
- **No faithful simulator.** Games can be replayed millions of times. Markets give you one history, and your own trades change it through market impact. An agent trained on a simulator learns that simulator's quirks.
- **Low signal-to-noise and non-stationarity.** Rewards are dominated by noise, and the regime that generated your training data may be gone.
- **Reward hacking.** Agents find loopholes in your reward function, such as unrealistic fills or ignored costs, faster than you do.
- **Evaluation.** Always compare with a strong analytic or heuristic baseline. "Beats TWAP in my simulator" is not evidence of anything.
:::

:::exercise
id: dp-execution
title: Solve the execution problem by dynamic programming
--- prompt
Selling `lots` units over `periods` periods costs $a^2 + \text{risk}\cdot q'^2$ each period, where $a$ is the number sold and $q'$ the inventory still held afterwards. Everything must be sold by the end. Write `optimal_schedule(lots, periods, risk)`, returning `(cost, schedule)`: the minimal total cost and one optimal list of sales per period, found by backward induction.
--- starter
def optimal_schedule(lots, periods, risk):
    INF = float("inf")
    # V[t][q] = minimal cost from period t holding q lots; V[periods][0] = 0
    pass

print(optimal_schedule(12, 6, 0.4))
--- solution
def optimal_schedule(lots, periods, risk):
    INF = float("inf")
    V = [[INF] * (lots + 1) for _ in range(periods + 1)]
    best = [[0] * (lots + 1) for _ in range(periods)]
    V[periods][0] = 0.0
    for t in range(periods - 1, -1, -1):
        for q in range(lots + 1):
            for a in range(q + 1):
                c = a * a + risk * (q - a) ** 2 + V[t + 1][q - a]
                if c < V[t][q]:
                    V[t][q], best[t][q] = c, a
    schedule, q = [], lots
    for t in range(periods):
        schedule.append(best[t][q])
        q -= best[t][q]
    return V[0][lots], schedule

print(optimal_schedule(12, 6, 0.4))
--- tests
res = optimal_schedule(12, 6, 0.0)
assert res is not None, "Return (cost, schedule)"
cost, sched = res
assert abs(cost - 24) < 1e-9 and sched == [2] * 6, "With no risk penalty the optimum is TWAP: 2 lots per period"
cost, sched = optimal_schedule(12, 6, 0.4)
assert abs(cost - 68) < 1e-9, f"Optimal cost with risk 0.4 should be 68, got {cost}"
assert sum(sched) == 12 and len(sched) == 6, "Sell exactly 12 lots over 6 periods"
q, c = 12, 0.0
for a in sched:
    q -= a
    c += a * a + 0.4 * q * q
assert abs(c - cost) < 1e-9, "Your schedule must achieve the reported cost"
assert sched[0] > sched[-1], "Risk aversion front-loads the selling"
assert abs(optimal_schedule(12, 6, 1.0)[0] - 90) < 1e-9, "Risk 1.0 should cost 90"
--- hint
Loop `t` from `periods - 1` down to 0. For each inventory `q`, try every sale `a` in `0..q`: cost `a*a + risk*(q-a)**2 + V[t+1][q-a]`. Then walk forward from `lots` to read off the schedule.
:::

:::quiz
Q: In a deterministic step the reward is $-3$, $\gamma = 1$, and $\max_{a'}Q^*(s', a') = -10$. What is $Q^*(s, a)$?
= -13
E: $Q^* = r + \gamma\max Q^*(s',\cdot) = -3 - 10 = -13$.

Q: Why is Q-learning called *off-policy*?
+ It learns the value of the greedy policy while following a different, exploratory policy
- It does not use a policy at all
- It only works offline on stored data
- It ignores rewards from exploratory actions
E: The update uses $\max_{a'}Q(s', a')$, the greedy choice, whatever action is actually taken next.

Q: Why does an RL agent need exploration such as ε-greedy?
+ Without trying other actions it can never discover that they are better
- To make training faster
- To reduce the variance of rewards
- Exploration is only needed in deep RL
E: Pure exploitation can lock in an early, suboptimal guess.

Q: What is the biggest obstacle to applying RL to trading, compared with games?
+ There is no faithful simulator: data is limited, non-stationary, and affected by your own trades
- Neural networks cannot process prices
- Rewards in trading are always zero
- Markets have too few states
E: The sim-to-real gap is the central problem; impact and regime changes are hard to simulate.

Q: Deep hedging (Buehler et al., 2019) uses neural networks to learn…
+ Hedging strategies under transaction costs and market frictions
- Implied volatility surfaces from news
- Which stocks to buy
- Exchange matching rules
E: With frictions, Black–Scholes delta is no longer optimal, and the network learns a better hedge.

Q: In the execution lab with no risk penalty, what is the optimal schedule?
+ TWAP: sell the same amount every period
- Sell everything immediately
- Sell everything in the last period
- Sell more in later periods
E: Impact cost $a^2$ is convex, so spreading trades evenly minimises total cost.
:::
