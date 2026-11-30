/**
 * Small, honest models of hardware behaviour for the performance-engineering labs. These are
 * teaching simulations (set-associative LRU caches, classic branch predictors, Amdahl/Gustafson
 * scaling), not measurements of the machine running the app.
 */

/* ---------------------------------- caches ---------------------------------- */

export interface CacheConfig {
  /** Total capacity in bytes. */
  size: number;
  /** Cache-line size in bytes. */
  line: number;
  /** Ways per set; use a value ≥ size/line for a fully associative cache. */
  ways: number;
}

export interface CacheStats {
  accesses: number;
  hits: number;
  misses: number;
  missRate: number;
}

/** Set-associative cache with LRU replacement. Feed it byte addresses. */
export class CacheSim {
  private readonly sets: number[][];
  private readonly numSets: number;
  private readonly ways: number;
  private readonly lineBits: number;
  hits = 0;
  misses = 0;

  constructor(cfg: CacheConfig) {
    const lines = Math.max(1, Math.floor(cfg.size / cfg.line));
    this.ways = Math.max(1, Math.min(cfg.ways, lines));
    this.numSets = Math.max(1, Math.floor(lines / this.ways));
    this.lineBits = Math.log2(cfg.line);
    this.sets = Array.from({ length: this.numSets }, () => []);
  }

  /** Returns true on a hit. */
  access(addr: number): boolean {
    const lineAddr = Math.floor(addr / 2 ** this.lineBits);
    const set = this.sets[lineAddr % this.numSets];
    const i = set.indexOf(lineAddr);
    if (i >= 0) {
      // move to most-recently-used position (end of the array)
      if (i !== set.length - 1) {
        set.splice(i, 1);
        set.push(lineAddr);
      }
      this.hits++;
      return true;
    }
    if (set.length >= this.ways) set.shift();
    set.push(lineAddr);
    this.misses++;
    return false;
  }

  stats(): CacheStats {
    const accesses = this.hits + this.misses;
    return { accesses, hits: this.hits, misses: this.misses, missRate: accesses ? this.misses / accesses : 0 };
  }
}

export function simulate(cfg: CacheConfig, addresses: Iterable<number>): CacheStats {
  const sim = new CacheSim(cfg);
  for (const a of addresses) sim.access(a);
  return sim.stats();
}

/** Average memory access time: hit time + miss rate × miss penalty (all in cycles). */
export const amat = (missRate: number, hitCycles = 4, missPenalty = 200) => hitCycles + missRate * missPenalty;

/** Read every `stride`-th element of an array of `count` elements of `elemBytes` bytes, `passes` times. */
export function* strided(count: number, elemBytes: number, stride: number, passes = 1): Generator<number> {
  for (let p = 0; p < passes; p++) for (let i = 0; i < count; i += stride) yield i * elemBytes;
}

/** Sum an n × n row-major matrix of `elemBytes`-byte elements, walking rows or columns. */
export function* matrixWalk(n: number, elemBytes: number, order: 'row' | 'column'): Generator<number> {
  for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) yield (order === 'row' ? a * n + b : b * n + a) * elemBytes;
}

/** Blocked (tiled) column walk: visit the matrix tile by tile so each tile's lines stay cached. */
export function* blockedColumnWalk(n: number, elemBytes: number, tile: number): Generator<number> {
  for (let bj = 0; bj < n; bj += tile)
    for (let bi = 0; bi < n; bi += tile)
      for (let j = bj; j < Math.min(bj + tile, n); j++) for (let i = bi; i < Math.min(bi + tile, n); i++) yield (i * n + j) * elemBytes;
}

/**
 * Read one 8-byte field from `count` records. Array-of-structs: records are `recordBytes` apart.
 * Struct-of-arrays: the field values are packed together.
 */
export function* fieldScan(count: number, recordBytes: number, layout: 'aos' | 'soa'): Generator<number> {
  for (let i = 0; i < count; i++) yield layout === 'aos' ? i * recordBytes : i * 8;
}

/** Repeatedly sweep a working set of `bytes` bytes in 8-byte steps. */
export function* workingSet(bytes: number, passes: number): Generator<number> {
  for (let p = 0; p < passes; p++) for (let a = 0; a < bytes; a += 8) yield a;
}

/* ----------------------------- branch prediction ----------------------------- */

export type BranchPattern = 'random' | 'sorted' | 'biased' | 'alternating' | 'loop';
export type PredictorKind = 'always' | 'onebit' | 'twobit' | 'gshare';

/** Outcomes (true = taken) for `n` executions of a branch like `if (x >= 128)` over different data. */
export function branchOutcomes(pattern: BranchPattern, n: number, seed = 7): boolean[] {
  let s = seed >>> 0;
  const rand = () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  switch (pattern) {
    case 'random':
      return Array.from({ length: n }, () => rand() < 0.5);
    case 'sorted': {
      const xs = Array.from({ length: n }, () => Math.floor(rand() * 256)).sort((a, b) => a - b);
      return xs.map((x) => x >= 128);
    }
    case 'biased':
      return Array.from({ length: n }, () => rand() < 0.9);
    case 'alternating':
      return Array.from({ length: n }, (_, i) => i % 2 === 0);
    case 'loop':
      // an inner loop of 4 iterations: taken, taken, taken, not taken, repeat
      return Array.from({ length: n }, (_, i) => i % 4 !== 3);
  }
}

export interface PredictionResult {
  predictions: boolean[];
  mispredictions: number;
  accuracy: number;
}

/** Simulate a single branch through a predictor. `historyBits` applies to gshare. */
export function predict(outcomes: boolean[], kind: PredictorKind, historyBits = 4): PredictionResult {
  const predictions: boolean[] = [];
  let wrong = 0;
  let last = true;
  let counter = 2; // 2-bit saturating counter: 0,1 predict not-taken; 2,3 predict taken
  const table = new Array<number>(1 << historyBits).fill(2);
  let history = 0;
  const mask = (1 << historyBits) - 1;
  for (const taken of outcomes) {
    let guess: boolean;
    if (kind === 'always') guess = true;
    else if (kind === 'onebit') guess = last;
    else if (kind === 'twobit') guess = counter >= 2;
    else guess = table[history] >= 2;
    predictions.push(guess);
    if (guess !== taken) wrong++;
    last = taken;
    counter = taken ? Math.min(3, counter + 1) : Math.max(0, counter - 1);
    if (kind === 'gshare') {
      table[history] = taken ? Math.min(3, table[history] + 1) : Math.max(0, table[history] - 1);
      history = ((history << 1) | (taken ? 1 : 0)) & mask;
    }
  }
  return { predictions, mispredictions: wrong, accuracy: outcomes.length ? 1 - wrong / outcomes.length : 1 };
}

/* --------------------------------- parallelism -------------------------------- */

/** Amdahl's law: fixed problem size, serial fraction f. */
export const amdahl = (f: number, n: number) => 1 / (f + (1 - f) / n);

/** Gustafson's law: the parallel part grows with the machine (scaled speedup). */
export const gustafson = (f: number, n: number) => n - f * (n - 1);

/** Amdahl plus a coordination cost that grows with the number of cores (as a fraction of the 1-core run time). */
export const withOverhead = (f: number, n: number, overhead: number) => 1 / (f + (1 - f) / n + overhead * (n - 1));

/**
 * Stylised false-sharing model: each counter update is `hitCycles` when the cache line is private,
 * but when `threads` writers share one line, most updates must first steal the line from another
 * core (`transferCycles`). Returns total updates per cycle across all threads.
 */
export function counterThroughput(threads: number, padded: boolean, hitCycles = 1, transferCycles = 60): number {
  if (padded || threads === 1) return threads / hitCycles;
  const stealProbability = 1 - 1 / threads;
  return threads / (hitCycles + stealProbability * transferCycles);
}
