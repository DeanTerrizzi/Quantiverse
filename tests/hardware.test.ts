import { describe, expect, it } from 'vitest';
import { amat, amdahl, blockedColumnWalk, branchOutcomes, CacheSim, counterThroughput, fieldScan, gustafson, matrixWalk, predict, simulate, strided, withOverhead, workingSet } from '../src/lib/hardware';

const L1 = { size: 32 * 1024, line: 64, ways: 8 };

describe('cache simulator', () => {
  it('sequential 8-byte reads miss once per 64-byte line', () => {
    const s = simulate(L1, strided(1 << 16, 8, 1));
    expect(s.missRate).toBeCloseTo(1 / 8, 6);
  });

  it('a stride of one line or more misses every time on a large array', () => {
    expect(simulate(L1, strided(1 << 16, 8, 8)).missRate).toBe(1);
    expect(simulate(L1, strided(1 << 16, 8, 16)).missRate).toBe(1);
  });

  it('LRU keeps a working set that fits, and thrashes on one that does not', () => {
    expect(simulate(L1, workingSet(16 * 1024, 4)).missRate).toBeCloseTo(1 / 8 / 4, 6); // only first pass misses
    expect(simulate(L1, workingSet(64 * 1024, 4)).missRate).toBeCloseTo(1 / 8, 6); // every pass misses every line
  });

  it('column-major walks of a big row-major matrix miss far more than row-major walks', () => {
    // 1,040 columns: rows are 8,320 bytes apart (not a power of two, so rows spread across sets),
    // and one column touches 1,040 lines — twice what a 32 KB cache can hold.
    const row = simulate(L1, matrixWalk(1040, 8, 'row')).missRate;
    const col = simulate(L1, matrixWalk(1040, 8, 'column')).missRate;
    const tiled = simulate(L1, blockedColumnWalk(1040, 8, 16)).missRate;
    expect(row).toBeCloseTo(1 / 8, 6);
    expect(col).toBeGreaterThan(0.9);
    expect(tiled).toBeLessThan(0.2);
  });

  it('a power-of-two row length maps every row to the same set (conflict misses)', () => {
    // 512 doubles = 4,096 bytes per row = exactly 64 lines, so a column's lines all share one set
    expect(simulate(L1, blockedColumnWalk(512, 8, 16)).missRate).toBeGreaterThan(0.9);
    expect(simulate({ ...L1, ways: 512 }, blockedColumnWalk(512, 8, 16)).missRate).toBeLessThan(0.2);
  });

  it('struct-of-arrays beats array-of-structs when reading one field', () => {
    expect(simulate(L1, fieldScan(1 << 14, 64, 'soa')).missRate).toBeCloseTo(1 / 8, 6);
    expect(simulate(L1, fieldScan(1 << 14, 64, 'aos')).missRate).toBe(1);
  });

  it('a direct-mapped cache suffers conflict misses that associativity removes', () => {
    // two arrays exactly one cache size apart map to the same sets
    const pingPong = function* () {
      for (let p = 0; p < 50; p++) for (let i = 0; i < 64; i++) {
        yield i * 64;
        yield 32 * 1024 + i * 64;
      }
    };
    expect(simulate({ ...L1, ways: 1 }, pingPong()).missRate).toBe(1);
    expect(simulate({ ...L1, ways: 2 }, pingPong()).missRate).toBeCloseTo(0.02, 9); // only the first pass misses
    const sim = new CacheSim(L1);
    expect(sim.access(0)).toBe(false);
    expect(sim.access(8)).toBe(true);
  });

  it('AMAT follows hit time + miss rate × penalty', () => {
    expect(amat(0.05, 1, 100)).toBe(6);
  });
});

describe('branch predictors', () => {
  it('sorted data is almost perfectly predictable, random data is a coin flip', () => {
    expect(predict(branchOutcomes('sorted', 10_000), 'twobit').accuracy).toBeGreaterThan(0.999);
    const r = predict(branchOutcomes('random', 10_000), 'twobit').accuracy;
    expect(r).toBeGreaterThan(0.45);
    expect(r).toBeLessThan(0.55);
  });

  it('a 2-bit counter handles loop exits better than a 1-bit predictor', () => {
    const loop = branchOutcomes('loop', 4000);
    expect(predict(loop, 'twobit').accuracy).toBeCloseTo(0.75, 2);
    expect(predict(loop, 'onebit').accuracy).toBeCloseTo(0.5, 2);
  });

  it('global history learns repeating patterns that a lone counter cannot', () => {
    const alt = branchOutcomes('alternating', 4000);
    expect(predict(alt, 'gshare', 4).accuracy).toBeGreaterThan(0.99);
    expect(predict(alt, 'twobit').accuracy).toBeLessThan(0.6);
    expect(predict(branchOutcomes('loop', 4000), 'gshare', 4).accuracy).toBeGreaterThan(0.99);
  });
});

describe('parallel scaling', () => {
  it("Amdahl's law caps speedup at 1/f", () => {
    expect(amdahl(0.1, 8)).toBeCloseTo(1 / (0.1 + 0.9 / 8), 12);
    expect(amdahl(0.05, 1e9)).toBeCloseTo(20, 6);
    expect(gustafson(0.1, 8)).toBeCloseTo(7.3, 12);
  });

  it('coordination overhead creates an optimal core count', () => {
    const s = Array.from({ length: 64 }, (_, i) => withOverhead(0.05, i + 1, 0.002));
    const best = s.indexOf(Math.max(...s)) + 1;
    expect(best).toBeGreaterThan(4);
    expect(best).toBeLessThan(64);
  });

  it('padding removes the false-sharing penalty', () => {
    expect(counterThroughput(4, true)).toBe(4);
    expect(counterThroughput(4, false)).toBeLessThan(0.2);
    expect(counterThroughput(1, false)).toBe(1);
  });
});
