import type { ModuleMeta, TrackMeta } from './types';

/**
 * The curriculum skeleton. Lessons live in src/content/lessons/<track>/<module>/NN-slug.md
 * and are ordered by file name. To add a module, add it here and create its folder.
 */
export const CURRICULUM: Array<TrackMeta & { modules: ModuleMeta[] }> = [
  {
    id: 'launchpad',
    title: 'Launchpad',
    level: 'Beginner',
    tagline: 'Build the foundations',
    description: 'A math warm-up from zero, then probability, statistics, the math toolkit, markets, Python and engineering basics — everything you need before the fun really starts.',
    icon: 'Rocket',
    theme: {
      gradient: 'from-emerald-400 to-teal-500',
      text: 'text-emerald-600 dark:text-emerald-400',
      soft: 'bg-emerald-500/10',
      ring: 'ring-emerald-400/40',
      dot: 'bg-emerald-400',
      hex: '#34d399',
    },
    modules: [
      { id: 'lp-welcome', title: 'Welcome to Quant', description: 'What quants actually do, how they make money and how markets work.', icon: 'Compass' },
      {
        id: 'lp-warmup',
        title: 'Math Warm-Up',
        description: 'Fractions, percentages, powers, logarithms and how to read math notation: everything the rest of the course takes for granted, from zero.',
        icon: 'Percent',
      },
      { id: 'lp-probability', title: 'Probability Foundations', description: 'Counting, conditioning, expectation and the distributions you will use every day.', icon: 'Dices' },
      { id: 'lp-statistics', title: 'Statistics for Quants', description: 'Describe, estimate, test and regress — and learn when data is lying to you.', icon: 'ChartColumn' },
      { id: 'lp-math', title: 'The Math Toolkit', description: 'Calculus, linear algebra and optimization, taught the way quants use them.', icon: 'Sigma' },
      { id: 'lp-money', title: 'Returns, Risk & Money', description: 'Compounding, returns, volatility, Sharpe ratios and your first bond.', icon: 'Coins' },
      { id: 'lp-python', title: 'Python for Quants', description: 'NumPy, pandas and your first simulations — real code, run right here.', icon: 'Code' },
      { id: 'lp-engineering', title: 'The Engineer’s Toolkit', description: 'SQL, C++, version control and testing — the engineering habits that make research trustworthy.', icon: 'Wrench' },
    ],
  },
  {
    id: 'orbit',
    title: 'Orbit',
    level: 'Intermediate',
    tagline: 'Model markets like a pro',
    description: 'Stochastic processes, derivatives, Black–Scholes, portfolio theory, time series and honest backtesting.',
    icon: 'Orbit',
    theme: {
      gradient: 'from-sky-400 to-indigo-500',
      text: 'text-sky-600 dark:text-sky-400',
      soft: 'bg-sky-500/10',
      ring: 'ring-sky-400/40',
      dot: 'bg-sky-400',
      hex: '#38bdf8',
    },
    modules: [
      { id: 'or-stochastic', title: 'Stochastic Processes', description: 'Random walks, martingales, Brownian motion and Markov chains.', icon: 'Activity' },
      { id: 'or-derivatives', title: 'Options & Derivatives', description: 'Forwards, options, no-arbitrage arguments and the binomial model.', icon: 'Scale' },
      { id: 'or-black-scholes', title: 'Black–Scholes & the Greeks', description: 'Risk-neutral pricing, the famous formula, the Greeks and hedging.', icon: 'SquareFunction' },
      { id: 'or-portfolio', title: 'Portfolio Theory', description: 'Diversification, efficient frontiers, CAPM, factor models and the fundamental law.', icon: 'ChartPie' },
      { id: 'or-time-series', title: 'Time Series & Econometrics', description: 'Stationarity, ARMA, GARCH volatility and cointegration.', icon: 'Waves' },
      { id: 'or-simulation-risk', title: 'Simulation, Backtesting & Risk', description: 'Monte Carlo, backtests that do not lie, VaR, expected shortfall and Kelly sizing.', icon: 'ShieldCheck' },
    ],
  },
  {
    id: 'engine-room',
    title: 'Engine Room',
    level: 'Developer',
    tagline: 'Build the machinery',
    description: 'Modern C++, numerical engines, performance engineering and trading-system design: the craft of the quant developer.',
    icon: 'Cog',
    theme: {
      gradient: 'from-rose-500 to-red-600',
      text: 'text-rose-600 dark:text-rose-400',
      soft: 'bg-rose-500/10',
      ring: 'ring-rose-400/40',
      dot: 'bg-rose-400',
      hex: '#fb7185',
    },
    modules: [
      { id: 'er-cpp', title: 'Modern C++ for Quant Libraries', description: 'C++23 essentials, pricing-library design, generic numerics and linear algebra in code.', icon: 'Braces' },
      { id: 'er-numerics', title: 'Numerical Engines', description: 'Monte Carlo, tree and calibration engines, built to be fast and testable, plus how to verify numerical code.', icon: 'Calculator' },
      { id: 'er-performance', title: 'Performance Engineering', description: 'Caches, pipelines, SIMD, multicore and lock-free concurrency: the hardware behind low latency.', icon: 'Gauge' },
      { id: 'er-systems', title: 'Trading Systems Engineering', description: 'Trading-system architecture, backtest engines, going live and running models in production.', icon: 'Server' },
      { id: 'er-data', title: 'Research Data Engineering', description: 'Cleaning market data, sampling bars from ticks and storing billions of rows so research can trust them.', icon: 'Database' },
    ],
  },
  {
    id: 'deep-space',
    title: 'Deep Space',
    level: 'Advanced',
    tagline: 'The research frontier',
    description: 'Stochastic calculus, advanced derivatives, rates and credit, microstructure, machine learning and research rigor — PhD territory.',
    icon: 'Telescope',
    theme: {
      gradient: 'from-fuchsia-500 to-violet-600',
      text: 'text-fuchsia-600 dark:text-fuchsia-400',
      soft: 'bg-fuchsia-500/10',
      ring: 'ring-fuchsia-400/40',
      dot: 'bg-fuchsia-400',
      hex: '#e879f9',
    },
    modules: [
      { id: 'ds-stochastic-calculus', title: 'Stochastic Calculus', description: 'Itô integrals, Itô’s lemma, SDEs, Girsanov and Feynman–Kac.', icon: 'Infinity' },
      { id: 'ds-derivatives', title: 'Advanced Derivatives Pricing', description: 'Exotics, American options, PDE methods and the volatility surface.', icon: 'Atom' },
      { id: 'ds-rates-credit', title: 'Fixed Income, Rates & Credit', description: 'Yield curves, short-rate models, HJM and credit risk.', icon: 'Landmark' },
      { id: 'ds-rates-code', title: 'Rates & Credit in Code', description: 'Build a SOFR curve, price caps and swaptions with normal vols, Bermudans by Monte Carlo, CDS and cross-currency swaps.', icon: 'ChartSpline' },
      { id: 'ds-microstructure', title: 'Market Microstructure & Execution', description: 'Order books, informed trading, market making and optimal execution.', icon: 'ChartCandlestick' },
      { id: 'ds-machine-learning', title: 'Machine Learning for Finance', description: 'Learning from noisy, non-stationary data — without fooling yourself.', icon: 'Brain' },
      { id: 'ds-financial-ml', title: 'Financial ML, Hands-On', description: 'Fractional differentiation, sample weights, purged and combinatorial cross-validation, feature importance and bet sizing, in code.', icon: 'FlaskConical' },
      { id: 'ds-research', title: 'Portfolio Construction & Research Rigor', description: 'Shrinkage, risk parity, the statistics of overfitting and production research.', icon: 'Microscope' },
    ],
  },
  {
    id: 'mission-control',
    title: 'Mission Control',
    level: 'Career',
    tagline: 'Land the job',
    description: 'Roles, firms, recruiting timelines, interview strategy, projects, resumes and a study plan.',
    icon: 'Briefcase',
    theme: {
      gradient: 'from-amber-400 to-orange-500',
      text: 'text-amber-600 dark:text-amber-400',
      soft: 'bg-amber-500/10',
      ring: 'ring-amber-400/40',
      dot: 'bg-amber-400',
      hex: '#fbbf24',
    },
    modules: [
      { id: 'mc-breaking-in', title: 'Breaking Into Quant', description: 'Roles, firms, education paths and the recruiting calendar.', icon: 'Map' },
      { id: 'mc-interviews', title: 'Interview Mastery', description: 'How quant interviews work and how to handle every round.', icon: 'Trophy' },
      { id: 'mc-edge', title: 'Build Your Edge', description: 'Projects, resumes, a study plan and the essential reading list.', icon: 'Rocket' },
    ],
  },
];

export interface ProblemTopic {
  id: string;
  title: string;
  icon: string;
  description: string;
}

export const PROBLEM_TOPICS: ProblemTopic[] = [
  { id: 'probability', title: 'Probability', icon: 'Dices', description: 'Classic probability puzzles from trading and research interviews.' },
  { id: 'expected-value', title: 'Expected Value & Games', icon: 'Coins', description: 'Betting games, optimal stopping and fair prices.' },
  { id: 'brainteasers', title: 'Brainteasers & Logic', icon: 'Puzzle', description: 'Lateral thinking, invariants and clever counting.' },
  { id: 'statistics', title: 'Statistics & Data', icon: 'ChartColumn', description: 'Estimation, regression and statistical reasoning.' },
  { id: 'finance-math', title: 'Finance Math', icon: 'Percent', description: 'Compounding, returns, bonds and risk metrics.' },
  { id: 'derivatives', title: 'Options & Derivatives', icon: 'Scale', description: 'Payoffs, parity, Greeks and pricing.' },
  { id: 'stochastic', title: 'Stochastic Calculus', icon: 'Infinity', description: 'Brownian motion, Itô and martingales.' },
  { id: 'portfolio-risk', title: 'Portfolio & Risk', icon: 'ChartPie', description: 'Diversification, sizing and risk measures.' },
  { id: 'estimation', title: 'Estimation (Fermi)', icon: 'Telescope', description: 'Order-of-magnitude reasoning under uncertainty.' },
  { id: 'coding', title: 'Coding Challenges', icon: 'Code', description: 'Implement quant algorithms in Python.' },
  { id: 'algorithms', title: 'Algorithms & CS', icon: 'Cpu', description: 'Data structures, complexity and classic developer-interview questions.' },
  { id: 'markets', title: 'Markets & Products', icon: 'Globe', description: 'FX, futures curves, volatility trading, crypto and counterparty risk.' },
  { id: 'math', title: 'Calculus & Linear Algebra', icon: 'Sigma', description: 'Limits, Taylor series, integrals, optimisation and matrices: the math warm-ups interviewers love.' },
  { id: 'systems', title: 'C++ & Systems', icon: 'Braces', description: 'Memory, caches, concurrency and modern C++ questions from quant-developer interviews.' },
];

/** Modules emphasised for each target role (used for personalised recommendations). */
export const ROLE_FOCUS: Record<string, { label: string; blurb: string; modules: string[]; topics: string[] }> = {
  researcher: {
    label: 'Quant Researcher',
    blurb: 'Statistics, time series, machine learning and research rigor are your bread and butter.',
    modules: ['lp-statistics', 'or-time-series', 'or-portfolio', 'ds-machine-learning', 'ds-financial-ml', 'ds-research'],
    topics: ['statistics', 'probability', 'coding'],
  },
  trader: {
    label: 'Quant Trader',
    blurb: 'Probability, expected value, options intuition and fast mental math win trading interviews.',
    modules: ['lp-probability', 'or-derivatives', 'or-black-scholes', 'ds-microstructure', 'mc-interviews'],
    topics: ['probability', 'expected-value', 'brainteasers'],
  },
  developer: {
    label: 'Quant Developer',
    blurb: 'Modern C++, numerical engines, performance engineering and solid systems design set great quant devs apart.',
    modules: ['lp-engineering', 'er-cpp', 'er-numerics', 'er-performance', 'er-systems', 'er-data', 'ds-microstructure'],
    topics: ['systems', 'algorithms', 'coding', 'math'],
  },
  risk: {
    label: 'Risk & Model Validation',
    blurb: 'Derivatives pricing, risk measures, rates and credit models are core to risk quant work.',
    modules: ['lp-money', 'or-black-scholes', 'or-simulation-risk', 'ds-rates-credit', 'ds-rates-code', 'ds-stochastic-calculus'],
    topics: ['derivatives', 'portfolio-risk', 'stochastic'],
  },
  curious: {
    label: 'Curious Explorer',
    blurb: 'Follow the tracks in order — each builds on the last.',
    modules: ['lp-welcome', 'lp-probability', 'lp-money', 'or-derivatives', 'or-portfolio'],
    topics: ['probability', 'brainteasers', 'finance-math'],
  },
};
