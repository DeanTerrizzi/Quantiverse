import { describe, expect, it } from 'vitest';
import { bsCall, hestonCall, hestonCalls, hestonSmile, type HestonParams } from '../src/lib/heston';
import { nelderMead } from '../src/lib/optimize';

const base: HestonParams = { v0: 0.04, theta: 0.04, kappa: 1.5, xi: 0.5, rho: -0.7 };

describe('Heston pricer', () => {
  it('collapses to Black–Scholes when vol-of-vol is tiny and v0 = θ', () => {
    const p: HestonParams = { v0: 0.04, theta: 0.04, kappa: 2, xi: 0.01, rho: 0 };
    for (const K of [80, 100, 120]) {
      for (const T of [0.25, 1, 2]) {
        expect(hestonCall(100, K, T, 0.03, 0.01, p)).toBeCloseTo(bsCall(100, K, T, 0.03, 0.01, 0.2), 2);
      }
    }
  });

  it('matches the Fang–Oosterlee (2008) reference value', () => {
    // S = K = 100, T = 1, r = q = 0, κ = 1.5768, θ = 0.0398, ξ = 0.5751, ρ = −0.5711, v0 = 0.0175 → 5.785155450
    const fo: HestonParams = { v0: 0.0175, theta: 0.0398, kappa: 1.5768, xi: 0.5751, rho: -0.5711 };
    expect(hestonCall(100, 100, 1, 0, 0, fo)).toBeCloseTo(5.78515545, 5);
  });

  it('prices are monotone and convex in strike', () => {
    const strikes = [70, 80, 90, 100, 110, 120, 130];
    const c = hestonCalls(100, strikes, 0.5, 0.02, 0, base);
    for (let i = 1; i < c.length; i++) expect(c[i]).toBeLessThan(c[i - 1]);
    for (let i = 1; i < c.length - 1; i++) expect(c[i - 1] - 2 * c[i] + c[i + 1]).toBeGreaterThan(-1e-6);
  });

  it('negative correlation produces a downward-sloping skew', () => {
    const iv = hestonSmile(100, [80, 100, 120], 0.5, 0.0, 0, base);
    expect(iv[0]).toBeGreaterThan(iv[1]);
    expect(iv[1]).toBeGreaterThan(iv[2]);
    const flat = hestonSmile(100, [80, 100, 120], 0.5, 0.0, 0, { ...base, rho: 0 });
    // With zero correlation the smile is roughly symmetric in log-moneyness: both wings above ATM.
    expect(flat[0]).toBeGreaterThan(flat[1]);
    expect(flat[2]).toBeGreaterThan(flat[1]);
  });
});

describe('Nelder–Mead', () => {
  it('minimises the Rosenbrock function', () => {
    const res = nelderMead(([x, y]) => (1 - x) ** 2 + 100 * (y - x * x) ** 2, [-1.2, 1], { maxIter: 2000, tol: 1e-14 });
    expect(res.x[0]).toBeCloseTo(1, 3);
    expect(res.x[1]).toBeCloseTo(1, 3);
  });
});
