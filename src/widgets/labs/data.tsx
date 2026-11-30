import { useMemo, useState } from 'react';
import { Bars, C, Dots, extent, Line, nearestIndex, Plot } from '@/components/charts';
import { Segmented, Slider, Stat } from '@/components/ui';
import { fmt, money } from '@/lib/format';
import { useSeed } from '@/lib/hooks';
import { normPdf } from '@/lib/quant';
import { Random } from '@/lib/random';
import { autocorrelation, excessKurtosis, histogram, mean, std } from '@/lib/stats';
import { ChartCard, LabFrame, Note, RerollButton, num, str, type WidgetProps } from '../common';

/* --------------------------------- Bars from ticks --------------------------------- */

type BarKind = 'time' | 'tick' | 'volume' | 'dollar';
const KINDS: BarKind[] = ['time', 'tick', 'volume', 'dollar'];
const KIND_LABEL: Record<BarKind, string> = { time: 'Time', tick: 'Tick', volume: 'Volume', dollar: 'Dollar' };

const DAYS = 24;
const MINUTES = 390; // a 6.5-hour equity session
const BUCKET = 30; // minutes per bucket in the "bars per half hour" chart

interface TickStream {
  t: Float64Array; // minutes since the first open (day * MINUTES + minute of day)
  price: Float64Array;
  size: Float64Array;
  n: number;
  newsDay: number; // index of the busiest news day, or -1
}

/**
 * One trade stream for DAYS sessions. Activity follows a U shape within the day, drifts up and down
 * persistently, varies from day to day, and some days have a burst of news. Each trade moves the log price by a normal amount whose
 * variance is proportional to its size, so information arrives with trading activity, not with time.
 */
export function simulateTicks(seed: number): TickStream {
  const rng = new Random(seed);
  const t: number[] = [];
  const price: number[] = [];
  const size: number[] = [];
  const perShareVar = 0.015 ** 2 / 1_000_000; // about 1.5% daily volatility at ~1M shares per day
  let logP = Math.log(100);
  let newsDay = -1;
  let bestBurst = 0;
  let mood = 0;
  for (let d = 0; d < DAYS; d++) {
    const dayActivity = Math.exp(rng.normal(-0.06, 0.35));
    const hasNews = rng.uniform() < 0.35;
    const newsAt = hasNews ? rng.int(60, MINUTES - 60) : -1;
    const newsBoost = hasNews ? 3 + rng.uniform() * 3 : 1;
    if (hasNews && newsBoost * dayActivity > bestBurst) {
      bestBurst = newsBoost * dayActivity;
      newsDay = d;
    }
    for (let m = 0; m < MINUTES; m++) {
      // Persistent, random swings in activity (a log-AR(1) intensity), on top of the U shape.
      mood = 0.95 * mood + 0.22 * rng.normal();
      let lambda = 9.5 * dayActivity * Math.exp(mood - 0.245) * (1 + 2.6 * Math.exp(-m / 22) + 1.9 * Math.exp(-(MINUTES - 1 - m) / 22));
      if (hasNews && m >= newsAt && m < newsAt + 20) lambda *= newsBoost * Math.exp(-(m - newsAt) / 12);
      const k = rng.poisson(lambda);
      for (let j = 0; j < k; j++) {
        const sz = Math.max(1, Math.round(Math.exp(rng.normal(4.6, 0.9)))); // median ~100 shares
        logP += rng.normal(0, Math.sqrt(perShareVar * sz));
        t.push(d * MINUTES + m + (j + 0.5) / k);
        price.push(Math.exp(logP));
        size.push(sz);
      }
    }
  }
  return { t: Float64Array.from(t), price: Float64Array.from(price), size: Float64Array.from(size), n: t.length, newsDay };
}

interface BarSet {
  closeIdx: number[]; // index of the trade that closes each bar
  returns: number[]; // log returns between consecutive bar closes
}

export function buildBars(ticks: TickStream, kind: BarKind, barsPerDay: number): BarSet {
  const { t, price, size, n } = ticks;
  const closeIdx: number[] = [];
  if (kind === 'time') {
    const dt = MINUTES / barsPerDay;
    let bucket = -1;
    for (let i = 0; i < n; i++) {
      const day = Math.floor(t[i] / MINUTES);
      const b = day * barsPerDay + Math.min(barsPerDay - 1, Math.floor((t[i] - day * MINUTES) / dt));
      if (b !== bucket && i > 0) closeIdx.push(i - 1);
      bucket = b;
    }
    if (n > 0) closeIdx.push(n - 1);
  } else {
    let total = 0;
    for (let i = 0; i < n; i++) total += kind === 'tick' ? 1 : kind === 'volume' ? size[i] : size[i] * price[i];
    const threshold = total / (DAYS * barsPerDay);
    let acc = 0;
    for (let i = 0; i < n; i++) {
      acc += kind === 'tick' ? 1 : kind === 'volume' ? size[i] : size[i] * price[i];
      if (acc >= threshold) {
        closeIdx.push(i);
        acc = 0;
      }
    }
  }
  const returns: number[] = [];
  for (let k = 1; k < closeIdx.length; k++) returns.push(Math.log(price[closeIdx[k]] / price[closeIdx[k - 1]]));
  return { closeIdx, returns };
}

export function barStats(returns: number[]) {
  const mu = mean(returns);
  const sd = std(returns) || 1;
  const z = returns.map((r) => (r - mu) / sd);
  const n = z.length;
  let s3 = 0;
  for (const v of z) s3 += v ** 3;
  const skew = s3 / Math.max(1, n);
  const kurt = excessKurtosis(z);
  const jb = (n / 6) * (skew * skew + (kurt * kurt) / 4);
  const sq = z.map((v) => v * v);
  return { z, kurt, jb, acfSq: autocorrelation(sq, 1) };
}

export function PriceBars(props: WidgetProps) {
  const [kind, setKind] = useState<BarKind>(str(props, 'kind', 'time'));
  const [barsPerDay, setBarsPerDay] = useState(num(props, 'barsPerDay', 50));
  const [seed, reroll] = useSeed();
  const ticks = useMemo(() => simulateTicks(seed), [seed]);
  const [dayPick, setDayPick] = useState<number | null>(null);
  const day = dayPick ?? (ticks.newsDay >= 0 ? ticks.newsDay : 0);

  const all = useMemo(() => {
    const out = {} as Record<BarKind, { bars: BarSet; stats: ReturnType<typeof barStats> }>;
    for (const k of KINDS) {
      const bars = buildBars(ticks, k, barsPerDay);
      out[k] = { bars, stats: barStats(bars.returns) };
    }
    return out;
  }, [ticks, barsPerDay]);
  const cur = all[kind];

  // One day of prices (thinned for drawing) with the bar closes marked.
  const dayView = useMemo(() => {
    const lo = day * MINUTES;
    const hi = lo + MINUTES;
    const xs: number[] = [];
    const ys: number[] = [];
    const step = Math.max(1, Math.floor(ticks.n / DAYS / 900));
    for (let i = 0; i < ticks.n; i++) {
      if (ticks.t[i] < lo || ticks.t[i] >= hi) continue;
      if (i % step === 0) {
        xs.push(ticks.t[i] - lo);
        ys.push(ticks.price[i]);
      }
    }
    const marks: [number, number][] = [];
    for (const i of cur.bars.closeIdx) if (ticks.t[i] >= lo && ticks.t[i] < hi) marks.push([ticks.t[i] - lo, ticks.price[i]]);
    return { xs, ys, marks };
  }, [ticks, day, cur]);

  // Average number of bars closing in each half hour of the session.
  const buckets = useMemo(() => {
    const counts = new Array<number>(MINUTES / BUCKET).fill(0);
    for (const i of cur.bars.closeIdx) {
      const minute = ticks.t[i] % MINUTES;
      counts[Math.min(counts.length - 1, Math.floor(minute / BUCKET))] += 1 / DAYS;
    }
    return counts;
  }, [ticks, cur]);

  const hist = histogram(cur.stats.z, 44, [-5.5, 5.5]);
  const xsPdf = Array.from({ length: 111 }, (_, i) => -5.5 + i * 0.1);
  const pdf = xsPdf.map(normPdf);
  const yMax = Math.max(0.45, ...hist.map((b) => b.density)) * 1.1;
  const clock = (m: number) => {
    const total = 9 * 60 + 30 + Math.round(m);
    return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
  };

  return (
    <LabFrame
      compact={props.compact}
      stats={
        <>
          <Stat label="Excess kurtosis" value={fmt(cur.stats.kurt, 2)} tone={Math.abs(cur.stats.kurt) < 0.5 ? 'good' : 'bad'} sub="0 for a normal distribution" />
          <Stat label="Jarque–Bera statistic" value={fmt(cur.stats.jb, 0)} sub={cur.stats.jb < 5.99 ? 'normality not rejected (5%)' : 'normality rejected (5%)'} />
          <Stat label="Volatility clustering" value={fmt(cur.stats.acfSq, 2)} sub="lag-1 autocorrelation of squared returns" />
          <Stat label="Bars" value={fmt(cur.bars.closeIdx.length / DAYS, 0)} sub={`per day, over ${DAYS} days`} />
        </>
      }
      controls={
        <>
          <Segmented size="sm" value={kind} onChange={setKind} options={KINDS.map((k) => ({ value: k, label: KIND_LABEL[k] }))} />
          <Slider label="Target bars per day" value={barsPerDay} min={10} max={200} step={5} onChange={setBarsPerDay} />
          <Slider label="Day shown" value={day + 1} min={1} max={DAYS} step={1} onChange={(v) => setDayPick(v - 1)} format={(v) => (v - 1 === ticks.newsDay ? `${v} (news)` : String(v))} />
          <div className="rounded-xl border border-line bg-surface p-3">
            <div className="mb-1.5 text-xs font-semibold text-muted">Excess kurtosis by bar type</div>
            <div className="grid grid-cols-4 gap-1 text-center text-xs tabular">
              {KINDS.map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setKind(k)}
                  className={`rounded-lg px-1 py-1.5 ${k === kind ? 'bg-brand/10 font-bold text-brand-ink' : 'text-muted hover:bg-surface-2'}`}
                >
                  <div>{KIND_LABEL[k]}</div>
                  <div className="font-semibold text-ink">{fmt(all[k].stats.kurt, 1)}</div>
                </button>
              ))}
            </div>
          </div>
          <Note>Every bar type sees the same {ticks.n.toLocaleString()} simulated trades. Only the sampling rule changes.</Note>
        </>
      }
      actions={<RerollButton onClick={reroll} label="New trades" />}
    >
      <ChartCard title={`Day ${day + 1}: trades, with ${KIND_LABEL[kind].toLowerCase()}-bar closes`}>
        <Plot
          height={props.compact ? 210 : 250}
          xDomain={[0, MINUTES]}
          yDomain={extent(dayView.ys, 0.08)}
          xTickValues={[0, 60, 120, 180, 240, 300, 360, 390]}
          xFormat={clock}
          yFormat={(v) => money(v, 2)}
          crosshair={(x) => {
            if (!dayView.xs.length) return null;
            const i = nearestIndex(dayView.xs, x);
            return { x: dayView.xs[i], title: clock(dayView.xs[i]), rows: [{ label: 'price', value: money(dayView.ys[i], 2), color: C.blue }] };
          }}
        >
          {(s) => (
            <>
              <Line s={s} xs={dayView.xs} ys={dayView.ys} color={C.blue} width={1.5} />
              <Dots s={s} points={dayView.marks} color={C.orange} r={3} />
            </>
          )}
        </Plot>
      </ChartCard>
      <div className="grid gap-4 lg:grid-cols-2">
        <ChartCard title="Bars closing in each half hour (average per day)">
          <Plot
            height={190}
            xDomain={[0, MINUTES]}
            yDomain={[0, Math.max(...buckets) * 1.15 || 1]}
            xTickValues={[0, 120, 240, 360]}
            xFormat={clock}
            crosshair={(x) => {
              const k = Math.min(buckets.length - 1, Math.max(0, Math.floor(x / BUCKET)));
              return { x: k * BUCKET + BUCKET / 2, title: `${clock(k * BUCKET)}–${clock((k + 1) * BUCKET)}`, rows: [{ label: 'bars', value: fmt(buckets[k], 1), color: C.violet }] };
            }}
          >
            {(s) => <Bars s={s} bars={buckets.map((c, k) => ({ x0: k * BUCKET, x1: (k + 1) * BUCKET, y: c }))} color={C.violet} />}
          </Plot>
        </ChartCard>
        <ChartCard title="Standardised bar returns vs. a normal curve">
          <Plot height={190} xDomain={[-5.5, 5.5]} yDomain={[0, yMax]} xTickValues={[-4, -2, 0, 2, 4]} legend={[{ label: 'bar returns', color: C.aqua }, { label: 'normal', color: C.orange }]}>
            {(s) => (
              <>
                <Bars s={s} bars={hist.map((b) => ({ x0: b.x0, x1: b.x1, y: b.density }))} color={C.aqua} opacity={0.75} gap={1} radius={2} />
                <Line s={s} xs={xsPdf} ys={pdf} color={C.orange} width={2} />
              </>
            )}
          </Plot>
        </ChartCard>
      </div>
      <Note>
        Time bars mix calm and busy stretches, so their returns are a blend of small and large variances: fat tails and volatility clustering. Tick, volume and dollar bars sample on a business clock,
        so each bar carries about the same amount of information and the returns come out close to normal.
      </Note>
    </LabFrame>
  );
}
