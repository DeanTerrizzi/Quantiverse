---
id: ml-foundations
title: ML Foundations for Quants
summary: Generalisation, bias–variance, regularisation and validation — and why financial data is the hardest place to do ML.
minutes: 38
xp: 80
tags: machine learning, regularization, cross-validation
requires: regression, linear-algebra, fundamental-law
---

**Machine learning** (ML) means fitting models whose behaviour is learned from data rather than written by hand as rules. It's now a baseline skill for quant researchers. But finance is a uniquely hostile place for ML: the signal is tiny, the data is limited, and the world changes under your feet. Mastering the fundamentals is what separates working models from expensive illusions.

## The learning problem

Most quant ML is **supervised learning**: learning from examples where the answer is known. The inputs $x$ are called **features**, such as yesterday's return, a volatility estimate or a news score. The answer $y$ is the **label**, or target, such as the next day's return or just its sign. Together, the features and labels of past examples form the **training data**. Predicting a number is **regression**; predicting a category, such as up or down, is **classification**.

For example, to predict whether each stock will beat the market next month, the features might be its return over the past 12 months, its price-to-book ratio and its size, and the label is 1 if it beat the market and 0 if it didn't. Each stock in each month is one example.

A **model** is a function $f$ that turns features into a prediction, and a **loss** $L$ measures how costly a wrong prediction is: the squared error $(y - f(x))^2$ for regression, for instance. What we want is a model that does well on **new** data, measured by its expected loss, or **risk**:

$$\text{Risk}(f) = \E\left[L(y, f(x))\right]$$

:::symbols
**In words:** a model's true quality is its average loss on data it has never seen, drawn from the same source as the training data.
$f(x)$ — the model's prediction for features $x$
$L(y, f(x))$ — the loss when the truth is $y$
$\E$ — the average over all the examples the world could produce, not just the ones we've seen
:::

We only ever see a finite training sample, so in practice we minimise the average loss on that sample, the **training loss**, and hope the model **generalises**: that it performs about as well on new data. The gap between training and test performance is the central concern of the whole subject.

## The bias–variance trade-off

Imagine drawing many different training samples from the same source, fitting the same kind of model to each, and predicting at one point $x$. For squared loss, the expected test error splits into three parts:

$$\E\left[(y - \hat f(x))^2\right] = \underbrace{\text{Bias}^2}_{\text{too simple}} + \underbrace{\text{Variance}}_{\text{too flexible}} + \underbrace{\sigma^2}_{\text{irreducible noise}}$$

:::symbols
**In words:** error comes from being systematically wrong, from being unstable, and from randomness nobody can predict.
$\hat f$ — the model fitted to one particular training sample
$\text{Bias}$ — how far the *average* fitted model is from the truth, $\E[\hat f(x)] - f(x)$
$\text{Variance}$ — how much the fitted model changes from one training sample to another, $\Var(\hat f(x))$
$\sigma^2$ — the variance of the noise in $y$ itself
:::

For example, a test error of 1.30 might be made up of bias² 0.10, variance 0.20 and noise 1.00. No model can remove the 1.00, and making the model more flexible would shrink the first number at the cost of growing the second. Simple models **underfit**: they're too rigid to capture the pattern. Flexible models **overfit**: they bend to fit the noise in their particular sample. The sweet spot depends on how much data you have and how noisy it is.

In the lab below, the truth is a sine wave, and you fit polynomials to 30 noisy points. Set **Polynomial degree** to 1: both errors are high, because a straight line can't follow the wave (bias). Raise it to 15: the **Training error (MSE)** keeps falling while the **Test error (MSE)** shoots up (variance). **Best degree on test data** shows the sweet spot. Now raise **Training points** to 300, and higher degrees become safe; raise **Noise σ** towards 1, and the best degree falls. However you set it, the test error never gets much below **Irreducible noise σ²**.

:::widget bias-variance
{"degree": 3}
:::

## Why finance is hard

- **Low signal-to-noise.** Even excellent return predictors have out-of-sample $R^2$ around 1% or less. That's a correlation of about 0.1 between forecast and outcome: for monthly returns with a volatility of 5%, the predictable part moves only about 0.5% a month. The irreducible noise term dwarfs everything.
- **Non-stationarity.** Relationships change with regimes, regulation and competition. Patterns decay once they're discovered and traded.
- **Limited, dependent data.** Twenty years of daily data is about 5,000 observations, which sounds like a lot. But observations are correlated, and the number of genuinely independent events, such as crises and regime changes, is small: perhaps a handful of recessions.
- **An adversarial environment.** Other participants learn too, and profitable signals get arbitraged away.

So in finance, **variance (overfitting) is the main enemy**, and simple, heavily regularised models often win.

## Regularisation

**Regularisation** means penalising complexity directly, so that the fit only becomes complicated when the data insist. For a linear regression with coefficients $\beta$:

- **Ridge (L2):** minimise $\sum_i(y_i - x_i^\top\beta)^2 + \lambda\lVert\beta\rVert_2^2$, where $\lVert\beta\rVert_2^2 = \sum_j\beta_j^2$. The solution has a closed form, $\hat\beta = (X^\top X + \lambda I)^{-1}X^\top y$. Ridge shrinks coefficients towards zero, and stabilises them when features are correlated.
- **Lasso (L1):** the penalty is $\lambda\lVert\beta\rVert_1 = \lambda\sum_j|\beta_j|$. It drives many coefficients exactly to zero: automatic feature selection.
- **Elastic net:** a blend of both.

:::symbols
**In words:** fit the data, but pay a price for every unit of coefficient size; $\lambda$ sets the price.
$X$ — the matrix of features, one row per example ([Linear Algebra Essentials](#/lesson/linear-algebra))
$\lambda$ — the penalty strength: 0 gives ordinary least squares, and larger values shrink harder
$I$ — the identity matrix
:::

With one feature, ridge is easy to see: $\hat\beta = \sum_i x_iy_i/(\sum_i x_i^2 + \lambda)$. If $\sum_i x_i^2 = 100$ and $\sum_i x_iy_i = 50$, least squares gives 0.5, and ridge with $\lambda = 25$ gives $50/125 = 0.4$. Put features on the same scale before penalising, usually by standardising them, or the penalty falls unevenly. The value of $\lambda$ is chosen by validation.

Other forms of regularisation include **early stopping** (stopping training before the fit gets too close), **dropout** (randomly switching off parts of a neural network during training), limiting the depth of decision trees, averaging many models, and, most powerfully in finance, **economic priors** that restrict which models you consider at all.

## Validation

To measure how well a model generalises, hold back data it never sees while fitting:

- **Train / validation / test.** Fit on the training set, tune **hyperparameters** such as $\lambda$ or a polynomial's degree on the validation set, and report once on the test set. Every extra look at the test set makes it less honest.
- **k-fold cross-validation.** Split the data into $k$ parts, or **folds**. Fit on $k - 1$ of them and validate on the one left out, rotating through all $k$, then average. For time series, standard k-fold leaks future information into training; [Labels, Leakage & Purged Cross-Validation](#/lesson/financial-ml-pitfalls) fixes this with purging and embargoes.
- **Walk-forward.** Train on the past, test on the next block of time, then roll forward and repeat, just as the model would be used live.

Now implement ridge regression:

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

:::reveal Going deeper: ridge as a prior, shrinkage by direction and the virtue of complexity
- **Ridge is a Bayesian prior.** Ridge regression gives the most likely coefficients under a normal prior centred on zero, with variance $\sigma^2/\lambda$. The lasso corresponds to a Laplace prior, which has a sharp peak at zero. Choosing $\lambda$ is choosing how strongly you believe effects are small.
- **Shrinkage by direction.** Write $X$'s singular values as $d_j$. Ridge shrinks the least-squares fit along each principal direction by the factor $d_j^2/(d_j^2 + \lambda)$, so the directions in which the features barely vary, where estimates are least reliable, are shrunk the most.
- **Generalisation bounds.** Statistical learning theory bounds the gap between training and test error by terms like $\sqrt{\text{complexity}/n}$. In finance the effective $n$, the number of independent observations, is small, so these bounds bite hard.
- **Double descent.** Very large models, with more parameters than data points, can generalise well again: as complexity passes the point where the model fits the training data exactly, test error can fall a second time. Kelly, Malamud and Zhou (2024) argued that heavily over-parameterised, ridge-regularised models can improve market-timing forecasts, "the virtue of complexity". The claim is still debated.
:::

:::callout key Key takeaways
- Supervised learning fits a model from features to labels. What matters is the loss on new data, not on the training data.
- Test error = bias² + variance + irreducible noise. Simple models underfit; flexible ones overfit.
- Finance has low signal-to-noise, changing relationships, little independent data and adversaries, so overfitting is the main enemy.
- Regularisation penalises complexity: ridge shrinks coefficients, the lasso sets some exactly to zero, and economic priors restrict the models you try.
- Validate honestly: tune on validation data, report once on the test set, and use walk-forward or purged splits for time series.
:::

:::quiz
Q: Increasing model complexity usually…
+ Lowers bias and raises variance
- Raises both bias and variance
- Lowers both
- Has no effect on variance
H: A more flexible model can bend to fit the training data better. Does it then become more or less sensitive to the particular sample it happened to see?
E: Flexible models fit the training data better (less bias) but are more sensitive to the particular sample (more variance).

Q: Which penalty can set coefficients exactly to zero?
- Ridge (L2)
+ Lasso (L1)
- Neither
H: The L1 penalty $\sum|\beta_j|$ has a sharp corner at zero, while L2 ($\sum\beta_j^2$) is smooth there. Which shape can pin a coefficient exactly at zero?
E: The L1 penalty's corners at zero produce sparse solutions.

Q: A return-forecasting model has out-of-sample $R^2$ of 0.5%. Is it necessarily useless?
+ No — with enough breadth, a tiny $R^2$ can support a valuable strategy
- Yes — anything below 10% is noise
- Yes — negative $R^2$ is required for trading
H: Recall the fundamental law of active management: a small edge applied to many independent bets can add up. Is a small $R^2$ automatically worthless?
E: Recall the fundamental law: small ICs applied broadly can produce strong information ratios.

Q: Why is standard k-fold cross-validation problematic for financial time series?
+ Randomly assigned folds let information from the future leak into training
- Because it uses too little data
- Because it cannot compute $R^2$
H: Standard k-fold shuffles observations into folds. With time series, what does that put into the training set for a given test day?
E: Serial correlation and overlapping labels make shuffled folds leak; use purged, embargoed or walk-forward splits.

Q: In the bias–variance decomposition, which term can no model reduce?
- Bias
- Variance
+ Irreducible noise $\sigma^2$
H: Error = bias² + variance + noise. Two of these depend on the model you choose. Which comes from the randomness in the target itself?
E: Noise in the target itself sets a floor on achievable error — and in finance it's most of the total.
:::
