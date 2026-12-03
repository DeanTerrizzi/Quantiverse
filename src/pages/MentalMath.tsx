import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Calculator, CornerDownLeft, Play, RotateCcw, SkipForward, Timer } from 'lucide-react';
import { Mascot } from '@/components/Mascot';
import { Badge, Button, Card, PageHeader, ProgressBar, Segmented, Stat } from '@/components/ui';
import { parseTypedNumber } from '@/lib/drills';
import { duration } from '@/lib/format';
import { playSound, celebrate } from '@/lib/fx';
import { useInterval } from '@/lib/hooks';
import { Random } from '@/lib/random';
import { cn } from '@/lib/util';
import { useProgress } from '@/store/progress';

type Mode = 'sprint' | 'blitz' | 'zen';
type Level = 'standard' | 'hard';

interface Q {
  text: string;
  answer: number;
  kind: string;
}

const MODES: Record<Mode, { label: string; seconds: number | null; count: number | null; desc: string }> = {
  sprint: { label: '80 in 8', seconds: 480, count: 80, desc: '80 questions, 8 minutes. +1 correct, −1 wrong, 0 skipped — the classic trading-firm screen.' },
  blitz: { label: '2-minute blitz', seconds: 120, count: null, desc: 'As many as you can in two minutes. Wrong answers just cost time.' },
  zen: { label: 'Zen practice', seconds: null, count: 20, desc: '20 questions, no clock. Focus on technique.' },
};

function round(x: number, d = 6) {
  return Math.round(x * 10 ** d) / 10 ** d;
}

function makeQuestion(rng: Random, level: Level): Q {
  const hard = level === 'hard';
  const r = rng.next();
  if (r < 0.2) {
    if (rng.next() < 0.35) {
      const a = rng.int(10, 999) / (rng.next() < 0.5 ? 10 : 100);
      const b = rng.int(10, 999) / (rng.next() < 0.5 ? 10 : 100);
      return { text: `${a} + ${b}`, answer: round(a + b), kind: 'Addition' };
    }
    const a = rng.int(hard ? 100 : 10, hard ? 9999 : 999);
    const b = rng.int(hard ? 100 : 10, hard ? 9999 : 999);
    return { text: `${a} + ${b}`, answer: a + b, kind: 'Addition' };
  }
  if (r < 0.38) {
    const a = rng.int(hard ? 500 : 50, hard ? 9999 : 999);
    const b = rng.int(10, a);
    if (rng.next() < 0.3) {
      const x = a / 10;
      const y = b / 100;
      return { text: `${x} − ${y}`, answer: round(x - y), kind: 'Subtraction' };
    }
    return { text: `${a} − ${b}`, answer: a - b, kind: 'Subtraction' };
  }
  if (r < 0.62) {
    const t = rng.next();
    if (t < 0.45) {
      const a = rng.int(12, hard ? 99 : 79);
      const b = rng.int(3, 9);
      return { text: `${a} × ${b}`, answer: a * b, kind: 'Multiplication' };
    }
    if (t < 0.8) {
      const a = rng.int(11, hard ? 99 : 39);
      const b = rng.int(11, hard ? 99 : 29);
      return { text: `${a} × ${b}`, answer: a * b, kind: 'Multiplication' };
    }
    const a = rng.choice([0.25, 0.5, 0.75, 1.5, 2.5, 0.2, 0.4, 0.125]);
    const b = rng.int(4, 96) * (a === 0.125 ? 8 : 4);
    return { text: `${a} × ${b}`, answer: round(a * b), kind: 'Multiplication' };
  }
  if (r < 0.82) {
    if (rng.next() < 0.7) {
      const b = rng.int(3, hard ? 19 : 12);
      const ans = rng.int(4, hard ? 99 : 60);
      return { text: `${b * ans} ÷ ${b}`, answer: ans, kind: 'Division' };
    }
    const b = rng.choice([2, 4, 5, 8, 0.5, 0.25, 0.2]);
    const ans = rng.int(3, 40) / (rng.next() < 0.5 ? 1 : 2);
    return { text: `${round(b * ans)} ÷ ${b}`, answer: ans, kind: 'Division' };
  }
  if (r < 0.92) {
    const p = rng.choice([5, 10, 12.5, 15, 20, 25, 30, 40, 75, 2.5]);
    const base = rng.int(2, 40) * rng.choice([8, 10, 20, 40]);
    return { text: `${p}% of ${base}`, answer: round((p / 100) * base), kind: 'Percentages' };
  }
  const den = rng.choice([4, 5, 8, 16, 20, 25, 40]);
  let num = rng.int(1, den - 1);
  if (num % 2 === 0 && den % 2 === 0) num += 1;
  return { text: `${num}/${den} as a decimal`, answer: round(num / den), kind: 'Fractions' };
}

export function MentalMath() {
  const record = useProgress((s) => s.recordMentalMath);
  const best = useProgress((s) => s.mentalMath.best);
  const history = useProgress((s) => s.mentalMath.history);
  const [mode, setMode] = useState<Mode>('sprint');
  const [level, setLevel] = useState<Level>('standard');
  const [phase, setPhase] = useState<'ready' | 'play' | 'done'>('ready');
  const [seed, setSeed] = useState(1);
  const [qIndex, setQIndex] = useState(0);
  const [input, setInput] = useState('');
  const [results, setResults] = useState<{ q: Q; given: number | null; correct: boolean; ms: number }[]>([]);
  const [elapsed, setElapsed] = useState(0);
  const [flash, setFlash] = useState<'right' | 'wrong' | null>(null);
  const startRef = useRef(0);
  const qStartRef = useRef(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const cfg = MODES[mode];

  const rng = useMemo(() => new Random(seed), [seed]);
  const questions = useMemo(() => {
    const out: Q[] = [];
    for (let i = 0; i < 400; i++) out.push(makeQuestion(rng, level));
    return out;
  }, [rng, level]);
  const q = questions[qIndex];

  const finish = useCallback(
    (res: typeof results) => {
      setPhase('done');
      const correct = res.filter((r) => r.correct).length;
      const wrong = res.filter((r) => r.given !== null && !r.correct).length;
      const score = mode === 'sprint' ? correct - wrong : correct;
      record({ mode, score, correct, wrong });
      playSound('complete');
      if (score >= (best[mode] ?? -Infinity) && score > 0) celebrate('big');
    },
    [mode, record, best],
  );

  useInterval(
    () => {
      const e = (performance.now() - startRef.current) / 1000;
      setElapsed(e);
      if (cfg.seconds !== null && e >= cfg.seconds) finish(results);
    },
    phase === 'play' ? 200 : null,
  );

  useEffect(() => {
    if (phase === 'play') inputRef.current?.focus();
  }, [phase, qIndex]);

  const start = () => {
    setSeed(Math.floor(Math.random() * 1e9));
    setQIndex(0);
    setResults([]);
    setInput('');
    setElapsed(0);
    startRef.current = performance.now();
    qStartRef.current = performance.now();
    setPhase('play');
  };

  /** The buttons beside the answer box must not take focus from it: that would close a phone keyboard. */
  const keepFocus = (e: { preventDefault: () => void }) => e.preventDefault();
  const press = (skip: boolean) => {
    answer(skip);
    inputRef.current?.focus();
  };

  const answer = (skip = false) => {
    if (phase !== 'play' || !q) return;
    const given = skip ? null : parseTypedNumber(input);
    if (!skip && given === null) return;
    const correct = given !== null && Math.abs(given - q.answer) < 1e-6;
    const res = [...results, { q, given, correct, ms: performance.now() - qStartRef.current }];
    setResults(res);
    setInput('');
    qStartRef.current = performance.now();
    if (!skip) {
      setFlash(correct ? 'right' : 'wrong');
      playSound(correct ? 'tick' : 'wrong');
      setTimeout(() => setFlash(null), 250);
    }
    if (cfg.count !== null && res.length >= cfg.count) finish(res);
    else setQIndex((i) => i + 1);
  };

  const correct = results.filter((r) => r.correct).length;
  const wrong = results.filter((r) => r.given !== null && !r.correct).length;
  const skipped = results.filter((r) => r.given === null).length;
  const score = mode === 'sprint' ? correct - wrong : correct;
  const remaining = cfg.seconds !== null ? Math.max(0, cfg.seconds - elapsed) : null;

  const byKind = useMemo(() => {
    const m = new Map<string, { n: number; ok: number; ms: number }>();
    for (const r of results) {
      const e = m.get(r.q.kind) ?? { n: 0, ok: 0, ms: 0 };
      e.n++;
      e.ok += r.correct ? 1 : 0;
      e.ms += r.ms;
      m.set(r.q.kind, e);
    }
    return [...m.entries()];
  }, [results]);

  return (
    <div className="mx-auto max-w-4xl">
      <Link to="/interview" className="mb-5 inline-flex items-center gap-1.5 text-sm font-semibold text-muted hover:text-ink">
        <ArrowLeft className="h-4 w-4" /> Interview prep
      </Link>
      <PageHeader title="Mental Math Sprint" subtitle="No calculator, no paper. Type the answer and press Enter or Submit. Decimals must be exact (e.g. 0.375)." icon={<Calculator className="h-7 w-7" />} />

      {phase === 'ready' && (
        <Card className="p-5 sm:p-8">
          <div className="grid gap-6 md:grid-cols-[1fr_auto]">
            <div className="space-y-5">
              <div>
                <div className="mb-2 text-sm font-semibold text-ink-soft">Mode</div>
                <Segmented value={mode} onChange={setMode} options={(Object.keys(MODES) as Mode[]).map((m) => ({ value: m, label: MODES[m].label }))} />
                <p className="mt-2 text-sm text-muted">{cfg.desc}</p>
              </div>
              <div>
                <div className="mb-2 text-sm font-semibold text-ink-soft">Difficulty</div>
                <Segmented value={level} onChange={setLevel} options={[{ value: 'standard', label: 'Standard' }, { value: 'hard', label: 'Hard' }]} />
              </div>
              <div className="flex flex-wrap gap-2">
                {(Object.keys(MODES) as Mode[]).map((m) => (
                  <Badge key={m} tone="brand">
                    Best {MODES[m].label}: {best[m] ?? '—'}
                  </Badge>
                ))}
              </div>
              <Button variant="primary" size="lg" onClick={start}>
                <Play className="h-5 w-5" /> Start
              </Button>
            </div>
            <Mascot size={140} mood="happy" />
          </div>
          {history.length > 0 && (
            <div className="mt-8 border-t border-line pt-5">
              <div className="mb-2 text-sm font-semibold text-muted">Recent sessions</div>
              <div className="flex flex-wrap gap-2">
                {history
                  .slice(-10)
                  .reverse()
                  .map((h, i) => (
                    <Badge key={i}>
                      {MODES[h.mode as Mode]?.label ?? h.mode}: {h.score}
                    </Badge>
                  ))}
              </div>
            </div>
          )}
        </Card>
      )}

      {phase === 'play' && q && (
        <Card className="p-5 sm:p-8">
          <div className="mb-6 flex items-center gap-4">
            <Badge tone="brand">
              <Timer className="h-3.5 w-3.5" /> {remaining !== null ? duration(remaining) : duration(elapsed)}
            </Badge>
            <div className="flex-1">
              <ProgressBar value={cfg.count ? results.length / cfg.count : remaining !== null && cfg.seconds ? 1 - remaining / cfg.seconds : 0} />
            </div>
            <span className="text-sm font-semibold text-muted tabular">
              {cfg.count ? `${results.length + 1}/${cfg.count}` : `#${results.length + 1}`}
            </span>
          </div>
          <div className={cn('rounded-3xl border-2 px-3 py-10 text-center transition-colors sm:py-14', flash === 'right' ? 'border-emerald-400 bg-emerald-500/10' : flash === 'wrong' ? 'border-rose-400 bg-rose-500/10' : 'border-line bg-surface-2/40')}>
            <div className="text-xs font-bold tracking-widest text-faint uppercase">{q.kind}</div>
            <div className="mt-2 font-display text-4xl font-bold text-ink tabular sm:text-6xl">{q.text}</div>
          </div>
          {/* iPhone number keypads have no Enter key, so the answer also goes in with a button. The buttons
              keep focus on the box so the keyboard stays up between questions. */}
          <div className="mt-6 flex flex-wrap items-center gap-2 sm:flex-nowrap sm:gap-3">
            <input
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') answer(false);
                if (e.key === 'Escape') answer(true);
              }}
              inputMode="decimal"
              autoComplete="off"
              enterKeyHint="done"
              aria-label="Your answer"
              placeholder="Answer…"
              className="tabular min-w-0 basis-full rounded-2xl border border-line bg-surface px-3 py-4 text-center font-mono text-2xl text-ink outline-none focus:border-brand sm:flex-1 sm:basis-auto sm:px-5 sm:text-3xl"
            />
            <Button variant="primary" size="lg" className="flex-1 px-4 sm:flex-none" onMouseDown={keepFocus} onClick={() => press(false)} title="Submit (Enter)">
              <CornerDownLeft className="h-5 w-5" /> <span className="sm:sr-only">Submit</span>
            </Button>
            <Button variant="ghost" size="lg" className="px-4 sm:px-6" onMouseDown={keepFocus} onClick={() => press(true)} title="Skip (Esc)">
              <SkipForward className="h-5 w-5" /> Skip
            </Button>
          </div>
          <div className="mt-4 flex justify-center gap-6 text-sm text-muted tabular">
            <span>✅ {correct}</span>
            <span>❌ {wrong}</span>
            <span>⏭ {skipped}</span>
            <span className="font-semibold text-ink">Score {score}</span>
          </div>
          <div className="mt-6 text-center">
            <Button variant="ghost" size="sm" onClick={() => finish(results)}>
              End session
            </Button>
          </div>
        </Card>
      )}

      {phase === 'done' && (
        <Card className="p-5 sm:p-8">
          <div className="flex flex-wrap items-center gap-6">
            <Mascot size={110} mood={score >= 40 ? 'cheer' : 'happy'} />
            <div className="flex-1">
              <div className="text-sm font-semibold text-muted">{cfg.label} · {level}</div>
              <div className="font-display text-5xl font-bold text-gradient">{score}</div>
              <div className="text-muted">{score >= (best[mode] ?? -Infinity) && score > 0 ? 'New personal best! 🎉' : `Personal best: ${best[mode]}`}</div>
            </div>
            <Button variant="primary" size="lg" onClick={start}>
              <RotateCcw className="h-5 w-5" /> Play again
            </Button>
          </div>
          <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">
            <Stat label="Correct" value={correct} tone="good" />
            <Stat label="Wrong" value={wrong} tone="bad" />
            <Stat label="Accuracy" value={`${results.length - skipped ? Math.round((correct / (results.length - skipped)) * 100) : 0}%`} />
            <Stat label="Avg. time / question" value={`${results.length ? (results.reduce((s, r) => s + r.ms, 0) / results.length / 1000).toFixed(1) : '0'}s`} />
          </div>
          {byKind.length > 0 && (
            <div className="mt-6 overflow-x-auto rounded-2xl border border-line">
              <table className="w-full text-sm tabular">
                <thead className="bg-surface-2 text-left text-muted">
                  <tr>
                    <th className="px-4 py-2">Type</th>
                    <th className="px-4 py-2">Accuracy</th>
                    <th className="px-4 py-2">Avg. time</th>
                  </tr>
                </thead>
                <tbody>
                  {byKind.map(([k, v]) => (
                    <tr key={k} className="border-t border-line">
                      <td className="px-4 py-2 text-ink">{k}</td>
                      <td className="px-4 py-2 text-ink">
                        {v.ok}/{v.n}
                      </td>
                      <td className="px-4 py-2 text-ink">{(v.ms / v.n / 1000).toFixed(1)}s</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {results.some((r) => !r.correct && r.given !== null) && (
            <div className="mt-6">
              <div className="mb-2 text-sm font-semibold text-muted">Review your misses</div>
              <div className="flex flex-wrap gap-2">
                {results
                  .filter((r) => !r.correct && r.given !== null)
                  .slice(0, 16)
                  .map((r, i) => (
                    <Badge key={i} tone="bad">
                      {r.q.text} = {r.q.answer} (you: {r.given})
                    </Badge>
                  ))}
              </div>
            </div>
          )}
          <p className="mt-6 text-sm text-muted">Practice benchmarks often quoted by candidates: 50+ in the 80-in-8 is solid, 60+ is strong. Firms don’t publish cut-offs, so treat these as rough guides.</p>
        </Card>
      )}
    </div>
  );
}
