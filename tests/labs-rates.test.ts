import { describe, expect, it } from 'vitest';
import { buildCurve, CURVE_TENORS, forwardCurve, logDiscount, type Interp } from '@/widgets/labs/curves';

const par = [3.0, 3.3, 3.55, 3.85, 4.05, 4.25, 4.4, 4.45, 4.4].map((r) => r / 100);

describe('curve builder lab', () => {
  for (const interp of ['flat', 'linear', 'cubic'] as Interp[]) {
    it(`reprices every par swap with ${interp} interpolation`, () => {
      const { zeros, maxError } = buildCurve(par, interp);
      expect(maxError).toBeLessThan(1e-12);
      const lnP = logDiscount(zeros, interp);
      CURVE_TENORS.forEach((T, j) => {
        let annuity = 0;
        for (let k = 1; k <= T; k++) annuity += Math.exp(lnP(k));
        expect(Math.abs(par[j] * annuity - (1 - Math.exp(lnP(T))))).toBeLessThan(1e-12);
      });
    });
  }

  it('flat forwards are constant between pillars', () => {
    const { zeros } = buildCurve(par, 'flat');
    const lnP = logDiscount(zeros, 'flat');
    const f = (a: number, b: number) => (lnP(a) - lnP(b)) / (b - a);
    expect(Math.abs(f(10.5, 11) - f(14, 14.5))).toBeLessThan(1e-12);
  });

  it('a flat 4% annual curve gives P(k) = 1.04^-k with every method', () => {
    for (const interp of ['flat', 'linear', 'cubic'] as Interp[]) {
      const { zeros } = buildCurve(new Array(9).fill(0.04), interp);
      const lnP = logDiscount(zeros, interp);
      for (const k of [1, 4, 9, 13, 30]) expect(Math.abs(Math.exp(lnP(k)) - 1.04 ** -k)).toBeLessThan(1e-11);
    }
  });

  it('the cubic spline spreads a bump further than flat forwards', () => {
    const spill = (interp: Interp) => {
      const base = forwardCurve(buildCurve(par, interp).zeros, interp);
      const p2 = par.slice();
      p2[5] += 0.001; // +10bp on the 10y
      const bumped = forwardCurve(buildCurve(p2, interp).zeros, interp);
      let worst = 0;
      bumped.forEach((f, i) => {
        const t = 0.1 + i * 0.02;
        if (t < 6.9 || t > 15.1) worst = Math.max(worst, Math.abs(f - base[i]) * 1e4);
      });
      return worst;
    };
    expect(spill('flat')).toBeLessThan(0.5);
    expect(spill('linear')).toBeLessThan(1);
    expect(spill('cubic')).toBeGreaterThan(10);
  });
});
