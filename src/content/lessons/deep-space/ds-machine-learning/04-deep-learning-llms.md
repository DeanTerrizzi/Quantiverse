---
id: deep-learning-llms
title: Deep Learning & LLMs in Quant
summary: Neural networks, sequence models and transformers — where they help in finance, where they hurt, and how LLMs are changing research.
minutes: 26
xp: 85
tags: deep learning, transformers, llm, nlp
---

Deep learning conquered images, speech and language. In finance its record is more mixed: it shines on large, rich data (text, order books, alternative data) and struggles on small, noisy return series. Knowing which is which — and how to use large language models responsibly — is increasingly expected of quant researchers.

## Neural networks in one paragraph

A feed-forward network composes linear maps and non-linear activations: $h = \text{ReLU}(W_1x + b_1)$, $\hat y = W_2h + b_2$, and so on through layers. Parameters are trained by **stochastic gradient descent** on mini-batches, with gradients computed by **backpropagation**. Regularisation: weight decay, dropout, early stopping, data augmentation, and — crucially in finance — small architectures relative to data size.

## Sequence models

- **RNNs/LSTMs** process sequences step by step with a hidden state; historically used for time series and text.
- **Temporal convolutions** apply learned filters across time; efficient and stable.
- **Transformers** use **attention** — each element weighs every other element when building its representation:
$$\text{Attention}(Q, K, V) = \text{softmax}\!\left(\frac{QK^\top}{\sqrt{d}}\right)V.$$
They scale well with data and compute and power modern language models.

## Where deep learning helps in finance

- **Text and NLP:** news, filings, earnings-call transcripts, analyst reports and social media. Sentiment, topic and event extraction feed signals; embeddings measure similarity between companies or documents.
- **Limit order books:** CNN/LSTM/transformer models on raw book snapshots for very short-horizon price prediction, where data is plentiful.
- **Alternative data:** satellite images, credit-card panels, web traffic, shipping data.
- **Deep hedging:** Buehler et al. (2019) train networks to hedge derivatives directly under realistic frictions and costs, rather than using model Greeks.
- **Volatility surfaces and pricing:** neural networks as fast surrogates for slow pricing models, and for arbitrage-free surface fitting.
- **Reinforcement learning:** order execution and market making, framed as sequential decision problems (in carefully simulated environments).

## Large language models for quants

LLMs are now part of the research workflow:

- **Information extraction at scale:** turn unstructured documents into structured features (guidance changes, risk factors, supply-chain links).
- **Classification and scoring** of news and filings with zero- or few-shot prompting, or fine-tuned smaller models.
- **Research assistance:** code generation, literature search, data cleaning, and documentation — with human review.

Hiring has followed: recent recruiter reports and job postings list NLP, transformers and LLM fine-tuning experience among sought-after skills for quant researchers, alongside the classic statistics and coding foundations.

:::callout warning LLM-specific pitfalls
- **Look-ahead through pretraining.** A model trained on internet text up to 2025 "knows" what happened after your backtest dates. Backtests using such models can leak the future; use models with training cutoffs before the test period, or treat results with heavy suspicion.
- **Non-determinism and drift.** API models change over time; pin versions and log prompts and outputs for reproducibility.
- **Cost and latency** at the scale of thousands of documents per day.
- **Hallucination.** Extracted facts must be validated against the source.
:::

## Where deep learning struggles

Daily or monthly return prediction from price-based features: the data is small relative to model capacity, the noise enormous, and the dynamics non-stationary. Here, regularised linear models and shallow trees often match or beat deep networks. Deep learning earns its keep where data is **large and structured** — text, order books, images — not where it is short and noisy.

:::callout key Key idea
Match model capacity to the information in your data. In finance, the binding constraint is usually signal, not model expressiveness.
:::

:::quiz
Q: What does the $\sqrt{d}$ in scaled dot-product attention do?
+ It keeps the dot products from growing with dimension, preventing the softmax from saturating
- It normalises the output to unit length
- It adds positional information
- It reduces the number of parameters
E: Dividing by $\sqrt{d}$ keeps the variance of the scores stable as the key dimension grows.

Q: Where is deep learning most likely to add value in finance?
+ Large, rich datasets such as text, order-book data and alternative data
- Monthly return prediction from a few price-based features
- Estimating the mean of a short return series
E: Deep models need lots of informative data; short noisy return series favour simple models.

Q: You backtest a news-sentiment strategy for 2019–2021 using an LLM trained on data through 2024. What is the main concern?
+ Look-ahead bias: the model may already know what happened after each news item
- The model is too small
- Sentiment cannot be measured
- The strategy has too few trades
E: Pretraining data can contain the future relative to the backtest period.

Q: What is deep hedging?
+ Training neural networks to hedge derivatives directly under realistic market frictions
- Hedging with very deep out-of-the-money options
- Using deep learning to predict implied volatility only
E: It optimises hedging decisions end-to-end, including transaction costs.

Q: Which regularisation technique randomly zeroes activations during training?
- Weight decay
+ Dropout
- Early stopping
- Batch size
E: Dropout prevents units from co-adapting, reducing overfitting.
:::
