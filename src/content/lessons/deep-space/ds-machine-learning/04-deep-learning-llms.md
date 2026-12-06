---
id: deep-learning-llms
title: Deep Learning & LLMs in Quant
summary: Neural networks, sequence models and transformers — where they help in finance, where they hurt, and how LLMs are changing research.
minutes: 40
xp: 85
tags: deep learning, transformers, llm, nlp
requires: ml-foundations, calculus
---

**Deep learning**, machine learning with many-layered neural networks, conquered images, speech and language. In finance its record is more mixed. It shines on large, rich data, such as text, order books and alternative data, and struggles on small, noisy return series. Knowing which is which, and how to use **large language models** (LLMs) responsibly, is increasingly expected of quant researchers.

## How a neural network works

A **neural network** is a chain of simple steps. Each **layer** takes a list of numbers, multiplies it by a matrix of **weights**, adds a list of **biases**, and passes each result through a simple non-linear function called an **activation**. The most common is **ReLU**, which keeps positive numbers and replaces negative ones with zero. A network with one hidden layer computes

$$h = \text{ReLU}(W_1x + b_1), \qquad \hat y = W_2h + b_2$$

:::symbols
**In words:** mix the inputs, keep only the positive parts, then mix again to get the prediction.
$x$ — the input features
$W_1, b_1$ — the first layer's weights and biases; $h$ is the **hidden layer**, an intermediate representation
$W_2, b_2$ — the output layer's weights and bias
$\hat y$ — the prediction
:::

For example, take inputs $x = (2, -1)$ and two hidden units. The first has weights $(0.5, 1)$ and bias 0: $0.5 \times 2 + 1 \times (-1) = 0$, and ReLU gives 0. The second has weights $(1, -1)$ and bias $-1$: $2 + 1 - 1 = 2$, and ReLU gives 2. With output weights $(0.3, 0.5)$ and bias 0.1, the prediction is $0.3 \times 0 + 0.5 \times 2 + 0.1 = 1.1$. Without the activations, the layers would collapse into a single linear map; with them, enough units can approximate almost any function.

**Training** means finding weights that make the loss small. **Gradient descent** repeatedly nudges every weight a small step against the **gradient**, the direction in which the loss rises fastest ([Calculus for Quants](#/lesson/calculus)): $\theta \leftarrow \theta - \eta\,\nabla L(\theta)$, with $\eta$ the learning rate. For example, with loss $(w - 3)^2$ and $w = 1$, the gradient is $2(w - 3) = -4$, so a step with $\eta = 0.1$ moves $w$ to 1.4, closer to the best value, 3.

Real networks use **stochastic gradient descent**: each step estimates the gradient from a small random **mini-batch** of examples rather than the whole dataset. **Backpropagation** computes all the gradients efficiently, by applying the chain rule backwards through the layers. To regularise, use **weight decay** (a ridge-like penalty on the weights), **dropout** (randomly switching off units during training), early stopping, data augmentation and, crucially in finance, small networks relative to the amount of data ([ML Foundations for Quants](#/lesson/ml-foundations)).

## Sequence models

Prices, order books and text arrive as **sequences**, and three families of networks handle them:

- **RNNs and LSTMs** (recurrent networks) read a sequence one step at a time, updating a **hidden state** that summarises what they've seen so far. They were the standard tool for time series and text.
- **Temporal convolutions** slide learned filters along the time axis, like a learned moving average. They're efficient and stable to train.
- **Transformers** let every element of a sequence look at every other element when building its representation, through **attention**:

  $$\text{Attention}(Q, K, V) = \text{softmax}\!\left(\frac{QK^\top}{\sqrt{d}}\right)V$$

:::symbols
**In words:** each element asks a question, compares it with every element's label, and takes a weighted average of their contents, weighting the best matches most.
$Q$ — the **queries**: what each element is looking for
$K$ — the **keys**: what each element offers to be matched on
$V$ — the **values**: the content each element passes on
$d$ — the length of the query and key vectors; dividing by $\sqrt d$ stops the scores growing with it
$\text{softmax}$ — turns a list of scores into positive weights that add up to 1, $e^{s_i}/\sum_j e^{s_j}$
:::

For example, a query $(1, 0)$ compared with keys $(1, 0)$ and $(0, 1)$, with $d = 2$, gives scores $1/\sqrt2 \approx 0.71$ and 0. The softmax turns these into weights of about 0.67 and 0.33, so with values 10 and 4 the output is $0.67 \times 10 + 0.33 \times 4 \approx 8.0$: mostly the first element's content.

Transformers process a whole sequence at once rather than step by step, so they scale well with data and computing power, and they power modern language models.

## Where deep learning helps in finance

- **Text and NLP:** news, company filings, earnings-call transcripts, analyst reports and social media. Sentiment, topic and event extraction feed signals, and **embeddings**, lists of numbers that represent a document's meaning, measure how similar companies or documents are ([Text as Data — NLP Signals](#/lesson/nlp-signals)).
- **Limit order books:** convolutional, recurrent and transformer models on raw order-book snapshots, for very short-horizon price prediction, where data is plentiful ([Limit Order Books & Microstructure](#/lesson/order-books)).
- **Alternative data:** satellite images, credit-card spending panels, web traffic and shipping data.
- **Deep hedging:** Buehler and co-authors (2019) trained networks to hedge derivatives directly under realistic frictions and costs, rather than using a model's Greeks.
- **Volatility surfaces and pricing:** networks as fast stand-ins for slow pricing models, and for fitting volatility surfaces without arbitrage.
- **Reinforcement learning:** order execution and market making, framed as sequential decision problems in carefully simulated environments ([Reinforcement Learning for Trading](#/lesson/reinforcement-learning)).

## Large language models for quants

LLMs are now part of the research workflow:

- **Information extraction at scale:** turning unstructured documents into structured features, such as changes in company guidance, new risk factors or supply-chain links.
- **Classification and scoring** of news and filings, by **zero-shot** or **few-shot prompting** (asking the model directly, with no examples or a handful), or with smaller models **fine-tuned** (trained further) on labelled examples.
- **Retrieval-augmented generation** (RAG): looking up the relevant passages of a document collection first, and having the model answer from them, which reduces made-up answers.
- **Research assistance:** writing code, searching the literature, cleaning data and writing documentation, always with human review.

Hiring has followed: recent recruiter reports and job postings list NLP, transformers and LLM fine-tuning experience among sought-after skills for quant researchers, alongside the classic statistics and coding foundations.

:::callout warning LLM-specific pitfalls
- **Look-ahead through pretraining.** A model trained on internet text up to 2025 "knows" what happened after your backtest dates. Backtests using such models can leak the future; use models with training cutoffs before the test period, or treat results with heavy suspicion.
- **Non-determinism and drift.** API models change over time; pin versions and log prompts and outputs for reproducibility.
- **Cost and latency** at the scale of thousands of documents per day.
- **Hallucination.** Extracted facts must be validated against the source.
:::

## Where deep learning struggles

Predicting daily or monthly returns from price-based features is a poor fit. The data is small relative to the model's capacity, the noise is enormous, and the relationships keep changing. Here, regularised linear models and shallow trees often match or beat deep networks. Deep learning earns its keep where data is **large and structured**, such as text, order books and images, not where it's short and noisy.

:::callout key Key idea
Match model capacity to the information in your data. In finance, the binding constraint is usually signal, not model expressiveness.
:::

:::reveal Going deeper: optimisers, scaling laws and how deep nets fare on returns
- **Adaptive optimisers.** Most networks are trained with **Adam**, which gives each weight its own step size, using running averages of its recent gradients and squared gradients. It's far less sensitive to the learning rate than plain stochastic gradient descent.
- **Scaling laws.** Language-model loss falls as a smooth power law in the amount of data, parameters and computing power (Kaplan and co-authors, 2020). Hoffmann and co-authors (2022) found that, for a fixed compute budget, models should be trained on about 20 tokens of text per parameter. Finance has the opposite problem: you can't make more history, so data, not compute, is the limit.
- **Depth on return data.** In Gu, Kelly and Xiu's (2020) comparison of models for US stock returns, neural networks did best with about three hidden layers; deeper networks did worse, as you'd expect when the signal is weak.
- **Deep hedging, more precisely.** The network maps the market state to a hedge position at each date, and is trained to minimise a risk measure, such as expected shortfall, of the hedged profit and loss after costs. Without costs it recovers the Black–Scholes delta; with costs it learns to leave the hedge alone inside a **no-trade band**.
:::

:::callout key Key takeaways
- A neural network chains linear maps and non-linear activations, and is trained by stochastic gradient descent, with gradients from backpropagation.
- Recurrent networks read sequences step by step; transformers use attention, $\text{softmax}(QK^\top/\sqrt d)V$, to let every element weigh every other.
- Deep learning helps where data is large and rich: text, order books, alternative data, hedging under frictions and fast pricing.
- LLMs extract, classify and summarise at scale, but watch for look-ahead through pretraining, drift, cost and hallucination.
- On short, noisy return series, simple regularised models often win: match capacity to the signal.
:::

:::quiz
Q: What does the $\sqrt{d}$ in scaled dot-product attention do?
+ It keeps the dot products from growing with dimension, preventing the softmax from saturating
- It normalises the output to unit length
- It adds positional information
- It reduces the number of parameters
H: A dot product of two random $d$-dimensional vectors has variance proportional to $d$. What happens to a softmax when its inputs get very large?
E: Dividing by $\sqrt{d}$ keeps the variance of the scores stable as the key dimension grows.

Q: Where is deep learning most likely to add value in finance?
+ Large, rich datasets such as text, order-book data and alternative data
- Monthly return prediction from a few price-based features
- Estimating the mean of a short return series
H: Deep networks have huge numbers of parameters and need lots of informative data to learn them. Which option provides that?
E: Deep models need lots of informative data; short noisy return series favour simple models.

Q: You backtest a news-sentiment strategy for 2019–2021 using an LLM trained on data through 2024. What is the main concern?
+ Look-ahead bias: the model may already know what happened after each news item
- The model is too small
- Sentiment cannot be measured
- The strategy has too few trades
H: The model was trained on text up to 2024. When it reads a 2019 headline, might it already \"know\" what happened next?
E: Pretraining data can contain the future relative to the backtest period.

Q: What is deep hedging?
+ Training neural networks to hedge derivatives directly under realistic market frictions
- Hedging with very deep out-of-the-money options
- Using deep learning to predict implied volatility only
H: Deep hedging trains a network to choose hedge trades directly, including costs. What is it learning to do?
E: It optimises hedging decisions end-to-end, including transaction costs.

Q: Which regularisation technique randomly zeroes activations during training?
- Weight decay
+ Dropout
- Early stopping
- Batch size
H: Which technique literally \"drops out\" random units during each training step?
E: Dropout prevents units from co-adapting, reducing overfitting.
:::
