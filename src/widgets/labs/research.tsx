import { useMemo, useState } from 'react';
import { Bars, C, Dots, extent, Line, Plot, VLine } from '@/components/charts';
import { Slider, Stat } from '@/components/ui';
import { fmt } from '@/lib/format';
import { useSeed } from '@/lib/hooks';
import { legendre, solveSPD } from '@/lib/mathx';
import { normInv } from '@/lib/quant';
import { Random } from '@/lib/random';
import { histogram } from '@/lib/stats';
import { ChartCard, LabFrame, Note, RerollButton, num, type WidgetProps } from '../common';

const EULER_GAMMA = 0.5772156649;

/** Expected maximum of N standard normals (Bailey & López de Prado approximation). */
export function expectedMaxZ(N: number): number {
  if (N <= 1) return 0;
  return (1 - EULER_GAMMA) * normInv(1 - 1 / N) + EULER_GAMMA * normInv(1 - 1 / (N * Math.E));
}

export function Overfitting(props: WidgetProps) {
  const [trials, setTrials] = useState(num(props, 'trials', 200));
  const [isYears, setIsYears] = useState(3);
  const [oosYears, setOosYears] = useState(2);
  const [seed, reroll] = useSeed();
  const dailySd = 0.01;

  const res = useMemo(() => {
    const isDays = Math.round(isYears * 252);
    const oosDays = Math.round(oosYears * 252);
    const sharpes: number[] = [];
    let bestIdx = 0;
    for (let i = 0; i < trials; i++) {
      const rng = new Random(seed * 7919 + i);
      let s = 0;
      let s2 = 0;
      for (let d = 0; d < isDays; d++) {
        const r = rng.normal(0, dailySd);
        s += r;
        s2 += r * r;
      }
      const m = s / isDays;
      const sd = Math.sqrt(s2 / isDays - m * m);
      const sr = (m / sd) * Math.sqrt(252);
      sharpes.push(sr);
      if (sr > sharpes[bestIdx]) bestIdx = i;
    }
    // regenerate the winner's in-sample path and continue out of sample
    const rng = new Random(seed * 7919 + bestIdx);
    const equity: number[] = [1];
    for (let d = 0; d < isDays; d++) equity.push(equity[equity.length - 1] * (1 + rng.normal(0, dailySd)));
    let s = 0;
    let s2 = 0;
    const oosRng = new Random(seed * 31 + 17);
    for (let d = 0; d < oosDays; d++) {
      const r = oosRng.normal(0, dailySd);
      s += r;
      s2 += r * r;
      equity.push(equity[equity.length - 1] * (1 + r));
    }
    const m = s / oosDays;
    const oosSharpe = (m / Math.sqrt(s2 / oosDays - m * m)) * Math.sqrt(252);
    return { sharpes, best: sharpes[bestIdx], equity, isDays, oosSharpe };
  }, [trials, isYears, oosYears, seed]);

  const theory = expectedMaxZ(trials) / Math.sqrt(isYears);
  const bins = histogram(res.sharpes, 30);
  const xs = res.equity.map((_, i) => i / 252);
  const curve: [number, number][] = [];
  for (let n = 1; n <= 1000; n = Math.ceil(n * 1.15)) curve.push([n, expectedMaxZ(n) / Math.sqrt(isYears)]);

  return (
    <LabFrame
      compact={props.compact}
      stats={
        <>
          <Stat label="Best in-sample Sharpe" value={fmt(res.best, 2)} tone="brand" sub={`out of ${trials} zero-skill strategies`} />
          <Stat label="Its out-of-sample Sharpe" value={fmt(res.oosSharpe, 2)} tone={res.oosSharpe < 0 ? 'bad' : undefined} />
          <Stat label="Expected max Sharpe (theory)" value={fmt(theory, 2)} sub="≈ E[max Z]/√years" />
          <Stat label="True Sharpe of every strategy" value="0.00" />
        </>
      }
      controls={
        <>
          <Slider label="Strategies tried" value={trials} min={1} max={1000} step={1} onChange={setTrials} />
          <Slider label="In-sample years" value={isYears} min={0.5} max={10} step={0.5} onChange={setIsYears} format={(v) => `${v}y`} />
          <Slider label="Out-of-sample years" value={oosYears} min={0.5} max={5} step={0.5} onChange={setOosYears} format={(v) => `${v}y`} />
          <Note>Every “strategy” is pure noise with a true Sharpe of zero. Trying many and keeping the best manufactures an impressive backtest anyway.</Note>
        </>
      }
      actions={<RerollButton onClick={reroll} />}
    >
      <ChartCard title="The winner: in-sample backtest, then live trading">
        <Plot height={props.compact ? 230 : 280} xDomain={[0, xs[xs.length - 1]]} yDomain={extent(res.equity, 0.05)} xLabel="Years" yFormat={(v) => `×${fmt(v, 2)}`}>
          {(s) => (
            <>
              <Line s={s} xs={xs.slice(0, res.isDays + 1)} ys={res.equity.slice(0, res.isDays + 1)} color={C.blue} width={2} />
              <Line s={s} xs={xs.slice(res.isDays)} ys={res.equity.slice(res.isDays)} color={C.orange} width={2} />
              <VLine s={s} x={isYears} label="goes live" />
            </>
          )}
        </Plot>
      </ChartCard>
      <div className="grid gap-4 lg:grid-cols-2">
        <ChartCard title="In-sample Sharpe of all trials">
          <Plot height={170} xDomain={[bins[0]?.x0 ?? -2, Math.max(bins[bins.length - 1]?.x1 ?? 2, res.best + 0.1)]} yDomain={[0, Math.max(...bins.map((b) => b.count)) * 1.15]}>
            {(s) => (
              <>
                <Bars s={s} bars={bins.map((b) => ({ x0: b.x0, x1: b.x1, y: b.count }))} color={C.blue} opacity={0.8} gap={1} />
                <VLine s={s} x={res.best} label="best" />
              </>
            )}
          </Plot>
        </ChartCard>
        <ChartCard title="Expected best Sharpe vs. number of trials">
          <Plot height={170} xDomain={[1, 1000]} yDomain={[0, Math.max(...curve.map((c) => c[1])) * 1.1]} xFormat={(v) => String(Math.round(v))}>
            {(s) => (
              <>
                <Line s={s} points={curve} color={C.violet} width={2.5} />
                <Dots s={s} points={[[trials, theory]]} color={C.orange} r={5} />
              </>
            )}
          </Plot>
        </ChartCard>
      </div>
    </LabFrame>
  );
}

/* ------------------------------- Bias–variance ------------------------------- */

export function BiasVariance(props: WidgetProps) {
  const [degree, setDegree] = useState(num(props, 'degree', 3));
  const [n, setN] = useState(30);
  const [noise, setNoise] = useState(0.3);
  const [seed, reroll] = useSeed();
  const truth = (x: number) => Math.sin(2 * Math.PI * x);

  const res = useMemo(() => {
    const rng = new Random(seed);
    const train = Array.from({ length: n }, () => {
      const x = rng.next();
      return [x, truth(x) + rng.normal(0, noise)] as [number, number];
    });
    const test = Array.from({ length: 400 }, () => {
      const x = rng.next();
      return [x, truth(x) + rng.normal(0, noise)] as [number, number];
    });
    const fit = (deg: number) => {
      const basis = (x: number) => legendre(2 * x - 1, deg);
      const p = deg + 1;
      const G = Array.from({ length: p }, () => new Array(p).fill(0));
      const bvec = new Array(p).fill(0);
      for (const [x, y] of train) {
        const phi = basis(x);
        for (let i = 0; i < p; i++) {
          bvec[i] += phi[i] * y;
          for (let j = 0; j < p; j++) G[i][j] += phi[i] * phi[j];
        }
      }
      const coef = solveSPD(G, bvec, 1e-8);
      const predict = (x: number) => basis(x).reduce((s, v, i) => s + v * coef[i], 0);
      const mse = (pts: [number, number][]) => pts.reduce((s, [x, y]) => s + (predict(x) - y) ** 2, 0) / pts.length;
      return { predict, train: mse(train), test: mse(test) };
    };
    const errs = Array.from({ length: 16 }, (_, d) => {
      const f = fit(d);
      return { d, train: f.train, test: f.test };
    });
    return { train, fitCur: fit(degree), errs };
  }, [degree, n, noise, seed]);

  const xs = Array.from({ length: 201 }, (_, i) => i / 200);
  const fitted = xs.map((x) => res.fitCur.predict(x));
  const best = res.errs.reduce((a, b) => (b.test < a.test ? b : a));
  const cap = (v: number) => Math.min(v, 3);

  return (
    <LabFrame
      compact={props.compact}
      stats={
        <>
          <Stat label="Training error (MSE)" value={fmt(res.fitCur.train, 3)} />
          <Stat label="Test error (MSE)" value={fmt(res.fitCur.test, 3)} tone={res.fitCur.test > best.test * 1.5 ? 'bad' : 'brand'} />
          <Stat label="Best degree on test data" value={best.d} />
          <Stat label="Irreducible noise σ²" value={fmt(noise * noise, 3)} />
        </>
      }
      controls={
        <>
          <Slider label="Polynomial degree" value={degree} min={0} max={15} onChange={setDegree} />
          <Slider label="Training points" value={n} min={10} max={300} step={5} onChange={setN} />
          <Slider label="Noise σ" value={noise} min={0.05} max={1} step={0.05} onChange={setNoise} format={(v) => fmt(v, 2)} />
        </>
      }
      actions={<RerollButton onClick={reroll} label="New data" />}
    >
      <ChartCard title="Fit to training data">
        <Plot height={props.compact ? 240 : 290} xDomain={[0, 1]} yDomain={[-2.2, 2.2]} legend={[{ label: 'Training data', color: C.blue, kind: 'dot' }, { label: 'True function', color: 'var(--qv-faint)', dashed: true }, { label: `Degree-${degree} fit`, color: C.orange }]}>
          {(s) => (
            <>
              <Line s={s} xs={xs} ys={xs.map(truth)} color="var(--qv-faint)" dashed />
              <Dots s={s} points={res.train} color={C.blue} r={3.5} />
              <Line s={s} xs={xs} ys={fitted} color={C.orange} width={2.5} />
            </>
          )}
        </Plot>
      </ChartCard>
      <ChartCard title="Error vs. model complexity (capped at 3)">
        <Plot
          height={180}
          xDomain={[0, 15]}
          yDomain={[0, Math.min(3, Math.max(...res.errs.map((e) => cap(e.test)))) * 1.1]}
          xLabel="Polynomial degree"
          legend={[{ label: 'Training error', color: C.blue }, { label: 'Test error', color: C.orange }]}
          crosshair={(x) => {
            const e = res.errs[Math.max(0, Math.min(15, Math.round(x)))];
            return { x: e.d, title: `Degree ${e.d}`, rows: [{ label: 'train', value: fmt(e.train, 3), color: C.blue }, { label: 'test', value: fmt(e.test, 3), color: C.orange }] };
          }}
        >
          {(s) => (
            <>
              <Line s={s} points={res.errs.map((e) => [e.d, cap(e.train)] as [number, number])} color={C.blue} />
              <Line s={s} points={res.errs.map((e) => [e.d, cap(e.test)] as [number, number])} color={C.orange} />
              <VLine s={s} x={degree} label="selected" />
            </>
          )}
        </Plot>
      </ChartCard>
      <Note>Training error always falls as the model gets more flexible; test error falls, then rises once the model starts fitting noise. Finance has low signal-to-noise, so simple models usually win.</Note>
    </LabFrame>
  );
}
