/** Metadata for every interactive lab. Components are registered separately in ./index.tsx. */

export type LabCategory =
  | 'Probability & Statistics'
  | 'Stochastic Processes'
  | 'Options & Derivatives'
  | 'Portfolio & Risk'
  | 'Trading & Microstructure'
  | 'Research & ML'
  | 'Rates & Money'
  | 'Coding';

export interface LabMeta {
  id: string;
  title: string;
  description: string;
  category: LabCategory;
  icon: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  /** Guided experiments shown beside the lab. Markdown + math allowed. */
  experiments: string[];
  /** Lesson ids that use or explain this lab. */
  related?: string[];
}

export const LAB_CATEGORIES: LabCategory[] = [
  'Probability & Statistics',
  'Stochastic Processes',
  'Options & Derivatives',
  'Portfolio & Risk',
  'Trading & Microstructure',
  'Research & ML',
  'Rates & Money',
  'Coding',
];

export const LABS: LabMeta[] = [
  {
    id: 'coin-flips',
    title: 'Law of Large Numbers',
    description: 'Flip thousands of coins and watch the running average converge to the true probability.',
    category: 'Probability & Statistics',
    icon: 'Coins',
    level: 'Beginner',
    experiments: [
      'Run 10 flips several times. How far from 50% can the average land?',
      'Now run 5,000 flips. How does the spread of the paths change? (It shrinks like $1/\\sqrt{n}$.)',
      'Set a biased coin with $p = 0.55$. How many flips before you can confidently tell it from fair?',
    ],
    related: ['lln-clt'],
  },
  {
    id: 'clt',
    title: 'Central Limit Theorem',
    description: 'Average samples from weird distributions and watch a bell curve appear out of nowhere.',
    category: 'Probability & Statistics',
    icon: 'ChartColumn',
    level: 'Beginner',
    experiments: [
      'Pick the exponential distribution with sample size 1. Now increase to 30. What happens to the skew?',
      'Compare dice vs. coin flips at $n = 2$. Which looks normal sooner?',
      'Notice the width shrinking: the standard error is $\\sigma/\\sqrt{n}$.',
    ],
    related: ['lln-clt', 'estimation'],
  },
  {
    id: 'bayes',
    title: "Bayes' Theorem Visualizer",
    description: 'A population of 1,000 people, a disease test and the surprising maths of false positives.',
    category: 'Probability & Statistics',
    icon: 'Lightbulb',
    level: 'Beginner',
    experiments: [
      'With 1% prevalence and a 95%/95% test, what fraction of positives are real? Guess first!',
      'Raise prevalence to 20%. Why does the same test suddenly look much better?',
      'How accurate must the test be for a positive to mean ≥ 90% probability of disease at 1% prevalence?',
    ],
    related: ['conditional-probability'],
  },
  {
    id: 'distributions',
    title: 'Distribution Explorer',
    description: 'Shape-shift the normal, Student-t, lognormal, exponential, binomial and Poisson distributions.',
    category: 'Probability & Statistics',
    icon: 'ChartSpline',
    level: 'Beginner',
    experiments: [
      'Compare the Student-t with 3 degrees of freedom to the normal. Where do they differ most?',
      'Increase the lognormal $\\sigma$. Watch the mean pull away from the median.',
      'Make a binomial with large $n$ and small $p$ and compare it to a Poisson with $\\lambda = np$.',
    ],
    related: ['distributions', 'descriptive-stats'],
  },
  {
    id: 'regression',
    title: 'Regression & Beta',
    description: 'Estimate a stock’s beta from noisy returns and see how sample size and outliers move it.',
    category: 'Probability & Statistics',
    icon: 'TrendingUp',
    level: 'Beginner',
    experiments: [
      'With 30 observations, how wide is the 95% interval for beta? Now try 500.',
      'Crank up the idiosyncratic noise. What happens to $R^2$ — and to the beta estimate?',
      'Add an outlier day. One point can drag the regression line a long way.',
    ],
    related: ['regression', 'capm'],
  },
  {
    id: 'random-walk',
    title: 'Random Walks',
    description: 'Simulate symmetric and biased random walks and the distribution of where they end up.',
    category: 'Stochastic Processes',
    icon: 'Shuffle',
    level: 'Beginner',
    experiments: [
      'With $p = 0.5$, the walk has zero drift — but how far do the paths typically wander after $n$ steps? ($\\sqrt{n}$.)',
      'Set $p = 0.52$: a tiny edge. Increase the steps. Drift eventually beats noise.',
      'Look at the terminal histogram. Which famous distribution does it approximate?',
    ],
    related: ['random-walks-martingales', 'brownian-motion'],
  },
  {
    id: 'gbm',
    title: 'Geometric Brownian Motion',
    description: 'The workhorse stock-price model: simulate paths and the lognormal distribution of prices.',
    category: 'Stochastic Processes',
    icon: 'ChartLine',
    level: 'Intermediate',
    experiments: [
      'Set drift $\\mu = 0$ and raise $\\sigma$. The median price falls even though the mean stays put — volatility drag!',
      'Compare the simulated mean with $S_0 e^{\\mu T}$ and the median with $S_0 e^{(\\mu - \\sigma^2/2)T}$.',
      'Try $\\sigma = 80\\%$: most paths lose money while a few lottery tickets carry the average.',
    ],
    related: ['gbm', 'itos-lemma'],
  },
  {
    id: 'ou-process',
    title: 'Mean Reversion (OU Process)',
    description: 'The Ornstein–Uhlenbeck process: the spring that pulls spreads, rates and volatility back to normal.',
    category: 'Stochastic Processes',
    icon: 'Waves',
    level: 'Intermediate',
    experiments: [
      'Increase the speed $\\theta$. The half-life $\\ln 2/\\theta$ shrinks and paths hug the mean.',
      'Set $\\theta \\to 0$: the OU process becomes a plain random walk.',
      'The stationary standard deviation is $\\sigma/\\sqrt{2\\theta}$. Check it against the histogram.',
    ],
    related: ['sdes', 'cointegration-pairs', 'short-rate-models'],
  },
  {
    id: 'garch',
    title: 'Volatility Clustering (GARCH)',
    description: 'Simulate GARCH(1,1) returns and see calm and stormy regimes emerge — just like real markets.',
    category: 'Stochastic Processes',
    icon: 'Activity',
    level: 'Intermediate',
    experiments: [
      'Push $\\alpha + \\beta$ towards 1. Volatility shocks become very persistent.',
      'Compare the kurtosis of GARCH returns with i.i.d. normal returns of the same variance.',
      'Set $\\alpha = 0$: the clustering disappears and you get constant volatility.',
    ],
    related: ['garch'],
  },
  {
    id: 'payoff-builder',
    title: 'Option Strategy Builder',
    description: 'Combine calls, puts and stock into straddles, spreads, butterflies and condors — and see the P&L.',
    category: 'Options & Derivatives',
    icon: 'Scale',
    level: 'Beginner',
    experiments: [
      'Load the long straddle. Where are the break-even points, and why do you want volatility?',
      'Build a bull call spread. How does selling the higher strike cap both risk and reward?',
      'Recreate a long put using a long call, short stock and bonds (put–call parity).',
    ],
    related: ['options-basics', 'put-call-parity'],
  },
  {
    id: 'black-scholes',
    title: 'Black–Scholes Pricer & Greeks',
    description: 'Price European options and explore delta, gamma, vega, theta and rho across spot prices.',
    category: 'Options & Derivatives',
    icon: 'SquareFunction',
    level: 'Intermediate',
    experiments: [
      'Watch gamma as expiry approaches for an at-the-money option. Why does it spike?',
      'Where is vega largest — in or out of the money? Why?',
      'Check put–call parity: $C - P = S e^{-qT} - K e^{-rT}$.',
    ],
    related: ['black-scholes-formula', 'greeks'],
  },
  {
    id: 'binomial-tree',
    title: 'Binomial Tree',
    description: 'Watch backward induction price an option step by step, and converge to Black–Scholes.',
    category: 'Options & Derivatives',
    icon: 'Network',
    level: 'Intermediate',
    experiments: [
      'Price an American put. Which nodes exercise early (highlighted)?',
      'An American call on a non-dividend stock is never exercised early. Verify it!',
      'Open the convergence chart: the binomial price oscillates around Black–Scholes as steps grow.',
    ],
    related: ['binomial-model', 'american-lsm'],
  },
  {
    id: 'monte-carlo',
    title: 'Monte Carlo Pricing',
    description: 'Price an option by simulation and watch the error shrink like $1/\\sqrt{N}$ — or faster with tricks.',
    category: 'Options & Derivatives',
    icon: 'Dices',
    level: 'Intermediate',
    experiments: [
      'Quadruple the number of paths. The confidence interval only halves.',
      'Turn on antithetic variates. How much does the standard error drop?',
      'Switch to a deep out-of-the-money call. Why does Monte Carlo struggle?',
    ],
    related: ['monte-carlo', 'exotics'],
  },
  {
    id: 'delta-hedging',
    title: 'Delta Hedging Simulator',
    description: 'Sell an option, hedge it, and discover that your P&L depends on realized vs. implied volatility.',
    category: 'Options & Derivatives',
    icon: 'ShieldCheck',
    level: 'Advanced',
    experiments: [
      'Hedge daily with realized = implied volatility. The P&L distribution centres near zero.',
      'Set realized vol above implied. Short-gamma traders lose — about $\\tfrac12\\Gamma S^2(\\sigma_r^2 - \\sigma_i^2)\\,dt$ per step.',
      'Hedge less often. The mean barely moves but the dispersion grows.',
    ],
    related: ['hedging-implied-vol', 'feynman-kac'],
  },
  {
    id: 'implied-vol',
    title: 'Implied Volatility Solver',
    description: 'Invert Black–Scholes with Newton–Raphson and watch each iteration close in on the answer.',
    category: 'Options & Derivatives',
    icon: 'Target',
    level: 'Intermediate',
    experiments: [
      'Enter an at-the-money price. Newton usually converges in 3–4 steps — quadratic convergence!',
      'Try a far out-of-the-money option: vega is tiny and Newton needs a safeguard.',
      'Enter a price below intrinsic value. Why is there no implied vol?',
    ],
    related: ['hedging-implied-vol', 'vol-surface'],
  },
  {
    id: 'efficient-frontier',
    title: 'Efficient Frontier',
    description: 'Mix three assets, tweak correlations and find the minimum-variance and maximum-Sharpe portfolios.',
    category: 'Portfolio & Risk',
    icon: 'ChartPie',
    level: 'Intermediate',
    experiments: [
      'Lower the correlations. The frontier bulges left — diversification is the only free lunch.',
      'Set one correlation to −1. Can you build a (near) riskless portfolio?',
      'Raise the risk-free rate and watch the tangency portfolio move.',
    ],
    related: ['mean-variance', 'capm'],
  },
  {
    id: 'kelly',
    title: 'Kelly Criterion',
    description: 'Bet a fraction of your bankroll on a biased coin. Too little is slow, too much is ruin.',
    category: 'Portfolio & Risk',
    icon: 'Gauge',
    level: 'Intermediate',
    experiments: [
      'Compare half-Kelly, full Kelly and double Kelly. Which has the best median outcome?',
      'At twice the Kelly fraction the growth rate is ~zero. Check the growth curve.',
      'Kelly maximizes the median, not the mean. Look at the spread of outcomes.',
    ],
    related: ['kelly'],
  },
  {
    id: 'var',
    title: 'VaR & Expected Shortfall',
    description: 'Measure tail risk three ways and see why fat tails break the normal assumption.',
    category: 'Portfolio & Risk',
    icon: 'ShieldCheck',
    level: 'Intermediate',
    experiments: [
      'Switch to fat-tailed returns (Student-t with 3 degrees of freedom). Which VaR method is now too optimistic?',
      'Expected shortfall is always beyond VaR. By how much under fat tails?',
      'Move from 95% to 99.5%. How fast do the estimates diverge?',
    ],
    related: ['var-es'],
  },
  {
    id: 'sharpe',
    title: 'Sharpe Ratio Reality Check',
    description: 'What does a Sharpe ratio of 0.5, 1 or 2 actually feel like? Losing years, drawdowns and luck.',
    category: 'Portfolio & Risk',
    icon: 'TrendingUp',
    level: 'Beginner',
    experiments: [
      'With Sharpe 0.5, how often is a whole year negative? (About 31%!)',
      'Raise the Sharpe to 2. Drawdowns shrink dramatically.',
      'Even with Sharpe 1, a 3-year losing stretch happens. Patience is a quant skill.',
    ],
    related: ['risk-metrics'],
  },
  {
    id: 'pairs-trading',
    title: 'Pairs Trading',
    description: 'Trade the spread between two cointegrated stocks with z-score entry and exit rules.',
    category: 'Trading & Microstructure',
    icon: 'Shuffle',
    level: 'Intermediate',
    experiments: [
      'Lower the entry threshold: more trades, but each one earns less. Where is the sweet spot?',
      'Increase transaction costs. Which thresholds survive?',
      'Break the cointegration (mean-reversion speed → 0). What happens to the strategy?',
    ],
    related: ['cointegration-pairs'],
  },
  {
    id: 'order-book',
    title: 'Order Book Playground',
    description: 'Place limit and market orders into a live order book and watch the spread and mid-price react.',
    category: 'Trading & Microstructure',
    icon: 'ChartCandlestick',
    level: 'Beginner',
    experiments: [
      'Send a big market buy. How far does it walk up the book (slippage)?',
      'Post a limit bid inside the spread. What happens to the best bid and the mid?',
      'Notice price-time priority: who gets filled first at the same price?',
    ],
    related: ['how-markets-work', 'order-books'],
  },
  {
    id: 'market-making',
    title: 'Market Making (Avellaneda–Stoikov)',
    description: 'Quote around a reservation price that leans against your inventory and earn the spread.',
    category: 'Trading & Microstructure',
    icon: 'Coins',
    level: 'Advanced',
    experiments: [
      'Raise risk aversion $\\gamma$. Inventory stays tighter, at the cost of some spread income.',
      'Compare with naive symmetric quoting. Which has the lower P&L variance?',
      'Increase volatility: optimal spreads widen.',
    ],
    related: ['market-making'],
  },
  {
    id: 'execution',
    title: 'Optimal Execution (Almgren–Chriss)',
    description: 'Liquidate a large order balancing market impact against price risk.',
    category: 'Trading & Microstructure',
    icon: 'Timer',
    level: 'Advanced',
    experiments: [
      'With zero risk aversion, the optimal schedule is TWAP (a straight line).',
      'Increase risk aversion: trade faster up front to reduce exposure to price moves.',
      'Look at the efficient frontier of expected cost vs. variance.',
    ],
    related: ['optimal-execution'],
  },
  {
    id: 'overfitting',
    title: 'Backtest Overfitting',
    description: 'Test hundreds of random strategies, pick the best — and watch it fall apart out of sample.',
    category: 'Research & ML',
    icon: 'Microscope',
    level: 'Advanced',
    experiments: [
      'With 1 trial, in-sample and out-of-sample Sharpes are similar. With 500 trials?',
      'The expected maximum Sharpe of N zero-skill strategies grows like $\\sqrt{2 \\ln N}$.',
      'Shorten the backtest. Overfitting gets even easier.',
    ],
    related: ['backtest-overfitting', 'backtesting'],
  },
  {
    id: 'bias-variance',
    title: 'Bias–Variance Tradeoff',
    description: 'Fit polynomials of increasing degree and watch test error U-turn as the model starts memorizing noise.',
    category: 'Research & ML',
    icon: 'Brain',
    level: 'Intermediate',
    experiments: [
      'Degree 1 underfits (high bias). Degree 15 overfits (high variance). Find the sweet spot.',
      'Add more training data. Can you now afford a more complex model?',
      'Increase noise: the optimal complexity drops. Finance is a high-noise world.',
    ],
    related: ['ml-foundations'],
  },
  {
    id: 'bond-calculator',
    title: 'Bond Price & Duration',
    description: 'See the price–yield curve, duration as its slope and convexity as its curvature.',
    category: 'Rates & Money',
    icon: 'Landmark',
    level: 'Beginner',
    experiments: [
      'Compare a 2-year and a 30-year bond. Which is more sensitive to yields?',
      'Zero-coupon bonds have duration equal to maturity. Set coupon = 0 and check.',
      'For a big yield move, the duration line underestimates the price — that gap is convexity.',
    ],
    related: ['bonds-101', 'yield-curves'],
  },
  {
    id: 'short-rate',
    title: 'Short-Rate Models',
    description: 'Simulate Vasicek and CIR interest-rate paths and the yield curves they imply.',
    category: 'Rates & Money',
    icon: 'Landmark',
    level: 'Advanced',
    experiments: [
      'In Vasicek, rates can go negative. Raise volatility until they do. Does CIR allow it?',
      'Set the current rate below the long-run mean: the yield curve slopes upward.',
      'Increase mean-reversion speed. Long yields become insensitive to today’s short rate.',
    ],
    related: ['short-rate-models'],
  },
  {
    id: 'compounding',
    title: 'Compounding Calculator',
    description: 'Simple vs. compound vs. continuous interest — and the Rule of 72.',
    category: 'Rates & Money',
    icon: 'Percent',
    level: 'Beginner',
    experiments: [
      'At 7% a year, how long until your money doubles? Compare with $72/7$.',
      'Move from annual to daily compounding. The gain is real but small.',
      'Continuous compounding is the limit: $e^{rT}$.',
    ],
    related: ['time-value-of-money'],
  },
  {
    id: 'python-sandbox',
    title: 'Python Sandbox',
    description: 'A full Python environment with NumPy and pandas, running locally in the app.',
    category: 'Coding',
    icon: 'Code',
    level: 'Beginner',
    experiments: [
      'Simulate 100,000 coin flips with NumPy in one line.',
      'Estimate $\\pi$ with Monte Carlo.',
      'Load pandas and compute rolling volatility of a simulated price series.',
    ],
    related: ['python-numpy', 'first-simulations'],
  },
];

export const labById: Record<string, LabMeta> = Object.fromEntries(LABS.map((l) => [l.id, l]));
