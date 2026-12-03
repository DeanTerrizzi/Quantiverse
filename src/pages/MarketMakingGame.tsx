import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Dices, Info, Play, RotateCcw, Target } from 'lucide-react';
import { Mascot, SpeechBubble } from '@/components/Mascot';
import { Badge, Button, Card, NumberField, PageHeader, Segmented, Stat } from '@/components/ui';
import { fmt, signed } from '@/lib/format';
import { celebrate, playSound } from '@/lib/fx';
import { Random } from '@/lib/random';
import { cn } from '@/lib/util';
import { useProgress } from '@/store/progress';

type Mode = 'dice' | 'cards' | 'fermi';

interface Trade {
  round: number;
  who: 'informed' | 'noise';
  side: 'you buy' | 'you sell';
  price: number;
  size: number;
}

interface Round {
  revealed: number;
  /** Absolute max width (dice, cards) or fraction of your mid price (fermi). */
  maxWidth: number;
  hint?: string;
}

interface Scenario {
  mode: Mode;
  value: number;
  question: string;
  tokens: string[];
  rounds: Round[];
  /** Your fair value given what's revealed in this round (null when it must be estimated). */
  yourFair(round: number): number | null;
  informedFair(round: number): number;
  /** Minimum edge the informed trader needs before trading. */
  edge: number;
  /** Multiply P&L by this to report it (fermi reports P&L as % of the true value). */
  pnlScale: number;
  pnlUnit: string;
  revealMessage(round: number): string;
}

const FACES = ['⚀', '⚁', '⚂', '⚃', '⚄', '⚅'];
const RANKS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
const SUITS = ['♠', '♥', '♦', '♣'];

const FERMI: { q: string; value: number }[] = [
  { q: 'How many keys does a standard piano have?', value: 88 },
  { q: 'How many bones are in the adult human body?', value: 206 },
  { q: 'What is the boiling point of water at sea level, in °F?', value: 212 },
  { q: 'How tall is Mount Everest, in metres?', value: 8849 },
  { q: 'What is the average Earth–Moon distance, in thousands of km?', value: 384 },
  { q: 'How long is a marathon, in metres?', value: 42195 },
  { q: 'In what year were the Black–Scholes and Merton option-pricing papers published?', value: 1973 },
  { q: 'How many minutes are there in a week?', value: 10080 },
  { q: 'How many seconds are there in a day?', value: 86400 },
  { q: 'How many squares of all sizes are on a chessboard?', value: 204 },
  { q: 'What is the speed of sound in air at sea level, in m/s (to the nearest whole number)?', value: 343 },
  { q: 'What is the mean diameter of the Earth, in km?', value: 12742 },
  { q: 'How many countries are UN member states?', value: 193 },
  { q: 'How many possible outcomes are there when rolling three dice?', value: 216 },
  { q: 'What is 2 to the power 16?', value: 65536 },
];

const MODES: { value: Mode; label: string; blurb: string }[] = [
  { value: 'dice', label: 'Dice', blurb: 'Three dice are rolled. The contract settles at their sum. One die is revealed per round.' },
  { value: 'cards', label: 'Cards', blurb: 'Three cards (A = 1 … K = 13) are dealt without replacement. Fair value depends on what’s left in the deck.' },
  { value: 'fermi', label: 'Fermi', blurb: 'Make a market on a real-world number. Hints narrow the range each round; the informed trader knows the answer.' },
];

function makeScenario(mode: Mode, rng: Random): Scenario {
  if (mode === 'dice') {
    const dice = [rng.dice(), rng.dice(), rng.dice()];
    const fair = (k: number) => dice.slice(0, k).reduce((a, b) => a + b, 0) + 3.5 * (3 - k);
    const rounds = [
      { revealed: 0, maxWidth: 4 },
      { revealed: 1, maxWidth: 3 },
      { revealed: 2, maxWidth: 2 },
    ];
    return {
      mode,
      value: dice.reduce((a, b) => a + b, 0),
      question: 'The sum of three dice',
      tokens: dice.map((d) => FACES[d - 1]),
      rounds,
      yourFair: (r) => fair(rounds[r].revealed),
      informedFair: (r) => fair(rounds[r].revealed + 1),
      edge: 0.25,
      pnlScale: 1,
      pnlUnit: 'points',
      revealMessage: (r) => `Die ${rounds[r].revealed} is revealed: ${dice[rounds[r].revealed - 1]}. Max width is now ${rounds[r].maxWidth}.`,
    };
  }
  if (mode === 'cards') {
    const deck = rng.shuffle(Array.from({ length: 52 }, (_, i) => i));
    const cards = deck.slice(0, 3);
    const val = (c: number) => (c % 13) + 1;
    const fair = (k: number) => {
      const seen = cards.slice(0, k).map(val);
      const seenSum = seen.reduce((a, b) => a + b, 0);
      const remainingMean = (364 - seenSum) / (52 - k);
      return seenSum + (3 - k) * remainingMean;
    };
    const rounds = [
      { revealed: 0, maxWidth: 6 },
      { revealed: 1, maxWidth: 5 },
      { revealed: 2, maxWidth: 3 },
    ];
    return {
      mode,
      value: cards.map(val).reduce((a, b) => a + b, 0),
      question: 'The total value of three cards',
      tokens: cards.map((c) => `${RANKS[c % 13]}${SUITS[Math.floor(c / 13)]}`),
      rounds,
      yourFair: (r) => fair(rounds[r].revealed),
      informedFair: (r) => fair(rounds[r].revealed + 1),
      edge: 0.5,
      pnlScale: 1,
      pnlUnit: 'points',
      revealMessage: (r) => `Card ${rounds[r].revealed} is revealed: ${RANKS[cards[rounds[r].revealed - 1] % 13]} (worth ${val(cards[rounds[r].revealed - 1])}). Max width is now ${rounds[r].maxWidth}.`,
    };
  }
  const fact = rng.choice(FERMI);
  const range = (spread: number) => {
    const lo = fact.value * (1 - spread * rng.uniform(0.2, 0.8));
    const hi = lo + fact.value * spread;
    const nice = (x: number) => (Math.abs(x) >= 100 ? Math.round(x) : Number(x.toFixed(1)));
    return `The answer is between ${nice(lo).toLocaleString()} and ${nice(Math.max(hi, fact.value)).toLocaleString()}.`;
  };
  const rounds = [
    { revealed: 0, maxWidth: 0.4 },
    { revealed: 1, maxWidth: 0.25, hint: range(0.8) },
    { revealed: 2, maxWidth: 0.12, hint: range(0.3) },
  ];
  return {
    mode,
    value: fact.value,
    question: fact.q,
    tokens: [],
    rounds,
    yourFair: () => null,
    informedFair: () => fact.value,
    edge: fact.value * 0.01,
    pnlScale: 100 / fact.value,
    pnlUnit: '% of value',
    revealMessage: (r) => `Hint: ${rounds[r].hint} Max width is now ${Math.round(rounds[r].maxWidth * 100)}% of your mid.`,
  };
}

export function MarketMakingGame() {
  const record = useProgress((s) => s.recordMarketMaking);
  const stats = useProgress((s) => s.marketMaking);
  const [mode, setMode] = useState<Mode>('dice');
  const [sc, setSc] = useState<Scenario | null>(null);
  const [round, setRound] = useState(-1); // -1 = intro, 0..2 play, 3 = settled
  const [bid, setBid] = useState(9);
  const [ask, setAsk] = useState(12);
  const [trades, setTrades] = useState<Trade[]>([]);
  const [message, setMessage] = useState('');
  const [rng] = useState(() => new Random());

  const position = trades.reduce((p, t) => p + (t.side === 'you buy' ? t.size : -t.size), 0);
  const pnlAt = (v: number) => trades.reduce((s, t) => s + (t.side === 'you buy' ? v - t.price : t.price - v) * t.size, 0);

  const suggest = (s: Scenario, r: number) => {
    const fair = s.yourFair(r);
    if (fair === null) {
      setBid(0);
      setAsk(0);
      return;
    }
    const w = s.rounds[r].maxWidth;
    const lo = Math.round((fair - w / 2) * 2) / 2;
    setBid(lo);
    setAsk(lo + w);
  };

  const newGame = () => {
    const s = makeScenario(mode, rng);
    setSc(s);
    setRound(0);
    setTrades([]);
    suggest(s, 0);
    setMessage(
      mode === 'dice'
        ? 'Three dice have been rolled. The asset settles at their sum. Make me a market!'
        : mode === 'cards'
          ? 'Three cards are face down. The asset settles at their total (A = 1, J = 11, Q = 12, K = 13). Make me a market!'
          : `Estimate it and make me a market. Your width can be at most ${Math.round(s.rounds[0].maxWidth * 100)}% of your mid.`,
    );
  };

  const r = sc && round >= 0 && round < 3 ? sc.rounds[round] : null;
  const width = ask - bid;
  const mid = (ask + bid) / 2;
  const maxWidthAbs = r ? (sc!.mode === 'fermi' ? r.maxWidth * Math.max(mid, 0) : r.maxWidth) : 0;
  const valid = Boolean(r) && bid > 0 && ask > bid && width <= maxWidthAbs + 1e-9;

  const quote = () => {
    if (!sc || !r || !valid) return;
    const informed = sc.informedFair(round);
    const newTrades: Trade[] = [];
    const notes: string[] = [];
    const show = (x: number) => (sc.mode === 'fermi' ? 'the true value' : fmt(x, 1));
    if (informed > ask + sc.edge) {
      newTrades.push({ round, who: 'informed', side: 'you sell', price: ask, size: 2 });
      notes.push(`An informed trader lifted your offer at ${ask.toLocaleString()} — they knew more (their fair value: ${show(informed)}).`);
    } else if (informed < bid - sc.edge) {
      newTrades.push({ round, who: 'informed', side: 'you buy', price: bid, size: 2 });
      notes.push(`An informed trader hit your bid at ${bid.toLocaleString()} — they knew more (their fair value: ${show(informed)}).`);
    } else notes.push('The informed trader saw no edge in your market and passed.');
    if (rng.next() < 0.7) {
      const buy = rng.next() < 0.5;
      newTrades.push({ round, who: 'noise', side: buy ? 'you sell' : 'you buy', price: buy ? ask : bid, size: 1 });
      notes.push(`A random customer ${buy ? `bought from you at ${ask.toLocaleString()}` : `sold to you at ${bid.toLocaleString()}`} — that’s spread income.`);
    }
    playSound(newTrades.some((t) => t.who === 'informed') ? 'wrong' : 'correct');
    const all = [...trades, ...newTrades];
    setTrades(all);
    const next = round + 1;
    if (next >= 3) {
      setRound(3);
      const final = all.reduce((s, t) => s + (t.side === 'you buy' ? sc.value - t.price : t.price - sc.value) * t.size, 0) * sc.pnlScale;
      record(final);
      if (final > 0) celebrate('small');
      setMessage(`${notes.join(' ')} Settlement: ${sc.value.toLocaleString()}.`);
    } else {
      setRound(next);
      setMessage(`${notes.join(' ')} ${sc.revealMessage(next)}`);
      if (sc.mode !== 'fermi') suggest(sc, next);
    }
  };

  const finalPnl = sc && round === 3 ? pnlAt(sc.value) * sc.pnlScale : null;
  const fairNow = sc && round >= 0 && round < 3 ? sc.yourFair(round) : null;
  const tokenCount = sc ? (sc.mode === 'fermi' ? 0 : 3) : 0;

  return (
    <div className="mx-auto max-w-5xl">
      <Link to="/interview" className="mb-5 inline-flex items-center gap-1.5 text-sm font-semibold text-muted hover:text-ink">
        <ArrowLeft className="h-4 w-4" /> Interview prep
      </Link>
      <PageHeader
        title="Market-Making Game"
        subtitle="Quote a bid and an ask. Informed traders know more than you; random customers just pay the spread. Choose dice, cards or a Fermi estimate."
        icon={<Target className="h-7 w-7" />}
        right={<Badge tone="brand">{stats.games ? `${stats.wins}/${stats.games} profitable` : 'First game!'}</Badge>}
      />

      {round === -1 || !sc ? (
        <Card className="p-5 sm:p-8">
          <div className="flex flex-wrap items-center gap-8">
            <Mascot size={130} mood="happy" />
            <div className="min-w-0 flex-1 space-y-4 text-ink-soft">
              <Segmented value={mode} onChange={setMode} options={MODES.map((m) => ({ value: m.value, label: m.label }))} />
              <p>{MODES.find((m) => m.value === mode)?.blurb}</p>
              <ul className="list-disc space-y-1 pl-5 text-sm">
                <li>Three rounds. Each round you quote a bid (where you buy) and an ask (where you sell), within a maximum width that tightens as information arrives.</li>
                <li>An informed trader always knows more than you and trades 2 lots whenever your quote is mispriced. A random customer trades 1 lot 70% of the time.</li>
                <li>Goal: end with positive P&L. Center on fair value — and think about who is trading with you.</li>
              </ul>
              <Button variant="primary" size="lg" onClick={newGame}>
                <Play className="h-5 w-5" /> {mode === 'dice' ? 'Roll the dice' : mode === 'cards' ? 'Deal the cards' : 'Draw a question'}
              </Button>
            </div>
          </div>
        </Card>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
          <Card className="p-6">
            {sc.mode === 'fermi' ? (
              <div className="mb-5 rounded-2xl border border-line bg-surface-2/50 p-5">
                <div className="text-xs font-bold tracking-widest text-faint uppercase">{round === 3 ? 'Settled' : `Round ${round + 1} of 3`}</div>
                <div className="mt-1 font-display text-2xl font-bold text-ink">{sc.question}</div>
                {sc.rounds
                  .slice(1, round === 3 ? 3 : round + 1)
                  .map((rd, i) => (
                    <div key={i} className="mt-2 text-sm text-brand-ink">
                      Hint {i + 1}: {rd.hint}
                    </div>
                  ))}
                {round === 3 && <div className="mt-2 font-display text-3xl font-bold text-good-ink">{sc.value.toLocaleString()}</div>}
              </div>
            ) : (
              <div className="mb-5 flex items-center gap-3">
                {Array.from({ length: tokenCount }, (_, i) => {
                  const shown = round === 3 || i < (r?.revealed ?? 0);
                  return (
                    <div
                      key={i}
                      className={cn(
                        'grid h-20 w-20 place-items-center rounded-2xl border-2 transition-all',
                        sc.mode === 'dice' ? 'text-5xl' : 'font-display text-2xl font-bold',
                        shown ? 'border-brand bg-violet-500/10 text-ink' : 'border-dashed border-line-strong text-faint',
                        shown && sc.mode === 'cards' && /[♥♦]/.test(sc.tokens[i]) && 'text-rose-500',
                      )}
                    >
                      {shown ? sc.tokens[i] : '?'}
                    </div>
                  );
                })}
                <div className="ml-auto text-right">
                  <div className="text-xs font-semibold text-muted">{round === 3 ? 'Settlement' : `Round ${round + 1} of 3`}</div>
                  <div className="font-display text-3xl font-bold text-ink">{round === 3 ? sc.value : `fair ≈ ${fmt(fairNow ?? 0, 2)}`}</div>
                </div>
              </div>
            )}

            <div className="mb-5 flex items-start gap-3">
              <Mascot size={52} float={false} mood={round === 3 ? ((finalPnl ?? 0) > 0 ? 'cheer' : 'wow') : 'think'} />
              <SpeechBubble className="flex-1">{message}</SpeechBubble>
            </div>

            {round < 3 && r ? (
              <>
                <div className="grid gap-4 sm:grid-cols-2">
                  <NumberField label="Your bid (you buy at)" value={bid} onChange={setBid} step={sc.mode === 'fermi' ? 1 : 0.5} />
                  <NumberField label="Your ask (you sell at)" value={ask} onChange={setAsk} step={sc.mode === 'fermi' ? 1 : 0.5} />
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-3 text-sm">
                  <Badge tone={valid ? 'good' : 'bad'}>
                    {sc.mode === 'fermi'
                      ? `Width ${mid > 0 ? Math.round((width / mid) * 100) : 0}% / max ${Math.round(r.maxWidth * 100)}% of mid`
                      : `Width ${fmt(width, 1)} / max ${r.maxWidth}`}
                  </Badge>
                  <span className="text-muted">
                    Quote: <b className="text-ink">{bid.toLocaleString()} @ {ask.toLocaleString()}</b>
                  </span>
                  <Button variant="primary" className="ml-auto" onClick={quote} disabled={!valid}>
                    <Dices className="h-4 w-4" /> Send quote
                  </Button>
                </div>
              </>
            ) : (
              <div className="flex flex-wrap items-center gap-4 rounded-2xl border border-line bg-surface-2/50 p-4">
                <div className="min-w-0 flex-1">
                  <div className="text-sm text-muted">Final P&L ({sc.pnlUnit})</div>
                  <div className={cn('font-display text-4xl font-bold', (finalPnl ?? 0) >= 0 ? 'text-good-ink' : 'text-bad-ink')}>{signed(finalPnl ?? 0, sc.mode === 'fermi' ? 1 : 2)}</div>
                </div>
                <Button variant="secondary" onClick={() => setRound(-1)}>
                  Change mode
                </Button>
                <Button variant="primary" size="lg" onClick={newGame}>
                  <RotateCcw className="h-5 w-5" /> New game
                </Button>
              </div>
            )}
          </Card>

          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-2">
              <Stat label="Position" value={position > 0 ? `long ${position}` : position < 0 ? `short ${-position}` : 'flat'} />
              <Stat
                label={round === 3 ? 'P&L' : sc.mode === 'fermi' ? 'Trades' : 'P&L at fair'}
                value={round === 3 ? signed(finalPnl ?? 0, 1) : sc.mode === 'fermi' ? trades.length : signed(pnlAt(fairNow ?? 0), 1)}
                tone={round === 3 ? ((finalPnl ?? 0) >= 0 ? 'good' : 'bad') : undefined}
              />
            </div>
            <Card className="p-4">
              <div className="mb-2 text-sm font-semibold text-ink">Trade blotter</div>
              {trades.length === 0 ? (
                <div className="text-sm text-faint">No trades yet.</div>
              ) : (
                <div className="space-y-1.5 text-sm">
                  {trades.map((t, i) => (
                    <div key={i} className="flex items-center justify-between gap-2 rounded-lg bg-surface-2/60 px-2.5 py-1.5">
                      <span className="text-xs text-faint">R{t.round + 1}</span>
                      <span className={t.side === 'you buy' ? 'text-sky-600 dark:text-sky-300' : 'text-orange-600 dark:text-orange-300'}>{t.side}</span>
                      <span className="font-mono text-ink">
                        {t.size} @ {t.price.toLocaleString()}
                      </span>
                      <Badge tone={t.who === 'informed' ? 'bad' : 'good'}>{t.who}</Badge>
                    </div>
                  ))}
                </div>
              )}
            </Card>
            <Card className="p-4 text-sm text-muted">
              <div className="mb-1 flex items-center gap-1.5 font-semibold text-ink">
                <Info className="h-4 w-4" /> Strategy notes
              </div>
              {sc.mode === 'dice' && 'Fair value is the expected sum given what you know: revealed dice + 3.5 per hidden die.'}
              {sc.mode === 'cards' &&
                'Cards are dealt without replacement, so fair value uses the remaining deck: each hidden card is worth the average of the cards still in it (the full deck averages 7).'}
              {sc.mode === 'fermi' &&
                'Break the number into pieces you can estimate, quote wide when unsure, and tighten as hints arrive. P&L is reported as a percentage of the true value so all questions compare fairly.'}{' '}
              A tight market around fair value wins spread from random customers; informed flow is the cost of doing business. If you’re already long, skew your quotes down.
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
