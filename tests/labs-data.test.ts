import { describe, expect, it } from 'vitest';
import { barStats, buildBars, simulateTicks } from '@/widgets/labs/data';

describe('bars from ticks lab', () => {
  const ticks = simulateTicks(12345);
  const stats = (kind: 'time' | 'tick' | 'volume' | 'dollar') => barStats(buildBars(ticks, kind, 50).returns);

  it('hits the target number of bars per day for activity bars', () => {
    for (const kind of ['tick', 'volume', 'dollar'] as const) {
      const perDay = buildBars(ticks, kind, 50).closeIdx.length / 24;
      expect(perDay).toBeGreaterThan(45);
      expect(perDay).toBeLessThan(51);
    }
  });

  it('time bars have fat tails and volatility clustering; activity bars look normal', () => {
    const time = stats('time');
    expect(time.kurt).toBeGreaterThan(1);
    expect(time.acfSq).toBeGreaterThan(0.05);
    for (const kind of ['tick', 'volume', 'dollar'] as const) {
      expect(Math.abs(stats(kind).kurt)).toBeLessThan(0.6);
      expect(Math.abs(stats(kind).acfSq)).toBeLessThan(0.08);
    }
  });

  it('is deterministic for a seed', () => {
    const again = simulateTicks(12345);
    expect(again.n).toBe(ticks.n);
    expect(again.price[again.n - 1]).toBe(ticks.price[ticks.n - 1]);
  });
});
