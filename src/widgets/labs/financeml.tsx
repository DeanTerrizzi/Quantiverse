import { useMemo, useState } from 'react';
import { Bars, C, Dots, extent, HLine, Line, nearestIndex, Plot, VLine } from '@/components/charts';
import { Segmented, Slider, Stat } from '@/components/ui';
import { fmt, pct } from '@/lib/format';
import { useSeed } from '@/lib/hooks';
import { invert } from '@/lib/mathx';
import { Random } from '@/lib/random';
import { correlation } from '@/lib/stats';
import { ChartCard, LabFrame, Note, RerollButton, num, type WidgetProps } from '../common';

/* ------------------------------ Fractional differentiation ------------------------------ */

/** FFD weights ω_k = −ω_{k−1}(d − k + 1)/k, stopping before |ω_k| < tau (capped at maxLen). */
export function ffdWeights(d: number, tau: number, maxLen = 5000): number[] {
  const w = [1];
  for (let k = 1; k < maxLen; k++) {
    const next = (-w[k - 1] * (d - k + 1)) / k;
    if (Math.abs(next) < tau) break;
    w.push(next);
  }
  return w;
}

/** Apply fixed-width-window fractional differencing; the output starts at index w.length − 1. */
export function fracDiff(xs: ArrayLike<number>, w: number[]): number[] {
  const out: number[] = [];
  for (let t = w.length - 1; t < xs.length; t++) {
    let s = 0;
    for (let k = 0; k < w.length; k++) s += w[k] * xs[t - k];
    out.push(s);
  }
  return out;
}

/** Augmented Dickey–Fuller t-statistic with a constant and `lags` lagged differences. */
export function adfStat(ys: ArrayLike<number>, lags = 1): number {
  const n = ys.length;
  const p = 2 + lags;
  if (n < p + 10) return NaN;
  const XtX = Array.from({ length: p }, () => new Array<number>(p).fill(0));
  const Xty = new Array<number>(p).fill(0);
  const rows: number[][] = [];
  const target: number[] = [];
  for (let t = lags + 1; t < n; t++) {
    const row = [1, ys[t - 1]];
    for (let j = 1; j <= lags; j++) row.push(ys[t - j] - ys[t - j - 1]);
    const dy = ys[t] - ys[t - 1];
    rows.push(row);
    target.push(dy);
    for (let a = 0; a < p; a++) {
      Xty[a] += row[a] * dy;
      for (let b = 0; b < p; b++) XtX[a][b] += row[a] * row[b];
    }
  }
  const inv = invert(XtX);
  if (!inv) return NaN;
  const beta = inv.map((r) => r.reduce((s, v, j) => s + v * Xty[j], 0));
  let rss = 0;
  for (let i = 0; i < rows.length; i++) {
    let fit = 0;
    for (let a = 0; a < p; a++) fit += rows[i][a] * beta[a];
    rss += (target[i] - fit) ** 2;
  }
  const s2 = rss / (rows.length - p);
  return beta[1] / Math.sqrt(s2 * inv[1][1]);
}

/** A log-price path: a random walk plus a slowly mean-reverting component (the "memory" FFD keeps). */
export function simulateLogPrice(seed: number, n = 2000): number[] {
  const rng = new Random(seed);
  const out: number[] = [];
  let walk = Math.log(100);
  let cycle = 0;
  for (let t = 0; t < n; t++) {
    walk += rng.normal(0.0002, 0.006);
    cycle = 0.985 * cycle + rng.normal(0, 0.008);
    out.push(walk + cycle);
  }
  return out;
}

const ADF_CRIT_5 = -2.86;
const D_GRID = Array.from({ length: 21 }, (_, i) => i / 20);

export function FracDiffLab(props: WidgetProps) {
  const [d, setD] = useState(num(props, 'd', 0.4));
  const [tau, setTau] = useState<number>(1e-3);
  const [seed, reroll] = useSeed();
  const logP = useMemo(() => simulateLogPrice(seed), [seed]);

  const sweep = useMemo(
    () =>
      D_GRID.map((dd) => {
        const w = ffdWeights(dd, tau, logP.length - 60);
        const y = fracDiff(logP, w);
        const orig = logP.slice(w.length - 1);
        return { d: dd, adf: adfStat(y, 1), corr: y.length > 10 ? correlation(orig, y) : NaN, width: w.length };
      }),
    [logP, tau],
  );
  const dStar = sweep.find((s) => s.adf < ADF_CRIT_5)?.d;

  const cur = useMemo(() => {
    const w = ffdWeights(d, tau, logP.length - 60);
    const y = fracDiff(logP, w);
    const start = w.length - 1;
    const orig = logP.slice(start);
    return { w, y, start, adf: adfStat(y, 1), corr: correlation(orig, y) };
  }, [logP, d, tau]);

  const tAll = logP.map((_, i) => i);
  const tY = cur.y.map((_, i) => i + cur.start);
  const shownW = cur.w.slice(0, 40);
  const stationary = cur.adf < ADF_CRIT_5;

  return (
    <LabFrame
      compact={props.compact}
      stats={
        <>
          <Stat label="ADF statistic" value={fmt(cur.adf, 2)} tone={stationary ? 'good' : 'bad'} sub={stationary ? 'stationary (5% test)' : `non-stationary (needs < ${ADF_CRIT_5})`} />
          <Stat label="Memory kept" value={fmt(cur.corr, 3)} sub="correlation with log price" tone="brand" />
          <Stat label="Smallest stationary d" value={dStar === undefined ? '> 1' : fmt(dStar, 2)} sub="first d on the grid passing ADF" />
          <Stat label="Window" value={`${cur.w.length} weights`} sub={`${cur.start} observations lost`} />
        </>
      }
      controls={
        <>
          <Slider label="Differencing order d" value={d} min={0} max={1} step={0.05} onChange={setD} format={(v) => fmt(v, 2)} />
          <div className="space-y-1.5">
            <div className="text-sm font-medium text-ink">Weight threshold τ</div>
            <Segmented value={tau} onChange={setTau} options={[{ value: 1e-2, label: '10⁻²' }, { value: 1e-3, label: '10⁻³' }, { value: 1e-4, label: '10⁻⁴' }]} />
          </div>
          <Note>d = 0 is the log price (all memory, not stationary). d = 1 is returns (stationary, almost no memory). Look for the smallest d that passes the test.</Note>
        </>
      }
      actions={<RerollButton onClick={reroll} label="New price path" />}
    >
      <div className="grid gap-4 lg:grid-cols-2">
        <ChartCard title="Log price (d = 0)">
          <Plot height={props.compact ? 160 : 190} xDomain={[0, logP.length]} yDomain={extent(logP, 0.06)} xLabel="Day" yFormat={(v) => fmt(v, 2)}>
            {(s) => <Line s={s} xs={tAll} ys={logP} color={C.blue} width={1.5} />}
          </Plot>
        </ChartCard>
        <ChartCard title={`Fractionally differenced, d = ${fmt(d, 2)}`}>
          <Plot height={props.compact ? 160 : 190} xDomain={[0, logP.length]} yDomain={extent(cur.y, 0.06)} xLabel="Day" yFormat={(v) => fmt(v, 3)}>
            {(s) => <Line s={s} xs={tY} ys={cur.y} color={stationary ? C.aqua : C.orange} width={1.5} />}
          </Plot>
        </ChartCard>
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <ChartCard title="ADF statistic vs. d">
          <Plot
            height={190}
            xDomain={[0, 1]}
            yDomain={extent([...sweep.map((s) => s.adf).filter(Number.isFinite), ADF_CRIT_5], 0.08)}
            xLabel="d"
            xFormat={(v) => fmt(v, 1)}
            crosshair={(x) => {
              const i = nearestIndex(D_GRID, x);
              return { x: D_GRID[i], title: `d = ${fmt(D_GRID[i], 2)}`, rows: [{ label: 'ADF', value: fmt(sweep[i].adf, 2), color: C.violet }, { label: 'memory', value: fmt(sweep[i].corr, 3), color: C.aqua }] };
            }}
          >
            {(s) => (
              <>
                <HLine s={s} y={ADF_CRIT_5} label="5% critical value" />
                <Line s={s} xs={D_GRID} ys={sweep.map((x) => x.adf)} color={C.violet} width={2} />
                {dStar !== undefined && <VLine s={s} x={dStar} label="d*" />}
                <Dots s={s} points={[[d, cur.adf]]} color={C.orange} r={5} />
              </>
            )}
          </Plot>
        </ChartCard>
        <ChartCard title="Memory kept: correlation with the log price">
          <Plot height={190} xDomain={[0, 1]} yDomain={[Math.min(0, ...sweep.map((s) => s.corr).filter(Number.isFinite)), 1.02]} xLabel="d" xFormat={(v) => fmt(v, 1)} yFormat={(v) => fmt(v, 1)}>
            {(s) => (
              <>
                <Line s={s} xs={D_GRID} ys={sweep.map((x) => x.corr)} color={C.aqua} width={2} />
                {dStar !== undefined && <VLine s={s} x={dStar} label="d*" />}
                <Dots s={s} points={[[d, cur.corr]]} color={C.orange} r={5} />
              </>
            )}
          </Plot>
        </ChartCard>
      </div>
      <ChartCard title={`The first ${shownW.length} weights ω_k`}>
        <Plot height={150} xDomain={[-0.5, shownW.length - 0.5]} yDomain={[Math.min(-1.05, ...shownW), 1.05]} xLabel="lag k" xFormat={(v) => String(Math.round(v))}>
          {(s) => (
            <>
              <HLine s={s} y={0} dashed={false} />
              <Bars s={s} bars={shownW.map((w, k) => ({ x0: k - 0.35, x1: k + 0.35, y: w }))} color={(b) => (b.y >= 0 ? C.blue : C.orange)} gap={0} radius={2} />
            </>
          )}
        </Plot>
      </ChartCard>
    </LabFrame>
  );
}

/* ------------------------------ Cross-validation leakage ------------------------------ */

const FEATURE_WINDOWS = [50, 100, 200];

interface CvData {
  x: Float64Array[]; // one array per feature
  y: Int8Array;
  start: Int32Array; // first bar of the label window
  end: Int32Array; // last bar of the label window (when the label becomes known)
  n: number;
}

/**
 * Features are smooth trend indicators (sums of the past 50, 100 and 200 returns) and the label is the
 * sign of the next h returns of a random walk, so true predictability is zero.
 */
export function makeCvData(seed: number, h: number, n = 3000): CvData {
  const rng = new Random(seed);
  const W = Math.max(...FEATURE_WINDOWS);
  const cum = new Float64Array(n + W + h + 2);
  for (let t = 1; t < cum.length; t++) cum[t] = cum[t - 1] + rng.normal();
  const x = FEATURE_WINDOWS.map(() => new Float64Array(n));
  const y = new Int8Array(n);
  const start = new Int32Array(n);
  const end = new Int32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i + W; // decision time: returns 1..t are known
    FEATURE_WINDOWS.forEach((w, j) => (x[j][i] = (cum[t] - cum[t - w]) / Math.sqrt(w)));
    y[i] = cum[t + h] - cum[t] >= 0 ? 1 : -1;
    start[i] = t + 1;
    end[i] = t + h;
  }
  return { x, y, start, end, n };
}

function knnAccuracy(data: CvData, train: number[], test: number[], k = 7): number {
  let correct = 0;
  const nf = data.x.length;
  const bestD = new Float64Array(k);
  const bestY = new Int8Array(k);
  for (const i of test) {
    let filled = 0;
    for (const j of train) {
      let dist = 0;
      for (let f = 0; f < nf; f++) {
        const a = data.x[f][i] - data.x[f][j];
        dist += a * a;
      }
      if (filled < k || dist < bestD[filled - 1]) {
        // insert into the sorted list of the k nearest so far
        let pos = filled < k ? filled++ : k - 1;
        while (pos > 0 && bestD[pos - 1] > dist) {
          bestD[pos] = bestD[pos - 1];
          bestY[pos] = bestY[pos - 1];
          pos--;
        }
        bestD[pos] = dist;
        bestY[pos] = data.y[j];
      }
    }
    let vote = 0;
    for (let m = 0; m < filled; m++) vote += bestY[m];
    if ((vote >= 0 ? 1 : -1) === data.y[i]) correct++;
  }
  return test.length ? correct / test.length : NaN;
}

export type CvScheme = 'shuffled' | 'contiguous' | 'purged';

/** Fold assignment plus, for the purged scheme, which samples are dropped from training. */
export function cvSplits(data: CvData, folds: number, scheme: CvScheme, embargo: number, seed: number) {
  const idx = Array.from({ length: data.n }, (_, i) => i);
  if (scheme === 'shuffled') shuffle(idx, new Random(seed + 99));
  const size = Math.ceil(data.n / folds);
  const out: { train: number[]; test: number[]; purged: number[]; embargoed: number[] }[] = [];
  for (let f = 0; f < folds; f++) {
    const test = idx.slice(f * size, (f + 1) * size);
    const inTest = new Uint8Array(data.n);
    for (const i of test) inTest[i] = 1;
    const train: number[] = [];
    const purged: number[] = [];
    const embargoed: number[] = [];
    if (scheme !== 'purged') {
      for (let i = 0; i < data.n; i++) if (!inTest[i]) train.push(i);
    } else {
      // The test fold is contiguous: its labels span [lo, hi]. Purge training labels that overlap that
      // span; the embargo also drops labels starting within `embargo` bars after it.
      let lo = Infinity;
      let hi = -Infinity;
      for (const i of test) {
        lo = Math.min(lo, data.start[i]);
        hi = Math.max(hi, data.end[i]);
      }
      for (let i = 0; i < data.n; i++) {
        if (inTest[i]) continue;
        if (data.start[i] <= hi && data.end[i] >= lo) purged.push(i);
        else if (data.start[i] > hi && data.start[i] <= hi + embargo) embargoed.push(i);
        else train.push(i);
      }
    }
    out.push({ train, test, purged, embargoed });
  }
  return out;
}

function shuffle(a: number[], rng: Random) {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng.uniform() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function cvAccuracy(data: CvData, folds: number, scheme: CvScheme, embargo: number, seed: number): number {
  let correct = 0;
  let total = 0;
  for (const s of cvSplits(data, folds, scheme, embargo, seed)) {
    const acc = knnAccuracy(data, s.train, s.test);
    correct += acc * s.test.length;
    total += s.test.length;
  }
  return correct / total;
}

const SCHEMES: { id: CvScheme; label: string; color: string }[] = [
  { id: 'shuffled', label: 'Shuffled k-fold', color: C.orange },
  { id: 'contiguous', label: 'Contiguous k-fold', color: C.violet },
  { id: 'purged', label: 'Purged + embargo', color: C.aqua },
];

export function CvLeakage(props: WidgetProps) {
  const [h, setH] = useState(num(props, 'h', 20));
  const [folds, setFolds] = useState(5);
  const [seed, reroll] = useSeed();
  const data = useMemo(() => makeCvData(seed, h), [seed, h]);
  const embargo = Math.round(0.01 * data.n);
  const acc = useMemo(() => SCHEMES.map((s) => cvAccuracy(data, folds, s.id, embargo, seed)), [data, folds, embargo, seed]);
  const shownFold = Math.min(1, folds - 1);
  const timeline = useMemo(() => cvSplits(data, folds, 'purged', embargo, seed)[shownFold], [data, folds, embargo, seed, shownFold]);

  const role = new Array<number>(data.n).fill(0); // 0 train, 1 test, 2 purged, 3 embargo
  for (const i of timeline.test) role[i] = 1;
  for (const i of timeline.purged) role[i] = 2;
  for (const i of timeline.embargoed) role[i] = 3;
  const segments: { x0: number; x1: number; role: number }[] = [];
  for (let i = 0; i < data.n; i++) {
    const last = segments[segments.length - 1];
    if (last && last.role === role[i]) last.x1 = i + 1;
    else segments.push({ x0: i, x1: i + 1, role: role[i] });
  }
  const ROLE_COLOR = [C.blue, C.violet, C.orange, 'var(--qv-faint)'];
  const ROLE_LABEL = ['train', 'test', 'purged', 'embargo'];

  return (
    <LabFrame
      compact={props.compact}
      stats={
        <>
          {SCHEMES.map((s, i) => (
            <Stat key={s.id} label={s.label} value={pct(acc[i], 1)} tone={i === 0 ? 'bad' : i === 2 ? 'good' : undefined} sub="cross-validated accuracy" />
          ))}
          <Stat label="True accuracy" value="50.0%" sub="labels are unpredictable" />
        </>
      }
      controls={
        <>
          <Slider label="Label horizon h (bars)" value={h} min={1} max={60} step={1} onChange={setH} />
          <Slider label="Folds" value={folds} min={3} max={10} step={1} onChange={setFolds} />
          <Note>
            Features are smooth trend indicators (sums of the last 50, 100 and 200 returns) and labels are the sign of the next h returns of a random walk, so no model can beat 50%. A
            7-nearest-neighbour classifier still “finds” skill when overlapping samples leak across folds.
          </Note>
        </>
      }
      actions={<RerollButton onClick={reroll} label="New data" />}
    >
      <ChartCard title="Cross-validated accuracy by scheme">
        <Plot height={props.compact ? 200 : 230} xDomain={[0, 3]} yDomain={[0.3, Math.max(0.8, ...acc) + 0.05]} xTickValues={[0.5, 1.5, 2.5]} xFormat={(v) => SCHEMES[Math.min(2, Math.floor(v))].label} yFormat={(v) => pct(v, 0)}>
          {(s) => (
            <>
              <Bars s={s} bars={acc.map((a, i) => ({ x0: i + 0.15, x1: i + 0.85, y: a }))} color={(_, i) => SCHEMES[i].color} base={0.3} />
              <HLine s={s} y={0.5} label="true skill: 50%" />
            </>
          )}
        </Plot>
      </ChartCard>
      <ChartCard title={`Purged scheme, fold ${shownFold + 1}: which samples train`}>
        <Plot height={90} xDomain={[0, data.n]} yDomain={[0, 1]} yTicks={1} yFormat={() => ''} xLabel="Sample (time order)" xFormat={(v) => String(Math.round(v))} legend={ROLE_LABEL.map((label, i) => ({ label, color: ROLE_COLOR[i] }))}>
          {(s) => <Bars s={s} bars={segments.map((g) => ({ x0: g.x0, x1: g.x1, y: 1 }))} color={(_, i) => ROLE_COLOR[segments[i].role]} gap={0} radius={0} />}
        </Plot>
      </ChartCard>
      <Note>
        Shuffling puts each test sample's neighbours in time into the training set. Their features are almost identical and their labels share most of the same future returns, so the classifier simply
        looks up the answer. Purging drops training samples whose label windows overlap the test fold's, and a 1% embargo also drops a few just after it, as a guard against serial correlation.
      </Note>
    </LabFrame>
  );
}
