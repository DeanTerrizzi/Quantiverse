---
topic: math
---

:::problem
id: math-lhopital
title: A Limit at Zero
difficulty: 1
tags: limits, taylor series
answer: 1/2
tolerance: 0.0001
source: Interview
added: 0.3.0
--- prompt
Evaluate $\displaystyle\lim_{x \to 0} \frac{e^x - 1 - x}{x^2}$.
--- hint
Either apply L'Hôpital's rule twice, or expand $e^x$ as a Taylor series.
--- solution
$e^x = 1 + x + x^2/2 + O(x^3)$, so the numerator is $x^2/2 + O(x^3)$ and the limit is $\tfrac12$. L'Hôpital twice gives the same: $\lim e^x/2 = \tfrac12$.
:::

:::problem
id: math-taylor-sqrt
title: Square Root in Your Head
difficulty: 1
tags: taylor series, mental math
answer: 1.01
tolerance: 0.0005
source: Interview
added: 0.3.0
--- prompt
Use a first-order Taylor expansion to approximate $\sqrt{1.02}$. (2 decimals)
--- hint
For small $h$, $\sqrt{1 + h} \approx 1 + h/2$. Here $h = 0.02$.
--- solution
$\sqrt{1 + h} \approx 1 + h/2$ for small $h$, so $\sqrt{1.02} \approx 1.01$. (The true value is 1.00995.) The same trick gives quick volatility conversions: $\sqrt{252} \approx 15.87$, and $\sqrt{T}$ for nearby maturities.
:::

:::problem
id: math-integral-xex
title: Integration by Parts
difficulty: 2
tags: integration
answer: 1
tolerance: 0.0001
source: Interview
added: 0.3.0
--- prompt
Evaluate $\displaystyle\int_0^1 x\,e^x\,dx$.
--- hint
Use integration by parts, $\int u\,dv = uv - \int v\,du$, with $u = x$ and $dv = e^x\,dx$.
--- hint
That gives $\left[xe^x\right]_0^1 - \int_0^1 e^x\,dx$. Work out each piece.
--- solution
By parts with $u = x$, $dv = e^x dx$: $\big[x e^x\big]_0^1 - \int_0^1 e^x dx = e - (e - 1) = 1$.
:::

:::problem
id: math-gaussian-integral
title: The Gaussian Integral
difficulty: 2
tags: integration, normal distribution
answer: sqrt(pi)
tolerance: 0.1%
source: Interview
added: 0.3.0
--- prompt
Evaluate $\displaystyle\int_{-\infty}^{\infty} e^{-x^2}\,dx$.
--- hint
Square the integral and switch to polar coordinates.
--- solution
$I^2 = \iint e^{-(x^2 + y^2)}\,dx\,dy = \int_0^{2\pi}\!\!\int_0^\infty e^{-r^2}\,r\,dr\,d\theta = 2\pi \cdot \tfrac12 = \pi$, so $I = \sqrt\pi \approx 1.7725$. It is why the normal density carries the factor $1/\sqrt{2\pi}$.
:::

:::problem
id: math-lagrange
title: Constrained Maximum
difficulty: 2
tags: optimisation, lagrange multipliers
answer: 50
tolerance: 0.0001
source: Interview
added: 0.3.0
--- prompt
Maximise $xy$ subject to $x + 2y = 20$ with $x, y > 0$. What is the maximum value?
--- hint
Use the constraint to remove one variable: $x = 20 - 2y$, so you are maximising $(20 - 2y)y$.
--- hint
Set the derivative $20 - 4y$ to zero, find $y$, then $x$, then $xy$.
--- solution
With multiplier $\lambda$: $y = \lambda$ and $x = 2\lambda$. The constraint gives $4\lambda = 20$, so $\lambda = 5$, $x = 10$, $y = 5$ and $xy = 50$. (Substituting $x = 20 - 2y$ and maximising $20y - 2y^2$ gives the same.) Lagrange multipliers are behind mean–variance optimisation and its "shadow prices".
:::

:::problem
id: math-newton-sqrt2
title: Two Newton Steps
difficulty: 1
tags: numerical methods, newton's method
answer: 17/12
tolerance: 0.0001
source: Interview
added: 0.3.0
--- prompt
Apply Newton's method to $f(x) = x^2 - 2$ starting from $x_0 = 1$. What is $x_2$, after two steps?
--- hint
Newton's step is $x_{n+1} = x_n - f(x_n)/f'(x_n)$. For $f(x) = x^2 - 2$ it simplifies to $x_{n+1} = (x_n + 2/x_n)/2$. Apply it twice, starting from $1$.
--- solution
$x_{n+1} = x_n - (x_n^2 - 2)/(2x_n) = (x_n + 2/x_n)/2$. So $x_1 = 1.5$ and $x_2 = (1.5 + 1.3333)/2 = 17/12 \approx 1.41667$. The number of correct digits roughly doubles each step: quadratic convergence.
:::

:::problem
id: math-ode-growth
title: Continuous Growth ODE
difficulty: 1
tags: differential equations, compounding
answer: 100*e^0.5
tolerance: 0.01
source: Interview
added: 0.3.0
--- prompt
Solve $y'(t) = 0.05\,y(t)$ with $y(0) = 100$. What is $y(10)$? (2 decimals)
--- hint
$y' = ky$ says the growth rate is proportional to the current size. Its solution is $y(t) = y(0)e^{kt}$.
--- solution
The solution is $y(t) = 100\,e^{0.05t}$, so $y(10) = 100\,e^{0.5} \approx 164.87$: continuous compounding at 5% for 10 years.
:::

:::problem
id: math-eigen-2x2
title: Eigenvalues of a Correlation Matrix
difficulty: 1
tags: linear algebra, eigenvalues
answer: 3
tolerance: 0
source: Interview
added: 0.3.0
--- prompt
What is the largest eigenvalue of $\begin{pmatrix} 2 & 1 \\ 1 & 2 \end{pmatrix}$?
--- hint
Eigenvalues solve $\det(A - \lambda I) = 0$, which here is $(2 - \lambda)^2 - 1 = 0$.
--- solution
The characteristic polynomial is $(2 - \lambda)^2 - 1 = 0$, so $\lambda = 1$ or $3$. The eigenvector for 3 is $(1, 1)$, the "everything moves together" direction. In a correlation matrix $\begin{pmatrix}1&\rho\\\rho&1\end{pmatrix}$ the eigenvalues are $1 \pm \rho$.
:::

:::problem
id: math-impossible-correlation
title: An Impossible Correlation Matrix
difficulty: 2
tags: linear algebra, correlation, positive definite
source: Interview
added: 0.3.0
--- prompt
Three assets have pairwise correlations $(\rho_{12}, \rho_{13}, \rho_{23})$. Which set **cannot** occur?
--- choices
+ (0.9, 0.9, −0.9)
- (0.5, 0.5, 0.5)
- (0.9, 0.8, 0.7)
- (0, 0, 0)
--- hint
Think it through in words: if asset 1 moves closely with asset 2, and asset 1 moves closely with asset 3, how can 2 and 3 be related?
--- hint
A valid correlation matrix can't have a negative determinant. For three assets it is $1 + 2\rho_{12}\rho_{13}\rho_{23} - \rho_{12}^2 - \rho_{13}^2 - \rho_{23}^2$. Test the suspicious set.
--- solution
If assets 1 and 2 move together and assets 1 and 3 move together, then 2 and 3 cannot move strongly against each other. Formally, the determinant $1 + 2\rho_{12}\rho_{13}\rho_{23} - \rho_{12}^2 - \rho_{13}^2 - \rho_{23}^2$ is negative for $(0.9, 0.9, -0.9)$, so the matrix is not positive semidefinite. For $(0.9, 0.8, 0.7)$ the determinant is $0.068 > 0$.
:::

:::problem
id: math-cholesky-2x2
title: Cholesky by Hand
difficulty: 1
tags: linear algebra, cholesky, simulation
answer: 0.8
tolerance: 0.0001
source: Interview
added: 0.3.0
--- prompt
To simulate two standard normals with correlation 0.6, you set $X_1 = Z_1$ and $X_2 = 0.6 Z_1 + c Z_2$ with independent standard normals $Z_1, Z_2$. What must $c$ be?
--- hint
$X_2$ must have variance 1. Because $Z_1$ and $Z_2$ are independent, $\Var(X_2) = 0.6^2 + c^2$.
--- solution
$\text{Var}(X_2) = 0.36 + c^2 = 1$, so $c = \sqrt{1 - 0.36} = 0.8$. This is the 2 × 2 Cholesky factor $\begin{pmatrix}1&0\\\rho&\sqrt{1-\rho^2}\end{pmatrix}$.
:::

:::problem
id: math-determinant
title: A Quick Determinant
difficulty: 1
tags: linear algebra
answer: 10
tolerance: 0
source: Interview
added: 0.3.0
--- prompt
What is the determinant of $\begin{pmatrix} 4 & 7 \\ 2 & 6 \end{pmatrix}$?
--- hint
For a 2×2 matrix with rows $(a, b)$ and $(c, d)$, the determinant is $ad - bc$.
--- solution
$4 \times 6 - 7 \times 2 = 10$. Its inverse is therefore $\tfrac{1}{10}\begin{pmatrix} 6 & -7 \\ -2 & 4\end{pmatrix}$.
:::

:::problem
id: math-min-equicorrelation
title: How Negative Can It Get?
difficulty: 3
tags: linear algebra, correlation
answer: -1/2
tolerance: 0.0001
source: Interview
added: 0.3.0
--- prompt
Three random variables all have the same pairwise correlation $\rho$. What is the smallest possible value of $\rho$?
--- hint
Look at the variance of $X_1 + X_2 + X_3$ for standardised variables.
--- solution
$\text{Var}(X_1 + X_2 + X_3) = 3 + 6\rho \ge 0$, so $\rho \ge -\tfrac12$. In general, $n$ equicorrelated variables need $\rho \ge -1/(n - 1)$. Many assets cannot all be strongly negatively correlated with one another.
:::

:::problem
id: math-series-k-over-2k
title: A Weighted Geometric Series
difficulty: 2
tags: series
answer: 2
tolerance: 0.0001
source: Interview
added: 0.3.0
--- prompt
Evaluate $\displaystyle\sum_{k=1}^{\infty} \frac{k}{2^k}$.
--- hint
Start from the geometric series $\sum_{k \ge 0} x^k = \frac{1}{1 - x}$ and differentiate both sides with respect to $x$.
--- hint
Multiply the result by $x$ to get $\sum_k kx^k$, then set $x = \tfrac12$.
--- solution
Differentiate $\sum_k x^k = \frac{1}{1-x}$ to get $\sum_k k x^{k-1} = \frac{1}{(1-x)^2}$, so $\sum_k k x^k = \frac{x}{(1-x)^2}$, which is $2$ at $x = \tfrac12$. It is also the expected number of flips until the first head, a geometric mean.
:::
