import { describe, expect, it } from 'vitest';
import { frac, gauntletQuestion, mentalMathQuestion, parseTypedNumber, sequenceQuestion, threeDiceWays } from '../src/lib/drills';
import { evaluate } from '../src/lib/expr';
import { Random } from '../src/lib/random';

describe('drill generators', () => {
  it('reduces fractions', () => {
    expect(frac(6, 36)).toBe('1/6');
    expect(frac(12, 4)).toBe('3');
    expect(frac(0, 5)).toBe('0');
  });

  it('counts three-dice sums exactly', () => {
    let total = 0;
    for (let s = 3; s <= 18; s++) total += threeDiceWays(s);
    expect(total).toBe(216);
    expect(threeDiceWays(10)).toBe(27);
    expect(threeDiceWays(3)).toBe(1);
  });

  it('gauntlet answers match their displayed exact values', () => {
    const r = new Random(7);
    for (let i = 0; i < 3000; i++) {
      const q = gauntletQuestion(r, i % 20);
      expect(q.text.length).toBeGreaterThan(20);
      expect(Number.isFinite(q.answer)).toBe(true);
      expect(q.answer).toBeGreaterThanOrEqual(0);
      expect(evaluate(q.display)).toBeCloseTo(q.answer, 12);
    }
  });

  it('gauntlet probabilities stay within [0, 1] for "probability" questions', () => {
    const r = new Random(11);
    for (let i = 0; i < 3000; i++) {
      const q = gauntletQuestion(r, i % 20);
      if (/probability/i.test(q.text)) expect(q.answer).toBeLessThanOrEqual(1);
    }
  });

  it('sequence questions are integer and follow from five shown terms', () => {
    const r = new Random(3);
    for (let i = 0; i < 3000; i++) {
      const q = sequenceQuestion(r);
      expect(q.terms).toHaveLength(5);
      expect(Number.isInteger(q.answer)).toBe(true);
      expect(q.terms.every(Number.isInteger)).toBe(true);
      expect(Math.abs(q.answer)).toBeLessThan(10_000);
      expect(q.rule.length).toBeGreaterThan(5);
    }
  });
});

describe('drill hints', () => {
  it('every gauntlet question has a hint that does not give away the answer', () => {
    const r = new Random(5);
    for (let i = 0; i < 3000; i++) {
      const q = gauntletQuestion(r, i % 20);
      expect(q.hint.length, q.text).toBeGreaterThan(20);
      if (q.display.includes('/')) expect(q.hint, q.text).not.toContain(q.display);
    }
  });

  it('every sequence has a general hint that names no numbers', () => {
    const r = new Random(9);
    for (let i = 0; i < 3000; i++) {
      const q = sequenceQuestion(r);
      expect(q.hint.length).toBeGreaterThan(20);
      expect(q.hint, q.rule).not.toMatch(/\d/);
    }
  });

  it('mental math answers match their questions, and hints never state the answer', () => {
    for (const level of ['standard', 'hard'] as const) {
      const r = new Random(level === 'hard' ? 2 : 1);
      for (let i = 0; i < 5000; i++) {
        const q = mentalMathQuestion(r, level);
        const expr = q.text.replace(' as a decimal', '').replace('% of ', '/100*').replace('×', '*').replace('÷', '/').replace('−', '-');
        expect(evaluate(expr), q.text).toBeCloseTo(q.answer, 9);
        expect(q.hint.length, q.text).toBeGreaterThan(15);
        const answer = String(q.answer).replace('.', '\\.');
        expect(q.hint, `${q.text} = ${q.answer}`).not.toMatch(new RegExp(`(=|\\bis)\\s*${answer}(?![\\d.])`));
        expect(q.hint, q.text).not.toMatch(/undefined|NaN/);
      }
    }
  });
});

describe('parseTypedNumber', () => {
  it('reads plain, negative and decimal answers, ignoring spaces and thousands separators', () => {
    expect(parseTypedNumber('42', false)).toBe(42);
    expect(parseTypedNumber(' -7 ', false)).toBe(-7);
    expect(parseTypedNumber('−12', false)).toBe(-12);
    expect(parseTypedNumber('0.375', false)).toBe(0.375);
    expect(parseTypedNumber('.5', false)).toBe(0.5);
    expect(parseTypedNumber('1,234', false)).toBe(1234);
    expect(parseTypedNumber('12 345', false)).toBe(12345);
  });
  it('treats a lone comma as the decimal point where the device uses a decimal comma', () => {
    expect(parseTypedNumber('7,5', true)).toBe(7.5);
    expect(parseTypedNumber('0,375', true)).toBe(0.375);
    expect(parseTypedNumber('7.5', true)).toBe(7.5);
    expect(parseTypedNumber('7,5', false)).toBe(75);
  });
  it('rejects anything that is not a number', () => {
    for (const bad of ['', '-', '1/2', 'abc', '1.2.3', '5e3']) expect(parseTypedNumber(bad, false)).toBeNull();
  });
});
