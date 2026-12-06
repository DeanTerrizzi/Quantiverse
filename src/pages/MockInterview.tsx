import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CircleCheck, CircleX, Lightbulb, Mic, Play, RotateCcw, Timer } from 'lucide-react';
import { AnswerInput } from '@/components/AnswerInput';
import { InlineMarkdown, Markdown } from '@/components/Markdown';
import { Mascot } from '@/components/Mascot';
import { orderChoices } from '@/components/Quiz';
import { Badge, Button, Card, DifficultyBadge, PageHeader, ProgressBar, Segmented } from '@/components/ui';
import { problems } from '@/content';
import type { Problem } from '@/content/types';
import { DEFAULT_TOLERANCE, isClose, tryEvaluate } from '@/lib/expr';
import { duration } from '@/lib/format';
import { playSound } from '@/lib/fx';
import { useInterval } from '@/lib/hooks';
import { Random } from '@/lib/random';
import { cn } from '@/lib/util';
import { useProgress } from '@/store/progress';

type Track = 'trader' | 'researcher' | 'developer' | 'risk' | 'sellside' | 'mixed';
const TOPICS: Record<Track, string[]> = {
  trader: ['probability', 'expected-value', 'brainteasers', 'finance-math', 'markets'],
  researcher: ['probability', 'statistics', 'derivatives', 'stochastic', 'portfolio-risk'],
  developer: ['algorithms', 'systems', 'math', 'probability'],
  risk: ['portfolio-risk', 'statistics', 'finance-math', 'markets'],
  sellside: ['derivatives', 'stochastic', 'finance-math', 'markets'],
  mixed: ['probability', 'expected-value', 'brainteasers', 'statistics', 'derivatives', 'finance-math', 'portfolio-risk', 'stochastic', 'markets', 'algorithms', 'systems', 'math'],
};
const TRACKS: { value: Track; label: string }[] = [
  { value: 'trader', label: 'Trading' },
  { value: 'researcher', label: 'Research' },
  { value: 'developer', label: 'Developer' },
  { value: 'risk', label: 'Risk' },
  { value: 'sellside', label: 'Sell-side' },
  { value: 'mixed', label: 'Mixed' },
];

interface Answer {
  value: string;
  choice: number | null;
}

function gradable(p: Problem) {
  return p.kind === 'numeric' || p.kind === 'choice';
}

export function MockInterview() {
  const recordMock = useProgress((s) => s.recordMock);
  const [track, setTrack] = useState<Track>('mixed');
  const [phase, setPhase] = useState<'ready' | 'play' | 'done'>('ready');
  const [set, setSet] = useState<Problem[]>([]);
  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState<Answer[]>([]);
  /** How many of each problem's hints have been shown. A problem solved after a hint earns half marks. */
  const [hintsShown, setHintsShown] = useState<number[]>([]);
  const [left, setLeft] = useState(20 * 60);

  const pool = useMemo(() => problems.filter((p) => gradable(p) && TOPICS[track].includes(p.topic) && p.difficulty <= 3), [track]);

  const start = () => {
    const rng = new Random();
    const chosen = rng.shuffle(pool).slice(0, 5);
    setSet(chosen);
    setAnswers(chosen.map(() => ({ value: '', choice: null })));
    setHintsShown(chosen.map(() => 0));
    setIdx(0);
    setLeft(20 * 60);
    setPhase('play');
  };

  const correctness = (p: Problem, a: Answer): boolean => {
    if (p.kind === 'numeric') {
      const v = tryEvaluate(a.value);
      return v !== null && isClose(v, p.answer ?? NaN, p.tolerance ?? DEFAULT_TOLERANCE);
    }
    if (p.kind === 'choice') {
      const ordered = orderChoices(p.choices, p.id);
      return a.choice !== null && ordered[a.choice]?.correct === true;
    }
    return false;
  };

  const credit = (q: Problem, i: number) => (correctness(q, answers[i]) ? (hintsShown[i] > 0 ? 0.5 : 1) : 0);
  const total = (qs: Problem[]) => qs.reduce((sum, q, i) => sum + credit(q, i), 0);

  const finish = () => {
    const score = total(set);
    recordMock(score, set.length);
    playSound('complete');
    setPhase('done');
  };

  useInterval(() => setLeft((l) => Math.max(0, l - 1)), phase === 'play' ? 1000 : null);

  useEffect(() => {
    if (phase === 'play' && left === 0) finish();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [left, phase]);

  const p = set[idx];
  const a = answers[idx];
  const update = (patch: Partial<Answer>) => setAnswers((as) => as.map((x, i) => (i === idx ? { ...x, ...patch } : x)));
  const score = phase === 'done' ? total(set) : 0;
  const shown = hintsShown[idx] ?? 0;
  const takeHint = () => setHintsShown((hs) => hs.map((n, i) => (i === idx ? n + 1 : n)));

  return (
    <div className="mx-auto max-w-4xl">
      <Link to="/interview" className="mb-5 inline-flex items-center gap-1.5 text-sm font-semibold text-muted hover:text-ink">
        <ArrowLeft className="h-4 w-4" /> Interview prep
      </Link>
      <PageHeader title="Mock Interview" subtitle="Five problems, twenty minutes. Answers are revealed at the end, just like a real online assessment. Hints are there if you’re stuck, but a problem solved after a hint earns half marks." icon={<Mic className="h-7 w-7" />} />

      {phase === 'ready' && (
        <Card className="flex flex-wrap items-center gap-5 sm:gap-8 p-5 sm:p-8">
          <Mascot size={130} mood="think" />
          <div className="min-w-0 flex-1 space-y-4">
            <div>
              <div className="mb-2 text-sm font-semibold text-ink-soft">Interview flavour</div>
              <Segmented value={track} onChange={setTrack} options={TRACKS} />
            </div>
            <p className="text-sm text-muted">{pool.length} problems in this pool. Answers accept fractions and expressions like 1/6 or e^-1.</p>
            <Button variant="primary" size="lg" onClick={start} disabled={pool.length < 5}>
              <Play className="h-5 w-5" /> Start the clock
            </Button>
          </div>
        </Card>
      )}

      {phase === 'play' && p && a && (
        <Card className="p-5 sm:p-7">
          <div className="mb-5 flex items-center gap-4">
            <Badge tone={left < 120 ? 'bad' : 'brand'}>
              <Timer className="h-3.5 w-3.5" /> {duration(left)}
            </Badge>
            <ProgressBar value={(idx + 1) / set.length} className="flex-1" />
            <span className="text-sm font-semibold text-muted">
              {idx + 1}/{set.length}
            </span>
          </div>
          <div className="mb-2 flex items-center gap-2">
            <DifficultyBadge level={p.difficulty} />
            <span className="font-display text-xl font-bold text-ink">{p.title}</span>
          </div>
          <Markdown glossary>{p.prompt}</Markdown>
          {p.kind === 'numeric' ? (
            <div className="mt-4">
              <AnswerInput
                value={a.value}
                onChange={(e) => update({ value: e.target.value })}
                onKeyDown={(e) => e.key === 'Enter' && idx < set.length - 1 && setIdx(idx + 1)}
                className="px-4 py-3"
              />
            </div>
          ) : (
            <div className="mt-4 grid gap-2">
              {orderChoices(p.choices, p.id).map((c, i) => (
                <button key={i} type="button" onClick={() => update({ choice: i })} className={cn('flex items-center gap-3 rounded-xl border px-4 py-3 text-left', a.choice === i ? 'border-brand bg-violet-500/10' : 'border-line hover:border-line-strong')}>
                  <span className={cn('h-4 w-4 rounded-full border-2', a.choice === i ? 'border-brand bg-brand' : 'border-line-strong')} />
                  <InlineMarkdown>{c.text}</InlineMarkdown>
                </button>
              ))}
            </div>
          )}
          {p.hints.slice(0, shown).map((h, i) => (
            <div key={i} className="animate-rise mt-4 rounded-xl border border-amber-400/30 bg-amber-500/[0.07] px-4 py-3">
              <div className="mb-1 text-xs font-bold text-amber-700 uppercase dark:text-amber-300">Hint {i + 1}</div>
              <Markdown small glossary>{h}</Markdown>
            </div>
          ))}
          {shown < p.hints.length && (
            <div className="mt-4">
              <Button variant="ghost" size="sm" onClick={takeHint}>
                <Lightbulb className="h-4 w-4" /> Hint {shown + 1}/{p.hints.length} <span className="text-xs text-faint">(half marks)</span>
              </Button>
            </div>
          )}
          <div className="mt-6 flex items-center justify-between">
            <Button variant="ghost" onClick={() => setIdx(Math.max(0, idx - 1))} disabled={idx === 0}>
              <ArrowLeft className="h-4 w-4" /> Previous
            </Button>
            {idx < set.length - 1 ? (
              <Button variant="secondary" onClick={() => setIdx(idx + 1)}>
                Next <ArrowRight className="h-4 w-4" />
              </Button>
            ) : (
              <Button variant="primary" onClick={finish}>
                Submit interview
              </Button>
            )}
          </div>
        </Card>
      )}

      {phase === 'done' && (
        <div className="space-y-5">
          <Card className="flex flex-wrap items-center gap-4 sm:gap-6 p-5 sm:p-7">
            <Mascot size={100} mood={score >= 4 ? 'cheer' : score >= 2 ? 'happy' : 'think'} />
            <div className="flex-1">
              <div className="text-sm text-muted">Your score</div>
              <div className="font-display text-5xl font-bold text-gradient">
                {score}/{set.length}
              </div>
              <div className="text-muted">{score === set.length ? 'Flawless. Offer incoming? 🎉' : score >= 3 ? 'Solid — review the misses below.' : 'Every miss is a lesson. Study the solutions and try again.'}</div>
            </div>
            <Button variant="primary" size="lg" onClick={start}>
              <RotateCcw className="h-5 w-5" /> New interview
            </Button>
          </Card>
          {set.map((q, i) => {
            const ok = correctness(q, answers[i]);
            return (
              <Card key={q.id} className={cn('p-6', ok ? 'border-emerald-400/40' : 'border-rose-400/40')}>
                <div className="mb-2 flex flex-wrap items-center gap-2">
                  {ok ? <CircleCheck className="h-5 w-5 text-good" /> : <CircleX className="h-5 w-5 text-bad" />}
                  <span className="font-display text-lg font-bold text-ink">{q.title}</span>
                  {q.answerText && <Badge tone="good">Answer: {q.answerText}</Badge>}
                  {hintsShown[i] > 0 && (
                    <Badge tone="warn">
                      <Lightbulb className="h-3 w-3" /> {ok ? 'Hint used: half marks' : 'Hint used'}
                    </Badge>
                  )}
                  {!ok && <Badge tone="bad" wrap>You: {q.kind === 'numeric' ? answers[i].value || '—' : answers[i].choice !== null ? orderChoices(q.choices, q.id)[answers[i].choice!].text : '—'}</Badge>}
                </div>
                <Markdown small glossary>{q.solution}</Markdown>
                <Link to={`/practice/${q.id}`} className="mt-2 inline-flex text-sm font-semibold text-brand-ink hover:underline">
                  Open in Practice Arena →
                </Link>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
