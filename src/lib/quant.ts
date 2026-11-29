/** Core quantitative-finance math: the normal distribution, Black–Scholes, Greeks, binomial trees, bonds. */

const SQRT_2PI = Math.sqrt(2 * Math.PI);

export function normPdf(x: number): number {
  return Math.exp(-0.5 * x * x) / SQRT_2PI;
}

/**
 * Standard normal CDF — Hart's double-precision algorithm (as presented by G. West, 2005).
 * Accurate to ~1e-14 across the real line.
 */
export function normCdf(x: number): number {
  const z = Math.abs(x);
  let c: number;
  if (z > 37) {
    c = 0;
  } else {
    const e = Math.exp(-(z * z) / 2);
    if (z < 7.07106781186547) {
      let n = 3.52624965998911e-2 * z + 0.700383064443688;
      n = n * z + 6.37396220353165;
      n = n * z + 33.912866078383;
      n = n * z + 112.079291497871;
      n = n * z + 221.213596169931;
      n = n * z + 220.206867912376;
      let d = 8.83883476483184e-2 * z + 1.75566716318264;
      d = d * z + 16.064177579207;
      d = d * z + 86.7807322029461;
      d = d * z + 296.564248779674;
      d = d * z + 637.333633378831;
      d = d * z + 793.826512519948;
      d = d * z + 440.413735824752;
      c = (e * n) / d;
    } else {
      let b = z + 0.65;
      b = z + 4 / b;
      b = z + 3 / b;
      b = z + 2 / b;
      b = z + 1 / b;
      c = e / b / 2.506628274631;
    }
  }
  return x > 0 ? 1 - c : c;
}

/** Inverse standard normal CDF (Acklam's rational approximation + one Halley refinement). */
export function normInv(p: number): number {
  if (p <= 0) return -Infinity;
  if (p >= 1) return Infinity;
  const a = [-3.969683028665376e1, 2.209460984245205e2, -2.759285104469687e2, 1.38357751867269e2, -3.066479806614716e1, 2.506628277459239];
  const b = [-5.447609879822406e1, 1.615858368580409e2, -1.556989798598866e2, 6.680131188771972e1, -1.328068155288572e1];
  const c = [-7.784894002430293e-3, -3.223964580411365e-1, -2.400758277161838, -2.549732539343734, 4.374664141464968, 2.938163982698783];
  const d = [7.784695709041462e-3, 3.224671290700398e-1, 2.445134137142996, 3.754408661907416];
  const pLow = 0.02425;
  let x: number;
  if (p < pLow) {
    const q = Math.sqrt(-2 * Math.log(p));
    x = (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1);
  } else if (p <= 1 - pLow) {
    const q = p - 0.5;
    const r = q * q;
    x = ((((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q) / (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1);
  } else {
    const q = Math.sqrt(-2 * Math.log(1 - p));
    x = -(((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1);
  }
  // One step of Halley's method using the accurate CDF.
  const e = normCdf(x) - p;
  const u = e * SQRT_2PI * Math.exp((x * x) / 2);
  return x - u / (1 + (x * u) / 2);
}

export type OptionType = 'call' | 'put';

export interface BSInput {
  S: number;
  K: number;
  /** Time to expiry in years. */
  T: number;
  /** Continuously compounded risk-free rate. */
  r: number;
  sigma: number;
  /** Continuous dividend yield. */
  q?: number;
  type: OptionType;
}

export interface BSResult {
  price: number;
  delta: number;
  gamma: number;
  /** Per 1.00 (100 vol points) change in sigma. Divide by 100 for "per vol point". */
  vega: number;
  /** Per year. Divide by 365 for "per calendar day". */
  theta: number;
  /** Per 1.00 change in r. */
  rho: number;
  d1: number;
  d2: number;
}

export function blackScholes({ S, K, T, r, sigma, q = 0, type }: BSInput): BSResult {
  if (T <= 0 || sigma <= 0) {
    const intrinsic = type === 'call' ? Math.max(S - K, 0) : Math.max(K - S, 0);
    const itm = type === 'call' ? S > K : S < K;
    return { price: intrinsic, delta: itm ? (type === 'call' ? 1 : -1) : 0, gamma: 0, vega: 0, theta: 0, rho: 0, d1: NaN, d2: NaN };
  }
  const sqrtT = Math.sqrt(T);
  const d1 = (Math.log(S / K) + (r - q + 0.5 * sigma * sigma) * T) / (sigma * sqrtT);
  const d2 = d1 - sigma * sqrtT;
  const dfr = Math.exp(-r * T);
  const dfq = Math.exp(-q * T);
  const pdf1 = normPdf(d1);
  const gamma = (dfq * pdf1) / (S * sigma * sqrtT);
  const vega = S * dfq * pdf1 * sqrtT;
  if (type === 'call') {
    const Nd1 = normCdf(d1);
    const Nd2 = normCdf(d2);
    return {
      price: S * dfq * Nd1 - K * dfr * Nd2,
      delta: dfq * Nd1,
      gamma,
      vega,
      theta: (-S * dfq * pdf1 * sigma) / (2 * sqrtT) - r * K * dfr * Nd2 + q * S * dfq * Nd1,
      rho: K * T * dfr * Nd2,
      d1,
      d2,
    };
  }
  const Nmd1 = normCdf(-d1);
  const Nmd2 = normCdf(-d2);
  return {
    price: K * dfr * Nmd2 - S * dfq * Nmd1,
    delta: -dfq * Nmd1,
    gamma,
    vega,
    theta: (-S * dfq * pdf1 * sigma) / (2 * sqrtT) + r * K * dfr * Nmd2 - q * S * dfq * Nmd1,
    rho: -K * T * dfr * Nmd2,
    d1,
    d2,
  };
}

export function bsPrice(input: BSInput): number {
  return blackScholes(input).price;
}

export interface IVStep {
  sigma: number;
  price: number;
}

/**
 * Implied volatility via Newton–Raphson with a bisection safeguard.
 * Returns NaN when the price violates no-arbitrage bounds.
 */
export function impliedVol(
  marketPrice: number,
  input: Omit<BSInput, 'sigma'>,
  opts: { tol?: number; maxIter?: number; guess?: number } = {},
): { sigma: number; steps: IVStep[]; converged: boolean } {
  const { S, K, T, r, q = 0, type } = input;
  const tol = opts.tol ?? 1e-8;
  const maxIter = opts.maxIter ?? 100;
  const lower = type === 'call' ? Math.max(0, S * Math.exp(-q * T) - K * Math.exp(-r * T)) : Math.max(0, K * Math.exp(-r * T) - S * Math.exp(-q * T));
  const upper = type === 'call' ? S * Math.exp(-q * T) : K * Math.exp(-r * T);
  if (!(marketPrice > lower && marketPrice < upper) || T <= 0) return { sigma: NaN, steps: [], converged: false };

  let lo = 1e-6;
  let hi = 5;
  // Brenner–Subrahmanyam ATM approximation as a starting point.
  let sigma = opts.guess ?? Math.min(2, Math.max(0.05, Math.sqrt((2 * Math.PI) / T) * (marketPrice / S)));
  const steps: IVStep[] = [];
  for (let i = 0; i < maxIter; i++) {
    const res = blackScholes({ S, K, T, r, q, sigma, type });
    steps.push({ sigma, price: res.price });
    const diff = res.price - marketPrice;
    if (Math.abs(diff) < tol) return { sigma, steps, converged: true };
    if (diff > 0) hi = sigma;
    else lo = sigma;
    let next = res.vega > 1e-10 ? sigma - diff / res.vega : NaN;
    if (!(next > lo && next < hi)) next = 0.5 * (lo + hi);
    sigma = next;
  }
  return { sigma, steps, converged: false };
}

export interface BinomialInput extends BSInput {
  steps: number;
  american?: boolean;
}

export interface BinomialTree {
  price: number;
  u: number;
  d: number;
  p: number;
  dt: number;
  /** stock[i][j]: price after i steps with j up-moves. Only populated when steps <= keepTreeUpTo. */
  stock?: number[][];
  option?: number[][];
  exercised?: boolean[][];
}

/** Cox–Ross–Rubinstein binomial tree. */
export function binomialPrice(input: BinomialInput, keepTreeUpTo = 12): BinomialTree {
  const { S, K, T, r, sigma, q = 0, type, steps: N, american = false } = input;
  const dt = T / N;
  const u = Math.exp(sigma * Math.sqrt(dt));
  const d = 1 / u;
  const disc = Math.exp(-r * dt);
  const p = (Math.exp((r - q) * dt) - d) / (u - d);
  const payoff = (s: number) => (type === 'call' ? Math.max(s - K, 0) : Math.max(K - s, 0));
  const keep = N <= keepTreeUpTo;

  let values = new Array<number>(N + 1);
  for (let j = 0; j <= N; j++) values[j] = payoff(S * Math.pow(u, j) * Math.pow(d, N - j));

  const stock: number[][] = [];
  const option: number[][] = [];
  const exercised: boolean[][] = [];
  if (keep) {
    for (let i = 0; i <= N; i++) {
      stock.push(Array.from({ length: i + 1 }, (_, j) => S * Math.pow(u, j) * Math.pow(d, i - j)));
    }
    option[N] = values.slice();
    exercised[N] = values.map((v) => v > 0);
  }

  for (let i = N - 1; i >= 0; i--) {
    const next = new Array<number>(i + 1);
    const ex: boolean[] = new Array(i + 1).fill(false);
    for (let j = 0; j <= i; j++) {
      const cont = disc * (p * values[j + 1] + (1 - p) * values[j]);
      if (american) {
        const intrinsic = payoff(S * Math.pow(u, j) * Math.pow(d, i - j));
        if (intrinsic > cont + 1e-12) {
          next[j] = intrinsic;
          ex[j] = true;
          continue;
        }
      }
      next[j] = cont;
    }
    values = next;
    if (keep) {
      option[i] = next.slice();
      exercised[i] = ex;
    }
  }
  return keep ? { price: values[0], u, d, p, dt, stock, option, exercised } : { price: values[0], u, d, p, dt };
}

export interface BondInput {
  face: number;
  /** Annual coupon rate, e.g. 0.05. */
  couponRate: number;
  /** Annual yield to maturity, compounded `freq` times per year. */
  ytm: number;
  years: number;
  freq: number;
}

export interface BondResult {
  price: number;
  macaulayDuration: number;
  modifiedDuration: number;
  convexity: number;
  dv01: number;
}

export function bondMetrics({ face, couponRate, ytm, years, freq }: BondInput): BondResult {
  const n = Math.max(1, Math.round(years * freq));
  const c = (face * couponRate) / freq;
  const y = ytm / freq;
  let price = 0;
  let weighted = 0;
  let convex = 0;
  for (let k = 1; k <= n; k++) {
    const cf = k === n ? c + face : c;
    const df = Math.pow(1 + y, -k);
    const pv = cf * df;
    price += pv;
    weighted += (k / freq) * pv;
    convex += cf * k * (k + 1) * Math.pow(1 + y, -k - 2);
  }
  const macaulayDuration = weighted / price;
  const modifiedDuration = macaulayDuration / (1 + y);
  const convexity = convex / (price * freq * freq);
  return { price, macaulayDuration, modifiedDuration, convexity, dv01: (modifiedDuration * price) / 10000 };
}

/** Future value with periodic compounding; freq = Infinity means continuous. */
export function futureValue(pv: number, rate: number, years: number, freq: number): number {
  if (!Number.isFinite(freq)) return pv * Math.exp(rate * years);
  return pv * Math.pow(1 + rate / freq, freq * years);
}
