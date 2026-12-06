import { useMemo, useState } from 'react';
import { Band, Bars, C, Dots, extent, HLine, Line, nearestIndex, Plot } from '@/components/charts';
import { Badge, Button, NumberField, Segmented, Slider, Stat } from '@/components/ui';
import { fmt, money } from '@/lib/format';
import { useSeed } from '@/lib/hooks';
import { Random } from '@/lib/random';
import { histogram, mean, sharpe, std } from '@/lib/stats';
import { cn } from '@/lib/util';
import { ChartCard, LabFrame, LabStatus, Note, RerollButton, num, useLabStatus, type WidgetProps } from '../common';

/* ------------------------------- Pairs trading ------------------------------- */

export function PairsTrading(props: WidgetProps) {
  const [entry, setEntry] = useState(num(props, 'entry', 2));
  const [exit, setExit] = useState(0.5);
  const [theta, setTheta] = useState(num(props, 'theta', 8));
  const [cost, setCost] = useState(0.02);
  const [seed, reroll] = useSeed();
  const days = 750;

  const sim = useMemo(() => {
    const rng = new Random(seed);
    const dt = 1 / 252;
    const sigma = 0.35;
    const decay = Math.exp(-theta * dt);
    const sd = theta > 1e-6 ? sigma * Math.sqrt((1 - decay * decay) / (2 * theta)) : sigma * Math.sqrt(dt);
    const spread: number[] = [0];
    for (let t = 1; t < days; t++) spread.push(spread[t - 1] * decay + sd * rng.normal());
    const win = 60;
    const z: number[] = [];
    const pos: number[] = [];
    const pnl: number[] = [0];
    const trades: { t: number; s: number; kind: 'enter' | 'exit' }[] = [];
    let p = 0;
    for (let t = 0; t < days; t++) {
      if (t < win) {
        z.push(NaN);
        pos.push(0);
        if (t > 0) pnl.push(pnl[t - 1]);
        continue;
      }
      const slice = spread.slice(t - win, t);
      const m = mean(slice);
      const s = std(slice) || 1e-9;
      const zt = (spread[t] - m) / s;
      z.push(zt);
      const prev = p;
      if (p === 0 && zt > entry) p = -1;
      else if (p === 0 && zt < -entry) p = 1;
      else if (p === -1 && zt < exit) p = 0;
      else if (p === 1 && zt > -exit) p = 0;
      if (p !== prev) trades.push({ t, s: spread[t], kind: p === 0 ? 'exit' : 'enter' });
      pos.push(p);
      const change = prev * (spread[t] - spread[t - 1]) - cost * Math.abs(p - prev);
      pnl.push(pnl[t - 1] + change);
    }
    const daily = pnl.slice(win).map((v, i, arr) => (i ? v - arr[i - 1] : 0));
    return { spread, z, pos, pnl, trades, daily };
  }, [entry, exit, theta, cost, seed]);

  const xs = sim.spread.map((_, i) => i);
  const nTrades = sim.trades.filter((t) => t.kind === 'enter').length;

  return (
    <LabFrame
      compact={props.compact}
      stats={
        <>
          <Stat label="Round trips" value={nTrades} />
          <Stat label="Total P&L (spread units)" value={fmt(sim.pnl[sim.pnl.length - 1], 2)} tone={sim.pnl[sim.pnl.length - 1] >= 0 ? 'good' : 'bad'} />
          <Stat label="Annualized Sharpe" value={fmt(sharpe(sim.daily), 2)} />
          <Stat label="Half-life of spread" value={theta > 0 ? `${fmt((Math.log(2) / theta) * 252, 0)} days` : '∞'} />
        </>
      }
      controls={
        <>
          <Slider label="Entry threshold |z|" value={entry} min={0.5} max={3.5} step={0.1} onChange={setEntry} format={(v) => fmt(v, 1)} />
          <Slider label="Exit threshold |z|" value={exit} min={0} max={1.5} step={0.1} onChange={setExit} format={(v) => fmt(v, 1)} />
          <Slider label="Mean-reversion speed θ" value={theta} min={0} max={30} step={0.5} onChange={setTheta} format={(v) => fmt(v, 1)} />
          <Slider label="Cost per position change" value={cost} min={0} max={0.1} step={0.005} onChange={setCost} format={(v) => fmt(v, 3)} />
          <Note>The spread is log(A) − β·log(B) of two cointegrated stocks, simulated as an OU process. z is computed with a 60-day rolling mean and std — no look-ahead.</Note>
        </>
      }
      actions={<RerollButton onClick={reroll} />}
    >
      <ChartCard title="Spread and trades">
        <Plot height={props.compact ? 220 : 260} xDomain={[0, days]} yDomain={extent(sim.spread, 0.08)} xLabel="Trading day" legend={[{ label: 'Spread', color: C.blue }, { label: 'Entries', color: C.orange, kind: 'dot' }, { label: 'Exits', color: C.aqua, kind: 'dot' }]}>
          {(s) => (
            <>
              <HLine s={s} y={0} dashed={false} color="var(--chart-axis)" width={1} />
              <Line s={s} xs={xs} ys={sim.spread} color={C.blue} width={1.6} />
              <Dots s={s} points={sim.trades.filter((t) => t.kind === 'enter').map((t) => [t.t, t.s] as [number, number])} color={C.orange} />
              <Dots s={s} points={sim.trades.filter((t) => t.kind === 'exit').map((t) => [t.t, t.s] as [number, number])} color={C.aqua} />
            </>
          )}
        </Plot>
      </ChartCard>
      <ChartCard title="Cumulative P&L">
        <Plot
          height={170}
          xDomain={[0, days]}
          yDomain={extent(sim.pnl, 0.1, true)}
          crosshair={(x) => {
            const i = Math.round(Math.max(0, Math.min(days - 1, x)));
            return { x: i, title: `Day ${i}`, rows: [{ label: 'P&L', value: fmt(sim.pnl[i], 3), color: C.violet }, { label: 'position', value: sim.pos[i] === 0 ? 'flat' : sim.pos[i] > 0 ? 'long spread' : 'short spread' }] };
          }}
        >
          {(s) => (
            <>
              <HLine s={s} y={0} dashed={false} color="var(--chart-axis)" width={1} />
              <Line s={s} xs={xs} ys={sim.pnl} color={C.violet} />
            </>
          )}
        </Plot>
      </ChartCard>
    </LabFrame>
  );
}

/* -------------------------------- Order book -------------------------------- */

interface Order {
  id: number;
  qty: number;
  mine: boolean;
}
interface Book {
  bids: Map<number, Order[]>;
  asks: Map<number, Order[]>;
}
interface Fill {
  price: number;
  qty: number;
  side: 'buy' | 'sell';
  mine: boolean;
}

const TICK = 0.05;
const round = (p: number) => Math.round(p / TICK) * TICK;
const key = (p: number) => Math.round(p * 100) / 100;

function makeBook(rng: Random): Book {
  const bids = new Map<number, Order[]>();
  const asks = new Map<number, Order[]>();
  let id = 1;
  for (let i = 1; i <= 10; i++) {
    bids.set(key(100 - i * TICK), Array.from({ length: rng.int(1, 3) }, () => ({ id: id++, qty: rng.int(1, 6) * 100, mine: false })));
    asks.set(key(100 + (i - 0.0) * TICK), Array.from({ length: rng.int(1, 3) }, () => ({ id: id++, qty: rng.int(1, 6) * 100, mine: false })));
  }
  return { bids, asks };
}

function clone(b: Book): Book {
  return { bids: new Map([...b.bids].map(([k, v]) => [k, v.map((o) => ({ ...o }))])), asks: new Map([...b.asks].map(([k, v]) => [k, v.map((o) => ({ ...o }))])) };
}

function best(side: Map<number, Order[]>, highest: boolean): number | null {
  const prices = [...side.entries()].filter(([, os]) => os.some((o) => o.qty > 0)).map(([p]) => p);
  if (!prices.length) return null;
  return highest ? Math.max(...prices) : Math.min(...prices);
}

let orderIds = 10000;

/** Match an incoming order against the book (price-time priority). Returns fills; rests any remainder if limit. */
function submit(book: Book, side: 'buy' | 'sell', qty: number, limit: number | null, mine: boolean): Fill[] {
  const fills: Fill[] = [];
  const opp = side === 'buy' ? book.asks : book.bids;
  let left = qty;
  while (left > 0) {
    const px = best(opp, side === 'sell');
    if (px === null) break;
    if (limit !== null && (side === 'buy' ? px > limit + 1e-9 : px < limit - 1e-9)) break;
    const queue = opp.get(px)!;
    for (const o of queue) {
      if (left <= 0) break;
      const take = Math.min(o.qty, left);
      if (take <= 0) continue;
      o.qty -= take;
      left -= take;
      fills.push({ price: px, qty: take, side, mine });
    }
    opp.set(px, queue.filter((o) => o.qty > 0));
    if (!opp.get(px)!.length) opp.delete(px);
  }
  if (left > 0 && limit !== null) {
    const same = side === 'buy' ? book.bids : book.asks;
    const k = key(limit);
    same.set(k, [...(same.get(k) ?? []), { id: orderIds++, qty: left, mine }]);
  }
  return fills;
}

export function OrderBook(props: WidgetProps) {
  const [seed, reroll] = useSeed();
  const [book, setBook] = useState<Book>(() => makeBook(new Random(seed)));
  const [log, setLog] = useState<Fill[]>([]);
  const [qty, setQty] = useState(500);
  const [limitPx, setLimitPx] = useState(99.9);
  const [last, setLast] = useState<{ avg: number; mid: number; side: 'buy' | 'sell'; qty: number } | null>(null);
  const [rng] = useState(() => new Random(seed + 1));

  const bb = best(book.bids, true);
  const ba = best(book.asks, false);
  const mid = bb !== null && ba !== null ? (bb + ba) / 2 : (bb ?? ba ?? 100);

  const [status, say, clearStatus] = useLabStatus();

  const act = (fn: (b: Book) => Fill[], meta?: { side: 'buy' | 'sell'; qty: number }) => {
    const b = clone(book);
    const fills = fn(b);
    setBook(b);
    if (fills.length) setLog((l) => [...fills.slice().reverse(), ...l].slice(0, 40));
    if (meta && fills.length) {
      const filled = fills.reduce((s, f) => s + f.qty, 0);
      setLast({ avg: fills.reduce((s, f) => s + f.price * f.qty, 0) / filled, mid, side: meta.side, qty: filled });
    }
    return { fills, book: b };
  };

  /** Send one of your own orders and say what happened next to the buttons. */
  const place = (side: 'buy' | 'sell', limit: number | null) => {
    const { fills, book: after } = act((b) => submit(b, side, qty, limit, true), { side, qty });
    const filled = fills.reduce((s, f) => s + f.qty, 0);
    const avg = filled ? fills.reduce((s, f) => s + f.price * f.qty, 0) / filled : 0;
    const verb = side === 'buy' ? 'Bought' : 'Sold';
    const at = `at an average price of ${fmt(avg, 3)}`;
    if (limit === null) {
      if (!filled) say(`Nothing happened: there are no ${side === 'buy' ? 'sellers' : 'buyers'} left in the book. Press “Simulate other traders” or “Reset book”.`, 'warn');
      else if (filled < qty) say(`${verb} only ${filled.toLocaleString()} of ${qty.toLocaleString()} shares ${at}. The book ran out of ${side === 'buy' ? 'sellers' : 'buyers'}.`, 'warn');
      else say(`${verb} ${filled.toLocaleString()} shares ${at}. See the trade tape and “Your last fill”.`);
      return;
    }
    const rest = qty - filled;
    const shown = levels(side === 'buy' ? after.bids : after.asks, side === 'buy').some((l) => Math.abs(l.p - limit) < 1e-9);
    const where = shown ? 'It shows in the book, marked “you”.' : 'It is too far from the best price to appear in the 8 levels shown.';
    if (!filled) say(`Your limit ${side} of ${qty.toLocaleString()} shares at ${limit.toFixed(2)} is waiting in the book for someone to trade with it. ${where}`);
    else if (rest) say(`${verb} ${filled.toLocaleString()} shares straight away ${at}. The other ${rest.toLocaleString()} are waiting in the book at ${limit.toFixed(2)}.`);
    else say(`${verb} all ${filled.toLocaleString()} shares straight away ${at}: your limit price reached the best ${side === 'buy' ? 'ask' : 'bid'}, so the order traded at once.`);
  };

  const mineResting = (b: Book) => [...b.bids.values(), ...b.asks.values()].flat().filter((o) => o.mine).reduce((s, o) => s + o.qty, 0);

  const randomFlow = () => {
    const before = mineResting(book);
    const { fills, book: after } = act((b) => {
      const fills: Fill[] = [];
      for (let k = 0; k < 6; k++) {
        const side = rng.next() < 0.5 ? 'buy' : 'sell';
        const bestB = best(b.bids, true) ?? 99.95;
        const bestA = best(b.asks, false) ?? 100.05;
        if (rng.next() < 0.45) fills.push(...submit(b, side, rng.int(1, 4) * 100, null, false));
        else {
          const px = side === 'buy' ? round(bestB - rng.int(0, 3) * TICK) : round(bestA + rng.int(0, 3) * TICK);
          fills.push(...submit(b, side, rng.int(1, 5) * 100, px, false));
        }
      }
      return fills;
    });
    const traded = fills.reduce((s, f) => s + f.qty, 0);
    const yours = before - mineResting(after);
    say(
      `Other traders sent 6 orders: ${fills.length ? `${traded.toLocaleString()} shares traded` : 'none of them traded'}.` +
        (yours > 0 ? ` ${yours.toLocaleString()} of your waiting shares were filled.` : before > 0 ? ' Your waiting orders were not reached.' : ''),
    );
  };

  function levels(side: Map<number, Order[]>, desc: boolean) {
    return [...side.entries()]
      .map(([p, os]) => ({ p, total: os.reduce((s, o) => s + o.qty, 0), mine: os.filter((o) => o.mine).reduce((s, o) => s + o.qty, 0) }))
      .filter((l) => l.total > 0)
      .sort((a, b) => (desc ? b.p - a.p : a.p - b.p))
      .slice(0, 8);
  }
  const bidLv = levels(book.bids, true);
  const askLv = levels(book.asks, false).reverse();
  const maxQty = Math.max(1, ...bidLv.map((l) => l.total), ...askLv.map((l) => l.total));

  const Row = ({ l, side }: { l: { p: number; total: number; mine: number }; side: 'bid' | 'ask' }) => (
    <div className="relative grid grid-cols-[1fr_auto_auto] items-center gap-3 rounded-lg px-3 py-1 font-mono text-sm">
      <div className="absolute inset-y-0.5 right-0 rounded-md" style={{ width: `${(l.total / maxQty) * 100}%`, background: side === 'bid' ? 'color-mix(in oklab, var(--series-1) 22%, transparent)' : 'color-mix(in oklab, var(--series-2) 22%, transparent)' }} />
      <span className={cn('relative font-semibold', side === 'bid' ? 'text-sky-600 dark:text-sky-300' : 'text-orange-600 dark:text-orange-300')}>{l.p.toFixed(2)}</span>
      <span className="relative text-ink tabular">{l.total.toLocaleString()}</span>
      <span className="relative w-14 text-right text-xs">{l.mine ? <Badge tone="brand">you {l.mine}</Badge> : null}</span>
    </div>
  );

  return (
    <LabFrame
      compact={props.compact}
      stats={
        <>
          <Stat label="Best bid / ask" value={`${bb?.toFixed(2) ?? '—'} / ${ba?.toFixed(2) ?? '—'}`} />
          <Stat label="Spread" value={bb !== null && ba !== null ? `${fmt(ba - bb, 2)} (${fmt(((ba - bb) / mid) * 1e4, 1)} bps)` : '—'} />
          <Stat label="Mid price" value={fmt(mid, 3)} />
          <Stat label="Your last fill" value={last ? `${last.qty} @ ${fmt(last.avg, 3)}` : '—'} sub={last ? `slippage vs mid: ${fmt((last.side === 'buy' ? last.avg - last.mid : last.mid - last.avg) * 100, 1)}¢/sh` : undefined} />
        </>
      }
      controls={
        <>
          <NumberField label="Quantity (shares)" value={qty} onChange={(v) => setQty(Math.max(100, Math.round(v / 100) * 100))} step={100} min={100} />
          <div className="grid grid-cols-2 gap-2">
            <Button variant="primary" onClick={() => place('buy', null)}>
              Market buy
            </Button>
            <Button variant="secondary" onClick={() => place('sell', null)}>
              Market sell
            </Button>
          </div>
          <NumberField label="Limit price" value={limitPx} onChange={(v) => setLimitPx(round(v))} step={TICK} />
          <div className="grid grid-cols-2 gap-2">
            <Button variant="secondary" onClick={() => place('buy', limitPx)}>
              Limit buy
            </Button>
            <Button variant="secondary" onClick={() => place('sell', limitPx)}>
              Limit sell
            </Button>
          </div>
          <Button variant="outline" onClick={randomFlow}>
            Simulate other traders
          </Button>
          <LabStatus status={status} />
        </>
      }
      actions={
        <RerollButton
          onClick={() => {
            reroll();
            setBook(makeBook(new Random(Math.floor(Math.random() * 1e9))));
            setLog([]);
            setLast(null);
            clearStatus();
          }}
          label="Reset book"
        />
      }
    >
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_260px]">
        <ChartCard title="Limit order book (price · size)">
          <div className="space-y-0.5">
            {askLv.map((l) => (
              <Row key={`a${l.p}`} l={l} side="ask" />
            ))}
            <div className="my-1.5 flex items-center justify-center gap-2 border-y border-dashed border-line py-1.5 text-xs font-semibold text-muted">
              mid {fmt(mid, 3)} · spread {bb !== null && ba !== null ? fmt(ba - bb, 2) : '—'}
            </div>
            {bidLv.map((l) => (
              <Row key={`b${l.p}`} l={l} side="bid" />
            ))}
          </div>
        </ChartCard>
        <ChartCard title="Trade tape">
          <div className="max-h-[420px] space-y-1 overflow-auto text-xs">
            {log.length === 0 && <div className="text-faint">No trades yet. Send an order!</div>}
            {log.map((f, i) => (
              <div key={i} className="flex justify-between rounded-md px-2 py-1 font-mono odd:bg-surface-2/60">
                <span className={f.side === 'buy' ? 'text-sky-600 dark:text-sky-300' : 'text-orange-600 dark:text-orange-300'}>{f.side.toUpperCase()}</span>
                <span className="text-ink">{f.qty}</span>
                <span className="text-ink">@ {f.price.toFixed(2)}</span>
                <span className="w-8 text-right text-brand-ink">{f.mine ? 'you' : ''}</span>
              </div>
            ))}
          </div>
        </ChartCard>
      </div>
      <Note>Market orders take liquidity and pay the spread (plus slippage if they walk the book). Limit orders provide liquidity and wait in a queue — first come, first served at each price.</Note>
    </LabFrame>
  );
}

/* --------------------------- Avellaneda–Stoikov --------------------------- */

export function MarketMakingSim(props: WidgetProps) {
  const [gamma, setGamma] = useState(num(props, 'gamma', 0.1));
  const [sigma, setSigma] = useState(2);
  const [k, setK] = useState(1.5);
  const [seed, reroll] = useSeed();
  const A = 140;
  const T = 1;
  const dt = 0.005;
  const steps = Math.round(T / dt);

  const sim = useMemo(() => {
    const rng = new Random(seed);
    const runs = 250;
    const results = { inv: [] as number[], sym: [] as number[], invQ: [] as number[], symQ: [] as number[] };
    let sample: { t: number[]; mid: number[]; bid: number[]; ask: number[]; res: number[]; q: number[] } | null = null;
    for (let m = 0; m < runs; m++) {
      let S = 100;
      let q1 = 0;
      let cash1 = 0;
      let q2 = 0;
      let cash2 = 0;
      const track = m === 0 ? { t: [] as number[], mid: [] as number[], bid: [] as number[], ask: [] as number[], res: [] as number[], q: [] as number[] } : null;
      for (let i = 0; i < steps; i++) {
        const tau = T - i * dt;
        const resPx = S - q1 * gamma * sigma * sigma * tau;
        const spread = gamma * sigma * sigma * tau + (2 / gamma) * Math.log(1 + gamma / k);
        const bid1 = resPx - spread / 2;
        const ask1 = resPx + spread / 2;
        const bid2 = S - spread / 2;
        const ask2 = S + spread / 2;
        if (track) {
          track.t.push(i * dt);
          track.mid.push(S);
          track.bid.push(bid1);
          track.ask.push(ask1);
          track.res.push(resPx);
          track.q.push(q1);
        }
        const u1 = rng.next();
        const u2 = rng.next();
        if (u1 < A * Math.exp(-k * (S - bid1)) * dt) {
          q1++;
          cash1 -= bid1;
        }
        if (u2 < A * Math.exp(-k * (ask1 - S)) * dt) {
          q1--;
          cash1 += ask1;
        }
        if (u1 < A * Math.exp(-k * (S - bid2)) * dt) {
          q2++;
          cash2 -= bid2;
        }
        if (u2 < A * Math.exp(-k * (ask2 - S)) * dt) {
          q2--;
          cash2 += ask2;
        }
        S += rng.next() < 0.5 ? sigma * Math.sqrt(dt) : -sigma * Math.sqrt(dt);
      }
      results.inv.push(cash1 + q1 * S);
      results.sym.push(cash2 + q2 * S);
      results.invQ.push(q1);
      results.symQ.push(q2);
      if (track) sample = track;
    }
    return { ...results, sample: sample! };
  }, [gamma, sigma, k, seed, steps]);

  const lo = Math.min(...sim.inv, ...sim.sym);
  const hi = Math.max(...sim.inv, ...sim.sym);
  const b1 = histogram(sim.inv, 30, [lo, hi]);
  const b2 = histogram(sim.sym, 30, [lo, hi]);
  const absMean = (xs: number[]) => mean(xs.map(Math.abs));

  return (
    <LabFrame
      compact={props.compact}
      stats={
        <>
          <Stat label="Inventory strategy P&L" value={`${fmt(mean(sim.inv), 1)} ± ${fmt(std(sim.inv), 1)}`} tone="brand" sub="mean ± std" />
          <Stat label="Symmetric strategy P&L" value={`${fmt(mean(sim.sym), 1)} ± ${fmt(std(sim.sym), 1)}`} />
          <Stat label="Avg |final inventory|" value={`${fmt(absMean(sim.invQ), 1)} vs ${fmt(absMean(sim.symQ), 1)}`} sub="inventory vs symmetric" />
          <Stat label="Risk-adjusted (mean/std)" value={`${fmt(mean(sim.inv) / std(sim.inv), 1)} vs ${fmt(mean(sim.sym) / std(sim.sym), 1)}`} />
        </>
      }
      controls={
        <>
          <Slider label="Risk aversion γ" value={gamma} min={0.01} max={1} step={0.01} onChange={setGamma} format={(v) => fmt(v, 2)} />
          <Slider label="Volatility σ" value={sigma} min={0.5} max={5} step={0.1} onChange={setSigma} format={(v) => fmt(v, 1)} />
          <Slider label="Order-flow decay k" value={k} min={0.5} max={5} step={0.1} onChange={setK} format={(v) => fmt(v, 1)} />
          <Note>Reservation price r = s − qγσ²(T−t). Optimal total spread = γσ²(T−t) + (2/γ)ln(1 + γ/k). Fills arrive with intensity A·e^(−kδ). 250 simulated sessions (Avellaneda & Stoikov, 2008).</Note>
        </>
      }
      actions={<RerollButton onClick={reroll} />}
    >
      <ChartCard title="One session: mid price, reservation price and quotes">
        <Plot
          height={props.compact ? 230 : 270}
          xDomain={[0, T]}
          yDomain={extent([...sim.sample.bid, ...sim.sample.ask], 0.05)}
          xLabel="Time"
          legend={[
            { label: 'Mid price', color: 'var(--qv-ink)' },
            { label: 'Reservation price', color: C.violet, dashed: true },
            { label: 'Bid / ask quotes', color: C.blue, kind: 'box' },
          ]}
          crosshair={(x) => {
            const i = nearestIndex(sim.sample.t, x);
            return { x: sim.sample.t[i], title: `t = ${fmt(sim.sample.t[i], 3)}`, rows: [{ label: 'mid', value: fmt(sim.sample.mid[i], 2), color: 'var(--qv-ink)' }, { label: 'bid', value: fmt(sim.sample.bid[i], 2), color: C.blue }, { label: 'ask', value: fmt(sim.sample.ask[i], 2), color: C.blue }, { label: 'inventory', value: String(sim.sample.q[i]) }] };
          }}
        >
          {(s) => (
            <>
              <Band s={s} xs={sim.sample.t} lower={sim.sample.bid} upper={sim.sample.ask} color={C.blue} opacity={0.15} />
              <Line s={s} xs={sim.sample.t} ys={sim.sample.mid} color="var(--qv-ink)" width={1.6} />
              <Line s={s} xs={sim.sample.t} ys={sim.sample.res} color={C.violet} dashed />
            </>
          )}
        </Plot>
      </ChartCard>
      <div className="grid gap-4 lg:grid-cols-2">
        <ChartCard title="Inventory over the session">
          <Plot height={150} xDomain={[0, T]} yDomain={extent(sim.sample.q, 0.15, true)}>
            {(s) => (
              <>
                <HLine s={s} y={0} dashed={false} color="var(--chart-axis)" width={1} />
                <Line s={s} xs={sim.sample.t} ys={sim.sample.q} color={C.orange} />
              </>
            )}
          </Plot>
        </ChartCard>
        <ChartCard title="Final P&L across 250 sessions">
          <Plot height={150} xDomain={[lo, hi]} yDomain={[0, Math.max(...b1.map((b) => b.count), ...b2.map((b) => b.count)) * 1.1]} legend={[{ label: 'Inventory-aware', color: C.violet, kind: 'box' }, { label: 'Symmetric', color: C.orange, kind: 'box' }]}>
            {(s) => (
              <>
                <Bars s={s} bars={b2.map((b) => ({ x0: b.x0, x1: b.x1, y: b.count }))} color={C.orange} opacity={0.55} gap={1} />
                <Bars s={s} bars={b1.map((b) => ({ x0: b.x0, x1: b.x1, y: b.count }))} color={C.violet} opacity={0.75} gap={1} />
              </>
            )}
          </Plot>
        </ChartCard>
      </div>
    </LabFrame>
  );
}

/* ---------------------------- Almgren–Chriss ---------------------------- */

export function Execution(props: WidgetProps) {
  const [lambda, setLambda] = useState(num(props, 'lambda', 2e-6));
  const [sigmaDay, setSigmaDay] = useState(0.95);
  const [eta, setEta] = useState(2.5e-6);
  const [mode, setMode] = useState<'shares' | 'frontier'>('shares');
  const X = 1_000_000;
  const T = 5;
  const N = 50;
  const tau = T / N;

  const schedule = (lam: number) => {
    const kappa = lam > 0 ? Math.acosh(1 + (lam * sigmaDay * sigmaDay * tau * tau) / (2 * eta)) / tau : 0;
    const xs: number[] = [];
    for (let j = 0; j <= N; j++) {
      const t = j * tau;
      xs.push(kappa > 1e-12 ? (X * Math.sinh(kappa * (T - t))) / Math.sinh(kappa * T) : X * (1 - t / T));
    }
    const trades = xs.slice(1).map((x, j) => xs[j] - x);
    const expCost = (eta / tau) * trades.reduce((s, n) => s + n * n, 0);
    const variance = sigmaDay * sigmaDay * tau * xs.slice(1).reduce((s, x) => s + x * x, 0);
    return { xs, expCost, variance, kappa };
  };

  const cur = schedule(lambda);
  const twap = schedule(0);
  const aggressive = schedule(lambda * 20);
  const ts = Array.from({ length: N + 1 }, (_, j) => j * tau);
  const frontier = useMemo(() => {
    const pts: [number, number][] = [];
    for (let e = -9; e <= -3.5; e += 0.1) {
      const s = schedule(10 ** e);
      pts.push([Math.sqrt(s.variance) / 1000, s.expCost / 1000]);
    }
    return pts;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sigmaDay, eta]);

  return (
    <LabFrame
      compact={props.compact}
      stats={
        <>
          <Stat label="Expected impact cost" value={money(cur.expCost, 0)} sub={`TWAP ${money(twap.expCost, 0)}`} />
          <Stat label="Std. dev. of cost" value={money(Math.sqrt(cur.variance), 0)} sub={`TWAP ${money(Math.sqrt(twap.variance), 0)}`} />
          <Stat label="Urgency κ" value={fmt(cur.kappa, 3)} sub="per day" />
          <Stat label="Half sold after" value={`${fmt(ts[cur.xs.findIndex((x) => x <= X / 2)] ?? T, 2)} days`} />
        </>
      }
      controls={
        <>
          <Slider label="Risk aversion λ" value={Math.log10(lambda)} min={-9} max={-4} step={0.1} onChange={(v) => setLambda(10 ** v)} format={(v) => `10^${fmt(v, 1)}`} />
          <Slider label="Daily volatility ($/share)" value={sigmaDay} min={0.2} max={3} step={0.05} onChange={setSigmaDay} format={(v) => money(v)} />
          <Slider label="Temporary impact η" value={eta * 1e6} min={0.5} max={10} step={0.1} onChange={(v) => setEta(v * 1e-6)} format={(v) => `${fmt(v, 1)}e-6`} />
          <Segmented value={mode} onChange={setMode} options={[{ value: 'shares', label: 'Schedule' }, { value: 'frontier', label: 'Frontier' }]} />
          <Note>Selling 1,000,000 shares over 5 days in 50 slices. Temporary impact cost per slice is η·n²/τ; risk is the variance of the remaining position’s value.</Note>
        </>
      }
    >
      {mode === 'shares' ? (
        <ChartCard title="Shares still to sell">
          <Plot
            height={props.compact ? 250 : 320}
            xDomain={[0, T]}
            yDomain={[0, X * 1.02]}
            xLabel="Days"
            yFormat={(v) => `${Math.round(v / 1000)}K`}
            legend={[
              { label: 'Optimal (your λ)', color: C.blue },
              { label: 'TWAP (λ = 0)', color: 'var(--qv-faint)', dashed: true },
              { label: 'Very risk-averse (20λ)', color: C.orange },
            ]}
            crosshair={(x) => {
              const i = nearestIndex(ts, x);
              return { x: ts[i], title: `Day ${fmt(ts[i], 1)}`, rows: [{ label: 'optimal', value: `${Math.round(cur.xs[i]).toLocaleString()}`, color: C.blue }, { label: 'TWAP', value: `${Math.round(twap.xs[i]).toLocaleString()}` }, { label: 'risk-averse', value: `${Math.round(aggressive.xs[i]).toLocaleString()}`, color: C.orange }] };
            }}
          >
            {(s) => (
              <>
                <Line s={s} xs={ts} ys={twap.xs} color="var(--qv-faint)" dashed />
                <Line s={s} xs={ts} ys={aggressive.xs} color={C.orange} />
                <Line s={s} xs={ts} ys={cur.xs} color={C.blue} width={2.5} />
              </>
            )}
          </Plot>
        </ChartCard>
      ) : (
        <ChartCard title="Efficient frontier of execution strategies">
          <Plot height={props.compact ? 250 : 320} xDomain={extent(frontier.map((p) => p[0]), 0.05)} yDomain={extent(frontier.map((p) => p[1]), 0.05)} xLabel="Std. dev. of cost ($K)" yLabel="Expected cost ($K)">
            {(s) => (
              <>
                <Line s={s} points={frontier} color={C.violet} width={2.5} />
                <Dots s={s} points={[[Math.sqrt(cur.variance) / 1000, cur.expCost / 1000]]} color={C.blue} r={6} />
              </>
            )}
          </Plot>
        </ChartCard>
      )}
      <Note>Trading fast reduces exposure to price moves but pays more impact; trading slowly is cheap but risky. Each λ picks one point on the frontier — there is no free lunch.</Note>
    </LabFrame>
  );
}
