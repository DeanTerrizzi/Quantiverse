---
id: ml-foundations
title: ML Foundations for Quants
summary: Generalisation, bias–variance, regularisation and validation — and why financial data is the hardest place to do ML.
minutes: 24
xp: 80
tags: machine learning, regularization, cross-validation
---

Machine learning is now a baseline skill for quant researchers. But finance is a uniquely hostile environment for ML: the signal is tiny, the data is limited, and the world changes under your feet. Mastering the fundamentals is what separates working models from expensive illusions.

## The learning problem

Given features $x$ and a target $y$ (e.g. next-day return, or its sign), learn $f$ to minimise expected loss on **new** data:
$$\text{Risk}(f) = \E\left[L(y, f(x))\right].$$
We only see a finite training sample, so we minimise training loss and hope it generalises. The gap between training and test performance is the central concern.

## Bias–variance trade-off

For squared loss, expected test error decomposes as
$$\E\left[(y - \hat f(x))^2\right] = \underbrace{\text{Bias}^2}_{\text{too simple}} + \underbrace{\text{Variance}}_{\text{too flexible}} + \underbrace{\sigma^2}_{\text{irreducible noise}}.$$

Simple models underfit; flexible models overfit noise. The sweet spot depends on how much data you have and how noisy it is.

:::widget bias-variance
{"degree": 3}
:::

## Why finance is hard

- **Low signal-to-noise.** Even excellent return predictors have out-of-sample $R^2$ around 1% or less. The irreducible noise term dwarfs everything.
- **Non-stationarity.** Relationships change with regimes, regulation and competition. Patterns decay once discovered and traded.
- **Limited, dependent data.** Decades of daily data sound like a lot, but observations are correlated and the number of genuinely independent events (crises, regime changes) is small.
- **Adversarial environment.** Other participants learn too; profitable signals get arbitraged away.

So in finance, **variance (overfitting) is the main enemy**, and simple, heavily regularised models often win.

## Regularisation

Penalise complexity directly. For linear regression:

- **Ridge (L2):** minimise $\sum(y_i - x_i^\top\beta)^2 + \lambda\lVert\beta\rVert_2^2$. Closed form $\hat\beta = (X^\top X + \lambda I)^{-1}X^\top y$. Shrinks coefficients toward zero; stabilises correlated features.
- **Lasso (L1):** penalty $\lambda\lVert\beta\rVert_1$. Drives many coefficients exactly to zero — automatic feature selection.
- **Elastic net:** a blend of both.

Other forms of regularisation: early stopping, dropout, limiting tree depth, ensembling and — most powerfully in finance — **economic priors** that restrict which models you even consider.

## Validation

Hold out data the model never sees while fitting:

- **Train / validation / test:** fit on train, tune hyperparameters on validation, report once on test.
- **k-fold cross-validation:** rotate the validation fold. For time series, standard k-fold leaks future information into training — the next lesson fixes this with purging and embargoes.
- **Walk-forward:** train on the past, test on the next block, roll forward.

:::exercise
id: ml-ridge
title: Ridge regression from scratch
--- prompt
Write `ridge(X, y, lam)` returning the ridge coefficients $\hat\beta = (X^\top X + \lambda I)^{-1}X^\top y$ (no intercept). Use `np.linalg.solve` rather than inverting the matrix. The tests check shrinkage: larger `lam` must give a smaller coefficient norm.
--- starter
import numpy as np

def ridge(X, y, lam):
    X = np.asarray(X, dtype=float)
    y = np.asarray(y, dtype=float)
    # your code here
    pass

rng = np.random.default_rng(0)
X = rng.standard_normal((200, 5))
y = X @ np.array([1.0, -0.5, 0.0, 0.25, 0.0]) + rng.standard_normal(200)
print(ridge(X, y, 1.0))
--- solution
import numpy as np

def ridge(X, y, lam):
    X = np.asarray(X, dtype=float)
    y = np.asarray(y, dtype=float)
    p = X.shape[1]
    return np.linalg.solve(X.T @ X + lam * np.eye(p), X.T @ y)

rng = np.random.default_rng(0)
X = rng.standard_normal((200, 5))
y = X @ np.array([1.0, -0.5, 0.0, 0.25, 0.0]) + rng.standard_normal(200)
print(ridge(X, y, 1.0))
--- tests
import numpy as np
rng = np.random.default_rng(3)
X = rng.standard_normal((300, 4))
beta = np.array([2.0, -1.0, 0.5, 0.0])
y = X @ beta + 0.1 * rng.standard_normal(300)
b0 = ridge(X, y, 0.0)
assert b0 is not None and np.asarray(b0).shape == (4,), "Return a coefficient vector"
ols = np.linalg.lstsq(X, y, rcond=None)[0]
assert np.allclose(b0, ols, atol=1e-8), "With lam = 0, ridge should equal OLS"
b1 = ridge(X, y, 10.0)
b2 = ridge(X, y, 1000.0)
assert np.linalg.norm(b2) < np.linalg.norm(b1) < np.linalg.norm(b0), "Coefficients must shrink as lam grows"
--- hint
`np.linalg.solve(X.T @ X + lam * np.eye(X.shape[1]), X.T @ y)`.
:::

:::callout key Key idea
In finance, assume your model is overfit until proven otherwise. Strong regularisation, honest validation and economic sense matter more than model sophistication.
:::

:::quiz
Q: Increasing model complexity usually…
+ Lowers bias and raises variance
- Raises both bias and variance
- Lowers both
- Has no effect on variance
E: Flexible models fit the training data better (less bias) but are more sensitive to the particular sample (more variance).

Q: Which penalty can set coefficients exactly to zero?
- Ridge (L2)
+ Lasso (L1)
- Neither
E: The L1 penalty's corners at zero produce sparse solutions.

Q: A return-forecasting model has out-of-sample $R^2$ of 0.5%. Is it necessarily useless?
+ No — with enough breadth, a tiny $R^2$ can support a valuable strategy
- Yes — anything below 10% is noise
- Yes — negative $R^2$ is required for trading
E: Recall the fundamental law: small ICs applied broadly can produce strong information ratios.

Q: Why is standard k-fold cross-validation problematic for financial time series?
+ Randomly assigned folds let information from the future leak into training
- Because it uses too little data
- Because it cannot compute $R^2$
E: Serial correlation and overlapping labels make shuffled folds leak; use purged, embargoed or walk-forward splits.

Q: In the bias–variance decomposition, which term can no model reduce?
- Bias
- Variance
+ Irreducible noise $\sigma^2$
E: Noise in the target itself sets a floor on achievable error — and in finance it's most of the total.
:::
