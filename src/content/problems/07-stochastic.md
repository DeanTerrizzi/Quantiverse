---
topic: stochastic
---

:::problem
id: bm-increment-var
title: Variance of an Increment
difficulty: 1
tags: brownian motion
answer: 3
tolerance: 0
source: Interview
--- prompt
For standard Brownian motion $W$, what is $\Var(W_5 - W_2)$?
--- solution
Increments are normal with variance equal to the elapsed time: $5 - 2 = 3$.
:::

:::problem
id: bm-covariance
title: Covariance of Brownian Motion
difficulty: 1
tags: brownian motion
answer: 3
tolerance: 0
source: Interview
--- prompt
What is $\Cov(W_3, W_7)$ for standard Brownian motion?
--- solution
Write $W_7 = W_3 + (W_7 - W_3)$, with the increment independent of $W_3$. Then $\Cov(W_3, W_7) = \Var(W_3) = 3 = \min(3, 7)$.
:::

:::problem
id: gbm-median-two-years
title: Median of a GBM
difficulty: 2
tags: gbm, lognormal
answer: 100*e^0.11
tolerance: 0.01
source: Interview
--- prompt
A stock follows GBM with $S_0 = 100$, $\mu = 10\%$ and $\sigma = 30\%$. What is the **median** price after 2 years? (2 decimals)
--- solution
$\text{median}(S_T) = S_0e^{(\mu - \sigma^2/2)T} = 100\,e^{(0.10 - 0.045) \times 2} = 100\,e^{0.11} \approx 111.63$.
:::

:::problem
id: reflection-max
title: Reaching a Level
difficulty: 3
tags: reflection principle, brownian motion
answer: 2*(1 - 0.841345)
tolerance: 0.002
source: Interview
--- prompt
What is the probability that standard Brownian motion reaches the level **2** at some time before $t = 4$? ($\Phi(1) \approx 0.8413$)
--- solution
By the reflection principle, $P(\max_{s \le 4} W_s \ge 2) = 2P(W_4 \ge 2) = 2P(Z \ge 1) = 2(1 - \Phi(1)) \approx 0.317$.
:::

:::problem
id: bm-hitting
title: Which Barrier First?
difficulty: 2
tags: martingales, brownian motion
answer: 1/3
source: Interview
--- prompt
Standard Brownian motion starts at 0. What is the probability it hits **+2** before **−1**?
--- solution
$W$ is a martingale, so at the stopping time $\E[W_\tau] = 0$: $2p - 1(1 - p) = 0$, giving $p = \tfrac13$. In general $P(\text{hit } a \text{ before } -b) = \frac{b}{a + b}$.
:::

:::problem
id: exp-bm-mean
title: Mean of exp(W)
difficulty: 2
tags: lognormal, moment generating function
answer: e
tolerance: 0.001
source: Interview
--- prompt
What is $\E\left[e^{W_2}\right]$ for standard Brownian motion?
--- solution
$W_2 \sim N(0, 2)$ and $\E[e^X] = e^{\mu + \sigma^2/2}$ for normal $X$, so $\E[e^{W_2}] = e^{1} \approx 2.718$.
:::

:::problem
id: which-martingale
title: Spot the Martingale
difficulty: 2
tags: martingales, ito's lemma
source: Interview
--- prompt
Which of these processes is a martingale (for standard Brownian motion $W_t$)?
--- choices
- $W_t^2$
+ $W_t^2 - t$
- $e^{W_t}$
- $t\,W_t$
--- solution
By Itô, $d(W^2) = 2W\,dW + dt$, so $W_t^2$ has drift 1; subtracting $t$ removes it. $e^{W_t}$ has drift $\tfrac12 e^{W_t}$ (the martingale is $e^{W_t - t/2}$), and $d(tW_t) = W_t\,dt + t\,dW_t$ has drift $W_t$.
:::

:::problem
id: ou-long-run
title: OU Long-Run Spread
difficulty: 2
tags: ornstein-uhlenbeck, mean reversion
answer: 0.5/sqrt(2*2)
tolerance: 0.001
source: Research interview
--- prompt
A pairs-trading spread follows $dX = 2(0 - X)\,dt + 0.5\,dW$ (time in years). What is the stationary standard deviation of the spread?
--- solution
Stationary variance $\frac{\sigma^2}{2\theta} = \frac{0.25}{4} = 0.0625$, so the standard deviation is $0.25$.
:::

:::problem
id: ito-drift-s-squared
title: Itô on S²
difficulty: 3
tags: ito's lemma, gbm
answer: 2*0.05 + 0.2^2
tolerance: 0.0001
source: Interview
--- prompt
A stock follows $dS = 0.05\,S\,dt + 0.2\,S\,dW$. The process $Y = S^2$ satisfies $dY = a\,Y\,dt + b\,Y\,dW$. What is $a$?
--- solution
Itô: $dY = 2S\,dS + (dS)^2 = 2S(0.05S\,dt + 0.2S\,dW) + 0.04S^2\,dt = (0.10 + 0.04)Y\,dt + 0.4Y\,dW$. So $a = 2\mu + \sigma^2 = 0.14$.
:::
