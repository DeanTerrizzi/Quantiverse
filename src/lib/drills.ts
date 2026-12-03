/**
 * Procedural question generators for the Probability Gauntlet and the Sequences drill.
 * Every question is generated with an exact answer, so the supply is endless.
 */
import { Random } from './random';

export interface GauntletQuestion {
  text: string;
  answer: number;
  /** Exact answer as shown to the learner, e.g. "5/36". */
  display: string;
  explanation: string;
  level: 1 | 2 | 3;
}

export interface SequenceQuestion {
  terms: number[];
  answer: number;
  rule: string;
}

function gcd(a: number, b: number): number {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b) [a, b] = [b, a % b];
  return a || 1;
}

/** Reduced fraction string: frac(6, 36) -> "1/6"; whole numbers print without a denominator. */
export function frac(num: number, den: number): string {
  const g = gcd(num, den);
  const n = num / g;
  const d = den / g;
  return d === 1 ? String(n) : `${n}/${d}`;
}

function choose(n: number, k: number): number {
  if (k < 0 || k > n) return 0;
  let r = 1;
  for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i;
  return Math.round(r);
}

/** Number of ways three dice sum to s. */
export function threeDiceWays(s: number): number {
  let ways = 0;
  for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) for (let c = 1; c <= 6; c++) if (a + b + c === s) ways++;
  return ways;
}

type Gen = (r: Random) => Omit<GauntletQuestion, 'level'>;

const LEVEL1: Gen[] = [
  (r) => {
    const s = r.int(2, 12);
    const ways = 6 - Math.abs(s - 7);
    return { text: `Two fair dice are rolled. What is the probability that they sum to ${s}?`, answer: ways / 36, display: frac(ways, 36), explanation: `${ways} of the 36 equally likely outcomes sum to ${s}.` };
  },
  (r) => {
    const n = r.int(3, 7);
    const k = r.int(0, n);
    const ways = choose(n, k);
    const den = 2 ** n;
    return { text: `A fair coin is flipped ${n} times. What is the probability of exactly ${k} heads?`, answer: ways / den, display: frac(ways, den), explanation: `C(${n}, ${k}) = ${ways} sequences out of 2^${n} = ${den}.` };
  },
  (r) => {
    const n = r.int(3, 12);
    return { text: `${n} people each roll a fair die. What is the expected number of sixes?`, answer: n / 6, display: frac(n, 6), explanation: `Linearity of expectation: ${n} × 1/6.` };
  },
  (r) => {
    const m = r.int(1, 6);
    return { text: `Two fair dice are rolled. What is the probability that the larger of the two is at most ${m}?`, answer: (m * m) / 36, display: frac(m * m, 36), explanation: `Both dice must be ≤ ${m}: (${m}/6)² = ${m * m}/36.` };
  },
  (r) => {
    const n = r.int(1, 4);
    const num = 5 ** (n - 1);
    const den = 6 ** n;
    return { text: `You roll a fair die repeatedly. What is the probability that the first six appears on roll ${n}?`, answer: num / den, display: frac(num, den), explanation: `${n - 1} non-sixes then a six: (5/6)^${n - 1} × 1/6.` };
  },
];

const LEVEL2: Gen[] = [
  (r) => {
    const n = r.int(2, 5);
    const num = 6 ** n - 5 ** n;
    const den = 6 ** n;
    return { text: `What is the probability of at least one six in ${n} rolls of a fair die?`, answer: num / den, display: frac(num, den), explanation: `Complement: 1 − (5/6)^${n}.` };
  },
  (r) => {
    const variants = [
      { t: 'the same suit', num: 12, den: 51, e: 'Whatever the first card, 12 of the remaining 51 share its suit.' },
      { t: 'the same rank', num: 3, den: 51, e: 'Whatever the first card, 3 of the remaining 51 share its rank.' },
      { t: 'both aces', num: 4 * 3, den: 52 * 51, e: '(4/52) × (3/51).' },
      { t: 'both red', num: 26 * 25, den: 52 * 51, e: '(26/52) × (25/51).' },
    ];
    const v = r.choice(variants);
    return { text: `Two cards are drawn from a shuffled 52-card deck. What is the probability they are ${v.t}?`, answer: v.num / v.den, display: frac(v.num, v.den), explanation: v.e };
  },
  (r) => {
    const a = r.int(2, 6);
    const b = r.int(2, 6);
    const both = r.next() < 0.5;
    const den = (a + b) * (a + b - 1);
    const num = both ? a * (a - 1) : 2 * a * b;
    return {
      text: `An urn holds ${a} red and ${b} blue balls. You draw two without replacement. What is the probability of ${both ? 'two red balls' : 'one of each colour'}?`,
      answer: num / den,
      display: frac(num, den),
      explanation: both ? `(${a}/${a + b}) × (${a - 1}/${a + b - 1}).` : `2 × (${a}/${a + b}) × (${b}/${a + b - 1}) — two possible orders.`,
    };
  },
  (r) => {
    const m = r.int(2, 6);
    const p = 7 - m;
    return { text: `You roll a fair die until you get a ${m} or higher. What is the expected number of rolls?`, answer: 6 / p, display: frac(6, p), explanation: `Success probability ${p}/6 per roll, so a geometric mean of 6/${p}.` };
  },
  (r) => {
    const m = r.int(1, 6);
    const k = 7 - m;
    return { text: `Two fair dice are rolled. What is the probability that the smaller of the two is at least ${m}?`, answer: (k * k) / 36, display: frac(k * k, 36), explanation: `Both dice must be ≥ ${m}: (${k}/6)² = ${k * k}/36.` };
  },
];

const LEVEL3: Gen[] = [
  (r) => {
    const s = r.int(4, 17);
    const ways = threeDiceWays(s);
    return { text: `Three fair dice are rolled. What is the probability that they sum to ${s}?`, answer: ways / 216, display: frac(ways, 216), explanation: `${ways} of the 216 equally likely outcomes sum to ${s}.` };
  },
  (r) => {
    const n = r.int(2, 4);
    const num = 6 ** n - 5 ** n;
    const den = 6 ** (n - 1);
    return { text: `A fair die is rolled ${n} times. What is the expected number of distinct faces that appear?`, answer: num / den, display: frac(num, den), explanation: `Indicators: each face appears with probability 1 − (5/6)^${n}, so the answer is 6(1 − (5/6)^${n}).` };
  },
  (r) => {
    const pats = [
      { p: 'HH', e: 6 },
      { p: 'HT', e: 4 },
      { p: 'HHH', e: 14 },
      { p: 'HHT', e: 8 },
      { p: 'HTH', e: 10 },
    ];
    const v = r.choice(pats);
    return { text: `What is the expected number of fair-coin flips until the pattern ${v.p} first appears?`, answer: v.e, display: String(v.e), explanation: 'Set up states for your progress through the pattern and use first-step analysis.' };
  },
  (r) => {
    const variants = [
      { t: 'Two dice are rolled and at least one shows a six. What is the probability that both are sixes?', num: 1, den: 11, e: '11 outcomes contain a six; only (6,6) has two.' },
      { t: 'A family has two children and at least one is a girl. What is the probability both are girls?', num: 1, den: 3, e: 'GG, GB, BG remain equally likely.' },
      { t: 'You roll a fair die and are paid the square of the result. What is the fair price?', num: 91, den: 6, e: '(1 + 4 + 9 + 16 + 25 + 36)/6.' },
      { t: 'Two dice are rolled. What is the expected value of the larger one?', num: 161, den: 36, e: 'P(max = k) = (2k − 1)/36; sum k(2k − 1)/36.' },
      { t: 'What is the expected number of rolls of a fair die to see all six faces? (fraction or decimal)', num: 147, den: 10, e: 'Coupon collector: 6(1 + 1/2 + … + 1/6) = 14.7.' },
    ];
    const v = r.choice(variants);
    return { text: v.t, answer: v.num / v.den, display: frac(v.num, v.den), explanation: v.e };
  },
];

/** Harder questions unlock as the score grows. */
export function gauntletQuestion(r: Random, score: number): GauntletQuestion {
  const level: 1 | 2 | 3 = score < 4 ? 1 : score < 10 ? (r.next() < 0.5 ? 1 : 2) : r.next() < 0.4 ? 2 : 3;
  const pool = level === 1 ? LEVEL1 : level === 2 ? LEVEL2 : LEVEL3;
  return { ...r.choice(pool)(r), level };
}

const PRIMES = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61];

type SeqGen = (r: Random) => SequenceQuestion;

const SEQUENCES: SeqGen[] = [
  (r) => {
    const a = r.int(-20, 40);
    let d = r.int(-9, 15);
    if (d === 0) d = 4;
    const t = Array.from({ length: 6 }, (_, i) => a + i * d);
    return { terms: t.slice(0, 5), answer: t[5], rule: `Add ${d} each time.` };
  },
  (r) => {
    const a = r.int(1, 5);
    const k = r.choice([2, 3, -2]);
    const t = Array.from({ length: 6 }, (_, i) => a * k ** i);
    return { terms: t.slice(0, 5), answer: t[5], rule: `Multiply by ${k} each time.` };
  },
  (r) => {
    const a = r.int(1, 3);
    const b = r.int(-4, 4);
    const c = r.int(-5, 9);
    const t = Array.from({ length: 6 }, (_, i) => a * i * i + b * i + c);
    return { terms: t.slice(0, 5), answer: t[5], rule: `Differences grow by ${2 * a} each step (a quadratic).` };
  },
  (r) => {
    const t = [r.int(1, 5), r.int(1, 8)];
    while (t.length < 6) t.push(t[t.length - 1] + t[t.length - 2]);
    return { terms: t.slice(0, 5), answer: t[5], rule: 'Each term is the sum of the previous two.' };
  },
  (r) => {
    const k = r.int(1, 6);
    const cube = r.next() < 0.35;
    const t = Array.from({ length: 6 }, (_, i) => (i + k) ** (cube ? 3 : 2));
    return { terms: t.slice(0, 5), answer: t[5], rule: `Consecutive ${cube ? 'cubes' : 'squares'}, starting from ${k}${cube ? '³' : '²'}.` };
  },
  (r) => {
    const j = r.int(0, PRIMES.length - 6);
    const t = PRIMES.slice(j, j + 6);
    return { terms: t.slice(0, 5), answer: t[5], rule: 'Consecutive prime numbers.' };
  },
  (r) => {
    const a = r.int(1, 9);
    const b = r.int(10, 30);
    const d1 = r.int(2, 6);
    const d2 = r.int(-5, -1);
    const t = Array.from({ length: 6 }, (_, i) => (i % 2 === 0 ? a + (i / 2) * d1 : b + ((i - 1) / 2) * d2));
    return { terms: t.slice(0, 5), answer: t[5], rule: `Two interleaved sequences: odd positions add ${d1}, even positions add ${d2}.` };
  },
  (r) => {
    const k = r.choice([2, 3]);
    const c = r.int(-2, 4);
    const t = [r.int(1, 4)];
    while (t.length < 6) t.push(t[t.length - 1] * k + c);
    return { terms: t.slice(0, 5), answer: t[5], rule: `Multiply by ${k}, then ${c >= 0 ? `add ${c}` : `subtract ${-c}`}.` };
  },
  (r) => {
    const a = r.int(1, 20);
    const d = r.int(1, 5);
    const t = [a];
    for (let i = 0; i < 5; i++) t.push(t[t.length - 1] + d + i);
    return { terms: t.slice(0, 5), answer: t[5], rule: `Add ${d}, then ${d + 1}, then ${d + 2}… (the step grows by one).` };
  },
  (r) => {
    const m = r.int(1, 4);
    const t = Array.from({ length: 6 }, (_, i) => (i % 2 === 0 ? 1 : -1) * m * (i + 1));
    return { terms: t.slice(0, 5), answer: t[5], rule: `Multiples of ${m} with alternating signs.` };
  },
];

export function sequenceQuestion(r: Random): SequenceQuestion {
  return r.choice(SEQUENCES)(r);
}

export const SEQUENCE_GENERATOR_COUNT = SEQUENCES.length;
export const GAUNTLET_GENERATOR_COUNT = LEVEL1.length + LEVEL2.length + LEVEL3.length;

/** True when the device writes decimals with a comma; iPhone decimal keypads then offer only ",". */
export const DECIMAL_COMMA = (1.5).toLocaleString().includes(',');

/**
 * Reads a typed drill answer: digits with an optional sign and decimal point, ignoring spaces and
 * thousands separators. On a device whose language writes decimals with a comma, "7,5" means 7.5.
 */
export function parseTypedNumber(text: string, decimalComma = DECIMAL_COMMA): number | null {
  let t = text.trim().replace(/\s/g, '').replace(/−/g, '-');
  t = decimalComma && /^-?\d*,\d+$/.test(t) ? t.replace(',', '.') : t.replace(/,/g, '');
  return /^-?\d*\.?\d+$/.test(t) ? parseFloat(t) : null;
}
