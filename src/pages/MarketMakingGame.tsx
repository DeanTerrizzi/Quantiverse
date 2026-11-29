import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Dices, Info, Play, RotateCcw, Target } from 'lucide-react';
import { Mascot, SpeechBubble } from '@/components/Mascot';
import { Badge, Button, Card, NumberField, PageHeader, Stat } from '@/components/ui';
import { fmt, signed } from '@/lib/format';
import { celebrate, playSound } from '@/lib/fx';
import { Random } from '@/lib/random';
import { cn } from '@/lib/util';
import { useProgress } from '@/store/progress';

const ROUNDS = [
  { revealed: 0, maxWidth: 4 },
  { revealed: 1, maxWidth: 3 },
  { revealed: 2, maxWidth: 2 },
];
const FACES = ['⚀', '⚁', '⚂', '⚃', '⚄', '⚅'];

interface Trade {
  round: number;
  who: 'informed' | 'noise';
  side: 'you buy' | 'you sell';
  price: number;
  size: number;
}

export function MarketMakingGame() {
  const record = useProgress((s) => s.recordMarketMaking);
  const stats = useProgress((s) => s.marketMaking);
  const [dice, setDice] = useState<number[]>([]);
  const [round, setRound] = useState(-1); // -1 = intro, 0..2 play, 3 = settled
  const [bid, setBid] = useState(9);
  const [ask, setAsk] = useState(12);
  const [trades, setTrades] = useState<Trade[]>([]);
  const [message, setMessage] = useState<string>('');
  const [rng] = useState(() => new Random());

  const value = dice.reduce((a, b) => a + b, 0);
  const position = trades.reduce((p, t) => p + (t.side === 'you buy' ? t.size : -t.size), 0);
  const pnlAt = (v: number) => trades.reduce((s, t) => s + (t.side === 'you buy' ? v - t.price : t.price - v) * t.size, 0);
  const revealedSum = dice.slice(0, Math.max(0, round === 3 ? 3 : (ROUNDS[round]?.revealed ?? 0))).reduce((a, b) => a + b, 0);
  const fairNow = round >= 0 && round < 3 ? revealedSum + 3.5 * (3 - ROUNDS[round].revealed) : value;

  const newGame = () => {
    setDice([rng.dice(), rng.dice(), rng.dice()]);
    setRound(0);
    setBid(9);
    setAsk(12);
    setTrades([]);
    setMessage('Three dice have been rolled. The asset settles at their sum. Make me a market!');
  };

  const width = ask - bid;
  const r = ROUNDS[round];
  const valid = round >= 0 && round < 3 && ask > bid && width <= r.maxWidth + 1e-9;

  const quote = () => {
    if (!valid) return;
    const known = r.revealed + 1; // the informed trader sees one more die than you
    const informedFair = dice.slice(0, known).reduce((a, b) => a + b, 0) + 3.5 * (3 - known);
    const newTrades: Trade[] = [];
    const notes: string[] = [];
    if (informedFair > ask + 0.25) {
      newTrades.push({ round, who: 'informed', side: 'you sell', price: ask, size: 2 });
      notes.push(`An informed trader lifted your offer at ${ask} (they knew something: fair to them was ${fmt(informedFair, 1)}).`);
    } else if (informedFair < bid - 0.25) {
      newTrades.push({ round, who: 'informed', side: 'you buy', price: bid, size: 2 });
      notes.push(`An informed trader hit your bid at ${bid} (their fair value was ${fmt(informedFair, 1)}).`);
    } else notes.push('The informed trader saw no edge in your market and passed.');
    if (rng.next() < 0.7) {
      const buy = rng.next() < 0.5;
      newTrades.push({ round, who: 'noise', side: buy ? 'you sell' : 'you buy', price: buy ? ask : bid, size: 1 });
      notes.push(`A random customer ${buy ? 'bought from you at ' + ask : 'sold to you at ' + bid} — that’s spread income.`);
    }
    playSound(newTrades.some((t) => t.who === 'informed') ? 'wrong' : 'correct');
    const all = [...trades, ...newTrades];
    setTrades(all);
    const nextRound = round + 1;
    if (nextRound >= 3) {
      setRound(3);
      const v = dice.reduce((a, b) => a + b, 0);
      const final = all.reduce((s, t) => s + (t.side === 'you buy' ? v - t.price : t.price - v) * t.size, 0);
      record(final);
      if (final > 0) celebrate('small');
      setMessage(`${notes.join(' ')} All dice revealed: the sum is ${v}.`);
    } else {
      setRound(nextRound);
      const revealedDie = dice[ROUNDS[nextRound].revealed - 1];
      setMessage(`${notes.join(' ')} Die ${ROUNDS[nextRound].revealed} is revealed: ${revealedDie}. Max width is now ${ROUNDS[nextRound].maxWidth}.`);
      const nf = dice.slice(0, ROUNDS[nextRound].revealed).reduce((a, b) => a + b, 0) + 3.5 * (3 - ROUNDS[nextRound].revealed);
      setBid(Math.floor(nf - ROUNDS[nextRound].maxWidth / 2));
      setAsk(Math.floor(nf - ROUNDS[nextRound].maxWidth / 2) + ROUNDS[nextRound].maxWidth);
    }
  };

  const final = round === 3 ? pnlAt(value) : null;

  return (
    <div className="mx-auto max-w-5xl">
      <Link to="/interview" className="mb-5 inline-flex items-center gap-1.5 text-sm font-semibold text-muted hover:text-ink">
        <ArrowLeft className="h-4 w-4" /> Interview prep
      </Link>
      <PageHeader title="Market-Making Game" subtitle="Quote a bid and an ask on the sum of three dice. Informed traders see one more die than you do; random customers just pay the spread." icon={<Target className="h-7 w-7" />} right={<Badge tone="brand">{stats.games ? `${stats.wins}/${stats.games} profitable · total ${signed(stats.totalPnl, 1)}` : 'First game!'}</Badge>} />

      {round === -1 ? (
        <Card className="p-8">
          <div className="flex flex-wrap items-center gap-8">
            <Mascot size={130} mood="happy" />
            <div className="min-w-0 flex-1 space-y-3 text-ink-soft">
              <p>
                <b className="text-ink">How it works.</b> Three fair dice are rolled in secret. A contract settles at their sum (3 to 18). Over three rounds you quote a two-sided market — the price you’ll buy at (bid) and sell at (ask).
              </p>
              <ul className="list-disc space-y-1 pl-5 text-sm">
                <li>Round 1: you know nothing. Max width 4.</li>
                <li>Round 2: the first die is revealed. Max width 3.</li>
                <li>Round 3: two dice revealed. Max width 2.</li>
                <li>An informed trader always knows one more die than you and trades 2 lots if your quote is mispriced. A random customer trades 1 lot 70% of the time.</li>
              </ul>
              <p className="text-sm">Goal: end with positive P&L. Center your market on fair value — and think about who is trading with you.</p>
              <Button variant="primary" size="lg" onClick={newGame}>
                <Play className="h-5 w-5" /> Roll the dice
              </Button>
            </div>
          </div>
        </Card>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
          <Card className="p-6">
            <div className="mb-5 flex items-center gap-3">
              {dice.map((d, i) => {
                const shown = round === 3 || i < (ROUNDS[round]?.revealed ?? 0);
                return (
                  <div key={i} className={cn('grid h-20 w-20 place-items-center rounded-2xl border-2 text-5xl transition-all', shown ? 'border-brand bg-violet-500/10 text-ink' : 'border-dashed border-line-strong text-faint')}>
                    {shown ? FACES[d - 1] : '?'}
                  </div>
                );
              })}
              <div className="ml-auto text-right">
                <div className="text-xs font-semibold text-muted">{round === 3 ? 'Settlement' : `Round ${round + 1} of 3`}</div>
                <div className="font-display text-3xl font-bold text-ink">{round === 3 ? value : `fair ≈ ${fmt(fairNow, 1)}`}</div>
              </div>
            </div>

            <div className="mb-5 flex items-start gap-3">
              <Mascot size={52} float={false} mood={round === 3 ? ((final ?? 0) > 0 ? 'cheer' : 'wow') : 'think'} />
              <SpeechBubble className="flex-1">{message}</SpeechBubble>
            </div>

            {round < 3 ? (
              <>
                <div className="grid gap-4 sm:grid-cols-2">
                  <NumberField label="Your bid (you buy at)" value={bid} onChange={setBid} step={0.5} />
                  <NumberField label="Your ask (you sell at)" value={ask} onChange={setAsk} step={0.5} />
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-3 text-sm">
                  <Badge tone={valid ? 'good' : 'bad'}>
                    Width {fmt(width, 1)} / max {r.maxWidth}
                  </Badge>
                  <span className="text-muted">
                    Quote: <b className="text-ink">{bid} @ {ask}</b>
                  </span>
                  <Button variant="primary" className="ml-auto" onClick={quote} disabled={!valid}>
                    <Dices className="h-4 w-4" /> Send quote
                  </Button>
                </div>
              </>
            ) : (
              <div className="flex flex-wrap items-center gap-4 rounded-2xl border border-line bg-surface-2/50 p-4">
                <div className="min-w-0 flex-1">
                  <div className="text-sm text-muted">Final P&L</div>
                  <div className={cn('font-display text-4xl font-bold', (final ?? 0) >= 0 ? 'text-good-ink' : 'text-bad-ink')}>{signed(final ?? 0, 1)}</div>
                </div>
                <Button variant="primary" size="lg" onClick={newGame}>
                  <RotateCcw className="h-5 w-5" /> New game
                </Button>
              </div>
            )}
          </Card>

          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-2">
              <Stat label="Position" value={position > 0 ? `long ${position}` : position < 0 ? `short ${-position}` : 'flat'} />
              <Stat label={round === 3 ? 'P&L' : 'P&L at fair'} value={signed(round === 3 ? (final ?? 0) : pnlAt(fairNow), 1)} tone={(round === 3 ? (final ?? 0) : pnlAt(fairNow)) >= 0 ? 'good' : 'bad'} />
            </div>
            <Card className="p-4">
              <div className="mb-2 text-sm font-semibold text-ink">Trade blotter</div>
              {trades.length === 0 ? (
                <div className="text-sm text-faint">No trades yet.</div>
              ) : (
                <div className="space-y-1.5 text-sm">
                  {trades.map((t, i) => (
                    <div key={i} className="flex items-center justify-between rounded-lg bg-surface-2/60 px-2.5 py-1.5">
                      <span className="text-xs text-faint">R{t.round + 1}</span>
                      <span className={t.side === 'you buy' ? 'text-sky-600 dark:text-sky-300' : 'text-orange-600 dark:text-orange-300'}>{t.side}</span>
                      <span className="font-mono text-ink">
                        {t.size} @ {t.price}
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
              Fair value is the expected sum given what you know: revealed dice + 3.5 per hidden die. A tight market around fair value wins spread from random customers; informed flow is the cost of doing business. If you’re already long, skew your quotes down to attract sellers less and buyers more.
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
