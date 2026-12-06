---
id: reinforcement-learning
title: Reinforcement Learning for Trading
summary: MDPs, Bellman equations, Q-learning and policy gradients, applied to execution, market making and hedging — with honest caveats about markets.
minutes: 42
xp: 95
tags: reinforcement learning, q-learning, dynamic programming, execution, deep hedging
added: 0.2.0
requires: optimal-execution, market-making, markov-chains
---

Supervised learning predicts; **reinforcement learning** (RL) *decides*. An **agent** takes actions, the world responds, and the agent learns from **rewards** which actions lead to good outcomes, much as you'd learn a game by playing it. Trading is full of sequential decisions, such as how fast to sell, where to quote and how much to hedge, so RL is a natural fit. It's also easy to fool yourself with it, and this lesson covers both sides.

## Markov decision processes

The standard framework is the **Markov decision process** (MDP). It has:

- **states** $s$: everything the agent needs to know to decide;
- **actions** $a$: the choices available in each state;
- **transition probabilities** $P(s' \mid s, a)$: where each action may lead ([Markov Chains & Hitting Times](#/lesson/markov-chains));
- **rewards** $r(s, a)$: what each action earns or costs;
- a **discount factor** $\gamma \in (0, 1]$, which makes rewards further in the future count for less.

A **policy** $\pi(a \mid s)$ is a rule for choosing actions in each state, possibly at random. The goal is the policy with the highest expected total discounted reward:

$$\max_\pi\; \E_\pi\left[\sum_{t \ge 0}\gamma^t r_t\right]$$

:::symbols
**In words:** choose the rule for acting that earns the most reward on average, counting rewards $t$ steps away at $\gamma^t$ of their value.
$r_t$ — the reward received at step $t$
$\gamma^t$ — the discount applied to it: with $\gamma = 0.9$, a reward of 1 every step forever is worth $1/(1 - 0.9) = 10$
$\E_\pi$ — the average over everything that could happen when following policy $\pi$
:::

For optimal execution ([Optimal Execution & Market Impact](#/lesson/optimal-execution)), the state is the time left, the shares left and perhaps some market features; the action is how many shares to sell now; and the reward is minus the trading cost and a risk penalty.

## Bellman equations

The **action-value** function $Q^\pi(s, a)$ is the expected total reward from taking action $a$ in state $s$ and following $\pi$ afterwards. The best possible one, $Q^*$, satisfies the **Bellman optimality equation**:

$$Q^*(s, a) = \E\left[r + \gamma\max_{a'}Q^*(s', a') \;\middle|\; s, a\right]$$

:::symbols
**In words:** the value of an action is its immediate reward plus the discounted value of acting as well as possible from wherever it leads.
$s'$ — the next state, which may be random
$\max_{a'}Q^*(s', a')$ — the value of the best action available there
:::

For example, suppose an action costs 2 (reward $-2$), with $\gamma = 1$, and leads with equal probability to a state whose best action is worth $-6$ or one whose best is worth $-10$. Then $Q^*(s, a) = -2 + 0.5 \times (-6) + 0.5 \times (-10) = -10$.

When you know the model, $P$ and $r$, you can solve the equation by **dynamic programming** (DP): work backwards from the end with **backward induction**, or iterate the equation until it settles (**value iteration**), or alternate between evaluating and improving a policy (**policy iteration**). The Almgren–Chriss schedule and American option pricing are both DP solutions.

A tiny example: sell 2 lots over 2 periods, where selling $a$ lots costs $a^2$ (impact) and holding $q'$ lots afterwards costs $0.4\,q'^2$ (risk). In the last period you must sell whatever's left, at cost $q^2$: 0, 1 or 4. In the first period, compare the three choices:

- sell 0: $0 + 0.4 \times 4 + 4 = 5.6$;
- sell 1: $1 + 0.4 \times 1 + 1 = 2.4$;
- sell 2: $4 + 0 + 0 = 4$.

So sell 1 now and 1 later, for a total cost of 2.4.

## Q-learning: learning without a model

When the model is unknown, learn from experience instead. After each step, from state $s$ with action $a$ to reward $r$ and next state $s'$, **Q-learning** updates its estimate:

$$Q(s, a) \leftarrow Q(s, a) + \alpha\left[r + \gamma\max_{a'}Q(s', a') - Q(s, a)\right]$$

:::symbols
**In words:** nudge the old estimate towards what you just saw: the reward, plus your current estimate of the best you can do next.
$\alpha$ — the **learning rate**: how far each update moves the estimate
$r + \gamma\max_{a'}Q(s', a')$ — the **target**, built partly from the agent's own current estimates
$r + \gamma\max_{a'}Q(s', a') - Q(s, a)$ — the bracket, the **temporal-difference error**: the gap between the target and the old estimate
:::

For example, if $Q(s, a) = -12$, the agent pays 4 ($r = -4$), and its best estimate for the next state is $-6$, the target with $\gamma = 1$ is $-10$. The temporal-difference error is $-10 - (-12) = 2$, and with $\alpha = 0.1$ the estimate moves to $-11.8$. Using your own estimates of the future inside the target is called **bootstrapping**.

- **Exploration.** An **ε-greedy** agent takes the best-looking action most of the time and a random one with probability ε. An agent that never explores can lock in a bad habit.
- **Off-policy.** Q-learning learns the value of the *greedy* policy while behaving exploratorily. SARSA, its on-policy cousin, learns the value of the policy it actually follows.
- **Convergence.** In a finite MDP, tabular Q-learning converges to $Q^*$ if every state–action pair is visited infinitely often and the learning rates satisfy $\sum\alpha_t = \infty$ and $\sum\alpha_t^2 < \infty$: steps that shrink, but not too fast.

The lab below trains a tabular Q-learning agent, one that keeps a table of $Q$ values, to sell 12 lots over 6 periods. Press **+2,000** a few times and watch the **Agent's expected cost** fall towards the **Optimal cost (DP)**, the exact answer. Then press **Reset agent**, set **Exploration ε** to 0, and train again: the agent can lock in an early guess and never find the optimum. Finally, raise **Reward noise σ** and the **Learning rate α** together: the Q-values chase the noise, until you lower α again.

:::widget rl-execution
:::

## Deep RL

Tables only work when there are few states. **Deep Q-networks** (Mnih and co-authors, 2015) approximate $Q$ with a neural network ([Deep Learning & LLMs in Quant](#/lesson/deep-learning-llms)), and learned to play Atari games from the raw pixels.

**Policy-gradient** methods take a different route. They write the policy itself as a network with parameters $\theta$, and climb the gradient of expected reward,

$$\nabla_\theta J = \E\big[\nabla_\theta \ln \pi_\theta(a \mid s)\;G\big]$$

where $G$ is the total reward that followed the action: make actions that led to high rewards more likely. REINFORCE uses this directly; **actor–critic** methods replace $G$ with a learned value estimate to reduce noise; and **PPO** limits how far each update can move the policy. Policy gradients handle continuous actions, such as hedge ratios and quote offsets.

Function approximation, bootstrapping and off-policy learning together form what Sutton and Barto call the "**deadly triad**": combined, they can make learning unstable. Much of deep RL engineering is about taming it.

## Where RL meets finance

- **Optimal execution.** Nevmyvaka, Feng and Kearns (2006) used RL on order-book data to improve trade execution, an early and influential result. The benchmarks are clear: implementation shortfall against Almgren–Chriss or TWAP.
- **Market making.** The state is inventory, spread and order-flow features, and the actions are where to place quotes. Avellaneda–Stoikov gives an analytic baseline to beat ([Market Making & Avellaneda–Stoikov](#/lesson/market-making)).
- **Deep hedging.** Buehler, Gonon, Teichmann and Wood (2019) trained networks to hedge derivatives under transaction costs and market frictions, where the Black–Scholes delta is no longer optimal. Banks use variants in production.
- **Portfolio allocation** with transaction costs, where the trade-off between moving towards a target portfolio and paying costs is sequential by nature.

## Why it's hard in markets

:::callout warning Read before you train
- **No faithful simulator.** Games can be replayed millions of times. Markets give you one history, and your own trades change it through market impact. An agent trained on a simulator learns that simulator's quirks.
- **Low signal-to-noise and non-stationarity.** Rewards are dominated by noise, and the regime that generated your training data may be gone.
- **Reward hacking.** Agents find loopholes in your reward function, such as unrealistic fills or ignored costs, faster than you do.
- **Evaluation.** Always compare with a strong analytic or heuristic baseline. "Beats TWAP in my simulator" is not evidence of anything.
:::

Now solve the lab's execution problem exactly, by backward induction:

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

:::reveal Going deeper: offline RL, learning from experts and the link to stochastic control
- **Offline RL.** In markets you usually can't experiment freely, so you learn from logged data collected by some other policy. The danger is **distribution shift**: the learned policy wants actions the data rarely contains, and Q-values for them are guesses. Conservative methods penalise values for unfamiliar actions.
- **Learning from experts.** **Imitation learning** copies the actions of skilled traders, and **inverse RL** infers the reward function that would explain them, which can reveal what a desk is really optimising.
- **Simulators.** Agent-based market simulators, populated with many simple trading agents, and generative models of order books aim to provide a faithful training ground. Calibrating them to real data, including how the market reacts to your own orders, remains the hard part.
- **The link to stochastic control.** Bellman's equation in continuous time is the **Hamilton–Jacobi–Bellman** equation. The Almgren–Chriss and Avellaneda–Stoikov solutions are exact answers to it, which makes them ideal test cases: an RL method that can't recover them on their own assumptions isn't ready for harder problems.
:::

:::callout key Key takeaways
- An MDP has states, actions, transitions, rewards and a discount factor; a policy maps states to actions, and the goal is the highest expected discounted reward.
- The Bellman equation, $Q^*(s, a) = \E[r + \gamma\max_{a'}Q^*(s', a')]$, is solved by dynamic programming when the model is known.
- Q-learning learns $Q^*$ from experience with temporal-difference updates, needs exploration, and is off-policy.
- Deep RL approximates values or policies with networks; policy gradients handle continuous actions, but the deadly triad can destabilise learning.
- In markets, the lack of a faithful simulator, noise, non-stationarity and reward hacking make strong baselines essential.
:::

:::quiz
Q: In a deterministic step the reward is $-3$, $\gamma = 1$, and $\max_{a'}Q^*(s', a') = -10$. What is $Q^*(s, a)$?
= -13
H: Bellman equation for a deterministic step: $Q^*(s, a) = r + \gamma \max_{a'} Q^*(s', a')$.
E: $Q^* = r + \gamma\max Q^*(s',\cdot) = -3 - 10 = -13$.

Q: Why is Q-learning called *off-policy*?
+ It learns the value of the greedy policy while following a different, exploratory policy
- It does not use a policy at all
- It only works offline on stored data
- It ignores rewards from exploratory actions
H: Look at the update: it uses $\max_{a'} Q(s', a')$, the best next action, even when the agent actually explores something else. Which policy is being learned, and which one is being followed?
E: The update uses $\max_{a'}Q(s', a')$, the greedy choice, whatever action is actually taken next.

Q: Why does an RL agent need exploration such as ε-greedy?
+ Without trying other actions it can never discover that they are better
- To make training faster
- To reduce the variance of rewards
- Exploration is only needed in deep RL
H: If the agent always picks the action that looks best so far, how would it ever find out that an untried action is better?
E: Pure exploitation can lock in an early, suboptimal guess.

Q: What is the biggest obstacle to applying RL to trading, compared with games?
+ There is no faithful simulator: data is limited, non-stationary, and affected by your own trades
- Neural networks cannot process prices
- Rewards in trading are always zero
- Markets have too few states
H: Game-playing agents train on millions of perfect replays of the game. What would a trading agent need in order to do the same, and does that exist?
E: The sim-to-real gap is the central problem; impact and regime changes are hard to simulate.

Q: Deep hedging (Buehler et al., 2019) uses neural networks to learn…
+ Hedging strategies under transaction costs and market frictions
- Implied volatility surfaces from news
- Which stocks to buy
- Exchange matching rules
H: Buehler and co-authors replaced the textbook delta hedge with a neural network trained under realistic frictions. What does that network output?
E: With frictions, Black–Scholes delta is no longer optimal, and the network learns a better hedge.

Q: In the execution lab with no risk penalty, what is the optimal schedule?
+ TWAP: sell the same amount every period
- Sell everything immediately
- Sell everything in the last period
- Sell more in later periods
H: With no risk penalty, only impact cost matters, and it grows like (amount sold)². How do you split a fixed total to minimise a sum of squares?
E: Impact cost $a^2$ is convex, so spreading trades evenly minimises total cost.
:::
