---
id: statistics
title: Statistics & Econometrics
description: Estimators, tests, regression and time-series essentials.
icon: ChartColumn
---

Q: Standard error of the sample mean
A: $\sigma/\sqrt{n}$. To halve it you need four times the data.

Q: Why divide by $n-1$ in the sample variance?
A: Deviations are taken from the fitted sample mean, which biases $\frac1n\sum(x_i - \bar x)^2$ low. Dividing by $n-1$ (Bessel's correction) makes it unbiased.

Q: Mean squared error decomposition
A: $\text{MSE} = \text{bias}^2 + \text{variance}$.

Q: 95% confidence interval for a mean (large $n$)
A: $\bar x \pm 1.96\,s/\sqrt{n}$.

Q: What a p-value is
A: The probability, **assuming $H_0$ is true**, of a test statistic at least as extreme as observed. Not the probability that $H_0$ is true.

Q: t-statistic of a strategy's mean return vs. its Sharpe ratio
A: $t \approx SR_{\text{annual}} \times \sqrt{T_{\text{years}}}$.

Q: Bonferroni correction
A: With $m$ tests, require $p < \alpha/m$ to keep the family-wise false-positive rate at $\alpha$.

Q: OLS slope in simple regression
A: $\hat\beta = \dfrac{\widehat{\Cov}(x, y)}{\widehat{\Var}(x)} = r\,\dfrac{s_y}{s_x}$.

Q: OLS in matrix form
A: $\hat\beta = (X^\top X)^{-1}X^\top y$.

Q: $R^2$ in simple regression
A: $R^2 = r^2$, the squared correlation.

Q: Spurious regression
A: Regressing one non-stationary ($I(1)$) series on another yields high $R^2$ and large t-stats from pure noise. Use returns or test for cointegration.

Q: Weak stationarity
A: Constant mean, constant variance, and autocovariances depending only on the lag.

Q: AR(1) half-life
A: $h = \ln 0.5 / \ln\phi$. For $\phi = 0.9$, about 6.6 periods.

Q: GARCH(1,1) variance equation
A: $\sigma_t^2 = \omega + \alpha r_{t-1}^2 + \beta\sigma_{t-1}^2$; long-run variance $\omega/(1 - \alpha - \beta)$.

Q: Significance threshold for a sample autocorrelation
A: About $\pm 1.96/\sqrt{n}$ for white noise.
