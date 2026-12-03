import { Link } from 'react-router-dom';
import { ArrowRight, Briefcase, Calculator, ListOrdered, Mic, Puzzle, Swords, Target } from 'lucide-react';
import { Mascot, SpeechBubble } from '@/components/Mascot';
import { Badge, Button, Card, PageHeader, SectionTitle } from '@/components/ui';
import { Icon } from '@/content/icons';
import { problems, trackById } from '@/content';
import { cn } from '@/lib/util';
import { useProgress } from '@/store/progress';

export function Interview() {
  const mm = useProgress((s) => s.mentalMath);
  const mk = useProgress((s) => s.marketMaking);
  const mock = useProgress((s) => s.mock);
  const drills = useProgress((s) => s.drills);
  const lessonsDone = useProgress((s) => s.lessons);
  const career = trackById['mission-control'];
  const puzzles = problems.filter((p) => p.topic === 'brainteasers' || p.topic === 'probability' || p.topic === 'expected-value').length;

  const games = [
    {
      to: '/interview/mental-math',
      title: 'Mental Math Sprint',
      body: 'The infamous 80-questions-in-8-minutes arithmetic screen, plus blitz and zen modes. Speed and accuracy, no calculator.',
      icon: <Calculator className="h-7 w-7" />,
      color: 'from-sky-400 to-indigo-500',
      stat: mm.best.sprint !== undefined ? `Best 80-in-8: ${mm.best.sprint}` : 'Not attempted yet',
    },
    {
      to: '/interview/market-making',
      title: 'Market-Making Game',
      body: 'Quote two-sided markets on dice while informed traders try to pick you off. Learn fair value, spreads and adverse selection.',
      icon: <Target className="h-7 w-7" />,
      color: 'from-amber-400 to-orange-500',
      stat: mk.games ? `${mk.wins}/${mk.games} profitable · best ${mk.bestPnl ?? 0}` : 'Not attempted yet',
    },
    {
      to: '/interview/mock',
      title: 'Mock Interview',
      body: 'Five mixed problems against the clock, then a full debrief with solutions — like a real first-round screen.',
      icon: <Mic className="h-7 w-7" />,
      color: 'from-fuchsia-500 to-violet-600',
      stat: mock.sessions ? `${mock.sessions} sessions · best ${mock.best}/5` : 'Not attempted yet',
    },
    {
      to: '/interview/gauntlet',
      title: 'Probability Gauntlet',
      body: 'Rapid-fire probability and expected-value questions with three lives, a 30-second clock and a streak multiplier.',
      icon: <Swords className="h-7 w-7" />,
      color: 'from-rose-400 to-red-500',
      stat: drills.gauntlet.games ? `Best ${drills.gauntlet.best} · streak ${drills.gauntlet.bestStreak}` : 'Not attempted yet',
    },
    {
      to: '/interview/sequences',
      title: 'Sequences Sprint',
      body: 'Find the next number, two minutes on the clock — the pattern-recognition questions online assessments love.',
      icon: <ListOrdered className="h-7 w-7" />,
      color: 'from-emerald-400 to-teal-500',
      stat: drills.sequences.games ? `Best ${drills.sequences.best} correct` : 'Not attempted yet',
    },
  ];

  return (
    <div>
      <PageHeader
        eyebrow="Mission Control"
        title="Interview prep"
        subtitle="Quant interviews test probability, mental math, trading intuition, coding and how clearly you think out loud. Train every muscle here."
        icon={<Briefcase className="h-7 w-7" />}
      />
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {games.map((g) => (
          <Link key={g.to} to={g.to} className="card group overflow-hidden transition-all hover:-translate-y-1 hover:border-line-strong">
            <div className={cn('flex h-32 items-center justify-between bg-gradient-to-br p-6 text-white', g.color)}>
              <div className="grid h-14 w-14 place-items-center rounded-2xl bg-white/20 backdrop-blur">{g.icon}</div>
              <ArrowRight className="h-6 w-6 opacity-70 transition-transform group-hover:translate-x-1" />
            </div>
            <div className="p-5">
              <div className="font-display text-xl font-bold text-ink">{g.title}</div>
              <p className="mt-1 text-sm text-muted">{g.body}</p>
              <div className="mt-3">
                <Badge tone="brand">{g.stat}</Badge>
              </div>
            </div>
          </Link>
        ))}
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
        <Card className="p-6">
          <SectionTitle>Career guide</SectionTitle>
          <div className="space-y-5">
            {career.modules.map((m) => (
              <div key={m.id}>
                <div className="mb-2 flex items-center gap-2 text-sm font-bold text-ink">
                  <Icon name={m.icon} className="h-4 w-4 text-amber-500" /> {m.title}
                </div>
                <div className="grid gap-2 sm:grid-cols-2">
                  {m.lessons.map((l) => (
                    <Link key={l.id} to={`/lesson/${l.id}`} className={cn('flex items-center gap-2 rounded-xl border px-3 py-2 text-sm transition-colors', lessonsDone[l.id] ? 'border-emerald-400/35 text-ink' : 'border-line text-ink-soft hover:border-line-strong hover:text-ink')}>
                      <span className={cn('h-2 w-2 shrink-0 rounded-full', lessonsDone[l.id] ? 'bg-emerald-500' : 'bg-line-strong')} />
                      <span className="leading-snug">{l.title}</span>
                    </Link>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </Card>
        <div className="space-y-6">
          <Card className="p-6">
            <SectionTitle>Puzzle bank</SectionTitle>
            <p className="text-sm text-muted">{puzzles} probability puzzles, expected-value games and brainteasers — the core of trading interviews.</p>
            <div className="mt-4 grid gap-2">
              <Link to="/practice?topic=probability">
                <Button variant="secondary" className="w-full justify-between">
                  <span className="inline-flex items-center gap-2">
                    <Icon name="Dices" className="h-4 w-4" /> Probability
                  </span>
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link to="/practice?topic=expected-value">
                <Button variant="secondary" className="w-full justify-between">
                  <span className="inline-flex items-center gap-2">
                    <Icon name="Coins" className="h-4 w-4" /> Expected value & games
                  </span>
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link to="/practice?topic=brainteasers">
                <Button variant="secondary" className="w-full justify-between">
                  <span className="inline-flex items-center gap-2">
                    <Puzzle className="h-4 w-4" /> Brainteasers
                  </span>
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
          </Card>
          <div className="flex items-start gap-3">
            <Mascot size={64} mood="think" />
            <SpeechBubble>Interviewers care how you think. Say your assumptions out loud, sanity-check with extremes, and never go silent for long.</SpeechBubble>
          </div>
        </div>
      </div>
    </div>
  );
}
