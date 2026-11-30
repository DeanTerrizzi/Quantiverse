import { describe, expect, it } from 'vitest';
import { adfStat, cvAccuracy, cvSplits, ffdWeights, fracDiff, makeCvData } from '@/widgets/labs/financeml';
import { Random } from '@/lib/random';

describe('fractional differentiation lab', () => {
  it('builds the FFD weights and applies them', () => {
    expect(ffdWeights(1, 1e-4)).toEqual([1, -1]);
    expect(ffdWeights(0.5, 1e-2).slice(0, 4)).toEqual([1, -0.5, -0.125, -0.0625]);
    expect(fracDiff([1, 3, 6, 10], [1, -1])).toEqual([2, 3, 4]);
  });

  it('ADF separates a random walk from white noise', () => {
    const rng = new Random(3);
    const noise = Array.from({ length: 1500 }, () => rng.normal());
    const walk: number[] = [];
    noise.reduce((acc, v) => (walk.push(acc + v), acc + v), 0);
    expect(adfStat(noise)).toBeLessThan(-10);
    expect(adfStat(walk)).toBeGreaterThan(-2.86);
  });
});

describe('cross-validation leakage lab', () => {
  const data = makeCvData(1, 20);

  it('shuffled k-fold leaks; purged k-fold does not', () => {
    expect(cvAccuracy(data, 5, 'shuffled', 30, 1)).toBeGreaterThan(0.65);
    const purged = cvAccuracy(data, 5, 'purged', 30, 1);
    expect(purged).toBeGreaterThan(0.42);
    expect(purged).toBeLessThan(0.58);
  });

  it('purged training labels never overlap the test labels', () => {
    for (const split of cvSplits(data, 5, 'purged', 30, 1)) {
      const lo = Math.min(...split.test.map((i) => data.start[i]));
      const hi = Math.max(...split.test.map((i) => data.end[i]));
      for (const i of split.train) expect(data.start[i] > hi + 30 || data.end[i] < lo).toBe(true);
    }
  });
});
