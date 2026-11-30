import { describe, expect, it } from 'vitest';
import { greedySchedule, LOTS, PERIODS, qLearningEpisode, scheduleCost, solveExecutionDP } from '../src/widgets/labs/learning';
import { impermanentLoss, swap } from '../src/widgets/labs/markets';
import { estimateHurst, fractionalNoise } from '../src/widgets/labs/volatility';
import { Random } from '../src/lib/random';

describe('RL execution lab', () => {
  it('DP optimum is TWAP when there is no risk penalty', () => {
    const dp = solveExecutionDP({ risk: 0, noise: 0 });
    expect(dp.schedule).toEqual(new Array(PERIODS).fill(LOTS / PERIODS));
    expect(dp.cost).toBe(24);
  });

  it('risk aversion front-loads the schedule and beats TWAP', () => {
    const env = { risk: 0.5, noise: 0 };
    const dp = solveExecutionDP(env);
    expect(dp.schedule.reduce((a, b) => a + b, 0)).toBe(LOTS);
    for (let i = 1; i < dp.schedule.length; i++) expect(dp.schedule[i]).toBeLessThanOrEqual(dp.schedule[i - 1]);
    expect(dp.cost).toBeLessThan(scheduleCost(new Array(PERIODS).fill(2), env));
    expect(dp.cost).toBeCloseTo(scheduleCost(dp.schedule, env), 10);
  });

  it('tabular Q-learning finds the optimal schedule', () => {
    const env = { risk: 0.4, noise: 0.5 };
    const Q = new Float64Array(PERIODS * (LOTS + 1) * (LOTS + 1));
    const rng = new Random(7);
    for (let e = 0; e < 30000; e++) qLearningEpisode(Q, env, 0.1, 0.15, rng);
    const learned = scheduleCost(greedySchedule(Q), env);
    expect(learned).toBeLessThan(solveExecutionDP(env).cost * 1.03);
  });
});

describe('AMM lab', () => {
  it('a fee-free swap preserves x·y = k', () => {
    const r = swap(1000, 2_000_000, 100, 0);
    expect(r.x * r.y).toBeCloseTo(2e9, 0);
    expect(r.avgPrice).toBeCloseTo(2000 / 0.9, 6); // buying 10% of the pool costs 1/(1 − 0.1) × the price
  });

  it('a round trip loses money to fees and impact', () => {
    const buy = swap(1000, 2_000_000, 50, 0.003);
    const sell = swap(buy.x, buy.y, -50, 0.003);
    expect(sell.avgPrice * 50).toBeLessThan(buy.avgPrice * 50);
    expect(sell.x).toBeCloseTo(1000, 9);
  });

  it('impermanent loss is symmetric in the log price move', () => {
    expect(impermanentLoss(2)).toBeCloseTo(-0.0572, 4);
    expect(impermanentLoss(0.5)).toBeCloseTo(impermanentLoss(2), 12);
    expect(impermanentLoss(1)).toBe(0);
  });
});

describe('Rough volatility lab', () => {
  it('H = 1/2 gives back white noise', () => {
    const z = Array.from({ length: 50 }, (_, i) => Math.sin(i * 1.7));
    const x = fractionalNoise(0.5, z);
    x.forEach((v, i) => expect(v).toBeCloseTo(z[i], 12));
  });

  it('fractional noise has the right lag-1 correlation and the variogram recovers H', () => {
    for (const H of [0.15, 0.5, 0.8]) {
      const rng = new Random(11);
      const z = Array.from({ length: 2000 }, () => rng.normal());
      const noise = fractionalNoise(H, z);
      let c = 0;
      let v = 0;
      for (let i = 1; i < noise.length; i++) c += noise[i] * noise[i - 1];
      for (const e of noise) v += e * e;
      expect(c / v).toBeCloseTo(2 ** (2 * H - 1) - 1, 1);
      const path = [0];
      for (const e of noise) path.push(path[path.length - 1] + e);
      expect(estimateHurst(path).H).toBeCloseTo(H, 1);
    }
  });
});
