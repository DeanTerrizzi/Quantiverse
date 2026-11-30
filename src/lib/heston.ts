/**
 * Heston (1993) stochastic-volatility pricing via the characteristic function.
 *
 *   dS = (r − q) S dt + √v S dW₁,   dv = κ(θ − v) dt + ξ √v dW₂,   dW₁dW₂ = ρ dt
 *
 * Calls are priced with Lewis's (2001) single-integral formula, using Gatheral's
 * "little Heston trap" form of the characteristic function, which avoids branch-cut jumps.
 */
import { blackScholes, impliedVol } from './quant';

/* ----------------------------- complex numbers ----------------------------- */

export interface Cx {
  re: number;
  im: number;
}
const cx = (re: number, im = 0): Cx => ({ re, im });
const add = (a: Cx, b: Cx): Cx => cx(a.re + b.re, a.im + b.im);
const sub = (a: Cx, b: Cx): Cx => cx(a.re - b.re, a.im - b.im);
const mul = (a: Cx, b: Cx): Cx => cx(a.re * b.re - a.im * b.im, a.re * b.im + a.im * b.re);
const scale = (a: Cx, k: number): Cx => cx(a.re * k, a.im * k);
function div(a: Cx, b: Cx): Cx {
  const d = b.re * b.re + b.im * b.im;
  return cx((a.re * b.re + a.im * b.im) / d, (a.im * b.re - a.re * b.im) / d);
}
function cexp(a: Cx): Cx {
  const m = Math.exp(a.re);
  return cx(m * Math.cos(a.im), m * Math.sin(a.im));
}
function clog(a: Cx): Cx {
  return cx(Math.log(Math.hypot(a.re, a.im)), Math.atan2(a.im, a.re));
}
function csqrt(a: Cx): Cx {
  const r = Math.hypot(a.re, a.im);
  const re = Math.sqrt((r + a.re) / 2);
  const im = Math.sign(a.im || 1) * Math.sqrt(Math.max(0, (r - a.re) / 2));
  return cx(re, im);
}
const ONE = cx(1);

export interface HestonParams {
  /** Initial variance. */
  v0: number;
  /** Long-run variance. */
  theta: number;
  /** Mean-reversion speed. */
  kappa: number;
  /** Volatility of variance ("vol of vol"). */
  xi: number;
  /** Spot–variance correlation. */
  rho: number;
}

/** Characteristic function of ln(F_T / F_0) under the pricing measure. */
export function hestonCF(u: Cx, T: number, p: HestonParams): Cx {
  const { v0, theta, kappa, xi, rho } = p;
  const iu = cx(-u.im, u.re); // i·u
  const alpha = sub(scale(mul(u, u), -0.5), scale(iu, 0.5));
  const beta = sub(cx(kappa), scale(iu, rho * xi));
  const xi2 = xi * xi;
  const d = csqrt(sub(mul(beta, beta), scale(alpha, 2 * xi2)));
  const rMinus = scale(sub(beta, d), 1 / xi2);
  const rPlus = scale(add(beta, d), 1 / xi2);
  const g = div(rMinus, rPlus);
  const edt = cexp(scale(d, -T));
  const D = div(mul(rMinus, sub(ONE, edt)), sub(ONE, mul(g, edt)));
  const C = scale(sub(scale(rMinus, T), scale(clog(div(sub(ONE, mul(g, edt)), sub(ONE, g))), 2 / xi2)), kappa);
  return cexp(add(scale(C, theta), scale(D, v0)));
}

interface Grid {
  u: number[];
  w: number[];
  /** φ(u − i/2) / (u² + 1/4) at each node. */
  phi: Cx[];
}

/**
 * Quadrature nodes for the Lewis integral. The integrand is even in u and analytic in a strip of
 * half-width 1/2 (the poles of 1/(u² + 1/4)), so the plain trapezoidal rule converges
 * geometrically: the absolute error in the integral is about 2π·e^(−π/h). (Simpson's rule is
 * *worse* here — it mixes in the step-2h trapezoid, whose error is e^(−π/2h).) With h = 0.1 the
 * error is ~1e-13, so even far out-of-the-money prices of order 1e-8 come out accurately.
 * The grid is extended until the integrand dies.
 */
function lewisGrid(T: number, p: HestonParams, h = 0.1): Grid {
  const u: number[] = [];
  const w: number[] = [];
  const phi: Cx[] = [];
  for (let j = 0; j < 20000; j++) {
    const x = j * h;
    const f = scale(hestonCF(cx(x, -0.5), T, p), 1 / (x * x + 0.25));
    u.push(x);
    w.push(j === 0 ? h / 2 : h);
    phi.push(f);
    if (j > 40 && Math.hypot(f.re, f.im) < 1e-13) break;
  }
  return { u, w, phi };
}

/** Undiscounted call value per unit forward via the Lewis formula, for many strikes at once. */
function lewisCalls(F: number, strikes: number[], grid: Grid): number[] {
  return strikes.map((K) => {
    const k = Math.log(K / F);
    let integral = 0;
    for (let j = 0; j < grid.u.length; j++) {
      // Re[e^{−iuk} φ] = cos(uk)·Re φ + sin(uk)·Im φ
      const c = Math.cos(grid.u[j] * k);
      const s = Math.sin(grid.u[j] * k);
      integral += grid.w[j] * (c * grid.phi[j].re + s * grid.phi[j].im);
    }
    return F - (Math.sqrt(F * K) / Math.PI) * integral;
  });
}

export function hestonCalls(S: number, strikes: number[], T: number, r: number, q: number, p: HestonParams): number[] {
  const F = S * Math.exp((r - q) * T);
  const df = Math.exp(-r * T);
  const grid = lewisGrid(T, p);
  return lewisCalls(F, strikes, grid).map((c) => Math.max(0, df * c));
}

export function hestonCall(S: number, K: number, T: number, r: number, q: number, p: HestonParams): number {
  return hestonCalls(S, [K], T, r, q, p)[0];
}

/** Black–Scholes implied volatilities of Heston call prices (NaN where not invertible). */
export function hestonSmile(S: number, strikes: number[], T: number, r: number, q: number, p: HestonParams): number[] {
  const prices = hestonCalls(S, strikes, T, r, q, p);
  const F = S * Math.exp((r - q) * T);
  return prices.map((price, i) => {
    const K = strikes[i];
    // Out-of-the-money options invert more stably: use puts (via parity) below the forward.
    const otm = K < F ? price - S * Math.exp(-q * T) + K * Math.exp(-r * T) : price;
    // Below ~1e-9 of spot the price is numerical dust: there is no meaningful implied vol.
    if (!(otm > 1e-9 * S)) return NaN;
    const tol = Math.max(1e-14, otm * 1e-9);
    return impliedVol(otm, { S, K, T, r, q, type: K < F ? 'put' : 'call' }, { tol }).sigma;
  });
}

/** Sanity helper used in tests: Black–Scholes price with the same interface. */
export function bsCall(S: number, K: number, T: number, r: number, q: number, sigma: number): number {
  return blackScholes({ S, K, T, r, q, sigma, type: 'call' }).price;
}
