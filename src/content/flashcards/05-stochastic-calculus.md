---
id: stochastic-calculus
title: Stochastic Calculus
description: Brownian motion, Itô, SDEs and measure changes.
icon: Infinity
---

Q: Defining properties of standard Brownian motion
A: $W_0 = 0$; independent increments; $W_t - W_s \sim N(0, t - s)$; continuous paths.

Q: $\Cov(W_s, W_t)$
A: $\min(s, t)$.

Q: Quadratic variation of Brownian motion on $[0, T]$
A: $T$. In shorthand, $(dW)^2 = dt$.

Q: Itô multiplication table
A: $dt\cdot dt = 0$, $dt\cdot dW = 0$, $dW\cdot dW = dt$.

Q: Itô's lemma for $f(t, X_t)$ with $dX = \mu\,dt + \sigma\,dW$
A: $df = \left(f_t + \mu f_x + \tfrac12\sigma^2 f_{xx}\right)dt + \sigma f_x\,dW$.

Q: Solution of GBM $dS = \mu S\,dt + \sigma S\,dW$
A: $S_t = S_0\exp\!\left((\mu - \tfrac12\sigma^2)t + \sigma W_t\right)$.

Q: $\int_0^T W_t\,dW_t$
A: $\tfrac12 W_T^2 - \tfrac12 T$.

Q: Itô isometry
A: $\E\left[\left(\int_0^T H\,dW\right)^2\right] = \E\left[\int_0^T H^2\,dt\right]$.

Q: Ornstein–Uhlenbeck mean and stationary variance
A: $\E[X_t] = \mu + (X_0 - \mu)e^{-\theta t}$; stationary variance $\sigma^2/(2\theta)$.

Q: Reflection principle
A: $P(\max_{s\le t}W_s \ge a) = 2P(W_t \ge a)$ for $a > 0$.

Q: Girsanov's theorem (in one line)
A: Changing to an equivalent measure shifts a Brownian motion's drift (by the market price of risk) but not its volatility.

Q: Market price of risk
A: $\lambda = \dfrac{\mu - r}{\sigma}$.

Q: Feynman–Kac
A: The solution of $u_t + a\,u_x + \tfrac12 b^2u_{xx} - ru = 0$, $u(T,x) = g(x)$, is $\E\left[e^{-r(T-t)}g(X_T) \mid X_t = x\right]$ with $dX = a\,dt + b\,dW$.

Q: Black–Scholes PDE
A: $V_t + \tfrac12\sigma^2S^2V_{SS} + rSV_S - rV = 0$.
