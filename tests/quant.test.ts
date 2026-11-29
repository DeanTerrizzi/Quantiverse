import { describe, expect, it } from 'vitest';
import { binomialPrice, blackScholes, bondMetrics, impliedVol, normCdf, normInv } from '../src/lib/quant';
import { evaluate, isClose } from '../src/lib/expr';
import { histogram, linearRegression, mean, quantile, std, maxDrawdown } from '../src/lib/stats';
import { Random } from '../src/lib/random';
import { levelFromXp, xpForLevel } from '../src/lib/levels';

describe('normal distribution', () => {
  it('matches reference CDF values', () => {
    expect(normCdf(0)).toBeCloseTo(0.5, 14);
    expect(normCdf(1)).toBeCloseTo(0.841344746068543, 12);
    expect(normCdf(-1.96)).toBeCloseTo(0.0249978951482204, 12);
    expect(normCdf(2)).toBeCloseTo(0.977249868051821, 12);
    expect(normCdf(-8)).toBeCloseTo(6.22096057427178e-16, 20);
  });
  it('inverts the CDF', () => {
    for (const p of [0.001, 0.01, 0.025, 0.1, 0.5, 0.9, 0.975, 0.999]) {
      expect(normCdf(normInv(p))).toBeCloseTo(p, 10);
    }
    expect(normInv(0.975)).toBeCloseTo(1.959963984540054, 9);
  });
});

describe('Black–Scholes', () => {
  const base = { S: 100, K: 100, T: 1, r: 0.05, sigma: 0.2 };
  it('prices the textbook ATM call and put', () => {
    const c = blackScholes({ ...base, type: 'call' });
    const p = blackScholes({ ...base, type: 'put' });
    expect(c.price).toBeCloseTo(10.4506, 4);
    expect(p.price).toBeCloseTo(5.5735, 4);
    expect(c.delta).toBeCloseTo(0.6368, 4);
    expect(c.gamma).toBeCloseTo(0.018762, 6);
    expect(c.vega).toBeCloseTo(37.524, 3);
    expect(c.theta).toBeCloseTo(-6.414, 3);
    expect(c.rho).toBeCloseTo(53.232, 3);
  });
  it('satisfies put–call parity', () => {
    for (const K of [70, 90, 100, 120, 150]) {
      const c = blackScholes({ ...base, K, type: 'call' }).price;
      const p = blackScholes({ ...base, K, type: 'put' }).price;
      expect(c - p).toBeCloseTo(base.S - K * Math.exp(-base.r * base.T), 10);
    }
  });
  it('recovers implied volatility', () => {
    for (const sigma of [0.05, 0.2, 0.45, 1.2]) {
      for (const K of [60, 100, 140]) {
        const { price, vega } = blackScholes({ ...base, K, sigma, type: 'call' });
        // Deep ITM/OTM with ~zero vega: the price sits on its arbitrage bound and IV is not identifiable.
        if (vega < 1e-3) continue;
        const iv = impliedVol(price, { ...base, K, type: 'call' });
        expect(iv.converged).toBe(true);
        expect(iv.sigma).toBeCloseTo(sigma, 6);
      }
    }
  });
  it('rejects arbitrage-violating prices', () => {
    expect(Number.isNaN(impliedVol(0.0, { ...base, type: 'call' }).sigma)).toBe(true);
    expect(Number.isNaN(impliedVol(150, { ...base, type: 'call' }).sigma)).toBe(true);
  });
});

describe('binomial tree', () => {
  it('converges to Black–Scholes for European options', () => {
    const bs = blackScholes({ S: 100, K: 105, T: 0.5, r: 0.03, sigma: 0.25, type: 'put' }).price;
    const tree = binomialPrice({ S: 100, K: 105, T: 0.5, r: 0.03, sigma: 0.25, type: 'put', steps: 800 });
    expect(tree.price).toBeCloseTo(bs, 2);
  });
  it('values the early-exercise premium of an American put', () => {
    const eu = binomialPrice({ S: 100, K: 110, T: 1, r: 0.08, sigma: 0.2, type: 'put', steps: 400 }).price;
    const am = binomialPrice({ S: 100, K: 110, T: 1, r: 0.08, sigma: 0.2, type: 'put', steps: 400, american: true }).price;
    expect(am).toBeGreaterThan(eu);
  });
  it('American call on non-dividend stock equals European', () => {
    const eu = binomialPrice({ S: 100, K: 100, T: 1, r: 0.05, sigma: 0.3, type: 'call', steps: 300 }).price;
    const am = binomialPrice({ S: 100, K: 100, T: 1, r: 0.05, sigma: 0.3, type: 'call', steps: 300, american: true }).price;
    expect(am).toBeCloseTo(eu, 10);
  });
});

describe('bonds', () => {
  it('prices a par bond at face value', () => {
    const b = bondMetrics({ face: 100, couponRate: 0.05, ytm: 0.05, years: 10, freq: 2 });
    expect(b.price).toBeCloseTo(100, 8);
    expect(b.modifiedDuration).toBeGreaterThan(7);
    expect(b.modifiedDuration).toBeLessThan(8);
  });
  it('zero-coupon Macaulay duration equals maturity', () => {
    const b = bondMetrics({ face: 100, couponRate: 0, ytm: 0.04, years: 7, freq: 1 });
    expect(b.macaulayDuration).toBeCloseTo(7, 10);
  });
});

describe('expression evaluator', () => {
  it('parses common answer formats', () => {
    expect(evaluate('1/6')).toBeCloseTo(1 / 6, 12);
    expect(evaluate('2^10')).toBe(1024);
    expect(evaluate('-2^2')).toBe(-4);
    expect(evaluate('e^-1')).toBeCloseTo(Math.exp(-1), 12);
    expect(evaluate('sqrt(2)/2')).toBeCloseTo(Math.SQRT1_2, 12);
    expect(evaluate('ln(1.1)')).toBeCloseTo(Math.log(1.1), 12);
    expect(evaluate('1,000,000')).toBe(1e6);
    expect(evaluate('9.53%')).toBeCloseTo(9.53, 12);
    expect(evaluate('2pi')).toBeCloseTo(2 * Math.PI, 12);
    expect(evaluate('3(1+2)')).toBe(9);
    expect(evaluate('1.5e-3')).toBeCloseTo(0.0015, 12);
    expect(() => evaluate('alert(1)')).toThrow();
    expect(() => evaluate('1+')).toThrow();
  });
  it('compares with tolerance', () => {
    expect(isClose(0.1667, 1 / 6)).toBe(true);
    expect(isClose(0.17, 1 / 6)).toBe(false);
    expect(isClose(6, 6, { abs: 0 })).toBe(true);
  });
});

describe('statistics & random', () => {
  it('generates standard normals', () => {
    const rng = new Random(42);
    const xs = Array.from({ length: 50000 }, () => rng.normal());
    expect(mean(xs)).toBeCloseTo(0, 1);
    expect(std(xs)).toBeCloseTo(1, 1);
    expect(quantile(xs, 0.975)).toBeCloseTo(1.96, 1);
  });
  it('is reproducible from a seed', () => {
    const a = new Random(7);
    const b = new Random(7);
    expect([a.next(), a.next(), a.normal()]).toEqual([b.next(), b.next(), b.normal()]);
  });
  it('fits a regression', () => {
    const xs = [1, 2, 3, 4, 5];
    const ys = xs.map((x) => 2 + 3 * x);
    const reg = linearRegression(xs, ys);
    expect(reg.beta).toBeCloseTo(3, 12);
    expect(reg.alpha).toBeCloseTo(2, 12);
    expect(reg.r2).toBeCloseTo(1, 12);
  });
  it('builds a normalised histogram', () => {
    const rng = new Random(1);
    const xs = Array.from({ length: 10000 }, () => rng.uniform());
    const bins = histogram(xs, 10, [0, 1]);
    const area = bins.reduce((s, b) => s + b.density * (b.x1 - b.x0), 0);
    expect(area).toBeCloseTo(1, 10);
  });
  it('computes max drawdown', () => {
    expect(maxDrawdown([100, 120, 90, 130, 65])).toBeCloseTo(0.5, 12);
  });
  it('levels are monotone', () => {
    expect(levelFromXp(0)).toBe(1);
    expect(levelFromXp(xpForLevel(5))).toBe(5);
    expect(levelFromXp(xpForLevel(5) - 1)).toBe(4);
  });
});
