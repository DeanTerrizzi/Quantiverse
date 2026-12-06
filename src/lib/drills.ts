/**
 * Procedural question generators for the Probability Gauntlet, the Sequences drill and Mental Math.
 * Every question is generated with an exact answer, so the supply is endless, and with a hint that
 * points at the method without giving the answer away.
 */
import { Random } from './random';

export interface GauntletQuestion {
  text: string;
  answer: number;
  /** Exact answer as shown to the learner, e.g. "5/36". */
  display: string;
  explanation: string;
  /** A nudge toward the method, without the answer. */
  hint: string;
  level: 1 | 2 | 3;
}

export interface SequenceQuestion {
  terms: number[];
  answer: number;
  rule: string;
  /** A nudge toward the pattern, without naming it exactly. */
  hint: string;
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
    return {
      text: `Two fair dice are rolled. What is the probability that they sum to ${s}?`,
      answer: ways / 36,
      display: frac(ways, 36),
      explanation: `${ways} of the 36 equally likely outcomes sum to ${s}.`,
      hint: `There are 6 × 6 = 36 equally likely outcomes. Count the pairs that add up to ${s}.`,
    };
  },
  (r) => {
    const n = r.int(3, 7);
    const k = r.int(0, n);
    const ways = choose(n, k);
    const den = 2 ** n;
    const count =
      k === 0
        ? 'How many of them have no heads at all?'
        : k === n
          ? 'How many of them are all heads?'
          : `How many have exactly ${k} heads? C(${n}, ${k}) counts the ways to choose which ${k} of the ${n} flips are heads.`;
    return {
      text: `A fair coin is flipped ${n} times. What is the probability of exactly ${k} heads?`,
      answer: ways / den,
      display: frac(ways, den),
      explanation: `C(${n}, ${k}) = ${ways} sequences out of 2^${n} = ${den}.`,
      hint: `All 2^${n} = ${den} head-and-tail sequences are equally likely. ${count}`,
    };
  },
  (r) => {
    const n = r.int(3, 12);
    return {
      text: `${n} people each roll a fair die. What is the expected number of sixes?`,
      answer: n / 6,
      display: frac(n, 6),
      explanation: `Linearity of expectation: ${n} × 1/6.`,
      hint: 'Expected values add up. On average, how many sixes does one person roll?',
    };
  },
  (r) => {
    const m = r.int(1, 6);
    return {
      text: `Two fair dice are rolled. What is the probability that the larger of the two is at most ${m}?`,
      answer: (m * m) / 36,
      display: frac(m * m, 36),
      explanation: `Both dice must be ≤ ${m}: (${m}/6)² = ${m * m}/36.`,
      hint: `The larger die is at most ${m} only when both dice are. What is the chance that one die is at most ${m}?`,
    };
  },
  (r) => {
    const n = r.int(1, 4);
    const num = 5 ** (n - 1);
    const den = 6 ** n;
    return {
      text: `You roll a fair die repeatedly. What is the probability that the first six appears on roll ${n}?`,
      answer: num / den,
      display: frac(num, den),
      explanation: `${n - 1} non-sixes then a six: (5/6)^${n - 1} × 1/6.`,
      hint: n === 1 ? 'This is just the chance of a six on the very first roll.' : `You need ${n - 1} ${n === 2 ? 'roll that isn’t' : 'rolls that aren’t'} a six, then a six. Multiply the chances of each roll.`,
    };
  },
];

const LEVEL2: Gen[] = [
  (r) => {
    const n = r.int(2, 5);
    const num = 6 ** n - 5 ** n;
    const den = 6 ** n;
    return {
      text: `What is the probability of at least one six in ${n} rolls of a fair die?`,
      answer: num / den,
      display: frac(num, den),
      explanation: `Complement: 1 − (5/6)^${n}.`,
      hint: 'It is easier to find the chance of no sixes at all, then subtract it from 1.',
    };
  },
  (r) => {
    const variants = [
      { t: 'the same suit', num: 12, den: 51, e: 'Whatever the first card, 12 of the remaining 51 share its suit.', h: 'Whatever the first card is, how many of the remaining 51 cards share its suit?' },
      { t: 'the same rank', num: 3, den: 51, e: 'Whatever the first card, 3 of the remaining 51 share its rank.', h: 'Whatever the first card is, how many of the remaining 51 cards share its rank?' },
      { t: 'both aces', num: 4 * 3, den: 52 * 51, e: '(4/52) × (3/51).', h: 'Multiply the chance the first card is an ace by the chance the second is one too, once an ace has gone.' },
      { t: 'both red', num: 26 * 25, den: 52 * 51, e: '(26/52) × (25/51).', h: 'Multiply the chance the first card is red by the chance the second is red too, once a red card has gone.' },
    ];
    const v = r.choice(variants);
    return { text: `Two cards are drawn from a shuffled 52-card deck. What is the probability they are ${v.t}?`, answer: v.num / v.den, display: frac(v.num, v.den), explanation: v.e, hint: v.h };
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
      hint: both
        ? 'Multiply the chance the first ball is red by the chance the second is red too, once a red ball has gone.'
        : 'Work out the chance of red then blue. Blue then red is just as likely, so count both orders.',
    };
  },
  (r) => {
    const m = r.int(2, 6);
    const p = 7 - m;
    return {
      text: `You roll a fair die until you get a ${m} or higher. What is the expected number of rolls?`,
      answer: 6 / p,
      display: frac(6, p),
      explanation: `Success probability ${p}/6 per roll, so a geometric mean of 6/${p}.`,
      hint: `Each roll succeeds with probability ${p}/6. If something succeeds with chance p on each try, how many tries does it take on average?`,
    };
  },
  (r) => {
    const m = r.int(1, 6);
    const k = 7 - m;
    return {
      text: `Two fair dice are rolled. What is the probability that the smaller of the two is at least ${m}?`,
      answer: (k * k) / 36,
      display: frac(k * k, 36),
      explanation: `Both dice must be ≥ ${m}: (${k}/6)² = ${k * k}/36.`,
      hint: `The smaller die is at least ${m} only when both dice are. What is the chance that one die is at least ${m}?`,
    };
  },
];

const LEVEL3: Gen[] = [
  (r) => {
    const s = r.int(4, 17);
    const ways = threeDiceWays(s);
    return {
      text: `Three fair dice are rolled. What is the probability that they sum to ${s}?`,
      answer: ways / 216,
      display: frac(ways, 216),
      explanation: `${ways} of the 216 equally likely outcomes sum to ${s}.`,
      hint: `There are 6 × 6 × 6 = 216 equally likely outcomes. Fix the first die, then count the ways the other two can make up the rest of ${s}.`,
    };
  },
  (r) => {
    const n = r.int(2, 4);
    const num = 6 ** n - 5 ** n;
    const den = 6 ** (n - 1);
    return {
      text: `A fair die is rolled ${n} times. What is the expected number of distinct faces that appear?`,
      answer: num / den,
      display: frac(num, den),
      explanation: `Indicators: each face appears with probability 1 − (5/6)^${n}, so the answer is 6(1 − (5/6)^${n}).`,
      hint: 'Add up, over all six faces, the chance that each face appears at least once. Find that chance through its complement: the face never appears.',
    };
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
    return {
      text: `What is the expected number of fair-coin flips until the pattern ${v.p} first appears?`,
      answer: v.e,
      display: String(v.e),
      explanation: 'Set up states for your progress through the pattern and use first-step analysis.',
      hint: `Let E₀, E₁, … be the expected flips still needed when the last flips match the first 0, 1, … letters of ${v.p}. Write one equation per state; a wrong flip may keep part of your progress.`,
    };
  },
  (r) => {
    const variants = [
      { t: 'Two dice are rolled and at least one shows a six. What is the probability that both are sixes?', num: 1, den: 11, e: '11 outcomes contain a six; only (6,6) has two.', h: 'Of the 36 outcomes, how many show at least one six? How many of those show two?' },
      { t: 'A family has two children and at least one is a girl. What is the probability both are girls?', num: 1, den: 3, e: 'GG, GB, BG remain equally likely.', h: 'Write out the equally likely families GG, GB, BG and BB, then cross out the ones that are ruled out.' },
      { t: 'You roll a fair die and are paid the square of the result. What is the fair price?', num: 91, den: 6, e: '(1 + 4 + 9 + 16 + 25 + 36)/6.', h: 'The fair price is the average payout: add up the six possible squares and divide by 6.' },
      { t: 'Two dice are rolled. What is the expected value of the larger one?', num: 161, den: 36, e: 'P(max = k) = (2k − 1)/36; sum k(2k − 1)/36.', h: 'First find P(larger = k) for each k from 1 to 6 by counting the pairs whose larger value is exactly k.' },
      { t: 'What is the expected number of rolls of a fair die to see all six faces? (fraction or decimal)', num: 147, den: 10, e: 'Coupon collector: 6(1 + 1/2 + … + 1/6) = 14.7.', h: 'Once you have seen k different faces, each roll shows a new one with probability (6 − k)/6. Add up the expected waits for each new face.' },
    ];
    const v = r.choice(variants);
    return { text: v.t, answer: v.num / v.den, display: frac(v.num, v.den), explanation: v.e, hint: v.h };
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
    return { terms: t.slice(0, 5), answer: t[5], rule: `Add ${d} each time.`, hint: 'Look at the differences between neighbouring terms.' };
  },
  (r) => {
    const a = r.int(1, 5);
    const k = r.choice([2, 3, -2]);
    const t = Array.from({ length: 6 }, (_, i) => a * k ** i);
    return { terms: t.slice(0, 5), answer: t[5], rule: `Multiply by ${k} each time.`, hint: 'Divide each term by the one before it.' };
  },
  (r) => {
    const a = r.int(1, 3);
    const b = r.int(-4, 4);
    const c = r.int(-5, 9);
    const t = Array.from({ length: 6 }, (_, i) => a * i * i + b * i + c);
    return { terms: t.slice(0, 5), answer: t[5], rule: `Differences grow by ${2 * a} each step (a quadratic).`, hint: 'Work out the differences between terms, then the differences of those differences.' };
  },
  (r) => {
    const t = [r.int(1, 5), r.int(1, 8)];
    while (t.length < 6) t.push(t[t.length - 1] + t[t.length - 2]);
    return { terms: t.slice(0, 5), answer: t[5], rule: 'Each term is the sum of the previous two.', hint: 'Compare each term with the two terms just before it.' };
  },
  (r) => {
    const k = r.int(1, 6);
    const cube = r.next() < 0.35;
    const t = Array.from({ length: 6 }, (_, i) => (i + k) ** (cube ? 3 : 2));
    return { terms: t.slice(0, 5), answer: t[5], rule: `Consecutive ${cube ? 'cubes' : 'squares'}, starting from ${k}${cube ? '³' : '²'}.`, hint: 'Do the numbers look familiar on their own? Think of squares and cubes.' };
  },
  (r) => {
    const j = r.int(0, PRIMES.length - 6);
    const t = PRIMES.slice(j, j + 6);
    return { terms: t.slice(0, 5), answer: t[5], rule: 'Consecutive prime numbers.', hint: 'What do these numbers have in common? Can any of them be divided evenly by a smaller number other than one?' };
  },
  (r) => {
    const a = r.int(1, 9);
    const b = r.int(10, 30);
    const d1 = r.int(2, 6);
    const d2 = r.int(-5, -1);
    const t = Array.from({ length: 6 }, (_, i) => (i % 2 === 0 ? a + (i / 2) * d1 : b + ((i - 1) / 2) * d2));
    return { terms: t.slice(0, 5), answer: t[5], rule: `Two interleaved sequences: odd positions add ${d1}, even positions add ${d2}.`, hint: 'Look at every other term: the first, third and fifth on their own, then the second and fourth.' };
  },
  (r) => {
    const k = r.choice([2, 3]);
    const c = r.int(-2, 4);
    const t = [r.int(1, 4)];
    while (t.length < 6) t.push(t[t.length - 1] * k + c);
    return { terms: t.slice(0, 5), answer: t[5], rule: `Multiply by ${k}, then ${c >= 0 ? `add ${c}` : `subtract ${-c}`}.`, hint: 'Each term is roughly a fixed multiple of the one before. Multiply by that whole number and see what is left over.' };
  },
  (r) => {
    const a = r.int(1, 20);
    const d = r.int(1, 5);
    const t = [a];
    for (let i = 0; i < 5; i++) t.push(t[t.length - 1] + d + i);
    return { terms: t.slice(0, 5), answer: t[5], rule: `Add ${d}, then ${d + 1}, then ${d + 2}… (the step grows by one).`, hint: 'Look at the differences between neighbouring terms. How do the differences themselves change?' };
  },
  (r) => {
    const m = r.int(1, 4);
    const t = Array.from({ length: 6 }, (_, i) => (i % 2 === 0 ? 1 : -1) * m * (i + 1));
    return { terms: t.slice(0, 5), answer: t[5], rule: `Multiples of ${m} with alternating signs.`, hint: 'Ignore the signs at first: what pattern do the sizes follow? Then look at how the signs go.' };
  },
];

export function sequenceQuestion(r: Random): SequenceQuestion {
  return r.choice(SEQUENCES)(r);
}

export type MentalMathLevel = 'standard' | 'hard';

export interface MentalMathQuestion {
  text: string;
  answer: number;
  kind: 'Addition' | 'Subtraction' | 'Multiplication' | 'Division' | 'Percentages' | 'Fractions';
  /** A shortcut for this particular question, without the answer. */
  hint: string;
}

function round(x: number, d = 6) {
  return Math.round(x * 10 ** d) / 10 ** d;
}

/** Place-value pieces of a whole number: 4286 -> [4000, 200, 80, 6] (zeros left out). Hints join them with
 * a no-break space after each operator, so a line never ends in "+". */
function placeParts(n: number): number[] {
  const out: number[] = [];
  for (let p = 10 ** Math.floor(Math.log10(Math.max(1, n))); p >= 1; p /= 10) {
    const part = Math.floor((n % (p * 10)) / p) * p;
    if (part) out.push(part);
  }
  return out;
}

/** "Split 47 into 40 + 7: work out 40 × 6 and 7 × 6, then add." */
function splitHint(split: number, other: number): string {
  const units = split % 10;
  if (units === 0) return `Work out ${split / 10} × ${other}, then put a zero on the end.`;
  const tens = split - units;
  return `Split ${split} into ${tens} + ${units}: work out ${tens} × ${other} and ${units} × ${other}, then add.`;
}

function twoDigitProductHint(a: number, b: number): string {
  if (a === b) {
    const units = a % 10;
    const tens = a - units;
    return units === 0 ? `Work out ${a / 10} × ${a / 10}, then put two zeros on the end.` : `Square it in pieces: (${tens} + ${units})² = ${tens}² + 2 × ${tens} × ${units} + ${units}².`;
  }
  const mid = (a + b) / 2;
  const gap = Math.abs(a - b) / 2;
  if (Number.isInteger(mid) && mid % 5 === 0 && gap <= 5) return `Both numbers are ${gap} away from ${mid}, so ${a} × ${b} = (${mid} − ${gap})(${mid} + ${gap}) = ${mid}² − ${gap}².`;
  const [x, y] = b % 10 === 9 || b % 10 === 1 ? [a, b] : [b, a];
  if (y % 10 === 9) return `${y} is ${y + 1} − 1, so work out ${x} × ${y + 1} and subtract ${x}.`;
  if (y % 10 === 1) return `${y} is ${y - 1} + 1, so work out ${x} × ${y - 1} and add ${x}.`;
  return splitHint(Math.min(a, b), Math.max(a, b));
}

const TIMES_DECIMAL: Record<string, string> = {
  '0.25': 'Multiplying by 0.25 is the same as dividing by 4.',
  '0.5': 'Multiplying by 0.5 is the same as halving.',
  '0.75': 'Multiplying by 0.75 takes three quarters: divide by 4, then multiply by 3.',
  '1.5': 'Multiplying by 1.5 means adding half of the number to itself.',
  '2.5': 'Multiplying by 2.5 is the same as multiplying by 10 and dividing by 4.',
  '0.2': 'Multiplying by 0.2 is the same as dividing by 5.',
  '0.4': 'Multiplying by 0.4 means dividing by 5, then doubling.',
  '0.125': 'Multiplying by 0.125 is the same as dividing by 8: halve three times.',
};

const DIVIDE_BY: Record<string, string> = {
  '2': 'Dividing by 2 is halving.',
  '4': 'Dividing by 4 is halving twice.',
  '5': 'Dividing by 5 is the same as doubling, then dividing by 10.',
  '8': 'Dividing by 8 is halving three times.',
  '0.5': 'Dividing by 0.5 is the same as doubling.',
  '0.25': 'Dividing by 0.25 is the same as multiplying by 4.',
  '0.2': 'Dividing by 0.2 is the same as multiplying by 5.',
};

function percentHint(p: number, base: number): string {
  const tenth = round(base / 10);
  switch (p) {
    case 10:
      return 'To find 10%, move the decimal point one place to the left.';
    case 5:
      return `10% of ${base} is ${tenth}, and 5% is half of that.`;
    case 15:
      return `10% of ${base} is ${tenth}, and 5% is half of that. Add the two.`;
    case 20:
      return `10% of ${base} is ${tenth}; 20% is double that.`;
    case 30:
      return `10% of ${base} is ${tenth}; 30% is three times that.`;
    case 40:
      return `10% of ${base} is ${tenth}; 40% is four times that.`;
    case 2.5:
      return `10% of ${base} is ${tenth}, and 2.5% is a quarter of that.`;
    case 12.5:
      return `12.5% is one eighth: halve ${base} three times.`;
    case 25:
      return `25% is one quarter: halve ${base} twice.`;
    default:
      return `75% is three quarters: find a quarter of ${base}, then multiply it by 3.`;
  }
}

function fractionHint(num: number, den: number): string {
  const scale: Record<number, [number, number]> = { 4: [25, 100], 5: [2, 10], 20: [5, 100], 25: [4, 100] };
  if (scale[den]) return `Make the bottom ${scale[den][1]}: multiply the top and the bottom by ${scale[den][0]}.`;
  if (num === 1) return den === 40 ? '1/4 = 0.25, and 1/40 is a tenth of that.' : `Halve 1 ${den === 8 ? 'three' : 'four'} times.`;
  const unit: Record<number, string> = { 8: '0.125', 16: '0.0625', 40: '0.025' };
  return `1/${den} = ${unit[den]}. Multiply that by ${num}.`;
}

/** One Mental Math question. The mix of kinds matches a typical trading-firm arithmetic screen. */
export function mentalMathQuestion(rng: Random, level: MentalMathLevel): MentalMathQuestion {
  const hard = level === 'hard';
  const r = rng.next();
  if (r < 0.2) {
    if (rng.next() < 0.35) {
      const a = rng.int(10, 999) / (rng.next() < 0.5 ? 10 : 100);
      const b = rng.int(10, 999) / (rng.next() < 0.5 ? 10 : 100);
      const [ia, ib] = [Math.floor(a), Math.floor(b)];
      const [fa, fb] = [round(a - ia), round(b - ib)];
      let hint: string;
      if (fa && fb) hint = `Add the whole numbers (${ia} + ${ib}) and the decimal parts (${fa} + ${fb}) separately, then combine them.`;
      else if (fa || fb) hint = `Add the whole numbers (${ia} + ${ib}), then put the ${fa || fb} back on.`;
      else hint = `Add in pieces: ${ia} +\u00a0${placeParts(ib).join(' +\u00a0')}.`;
      return { text: `${a} + ${b}`, answer: round(a + b), kind: 'Addition', hint };
    }
    const a = rng.int(hard ? 100 : 10, hard ? 9999 : 999);
    const b = rng.int(hard ? 100 : 10, hard ? 9999 : 999);
    return { text: `${a} + ${b}`, answer: a + b, kind: 'Addition', hint: `Add in pieces: ${a} +\u00a0${placeParts(b).join(' +\u00a0')}.` };
  }
  if (r < 0.38) {
    const a = rng.int(hard ? 500 : 50, hard ? 9999 : 999);
    const b = rng.int(10, a);
    if (rng.next() < 0.3) {
      const x = a / 10;
      const y = b / 100;
      return { text: `${x} − ${y}`, answer: round(x - y), kind: 'Subtraction', hint: `Write both with two decimal places, ${x.toFixed(2)} − ${y.toFixed(2)}, then subtract column by column.` };
    }
    const parts = placeParts(b);
    const hint = parts.length > 1 ? `Subtract in pieces: ${a} −\u00a0${parts.join(' −\u00a0')}.` : `Count up from ${b} to ${a} instead of counting down.`;
    return { text: `${a} − ${b}`, answer: a - b, kind: 'Subtraction', hint };
  }
  if (r < 0.62) {
    const t = rng.next();
    if (t < 0.45) {
      const a = rng.int(12, hard ? 99 : 79);
      const b = rng.int(3, 9);
      return { text: `${a} × ${b}`, answer: a * b, kind: 'Multiplication', hint: splitHint(a, b) };
    }
    if (t < 0.8) {
      const a = rng.int(11, hard ? 99 : 39);
      const b = rng.int(11, hard ? 99 : 29);
      return { text: `${a} × ${b}`, answer: a * b, kind: 'Multiplication', hint: twoDigitProductHint(a, b) };
    }
    const a = rng.choice([0.25, 0.5, 0.75, 1.5, 2.5, 0.2, 0.4, 0.125]);
    const b = rng.int(4, 96) * (a === 0.125 ? 8 : 4);
    return { text: `${a} × ${b}`, answer: round(a * b), kind: 'Multiplication', hint: TIMES_DECIMAL[String(a)] };
  }
  if (r < 0.82) {
    if (rng.next() < 0.7) {
      const b = rng.int(3, hard ? 19 : 12);
      const ans = rng.int(4, hard ? 99 : 60);
      // A round first guess that is never the answer itself.
      const guess = Math.floor(ans / 10) * 10 === ans ? ans - 10 : Math.floor(ans / 10) * 10;
      const start = guess > 0 ? ` Start from a round guess: ${b} × ${guess} = ${b * guess}.` : '';
      return { text: `${b * ans} ÷ ${b}`, answer: ans, kind: 'Division', hint: `Turn it round: which number times ${b} makes ${b * ans}?${start}` };
    }
    const b = rng.choice([2, 4, 5, 8, 0.5, 0.25, 0.2]);
    const ans = rng.int(3, 40) / (rng.next() < 0.5 ? 1 : 2);
    return { text: `${round(b * ans)} ÷ ${b}`, answer: ans, kind: 'Division', hint: DIVIDE_BY[String(b)] };
  }
  if (r < 0.92) {
    const p = rng.choice([5, 10, 12.5, 15, 20, 25, 30, 40, 75, 2.5]);
    const base = rng.int(2, 40) * rng.choice([8, 10, 20, 40]);
    return { text: `${p}% of ${base}`, answer: round((p / 100) * base), kind: 'Percentages', hint: percentHint(p, base) };
  }
  const den = rng.choice([4, 5, 8, 16, 20, 25, 40]);
  let num = rng.int(1, den - 1);
  if (num % 2 === 0 && den % 2 === 0) num += 1;
  return { text: `${num}/${den} as a decimal`, answer: round(num / den), kind: 'Fractions', hint: fractionHint(num, den) };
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
