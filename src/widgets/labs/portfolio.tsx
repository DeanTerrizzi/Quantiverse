import { useMemo, useState } from 'react';
import { Bars, C, Dots, extent, HLine, Label, Line, nearestIndex, Plot, SERIES, VLine } from '@/components/charts';
import { Segmented, Slider, Stat } from '@/components/ui';
import { fmt, money, pct } from '@/lib/format';
import { useSeed } from '@/lib/hooks';
import { dot, invert, isPositiveDefinite, matVec } from '@/lib/mathx';
import { normCdf, normInv, normPdf } from '@/lib/quant';
import { Random } from '@/lib/random';
import { drawdownSeries, histogram, maxDrawdown, mean, quantile, std } from '@/lib/stats';
import { ChartCard, LabFrame, Note, RerollButton, num, type WidgetProps } from '../common';

/* ------------------------------ Efficient frontier ------------------------------ */

export function EfficientFrontier(props: WidgetProps) {
  const [mu, setMu] = useState([0.06, 0.1, 0.14]);
  const [vol, setVol] = useState([0.1, 0.18, 0.3]);
  const [rho, setRho] = useState({ ab: 0.2, ac: 0.1, bc: 0.4 });
  const [rf, setRf] = useState(0.03);
  const [seed, reroll] = useSeed();
  const names = ['Bonds', 'Stocks', 'Crypto-ish'];

  const cov = useMemo(
    () => [
      [vol[0] ** 2, rho.ab * vol[0] * vol[1], rho.ac * vol[0] * vol[2]],
      [rho.ab * vol[0] * vol[1], vol[1] ** 2, rho.bc * vol[1] * vol[2]],
      [rho.ac * vol[0] * vol[2], rho.bc * vol[1] * vol[2], vol[2] ** 2],
    ],
    [vol, rho],
  );
  const valid = isPositiveDefinite(cov);

  const model = useMemo(() => {
    if (!valid) return null;
    const inv = invert(cov)!;
    const ones = [1, 1, 1];
    const invOnes = matVec(inv, ones);
    const invMu = matVec(inv, mu);
    const A = dot(ones, invOnes);
    const B = dot(ones, invMu);
    const Cc = dot(mu, invMu);
    const D = A * Cc - B * B;
    const frontier: [number, number][] = [];
    const muMin = B / A;
    for (let i = 0; i <= 120; i++) {
      const target = muMin - 0.04 + (0.24 * i) / 120;
      const v = (A * target * target - 2 * B * target + Cc) / D;
      if (v > 0) frontier.push([Math.sqrt(v), target]);
    }
    const wMin = invOnes.map((x) => x / A);
    const excess = mu.map((m) => m - rf);
    const invEx = matVec(inv, excess);
    const sumEx = invEx.reduce((a, b) => a + b, 0);
    const wTan = invEx.map((x) => x / sumEx);
    const port = (w: number[]) => ({ r: dot(w, mu), s: Math.sqrt(dot(w, matVec(cov, w))) });
    const pMin = port(wMin);
    const pTan = port(wTan);
    const rng = new Random(seed);
    const cloud: [number, number][] = [];
    for (let i = 0; i < 1500; i++) {
      const g = [rng.exponential(), rng.exponential(), rng.exponential()];
      const tot = g[0] + g[1] + g[2];
      const p = port(g.map((x) => x / tot));
      cloud.push([p.s, p.r]);
    }
    return { frontier, wMin, wTan, pMin, pTan, cloud, tangencyValid: sumEx > 0 };
  }, [cov, mu, rf, seed, valid]);

  const setArr = (arr: number[], set: (v: number[]) => void, i: number, v: number) => set(arr.map((x, j) => (j === i ? v : x)));
  const xMax = Math.max(...vol) * 1.2;

  return (
    <LabFrame
      compact={props.compact}
      stats={
        model ? (
          <>
            <Stat label="Min-variance portfolio" value={`${pct(model.pMin.s, 1)} vol`} sub={`return ${pct(model.pMin.r, 1)}`} />
            <Stat label="Min-var weights" value={model.wMin.map((w) => pct(w, 0)).join(' / ')} sub={names.join(' / ')} />
            <Stat label="Max-Sharpe (tangency)" value={model.tangencyValid ? `Sharpe ${fmt((model.pTan.r - rf) / model.pTan.s, 2)}` : '—'} tone="brand" sub={model.tangencyValid ? `${pct(model.pTan.r, 1)} return, ${pct(model.pTan.s, 1)} vol` : undefined} />
            <Stat label="Tangency weights" value={model.tangencyValid ? model.wTan.map((w) => pct(w, 0)).join(' / ') : '—'} sub="negative = short" />
          </>
        ) : undefined
      }
      controls={
        <>
          {names.map((n, i) => (
            <div key={n} className="space-y-2 rounded-xl border border-line bg-surface p-3">
              <div className="flex items-center gap-2 text-sm font-semibold text-ink">
                <span className="h-2.5 w-2.5 rounded-full" style={{ background: SERIES[i] }} /> {n}
              </div>
              <Slider label="Expected return" value={mu[i]} min={0} max={0.3} step={0.005} onChange={(v) => setArr(mu, setMu, i, v)} format={(v) => pct(v, 1)} />
              <Slider label="Volatility" value={vol[i]} min={0.02} max={0.6} step={0.01} onChange={(v) => setArr(vol, setVol, i, v)} format={(v) => pct(v, 0)} />
            </div>
          ))}
          <Slider label="Correlation Bonds–Stocks" value={rho.ab} min={-1} max={1} step={0.05} onChange={(v) => setRho({ ...rho, ab: v })} format={(v) => fmt(v, 2)} />
          <Slider label="Correlation Bonds–Crypto" value={rho.ac} min={-1} max={1} step={0.05} onChange={(v) => setRho({ ...rho, ac: v })} format={(v) => fmt(v, 2)} />
          <Slider label="Correlation Stocks–Crypto" value={rho.bc} min={-1} max={1} step={0.05} onChange={(v) => setRho({ ...rho, bc: v })} format={(v) => fmt(v, 2)} />
          <Slider label="Risk-free rate" value={rf} min={0} max={0.08} step={0.0025} onChange={setRf} format={(v) => pct(v, 2)} />
        </>
      }
      actions={<RerollButton onClick={reroll} label="Resample cloud" />}
    >
      {!valid || !model ? (
        <div className="rounded-2xl border border-amber-400/40 bg-amber-500/[0.07] p-4 text-sm text-ink-soft">
          These correlations are mathematically impossible together (the covariance matrix is not positive definite). Try moving one of them toward zero.
        </div>
      ) : (
        <ChartCard title="Risk vs. return">
          <Plot
            height={props.compact ? 300 : 400}
            xDomain={[0, xMax]}
            yDomain={[Math.min(0, rf - 0.01), Math.max(...mu) * 1.35]}
            xLabel="Volatility (annual)"
            yLabel="Expected return"
            xFormat={(v) => `${Math.round(v * 100)}%`}
            yFormat={(v) => `${Math.round(v * 100)}%`}
            legend={[
              { label: 'Long-only portfolios', color: 'var(--qv-faint)', kind: 'dot' },
              { label: 'Efficient frontier (shorting allowed)', color: C.violet },
              { label: 'Capital market line', color: C.orange, dashed: true },
            ]}
          >
            {(s) => (
              <>
                <Dots s={s} points={model.cloud} color="var(--qv-faint)" r={1.6} ring={false} opacity={0.45} />
                <Line s={s} points={model.frontier} color={C.violet} width={2.5} />
                {model.tangencyValid && <Line s={s} points={[[0, rf], [xMax, rf + ((model.pTan.r - rf) / model.pTan.s) * xMax]]} color={C.orange} dashed />}
                <Dots s={s} points={vol.map((v, i) => [v, mu[i]] as [number, number])} color="var(--qv-ink)" r={4.5} />
                {vol.map((v, i) => (
                  <Label key={i} s={s} x={v} y={mu[i]} dx={8} dy={4}>
                    {names[i]}
                  </Label>
                ))}
                <Dots s={s} points={[[model.pMin.s, model.pMin.r]]} color={C.aqua} r={6} />
                <Label s={s} x={model.pMin.s} y={model.pMin.r} dx={-8} dy={16} anchor="end">
                  min variance
                </Label>
                {model.tangencyValid && (
                  <>
                    <Dots s={s} points={[[model.pTan.s, model.pTan.r]]} color={C.orange} r={6} />
                    <Label s={s} x={model.pTan.s} y={model.pTan.r} dx={8} dy={-8}>
                      max Sharpe
                    </Label>
                  </>
                )}
              </>
            )}
          </Plot>
        </ChartCard>
      )}
      <Note>Portfolio variance is wᵀΣw. When assets are imperfectly correlated, combining them gives less risk than the weighted average of their risks — the frontier bulges to the left of the individual assets.</Note>
    </LabFrame>
  );
}

/* ---------------------------------- Kelly ---------------------------------- */

export function Kelly(props: WidgetProps) {
  const [p, setP] = useState(num(props, 'p', 0.55));
  const [b, setB] = useState(num(props, 'b', 1));
  const [bets, setBets] = useState(300);
  const [seed, reroll] = useSeed();
  const q = 1 - p;
  const fStar = Math.max(0, p - q / b);
  const growth = (f: number) => p * Math.log(1 + b * f) + q * Math.log(1 - f);
  const fractions = [
    { label: '½ Kelly', f: 0.5 * fStar, color: C.aqua },
    { label: 'Full Kelly', f: fStar, color: C.blue },
    { label: '2× Kelly', f: Math.min(0.99, 2 * fStar), color: C.orange },
  ];

  const sim = useMemo(() => {
    const rng = new Random(seed);
    const M = 400;
    const out = fractions.map((fr) => {
      const finals: number[] = [];
      const paths: number[][] = [];
      for (let m = 0; m < M; m++) {
        let w = 0; // log10 wealth
        const path = m < 1 ? [0] : null;
        for (let k = 0; k < bets; k++) {
          const win = rng.next() < p;
          w += Math.log10(win ? 1 + b * fr.f : 1 - fr.f);
          path?.push(w);
        }
        finals.push(w);
        if (path) paths.push(path);
      }
      // median path approximated by expected log growth line
      return { finals, median: quantile(finals, 0.5), pLoss: finals.filter((x) => x < 0).length / M, path: paths[0] };
    });
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [p, b, bets, seed, fStar]);

  const xs = Array.from({ length: bets + 1 }, (_, i) => i);
  const yAll = sim.flatMap((s) => s.path);
  const yd = extent(yAll, 0.08, true);
  const gXs = Array.from({ length: 101 }, (_, i) => (i / 100) * Math.min(0.99, Math.max(3 * fStar, 0.3)));
  const gYs = gXs.map(growth);

  return (
    <LabFrame
      compact={props.compact}
      stats={
        <>
          <Stat label="Kelly fraction f*" value={pct(fStar, 1)} tone="brand" sub="p − q/b" />
          <Stat label="Growth per bet at f*" value={`${fmt(growth(fStar) * 100, 2)}%`} sub="expected log return" />
          {sim.map((s, i) => (
            <Stat key={i} label={`${fractions[i].label}: median ×`} value={`×${fmt(10 ** s.median, 2)}`} sub={`P(lose money) ${pct(s.pLoss, 0)}`} />
          )).slice(0, 2)}
        </>
      }
      controls={
        <>
          <Slider label="Win probability p" value={p} min={0.5} max={0.8} step={0.005} onChange={setP} format={(v) => pct(v, 1)} />
          <Slider label="Payout b (win b per 1 staked)" value={b} min={0.5} max={3} step={0.05} onChange={setB} format={(v) => `${fmt(v, 2)} : 1`} />
          <Slider label="Number of bets" value={bets} min={50} max={1000} step={10} onChange={setBets} />
          <div className="rounded-xl border border-line bg-surface p-3 text-xs text-muted">
            {sim.map((s, i) => (
              <div key={i} className="flex justify-between py-0.5">
                <span>{fractions[i].label} ({pct(fractions[i].f, 1)})</span>
                <span className="tabular text-ink">median ×{fmt(10 ** s.median, 2)} · P(loss) {pct(s.pLoss, 0)}</span>
              </div>
            ))}
          </div>
        </>
      }
      actions={<RerollButton onClick={reroll} />}
    >
      <ChartCard title="One bankroll path per strategy (log scale)">
        <Plot
          height={props.compact ? 250 : 310}
          xDomain={[0, bets]}
          yDomain={yd}
          xLabel="Bet number"
          yFormat={(v) => `×${fmt(10 ** v, 10 ** v < 10 ? 2 : 0)}`}
          legend={fractions.map((f) => ({ label: f.label, color: f.color }))}
          crosshair={(x) => {
            const i = Math.round(Math.max(0, Math.min(bets, x)));
            return { x: i, title: `After ${i} bets`, rows: sim.map((s, k) => ({ label: fractions[k].label, value: `×${fmt(10 ** s.path[i], 2)}`, color: fractions[k].color })) };
          }}
        >
          {(s) => (
            <>
              <HLine s={s} y={0} dashed={false} color="var(--chart-axis)" width={1} />
              {sim.map((r, i) => (
                <Line key={i} s={s} xs={xs} ys={r.path} color={fractions[i].color} width={2} />
              ))}
            </>
          )}
        </Plot>
      </ChartCard>
      <ChartCard title="Expected log growth per bet vs. fraction staked">
        <Plot height={180} xDomain={[0, gXs[gXs.length - 1]]} yDomain={extent(gYs.concat(0), 0.1)} xLabel="Fraction of bankroll staked" xFormat={(v) => `${Math.round(v * 100)}%`} yFormat={(v) => `${fmt(v * 100, 1)}%`}>
          {(s) => (
            <>
              <HLine s={s} y={0} dashed={false} color="var(--chart-axis)" width={1} />
              <Line s={s} xs={gXs} ys={gYs} color={C.violet} width={2.5} />
              <VLine s={s} x={fStar} label="f*" />
              <Dots s={s} points={fractions.map((f) => [f.f, growth(f.f)] as [number, number])} color="var(--qv-ink)" />
            </>
          )}
        </Plot>
      </ChartCard>
      <Note>Kelly maximizes the long-run growth rate g(f) = p·ln(1 + bf) + q·ln(1 − f). At 2× Kelly the growth rate is roughly zero — you take far more risk for no long-run gain. Most practitioners bet a fraction of Kelly.</Note>
    </LabFrame>
  );
}

/* ---------------------------------- VaR ---------------------------------- */

export function VaRLab(props: WidgetProps) {
  const [model, setModel] = useState<'normal' | 't'>('t');
  const [nu, setNu] = useState(3.5);
  const [vol, setVol] = useState(0.015);
  const [conf, setConf] = useState(num(props, 'confidence', 0.99));
  const [n, setN] = useState(1000);
  const [seed, reroll] = useSeed();
  const value = 1_000_000;

  const sim = useMemo(() => {
    const rng = new Random(seed);
    const scale = model === 't' ? vol / Math.sqrt(nu / (nu - 2)) : vol;
    const draw = () => (model === 't' ? scale * rng.studentT(nu) : rng.normal(0, vol));
    const rets = Array.from({ length: n }, draw);
    const big = Array.from({ length: 100000 }, draw).sort((a, b) => a - b);
    return { rets, big };
  }, [model, nu, vol, n, seed]);

  const alpha = 1 - conf;
  const sorted = [...sim.rets].sort((a, b) => a - b);
  const histVaR = -quantile(sorted, alpha, true);
  const tail = sorted.filter((r) => r <= -histVaR);
  const histES = -mean(tail.length ? tail : [sorted[0]]);
  const m = mean(sim.rets);
  const sd = std(sim.rets);
  const z = normInv(conf);
  const paramVaR = -(m - z * sd);
  const paramES = -(m - (sd * normPdf(z)) / alpha);
  const trueVaR = -quantile(sim.big, alpha, true);
  const bigTail = sim.big.slice(0, Math.max(1, Math.floor(alpha * sim.big.length)));
  const trueES = -mean(bigTail);
  const exceed = sim.rets.filter((r) => -r > paramVaR).length;

  const lo = Math.min(sorted[0], -trueES * 1.3);
  const hi = Math.max(sorted[sorted.length - 1], -lo * 0.6);
  const bins = histogram(sim.rets, 60, [lo, hi]);

  return (
    <LabFrame
      compact={props.compact}
      stats={
        <>
          <Stat label={`Historical VaR ${pct(conf, 1)}`} value={money(histVaR * value, 0)} sub={`ES ${money(histES * value, 0)}`} />
          <Stat label="Normal (parametric) VaR" value={money(paramVaR * value, 0)} sub={`ES ${money(paramES * value, 0)}`} />
          <Stat label="True VaR (model)" value={money(trueVaR * value, 0)} tone="brand" sub={`ES ${money(trueES * value, 0)}`} />
          <Stat label="Days beyond normal VaR" value={`${exceed}`} sub={`expected ${fmt(alpha * n, 1)}`} tone={exceed > alpha * n * 1.5 ? 'bad' : undefined} />
        </>
      }
      controls={
        <>
          <Segmented value={model} onChange={setModel} options={[{ value: 'normal', label: 'Normal returns' }, { value: 't', label: 'Fat tails (Student-t)' }]} />
          {model === 't' && <Slider label="Tail thickness ν (lower = fatter)" value={nu} min={2.5} max={12} step={0.5} onChange={setNu} format={(v) => fmt(v, 1)} />}
          <Slider label="Daily volatility" value={vol} min={0.005} max={0.04} step={0.001} onChange={setVol} format={(v) => pct(v, 1)} />
          <Slider label="Confidence level" value={conf} min={0.9} max={0.999} step={0.001} onChange={setConf} format={(v) => pct(v, 1)} />
          <Slider label="History (days)" value={n} min={250} max={5000} step={50} onChange={setN} />
          <Note>Portfolio value: $1,000,000. VaR is the loss threshold exceeded with probability 1 − confidence; expected shortfall (ES) is the average loss beyond it.</Note>
        </>
      }
      actions={<RerollButton onClick={reroll} label="New history" />}
    >
      <ChartCard title="Daily returns and the left tail">
        <Plot
          height={props.compact ? 260 : 330}
          xDomain={[lo, hi]}
          yDomain={[0, Math.max(...bins.map((b) => b.count)) * 1.12]}
          xLabel="Daily return"
          yLabel="Days"
          xFormat={(v) => `${fmt(v * 100, 1)}%`}
          legend={[
            { label: 'Days in the tail', color: C.orange, kind: 'box' },
            { label: 'Other days', color: C.blue, kind: 'box' },
          ]}
        >
          {(s) => (
            <>
              <Bars s={s} bars={bins.map((bn) => ({ x0: bn.x0, x1: bn.x1, y: bn.count }))} color={(bn) => (bn.x1 <= -histVaR + 1e-12 ? C.orange : C.blue)} gap={1} />
              <VLine s={s} x={-histVaR} label="historical VaR" labelY={14} />
              <VLine s={s} x={-paramVaR} label="normal VaR" labelY={30} color="var(--qv-muted)" />
              <VLine s={s} x={-trueVaR} label="true VaR" labelY={46} color="var(--qv-ink)" />
            </>
          )}
        </Plot>
      </ChartCard>
      <Note>Under fat tails, the normal VaR looks fine at 95% but badly underestimates risk at 99%+. That is why regulators moved from VaR to expected shortfall, and why stress tests matter.</Note>
    </LabFrame>
  );
}

/* ------------------------------ Sharpe intuition ------------------------------ */

export function SharpeLab(props: WidgetProps) {
  const [sr, setSr] = useState(num(props, 'sharpe', 1));
  const [years, setYears] = useState(10);
  const [seed, reroll] = useSeed();
  const vol = 0.1;

  const sim = useMemo(() => {
    const rng = new Random(seed);
    const days = Math.round(years * 252);
    const mu = (sr * vol) / 252;
    const sd = vol / Math.sqrt(252);
    const curves: number[][] = [];
    const yearRets: number[] = [];
    const mdds: number[] = [];
    for (let k = 0; k < 40; k++) {
      let eq = 1;
      const c = [1];
      let yearStart = 1;
      for (let d = 1; d <= days; d++) {
        eq *= 1 + mu + sd * rng.normal();
        if (k < 12) c.push(eq);
        if (d % 252 === 0) {
          yearRets.push(eq / yearStart - 1);
          yearStart = eq;
        }
      }
      if (k < 12) {
        curves.push(c);
        mdds.push(maxDrawdown(c));
      } else mdds.push(NaN);
    }
    return { curves, yearRets, mdds: mdds.filter(Number.isFinite), days };
  }, [sr, years, seed]);

  const xs = Array.from({ length: sim.days + 1 }, (_, i) => i / 252);
  const step = Math.max(1, Math.floor(xs.length / 500));
  const idx = xs.map((_, i) => i).filter((i) => i % step === 0);
  const yd = extent(sim.curves.flat(), 0.05);
  const dd = drawdownSeries(sim.curves[0]);

  return (
    <LabFrame
      compact={props.compact}
      stats={
        <>
          <Stat label="P(losing year), theory" value={pct(normCdf(-sr), 1)} sub="Φ(−Sharpe)" />
          <Stat label="Losing years, simulated" value={pct(sim.yearRets.filter((r) => r < 0).length / Math.max(1, sim.yearRets.length), 1)} />
          <Stat label="Avg. max drawdown" value={pct(mean(sim.mdds), 1)} sub="at 10% vol" />
          <Stat label={`P(down after ${years}y)`} value={pct(normCdf(-sr * Math.sqrt(years)), 2)} sub="Φ(−SR·√T)" />
        </>
      }
      controls={
        <>
          <Slider label="Sharpe ratio" value={sr} min={0} max={3} step={0.05} onChange={setSr} format={(v) => fmt(v, 2)} />
          <Slider label="Years" value={years} min={1} max={20} onChange={setYears} />
          <Note>Each strategy runs at 10% annual volatility with i.i.d. daily returns. 40 independent runs; 12 are drawn.</Note>
        </>
      }
      actions={<RerollButton onClick={reroll} />}
    >
      <ChartCard title="Equity curves of identical-skill strategies">
        <Plot height={props.compact ? 250 : 310} xDomain={[0, years]} yDomain={yd} xLabel="Years" yFormat={(v) => `×${fmt(v, 2)}`}>
          {(s) => (
            <>
              <HLine s={s} y={1} dashed={false} color="var(--chart-axis)" width={1} />
              {sim.curves.map((c, k) => (
                <Line key={k} s={s} xs={idx.map((i) => xs[i])} ys={idx.map((i) => c[i])} color={C.blue} width={k === 0 ? 2.2 : 1.2} opacity={k === 0 ? 1 : 0.35} />
              ))}
            </>
          )}
        </Plot>
      </ChartCard>
      <ChartCard title="Drawdown of the highlighted strategy">
        <Plot
          height={150}
          xDomain={[0, years]}
          yDomain={[Math.min(...dd) * 1.1 || -0.1, 0]}
          yFormat={(v) => `${Math.round(v * 100)}%`}
          crosshair={(x) => {
            const i = nearestIndex(idx.map((k) => xs[k]), x);
            const k = idx[i];
            return { x: xs[k], title: `Year ${fmt(xs[k], 1)}`, rows: [{ label: 'drawdown', value: pct(dd[k], 1), color: C.orange }] };
          }}
        >
          {(s) => <Line s={s} xs={idx.map((i) => xs[i])} ys={idx.map((i) => dd[i])} color={C.orange} />}
        </Plot>
      </ChartCard>
    </LabFrame>
  );
}
