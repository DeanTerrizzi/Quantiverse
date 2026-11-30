import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, CircleCheck, CircleX, ListOrdered, Play, RotateCcw, SkipForward, Timer } from 'lucide-react';
import { Mascot } from '@/components/Mascot';
import { Badge, Button, Card, PageHeader, ProgressBar, Stat } from '@/components/ui';
import { sequenceQuestion, type SequenceQuestion } from '@/lib/drills';
import { duration } from '@/lib/format';
import { celebrate, playSound } from '@/lib/fx';
import { useInterval } from '@/lib/hooks';
import { Random } from '@/lib/random';
import { cn } from '@/lib/util';
import { useProgress } from '@/store/progress';

const SPRINT_SECONDS = 120;

interface Result {
  q: SequenceQuestion;
  given: number | null;
  ok: boolean;
}

export function Sequences() {
  const record = useProgress((s) => s.recordSequences);
  const best = useProgress((s) => s.drills.sequences.best);
  const [phase, setPhase] = useState<'ready' | 'play' | 'done'>('ready');
  const [rng, setRng] = useState(() => new Random());
  const [q, setQ] = useState<SequenceQuestion | null>(null);
  const [input, setInput] = useState('');
  const [results, setResults] = useState<Result[]>([]);
  const [left, setLeft] = useState(SPRINT_SECONDS);
  const inputRef = useRef<HTMLInputElement>(null);
  const last = results[results.length - 1];

  useEffect(() => {
    if (phase === 'play') inputRef.current?.focus();
  }, [phase, q]);

  const start = () => {
    const r = new Random();
    setRng(r);
    setResults([]);
    setLeft(SPRINT_SECONDS);
    setQ(sequenceQuestion(r));
    setInput('');
    setPhase('play');
  };

  const finish = useCallback(
    (res: Result[]) => {
      setPhase('done');
      const correct = res.filter((r) => r.ok).length;
      record(correct);
      playSound('complete');
      if (correct > best && correct > 0) celebrate('big');
    },
    [record, best],
  );

  useInterval(
    () => {
      setLeft((l) => Math.max(0, l - 1));
    },
    phase === 'play' ? 1000 : null,
  );

  useEffect(() => {
    if (phase === 'play' && left === 0) finish(results);
  }, [left, phase, finish, results]);

  const answer = (skip: boolean) => {
    if (phase !== 'play' || !q) return;
    const clean = input.trim().replace(/[,\s]/g, '').replace(/−/g, '-');
    if (!skip && !/^-?\d+$/.test(clean)) return;
    const given = skip ? null : parseInt(clean, 10);
    const ok = given === q.answer;
    playSound(ok ? 'tick' : skip ? 'click' : 'wrong');
    setResults((rs) => [...rs, { q, given, ok }]);
    setQ(sequenceQuestion(rng));
    setInput('');
  };

  const correct = results.filter((r) => r.ok).length;
  const attempted = results.filter((r) => r.given !== null).length;

  return (
    <div className="mx-auto max-w-4xl">
      <Link to="/interview" className="mb-5 inline-flex items-center gap-1.5 text-sm font-semibold text-muted hover:text-ink">
        <ArrowLeft className="h-4 w-4" /> Interview prep
      </Link>
      <PageHeader title="Sequences Sprint" subtitle="Find the next number. Online assessments love these — arithmetic, geometric, Fibonacci-style, primes, interleaved patterns and more. Two minutes on the clock." icon={<ListOrdered className="h-7 w-7" />} />

      {phase === 'ready' && (
        <Card className="flex flex-wrap items-center gap-8 p-8">
          <Mascot size={130} mood="happy" />
          <div className="min-w-0 flex-1 space-y-3 text-ink-soft">
            <p>Each question shows five terms. Type the sixth and press Enter. Skipping is free — wrong answers just cost time.</p>
            <p className="text-sm text-muted">Tip: look at the differences first, then the ratios, then for two interleaved patterns.</p>
            <Badge tone="brand">Best: {best} correct</Badge>
            <div>
              <Button variant="primary" size="lg" onClick={start}>
                <Play className="h-5 w-5" /> Start sprint
              </Button>
            </div>
          </div>
        </Card>
      )}

      {phase === 'play' && q && (
        <Card className="p-8">
          <div className="mb-5 flex items-center gap-4">
            <Badge tone={left <= 15 ? 'bad' : 'brand'}>
              <Timer className="h-3.5 w-3.5" /> {duration(left)}
            </Badge>
            <ProgressBar value={left / SPRINT_SECONDS} className="flex-1" />
            <span className="text-sm font-semibold text-muted tabular">✅ {correct}</span>
          </div>
          <div className="rounded-3xl border-2 border-line bg-surface-2/40 px-6 py-12 text-center">
            <div className="font-display text-5xl font-bold tracking-wide text-ink tabular">
              {q.terms.join(',  ')}, <span className="text-brand-ink">?</span>
            </div>
          </div>
          <div className="mt-6 flex items-center gap-3">
            <input
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') answer(false);
                if (e.key === 'Escape') answer(true);
              }}
              inputMode="numeric"
              placeholder="Next term…"
              className="tabular flex-1 rounded-2xl border border-line bg-surface px-5 py-4 text-center font-mono text-3xl text-ink outline-none focus:border-brand"
            />
            <Button variant="ghost" size="lg" onClick={() => answer(true)} title="Skip (Esc)">
              <SkipForward className="h-5 w-5" /> Skip
            </Button>
          </div>
          {last && (
            <div className={cn('animate-rise mt-4 flex items-center gap-2 text-sm', last.ok ? 'text-good-ink' : 'text-muted')}>
              {last.ok ? <CircleCheck className="h-4 w-4" /> : <CircleX className="h-4 w-4 text-bad" />}
              Previous: {last.q.terms.join(', ')} → <b className="font-mono">{last.q.answer}</b>. {last.q.rule}
            </div>
          )}
          <div className="mt-6 text-center">
            <Button variant="ghost" size="sm" onClick={() => finish(results)}>
              End sprint
            </Button>
          </div>
        </Card>
      )}

      {phase === 'done' && (
        <div className="space-y-5">
          <Card className="flex flex-wrap items-center gap-6 p-8">
            <Mascot size={110} mood={correct >= best && correct > 0 ? 'cheer' : 'happy'} />
            <div className="min-w-0 flex-1">
              <div className="text-sm text-muted">Correct answers</div>
              <div className="font-display text-5xl font-bold text-gradient">{correct}</div>
              <div className="text-muted">{correct >= best && correct > 0 ? 'New personal best! 🎉' : `Personal best: ${best}`}</div>
            </div>
            <Button variant="primary" size="lg" onClick={start}>
              <RotateCcw className="h-5 w-5" /> Go again
            </Button>
          </Card>
          <div className="grid grid-cols-3 gap-3">
            <Stat label="Attempted" value={attempted} />
            <Stat label="Accuracy" value={`${attempted ? Math.round((correct / attempted) * 100) : 0}%`} />
            <Stat label="Skipped" value={results.length - attempted} />
          </div>
          {results.some((r) => !r.ok) && (
            <Card className="p-6">
              <div className="mb-3 font-display text-lg font-bold text-ink">The patterns you missed</div>
              <div className="space-y-2 text-sm">
                {results
                  .filter((r) => !r.ok)
                  .slice(0, 12)
                  .map((r, i) => (
                    <div key={i} className="rounded-xl border border-line px-3 py-2">
                      <span className="font-mono text-ink">
                        {r.q.terms.join(', ')}, <b className="text-good-ink">{r.q.answer}</b>
                      </span>
                      <span className="text-muted"> — {r.q.rule}</span>
                    </div>
                  ))}
              </div>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}
