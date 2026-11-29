import { useMemo, useState } from 'react';
import { Band, Bars, C, extent, HLine, Line, nearestIndex, Plot } from '@/components/charts';
import { Slider, Stat, Toggle } from '@/components/ui';
import { fmt, money, pct } from '@/lib/format';
import { useSeed } from '@/lib/hooks';
import { normPdf } from '@/lib/quant';
import { Random } from '@/lib/random';
import { excessKurtosis, histogram, mean, quantile, std } from '@/lib/stats';
import { ChartCard, LabFrame, Note, RerollButton, num, type WidgetProps } from '../common';

const PATH_OPACITY = (n: number) => (n <= 5 ? 0.9 : n <= 20 ? 0.45 : 0.22);

/* -------------------------------- Random walk ------------------------------- */

export function RandomWalk(props: WidgetProps) {
  const [steps, setSteps] = useState(num(props, 'steps', 250));
  const [p, setP] = useState(num(props, 'p', 0.5));
  const [paths, setPaths] = useState(num(props, 'paths', 12));
  const [seed, reroll] = useSeed();

  const sim = useMemo(() => {
    const rng = new Random(seed);
    const stride = Math.max(1, Math.floor(steps / 400));
    const xs: number[] = [];
    for (let k = 0; k <= steps; k += stride) xs.push(k);
    if (xs[xs.length - 1] !== steps) xs.push(steps);
    const shown: number[][] = [];
    const finals: number[] = [];
    const total = 3000;
    for (let i = 0; i < total; i++) {
      let pos = 0;
      const ys: number[] = i < paths ? [0] : [];
      let j = 1;
      for (let k = 1; k <= steps; k++) {
        pos += rng.next() < p ? 1 : -1;
        if (i < paths && k === xs[j]) {
          ys.push(pos);
          j++;
        }
      }
      if (i < paths) shown.push(ys);
      finals.push(pos);
    }
    const drift = 2 * p - 1;
    const sd = 2 * Math.sqrt(p * (1 - p));
    return {
      xs,
      shown,
      finals,
      upper: xs.map((k) => drift * k + 2 * sd * Math.sqrt(k)),
      lower: xs.map((k) => drift * k - 2 * sd * Math.sqrt(k)),
      drift,
      sd,
    };
  }, [steps, p, paths, seed]);

  const allY = [...sim.shown.flat(), ...sim.upper, ...sim.lower];
  const yd = extent(allY, 0.05);
  const bins = histogram(sim.finals, 40);
  const theoMean = steps * sim.drift;
  const theoSd = sim.sd * Math.sqrt(steps);
  const curve: [number, number][] = [];
  const [hx0, hx1] = [bins[0]?.x0 ?? -1, bins[bins.length - 1]?.x1 ?? 1];
  for (let i = 0; i <= 120; i++) {
    const x = hx0 + ((hx1 - hx0) * i) / 120;
    curve.push([x, normPdf((x - theoMean) / theoSd) / theoSd]);
  }

  return (
    <LabFrame
      compact={props.compact}
      stats={
        <>
          <Stat label="Average final position" value={fmt(mean(sim.finals), 1)} sub={`theory n(2p−1) = ${fmt(theoMean, 1)}`} />
          <Stat label="Std. dev. of final position" value={fmt(std(sim.finals), 1)} sub={`theory 2√(np(1−p)) = ${fmt(theoSd, 1)}`} />
          <Stat label="Ended above zero" value={pct(sim.finals.filter((f) => f > 0).length / sim.finals.length, 1)} />
          <Stat label="Walks simulated" value="3,000" sub={`${paths} drawn`} />
        </>
      }
      controls={
        <>
          <Slider label="Steps" value={steps} min={10} max={2000} step={10} onChange={setSteps} />
          <Slider label="P(step up)" value={p} min={0.3} max={0.7} step={0.005} onChange={setP} format={(v) => fmt(v, 3)} />
          <Slider label="Paths shown" value={paths} min={1} max={60} onChange={setPaths} />
        </>
      }
      actions={<RerollButton onClick={reroll} />}
    >
      <ChartCard title="Sample paths">
        <Plot
          height={props.compact ? 250 : 320}
          xDomain={[0, steps]}
          yDomain={yd}
          xLabel="Step"
          yLabel="Position"
          legend={[
            { label: 'Simulated walks', color: C.blue },
            { label: 'Drift ± 2 std. dev.', color: C.orange, dashed: true },
          ]}
        >
          {(s) => (
            <>
              <HLine s={s} y={0} dashed={false} color="var(--chart-axis)" width={1} />
              {sim.shown.map((ys, i) => (
                <Line key={i} s={s} xs={sim.xs} ys={ys} color={C.blue} width={paths > 20 ? 1.2 : 1.8} opacity={i === 0 ? 1 : PATH_OPACITY(paths)} />
              ))}
              <Line s={s} xs={sim.xs} ys={sim.upper} color={C.orange} dashed />
              <Line s={s} xs={sim.xs} ys={sim.lower} color={C.orange} dashed />
            </>
          )}
        </Plot>
      </ChartCard>
      <ChartCard title={`Where 3,000 walks end after ${steps} steps`}>
        <Plot height={200} xDomain={[hx0, hx1]} yDomain={[0, Math.max(...bins.map((b) => b.density), ...curve.map((c) => c[1])) * 1.1]} legend={[{ label: 'Final positions', color: C.blue, kind: 'box' }, { label: 'Normal approximation', color: C.orange }]}>
          {(s) => (
            <>
              <Bars s={s} bars={bins.map((b) => ({ x0: b.x0, x1: b.x1, y: b.density }))} color={C.blue} opacity={0.85} />
              <Line s={s} points={curve} color={C.orange} width={2.5} />
            </>
          )}
        </Plot>
      </ChartCard>
      <Note>The spread grows like √n, not n — the signature of diffusion. Scale time by n and space by √n and the walk converges to Brownian motion (Donsker’s theorem).</Note>
    </LabFrame>
  );
}

/* --------------------------- Geometric Brownian motion --------------------------- */

export function GBM(props: WidgetProps) {
  const [mu, setMu] = useState(num(props, 'mu', 0.08));
  const [sigma, setSigma] = useState(num(props, 'sigma', 0.25));
  const [T, setT] = useState(num(props, 'T', 2));
  const [shownN, setShownN] = useState(num(props, 'paths', 30));
  const [seed, reroll] = useSeed();
  const S0 = 100;

  const sim = useMemo(() => {
    const rng = new Random(seed);
    const steps = 200;
    const dt = T / steps;
    const xs = Array.from({ length: steps + 1 }, (_, k) => k * dt);
    const shown: number[][] = [];
    const finals: number[] = [];
    const N = 4000;
    const drift = (mu - 0.5 * sigma * sigma) * dt;
    const vol = sigma * Math.sqrt(dt);
    for (let i = 0; i < N; i++) {
      let s = S0;
      const path = i < shownN ? [S0] : null;
      for (let k = 1; k <= steps; k++) {
        s *= Math.exp(drift + vol * rng.normal());
        path?.push(s);
      }
      if (path) shown.push(path);
      finals.push(s);
    }
    return { xs, shown, finals };
  }, [mu, sigma, T, shownN, seed]);

  const meanCurve = sim.xs.map((t) => S0 * Math.exp(mu * t));
  const medianCurve = sim.xs.map((t) => S0 * Math.exp((mu - 0.5 * sigma * sigma) * t));
  const q01 = quantile(sim.finals, 0.01);
  const q99 = quantile(sim.finals, 0.99);
  const yMax = Math.max(q99, ...meanCurve) * 1.05;
  const yMin = Math.max(0, Math.min(q01, ...medianCurve) * 0.9);

  const histHi = quantile(sim.finals, 0.995);
  const bins = histogram(sim.finals.filter((f) => f <= histHi), 45, [0, histHi]);
  const m = Math.log(S0) + (mu - 0.5 * sigma * sigma) * T;
  const sd = sigma * Math.sqrt(T);
  const lognormal: [number, number][] = [];
  for (let i = 1; i <= 160; i++) {
    const x = (histHi * i) / 160;
    lognormal.push([x, normPdf((Math.log(x) - m) / sd) / (x * sd)]);
  }
  const pLoss = sim.finals.filter((f) => f < S0).length / sim.finals.length;

  return (
    <LabFrame
      compact={props.compact}
      stats={
        <>
          <Stat label="Mean final price" value={money(mean(sim.finals))} sub={`theory S₀·exp(μT) = ${money(S0 * Math.exp(mu * T))}`} />
          <Stat label="Median final price" value={money(quantile(sim.finals, 0.5))} sub={`theory ${money(S0 * Math.exp((mu - 0.5 * sigma * sigma) * T))}`} />
          <Stat label="P(lose money)" value={pct(pLoss, 1)} tone={pLoss > 0.5 ? 'bad' : undefined} />
          <Stat label="5% – 95% range" value={`${money(quantile(sim.finals, 0.05), 0)} – ${money(quantile(sim.finals, 0.95), 0)}`} />
        </>
      }
      controls={
        <>
          <Slider label="Drift μ (per year)" value={mu} min={-0.2} max={0.4} step={0.01} onChange={setMu} format={(v) => pct(v, 0)} />
          <Slider label="Volatility σ (per year)" value={sigma} min={0.05} max={1} step={0.01} onChange={setSigma} format={(v) => pct(v, 0)} />
          <Slider label="Horizon T (years)" value={T} min={0.25} max={10} step={0.25} onChange={setT} format={(v) => `${fmt(v, 2)}y`} />
          <Slider label="Paths shown" value={shownN} min={5} max={100} step={5} onChange={setShownN} />
        </>
      }
      actions={<RerollButton onClick={reroll} />}
    >
      <ChartCard title="Stock price paths, S₀ = $100">
        <Plot
          height={props.compact ? 260 : 330}
          xDomain={[0, T]}
          yDomain={[yMin, yMax]}
          xLabel="Years"
          yFormat={(v) => `$${Math.round(v)}`}
          legend={[
            { label: 'Simulated paths', color: C.blue },
            { label: 'Mean: S₀·exp(μt)', color: C.orange },
            { label: 'Median: S₀·exp((μ−σ²/2)t)', color: C.aqua, dashed: true },
          ]}
          crosshair={(x) => {
            const i = nearestIndex(sim.xs, x);
            return { x: sim.xs[i], title: `t = ${fmt(sim.xs[i], 2)} years`, rows: [{ label: 'theoretical mean', value: money(meanCurve[i]), color: C.orange }, { label: 'theoretical median', value: money(medianCurve[i]), color: C.aqua }] };
          }}
        >
          {(s) => (
            <>
              {sim.shown.map((ys, i) => (
                <Line key={i} s={s} xs={sim.xs} ys={ys} color={C.blue} width={1.3} opacity={PATH_OPACITY(shownN)} />
              ))}
              <Line s={s} xs={sim.xs} ys={meanCurve} color={C.orange} width={2.5} />
              <Line s={s} xs={sim.xs} ys={medianCurve} color={C.aqua} width={2.5} dashed />
            </>
          )}
        </Plot>
      </ChartCard>
      <ChartCard title="Distribution of the final price (4,000 paths)">
        <Plot height={200} xDomain={[0, histHi]} yDomain={[0, Math.max(...bins.map((b) => b.density), ...lognormal.map((p) => p[1])) * 1.1]} xFormat={(v) => `$${Math.round(v)}`} legend={[{ label: 'Simulated', color: C.blue, kind: 'box' }, { label: 'Lognormal density', color: C.orange }]}>
          {(s) => (
            <>
              <Bars s={s} bars={bins.map((b) => ({ x0: b.x0, x1: b.x1, y: b.density }))} color={C.blue} opacity={0.85} />
              <Line s={s} points={lognormal} color={C.orange} width={2.5} />
            </>
          )}
        </Plot>
      </ChartCard>
      <Note>log S_T is normal with mean ln S₀ + (μ − σ²/2)T and variance σ²T, so S_T is lognormal and right-skewed. The gap between mean and median is volatility drag.</Note>
    </LabFrame>
  );
}

/* ------------------------------- OU process ------------------------------- */

export function OUProcess(props: WidgetProps) {
  const [theta, setTheta] = useState(num(props, 'theta', 3));
  const [mu, setMu] = useState(0);
  const [sigma, setSigma] = useState(num(props, 'sigma', 1));
  const [x0, setX0] = useState(num(props, 'x0', 2.5));
  const [seed, reroll] = useSeed();
  const T = 5;

  const sim = useMemo(() => {
    const rng = new Random(seed);
    const steps = 500;
    const dt = T / steps;
    const xs = Array.from({ length: steps + 1 }, (_, k) => k * dt);
    const decay = Math.exp(-theta * dt);
    const sd = theta > 1e-6 ? sigma * Math.sqrt((1 - decay * decay) / (2 * theta)) : sigma * Math.sqrt(dt);
    const paths: number[][] = [];
    const all: number[] = [];
    for (let i = 0; i < 6; i++) {
      let x = x0;
      const path = [x];
      for (let k = 1; k <= steps; k++) {
        x = mu + (x - mu) * decay + sd * rng.normal();
        path.push(x);
        if (k > steps / 3) all.push(x);
      }
      paths.push(path);
    }
    return { xs, paths, all };
  }, [theta, mu, sigma, x0, seed]);

  const statSd = theta > 1e-6 ? sigma / Math.sqrt(2 * theta) : Infinity;
  const halfLife = theta > 1e-6 ? Math.log(2) / theta : Infinity;
  const meanPath = sim.xs.map((t) => mu + (x0 - mu) * Math.exp(-theta * t));
  const yd = extent([...sim.paths.flat(), mu + 2.2 * Math.min(statSd, 5), mu - 2.2 * Math.min(statSd, 5)], 0.05);

  return (
    <LabFrame
      compact={props.compact}
      stats={
        <>
          <Stat label="Half-life" value={Number.isFinite(halfLife) ? `${fmt(halfLife, 2)} yrs` : '∞'} sub="ln 2 / θ" />
          <Stat label="Stationary std. dev." value={Number.isFinite(statSd) ? fmt(statSd, 3) : '∞'} sub="σ / √(2θ)" />
          <Stat label="Sample std. dev." value={fmt(std(sim.all), 3)} sub="after burn-in" />
          <Stat label="Long-run mean μ" value={fmt(mu, 2)} />
        </>
      }
      controls={
        <>
          <Slider label="Mean-reversion speed θ" value={theta} min={0} max={10} step={0.1} onChange={setTheta} format={(v) => fmt(v, 1)} />
          <Slider label="Long-run mean μ" value={mu} min={-2} max={2} step={0.1} onChange={setMu} format={(v) => fmt(v, 1)} />
          <Slider label="Volatility σ" value={sigma} min={0.1} max={3} step={0.1} onChange={setSigma} format={(v) => fmt(v, 1)} />
          <Slider label="Starting value X₀" value={x0} min={-4} max={4} step={0.1} onChange={setX0} format={(v) => fmt(v, 1)} />
        </>
      }
      actions={<RerollButton onClick={reroll} />}
    >
      <ChartCard title="dX = θ(μ − X)dt + σ dW">
        <Plot
          height={props.compact ? 260 : 340}
          xDomain={[0, T]}
          yDomain={yd}
          xLabel="Time (years)"
          legend={[
            { label: 'Sample paths', color: C.blue },
            { label: 'Expected path', color: C.orange },
            { label: 'μ ± 2 stationary std. dev.', color: 'var(--qv-faint)', kind: 'box' },
          ]}
        >
          {(s) => (
            <>
              {Number.isFinite(statSd) && <Band s={s} xs={[0, T]} lower={[mu - 2 * statSd, mu - 2 * statSd]} upper={[mu + 2 * statSd, mu + 2 * statSd]} color="var(--qv-faint)" opacity={0.15} />}
              <HLine s={s} y={mu} label="μ" />
              {sim.paths.map((ys, i) => (
                <Line key={i} s={s} xs={sim.xs} ys={ys} color={C.blue} width={1.5} opacity={i === 0 ? 0.95 : 0.4} />
              ))}
              <Line s={s} xs={sim.xs} ys={meanPath} color={C.orange} width={2.5} />
            </>
          )}
        </Plot>
      </ChartCard>
      <Note>The expected path decays exponentially toward μ: E[X_t] = μ + (X₀ − μ)e^(−θt). Pairs-trading spreads, interest rates (Vasicek) and volatility are all modelled this way.</Note>
    </LabFrame>
  );
}

/* ---------------------------------- GARCH --------------------------------- */

export function Garch(props: WidgetProps) {
  const [alpha, setAlpha] = useState(num(props, 'alpha', 0.09));
  const [beta, setBeta] = useState(num(props, 'beta', 0.9));
  const [lrVol, setLrVol] = useState(0.2);
  const [days, setDays] = useState(1000);
  const [compare, setCompare] = useState(false);
  const [seed, reroll] = useSeed();

  const persistence = Math.min(0.999, alpha + beta);
  const b = persistence - alpha;
  const sim = useMemo(() => {
    const rng = new Random(seed);
    const lrVar = (lrVol * lrVol) / 252;
    const omega = lrVar * (1 - persistence);
    let v = lrVar;
    const rets: number[] = [];
    const vols: number[] = [];
    const iid: number[] = [];
    for (let t = 0; t < days; t++) {
      const z = rng.normal();
      const r = Math.sqrt(v) * z;
      rets.push(r * 100);
      vols.push(Math.sqrt(v * 252) * 100);
      iid.push(rng.normal(0, Math.sqrt(lrVar)) * 100);
      v = omega + alpha * r * r + b * v;
    }
    return { rets, vols, iid, xs: rets.map((_, i) => i) };
  }, [alpha, b, persistence, lrVol, days, seed]);

  const shown = compare ? sim.iid : sim.rets;
  const rd = Math.max(...sim.rets.map(Math.abs), ...sim.iid.map(Math.abs)) * 1.05;
  const halfLife = Math.log(0.5) / Math.log(persistence);

  return (
    <LabFrame
      compact={props.compact}
      stats={
        <>
          <Stat label="Persistence α + β" value={fmt(persistence, 3)} sub={`shock half-life ${fmt(halfLife, 0)} days`} />
          <Stat label="Excess kurtosis (GARCH)" value={fmt(excessKurtosis(sim.rets), 2)} tone="brand" />
          <Stat label="Excess kurtosis (i.i.d. normal)" value={fmt(excessKurtosis(sim.iid), 2)} />
          <Stat label="Realized annual vol" value={pct((std(sim.rets) / 100) * Math.sqrt(252), 1)} sub={`target ${pct(lrVol, 0)}`} />
        </>
      }
      controls={
        <>
          <Slider label="α (reaction to shocks)" value={alpha} min={0} max={0.3} step={0.005} onChange={setAlpha} format={(v) => fmt(v, 3)} />
          <Slider label="β (memory)" value={beta} min={0} max={0.99} step={0.005} onChange={setBeta} format={(v) => fmt(v, 3)} />
          <Slider label="Long-run volatility" value={lrVol} min={0.05} max={0.6} step={0.01} onChange={setLrVol} format={(v) => pct(v, 0)} />
          <Slider label="Trading days" value={days} min={250} max={3000} step={50} onChange={setDays} />
          <Toggle checked={compare} onChange={setCompare} label="Show i.i.d. normal returns" description="Same average variance, no clustering" />
          {alpha + beta >= 1 && <Note>α + β must stay below 1 for a stationary model, so it is capped at 0.999.</Note>}
        </>
      }
      actions={<RerollButton onClick={reroll} />}
    >
      <ChartCard title={compare ? 'i.i.d. normal daily returns (%)' : 'GARCH(1,1) daily returns (%)'}>
        <Plot height={props.compact ? 200 : 240} xDomain={[0, days]} yDomain={[-rd, rd]} xLabel="Day">
          {(s) => <Bars s={s} bars={shown.map((r, i) => ({ x0: i, x1: i + 1, y: r }))} color={(bar) => (bar.y >= 0 ? C.blue : C.orange)} gap={0} radius={0} />}
        </Plot>
      </ChartCard>
      {!compare && (
        <ChartCard title="Conditional volatility σₜ (annualized %)">
          <Plot height={170} xDomain={[0, days]} yDomain={[0, Math.max(...sim.vols) * 1.1]} yFormat={(v) => `${Math.round(v)}%`}>
            {(s) => (
              <>
                <HLine s={s} y={lrVol * 100} label="long-run" />
                <Line s={s} xs={sim.xs} ys={sim.vols} color={C.violet} width={1.6} />
              </>
            )}
          </Plot>
        </ChartCard>
      )}
      <Note>σ²ₜ₊₁ = ω + α r²ₜ + β σ²ₜ. Big moves raise tomorrow’s variance, so turbulent days cluster together — and the unconditional distribution develops fat tails even though each day’s shock is normal.</Note>
    </LabFrame>
  );
}
