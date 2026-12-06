import { useMemo, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { Band, Bars, C, Dots, extent, HLine, Line, nearestIndex, Plot, VLine } from '@/components/charts';
import { Button, NumberField, Segmented, Slider, Stat, Toggle } from '@/components/ui';
import { fmt, money, pct } from '@/lib/format';
import { useSeed } from '@/lib/hooks';
import { binomialPrice, blackScholes, impliedVol, normCdf, type OptionType } from '@/lib/quant';
import { Random } from '@/lib/random';
import { histogram, mean, std } from '@/lib/stats';
import { cn } from '@/lib/util';
import { ChartCard, LabFrame, Note, RerollButton, num, str, type WidgetProps } from '../common';

/* ----------------------------- Payoff builder ----------------------------- */

type LegKind = 'call' | 'put' | 'stock';
interface Leg {
  kind: LegKind;
  qty: number; // + long, − short
  K: number;
}

const PRESETS: Record<string, { label: string; legs: Leg[] }> = {
  'long-call': { label: 'Long call', legs: [{ kind: 'call', qty: 1, K: 100 }] },
  'long-put': { label: 'Long put', legs: [{ kind: 'put', qty: 1, K: 100 }] },
  'covered-call': { label: 'Covered call', legs: [{ kind: 'stock', qty: 1, K: 0 }, { kind: 'call', qty: -1, K: 110 }] },
  'protective-put': { label: 'Protective put', legs: [{ kind: 'stock', qty: 1, K: 0 }, { kind: 'put', qty: 1, K: 95 }] },
  'bull-spread': { label: 'Bull call spread', legs: [{ kind: 'call', qty: 1, K: 95 }, { kind: 'call', qty: -1, K: 110 }] },
  'bear-spread': { label: 'Bear put spread', legs: [{ kind: 'put', qty: 1, K: 105 }, { kind: 'put', qty: -1, K: 90 }] },
  straddle: { label: 'Long straddle', legs: [{ kind: 'call', qty: 1, K: 100 }, { kind: 'put', qty: 1, K: 100 }] },
  strangle: { label: 'Long strangle', legs: [{ kind: 'call', qty: 1, K: 110 }, { kind: 'put', qty: 1, K: 90 }] },
  butterfly: { label: 'Butterfly', legs: [{ kind: 'call', qty: 1, K: 90 }, { kind: 'call', qty: -2, K: 100 }, { kind: 'call', qty: 1, K: 110 }] },
  condor: { label: 'Iron condor', legs: [{ kind: 'put', qty: 1, K: 80 }, { kind: 'put', qty: -1, K: 90 }, { kind: 'call', qty: -1, K: 110 }, { kind: 'call', qty: 1, K: 120 }] },
  synthetic: { label: 'Synthetic long', legs: [{ kind: 'call', qty: 1, K: 100 }, { kind: 'put', qty: -1, K: 100 }] },
};

export function PayoffBuilder(props: WidgetProps) {
  const [preset, setPreset] = useState<string>(str(props, 'preset', 'straddle'));
  const [legs, setLegs] = useState<Leg[]>(() => PRESETS[str(props, 'preset', 'straddle')]?.legs ?? PRESETS.straddle.legs);
  const [sigma, setSigma] = useState(0.25);
  const [days, setDays] = useState(60);
  const S0 = 100;
  const r = 0.03;
  const T = days / 365;

  const legPrice = (l: Leg, S: number, tau: number) =>
    l.kind === 'stock' ? S : tau <= 0 ? (l.kind === 'call' ? Math.max(S - l.K, 0) : Math.max(l.K - S, 0)) : blackScholes({ S, K: l.K, T: tau, r, sigma, type: l.kind }).price;

  const cost = legs.reduce((sum, l) => sum + l.qty * legPrice(l, S0, T), 0);
  const lo = 50;
  const hi = 150;
  const xs = useMemo(() => Array.from({ length: 401 }, (_, i) => lo + ((hi - lo) * i) / 400), []);
  const expiry = xs.map((S) => legs.reduce((sum, l) => sum + l.qty * legPrice(l, S, 0), 0) - cost);
  const today = xs.map((S) => legs.reduce((sum, l) => sum + l.qty * legPrice(l, S, T * 0.5), 0) - cost);

  const breakevens: number[] = [];
  for (let i = 1; i < xs.length; i++) {
    if ((expiry[i - 1] < 0 && expiry[i] >= 0) || (expiry[i - 1] > 0 && expiry[i] <= 0)) {
      const t = expiry[i - 1] / (expiry[i - 1] - expiry[i]);
      breakevens.push(xs[i - 1] + t * (xs[i] - xs[i - 1]));
    }
  }
  const slopeR = expiry[expiry.length - 1] - expiry[expiry.length - 2];
  const slopeL = expiry[1] - expiry[0];
  const maxP = Math.max(...expiry);
  const minP = Math.min(...expiry);
  const unlimitedUp = slopeR > 1e-6 || slopeL < -1e-6;
  const unlimitedDown = slopeR < -1e-6 || slopeL > 1e-6;
  const yd = extent([...expiry, ...today, 0], 0.08);

  const update = (i: number, patch: Partial<Leg>) => {
    setPreset('custom');
    setLegs((ls) => ls.map((l, j) => (j === i ? { ...l, ...patch } : l)));
  };

  return (
    <LabFrame
      compact={props.compact}
      stats={
        <>
          <Stat label={cost >= 0 ? 'Net cost (debit)' : 'Net credit received'} value={money(Math.abs(cost))} />
          <Stat label="Max profit" value={unlimitedUp ? 'Unlimited' : money(maxP)} tone="good" />
          <Stat label="Max loss" value={unlimitedDown ? 'Unlimited' : money(minP)} tone="bad" />
          <Stat label="Break-even" value={breakevens.length ? breakevens.map((b) => fmt(b, 1)).join(' & ') : '—'} />
        </>
      }
      controls={
        <>
          <div>
            <div className="mb-1.5 text-sm font-medium text-ink-soft">Strategy</div>
            <select
              value={preset}
              onChange={(e) => {
                setPreset(e.target.value);
                if (PRESETS[e.target.value]) setLegs(PRESETS[e.target.value].legs);
              }}
              className="w-full rounded-xl border border-line bg-surface-2 px-3 py-2 text-sm text-ink outline-none"
            >
              {Object.entries(PRESETS).map(([k, v]) => (
                <option key={k} value={k}>
                  {v.label}
                </option>
              ))}
              <option value="custom">Custom</option>
            </select>
          </div>
          <div className="space-y-2">
            {legs.map((l, i) => (
              <div key={i} className="flex flex-wrap items-center gap-1.5 rounded-xl border border-line bg-surface p-2">
                <select value={l.qty > 0 ? 'long' : 'short'} onChange={(e) => update(i, { qty: Math.abs(l.qty) * (e.target.value === 'long' ? 1 : -1) })} className="rounded-lg bg-surface-2 px-1.5 py-1 text-xs font-semibold text-ink">
                  <option value="long">Long</option>
                  <option value="short">Short</option>
                </select>
                <input type="number" value={Math.abs(l.qty)} min={1} max={10} onChange={(e) => update(i, { qty: Math.max(1, Math.min(10, Number(e.target.value) || 1)) * Math.sign(l.qty) })} className="w-10 rounded-lg bg-surface-2 px-1.5 py-1 text-center text-xs text-ink" />
                <select value={l.kind} onChange={(e) => update(i, { kind: e.target.value as LegKind, K: e.target.value === 'stock' ? 0 : l.K || 100 })} className="rounded-lg bg-surface-2 px-1.5 py-1 text-xs text-ink">
                  <option value="call">Call</option>
                  <option value="put">Put</option>
                  <option value="stock">Stock</option>
                </select>
                {l.kind !== 'stock' && <input type="number" value={l.K} step={5} onChange={(e) => update(i, { K: Number(e.target.value) || 100 })} className="w-14 rounded-lg bg-surface-2 px-1.5 py-1 text-center text-xs text-ink" title="Strike" />}
                <button type="button" onClick={() => { setPreset('custom'); setLegs((ls) => ls.filter((_, j) => j !== i)); }} className="ml-auto rounded-lg p-1 text-faint hover:text-bad" aria-label="Remove leg">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
            {legs.length < 6 && (
              <Button size="sm" variant="ghost" onClick={() => { setPreset('custom'); setLegs((ls) => [...ls, { kind: 'call', qty: 1, K: 100 }]); }}>
                <Plus className="h-4 w-4" /> Add leg
              </Button>
            )}
          </div>
          <Slider label="Implied volatility" value={sigma} min={0.05} max={0.8} step={0.01} onChange={setSigma} format={(v) => pct(v, 0)} />
          <Slider label="Days to expiry" value={days} min={5} max={365} step={5} onChange={setDays} />
        </>
      }
    >
      <ChartCard title="Profit & loss vs. stock price (spot today = $100)">
        <Plot
          height={props.compact ? 270 : 360}
          xDomain={[lo, hi]}
          yDomain={yd}
          xLabel="Stock price"
          yFormat={(v) => money(v, 0)}
          xFormat={(v) => `$${v}`}
          legend={[
            { label: 'P&L at expiry', color: C.blue },
            { label: `P&L halfway (${Math.round(days / 2)} days left)`, color: C.orange, dashed: true },
          ]}
          crosshair={(x) => {
            const i = nearestIndex(xs, x);
            return { x: xs[i], title: `Stock at ${money(xs[i])}`, rows: [{ label: 'at expiry', value: money(expiry[i]), color: C.blue }, { label: 'halfway', value: money(today[i]), color: C.orange }] };
          }}
        >
          {(s) => (
            <>
              <HLine s={s} y={0} dashed={false} color="var(--chart-axis)" width={1} />
              <VLine s={s} x={S0} label="spot" />
              <Line s={s} xs={xs} ys={today} color={C.orange} dashed />
              <Line s={s} xs={xs} ys={expiry} color={C.blue} width={2.5} />
              <Dots s={s} points={breakevens.map((b) => [b, 0] as [number, number])} color={C.blue} />
            </>
          )}
        </Plot>
      </ChartCard>
      <Note>Premiums are priced with Black–Scholes (r = 3%). The dashed line shows the position’s value before expiry: time value smooths the kinks of the payoff.</Note>
    </LabFrame>
  );
}

/* ------------------------------ Black–Scholes ------------------------------ */

type Metric = 'price' | 'delta' | 'gamma' | 'vega' | 'theta';

export function BlackScholesLab(props: WidgetProps) {
  const [S, setS] = useState(num(props, 'S', 100));
  const [K, setK] = useState(num(props, 'K', 100));
  const [days, setDays] = useState(num(props, 'days', 90));
  const [sigma, setSigma] = useState(num(props, 'sigma', 0.25));
  const [r, setR] = useState(num(props, 'r', 0.04));
  const [q, setQ] = useState(0);
  const [metric, setMetric] = useState<Metric>(str(props, 'metric', 'price') as Metric);
  const T = days / 365;

  const call = blackScholes({ S, K, T, r, sigma, q, type: 'call' });
  const put = blackScholes({ S, K, T, r, sigma, q, type: 'put' });
  const xs = useMemo(() => Array.from({ length: 241 }, (_, i) => K * 0.5 + (K * i) / 240), [K]);
  const pick = (res: ReturnType<typeof blackScholes>) => {
    switch (metric) {
      case 'price':
        return res.price;
      case 'delta':
        return res.delta;
      case 'gamma':
        return res.gamma;
      case 'vega':
        return res.vega / 100;
      case 'theta':
        return res.theta / 365;
    }
  };
  const callYs = xs.map((x) => pick(blackScholes({ S: x, K, T, r, sigma, q, type: 'call' })));
  const putYs = xs.map((x) => pick(blackScholes({ S: x, K, T, r, sigma, q, type: 'put' })));
  const yd = extent([...callYs, ...putYs], 0.08, true);
  const fmtM = (v: number) => (metric === 'price' ? money(v) : fmt(v, metric === 'gamma' ? 4 : 3));
  const label: Record<Metric, string> = { price: 'Option value', delta: 'Delta', gamma: 'Gamma', vega: 'Vega (per vol point)', theta: 'Theta (per day)' };

  const rows: [string, string, string][] = [
    ['Price', money(call.price, 3), money(put.price, 3)],
    ['Delta', fmt(call.delta, 4), fmt(put.delta, 4)],
    ['Gamma', fmt(call.gamma, 5), fmt(put.gamma, 5)],
    ['Vega (per 1% vol)', fmt(call.vega / 100, 4), fmt(put.vega / 100, 4)],
    ['Theta (per day)', fmt(call.theta / 365, 4), fmt(put.theta / 365, 4)],
    ['Rho (per 1% rate)', fmt(call.rho / 100, 4), fmt(put.rho / 100, 4)],
  ];

  return (
    <LabFrame
      compact={props.compact}
      stats={
        <>
          <Stat label="Call value" value={money(call.price, 3)} tone="brand" />
          <Stat label="Put value" value={money(put.price, 3)} />
          <Stat label="d₁ / d₂" value={`${fmt(call.d1, 3)} / ${fmt(call.d2, 3)}`} />
          <Stat label="N(d₂) ≈ P(call ends ITM)" value={pct(normCdf(call.d2), 1)} sub="under the risk-neutral measure" />
        </>
      }
      controls={
        <>
          <Slider label="Spot price S" value={S} min={50} max={150} step={0.5} onChange={setS} format={(v) => money(v, 1)} />
          <Slider label="Strike K" value={K} min={50} max={150} step={1} onChange={setK} format={(v) => money(v, 0)} />
          <Slider label="Days to expiry" value={days} min={1} max={730} step={1} onChange={setDays} />
          <Slider label="Volatility σ" value={sigma} min={0.02} max={1.2} step={0.01} onChange={setSigma} format={(v) => pct(v, 0)} />
          <Slider label="Risk-free rate r" value={r} min={0} max={0.15} step={0.0025} onChange={setR} format={(v) => pct(v, 2)} />
          <Slider label="Dividend yield q" value={q} min={0} max={0.1} step={0.0025} onChange={setQ} format={(v) => pct(v, 2)} />
        </>
      }
    >
      <ChartCard
        title={`${label[metric]} vs. spot`}
        right={
          <Segmented
            size="sm"
            value={metric}
            onChange={setMetric}
            options={[
              { value: 'price', label: 'Price' },
              { value: 'delta', label: 'Δ' },
              { value: 'gamma', label: 'Γ' },
              { value: 'vega', label: 'Vega' },
              { value: 'theta', label: 'Θ' },
            ]}
          />
        }
      >
        <Plot
          height={props.compact ? 250 : 320}
          xDomain={[xs[0], xs[xs.length - 1]]}
          yDomain={yd}
          xLabel="Spot price"
          xFormat={(v) => `$${Math.round(v)}`}
          yFormat={(v) => (metric === 'price' ? `$${fmt(v, 0)}` : fmt(v, Math.abs(yd[1] - yd[0]) < 0.1 ? 3 : 2))}
          legend={[
            { label: 'Call', color: C.blue },
            { label: 'Put', color: C.orange },
          ]}
          crosshair={(x) => {
            const i = nearestIndex(xs, x);
            return { x: xs[i], title: `Spot ${money(xs[i], 1)}`, rows: [{ label: 'call', value: fmtM(callYs[i]), color: C.blue }, { label: 'put', value: fmtM(putYs[i]), color: C.orange }] };
          }}
        >
          {(s) => (
            <>
              <HLine s={s} y={0} dashed={false} color="var(--chart-axis)" width={1} />
              <VLine s={s} x={K} label="strike" />
              <Line s={s} xs={xs} ys={callYs} color={C.blue} width={2.5} />
              <Line s={s} xs={xs} ys={putYs} color={C.orange} width={2.5} />
              <Dots s={s} points={[[S, pick(call)], [S, pick(put)]]} color="var(--qv-ink)" />
            </>
          )}
        </Plot>
      </ChartCard>
      <div className="overflow-x-auto rounded-2xl border border-line">
        <table className="tabular w-full text-xs sm:text-sm">
          <thead className="bg-surface-2 text-left text-muted">
            <tr>
              <th className="px-2.5 py-2 font-semibold sm:px-4">Greek</th>
              <th className="px-2.5 py-2 font-semibold sm:px-4">Call</th>
              <th className="px-2.5 py-2 font-semibold sm:px-4">Put</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(([n, c, p]) => (
              <tr key={n} className="border-t border-line">
                <td className="px-2.5 py-1.5 whitespace-nowrap sm:px-4 text-ink-soft">{n}</td>
                <td className="px-2.5 py-1.5 whitespace-nowrap sm:px-4 font-mono text-ink">{c}</td>
                <td className="px-2.5 py-1.5 whitespace-nowrap sm:px-4 font-mono text-ink">{p}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </LabFrame>
  );
}

/* ------------------------------- Binomial tree ------------------------------ */

export function BinomialTree(props: WidgetProps) {
  const [N, setN] = useState(num(props, 'steps', 4));
  const [type, setType] = useState<OptionType>(str(props, 'type', 'put') as OptionType);
  const [american, setAmerican] = useState(true);
  const [sigma, setSigma] = useState(0.3);
  const [K, setK] = useState(100);
  const [r, setR] = useState(0.05);
  const S = 100;
  const T = 1;

  const tree = binomialPrice({ S, K, T, r, sigma, type, steps: N, american }, 12);
  const bs = blackScholes({ S, K, T, r, sigma, type }).price;
  const conv = useMemo(() => {
    const out: [number, number][] = [];
    for (let n = 1; n <= 120; n++) out.push([n, binomialPrice({ S, K, T, r, sigma, type, steps: n, american }, 0).price]);
    return out;
  }, [K, r, sigma, type, american]);

  const W = 760;
  const H = Math.max(260, N * 64);
  const colW = (W - 120) / Math.max(1, N);
  const rowH = (H - 60) / Math.max(1, N);
  const node = (i: number, j: number) => ({ x: 60 + i * colW, y: H / 2 - (2 * j - i) * (rowH / 2) });

  return (
    <LabFrame
      compact={props.compact}
      stats={
        <>
          <Stat label={`Tree price (${N} steps)`} value={money(tree.price, 3)} tone="brand" />
          <Stat label="Black–Scholes (European)" value={money(bs, 3)} />
          <Stat label="Up / down factor" value={`${fmt(tree.u, 3)} / ${fmt(tree.d, 3)}`} />
          <Stat label="Risk-neutral p" value={fmt(tree.p, 4)} sub="(exp(rΔt) − d)/(u − d)" />
        </>
      }
      controls={
        <>
          <Segmented value={type} onChange={setType} options={[{ value: 'call', label: 'Call' }, { value: 'put', label: 'Put' }]} />
          <Toggle checked={american} onChange={setAmerican} label="American exercise" description="Allow exercise at any node" />
          <Slider label="Steps in the tree" value={N} min={1} max={8} onChange={setN} />
          <Slider label="Strike K" value={K} min={70} max={130} step={1} onChange={setK} format={(v) => money(v, 0)} />
          <Slider label="Volatility σ" value={sigma} min={0.05} max={0.8} step={0.01} onChange={setSigma} format={(v) => pct(v, 0)} />
          <Slider label="Interest rate r" value={r} min={0} max={0.15} step={0.005} onChange={setR} format={(v) => pct(v, 1)} />
        </>
      }
    >
      <ChartCard title="Stock price (top) and option value (bottom) at each node">
        <div className="overflow-x-auto">
          <svg viewBox={`0 0 ${W} ${H}`} className="w-full min-w-[560px]" role="img" aria-label="Binomial tree">
            {tree.stock?.map((col, i) =>
              i < N
                ? col.map((_, j) => {
                    const a = node(i, j);
                    const up = node(i + 1, j + 1);
                    const dn = node(i + 1, j);
                    return (
                      <g key={`e${i}-${j}`} stroke="var(--chart-axis)" strokeWidth={1.2}>
                        <line x1={a.x} y1={a.y} x2={up.x} y2={up.y} />
                        <line x1={a.x} y1={a.y} x2={dn.x} y2={dn.y} />
                      </g>
                    );
                  })
                : null,
            )}
            {tree.stock?.map((col, i) =>
              col.map((sv, j) => {
                const p = node(i, j);
                const v = tree.option?.[i]?.[j] ?? 0;
                const ex = american && i < N && tree.exercised?.[i]?.[j];
                return (
                  <g key={`n${i}-${j}`}>
                    <rect x={p.x - 34} y={p.y - 19} width={68} height={38} rx={10} fill={ex ? 'color-mix(in oklab, var(--series-2) 22%, var(--qv-surface))' : 'var(--qv-surface-2)'} stroke={ex ? 'var(--series-2)' : 'var(--qv-line-strong)'} strokeWidth={ex ? 2 : 1} />
                    <text x={p.x} y={p.y - 4} textAnchor="middle" fontSize={11} fill="var(--qv-muted)" className="tabular">
                      {fmt(sv, 1)}
                    </text>
                    <text x={p.x} y={p.y + 11} textAnchor="middle" fontSize={11.5} fontWeight={700} fill="var(--qv-ink)" className="tabular">
                      {fmt(v, 2)}
                    </text>
                  </g>
                );
              }),
            )}
          </svg>
        </div>
        {american && <div className="mt-1 text-xs text-muted">Orange nodes: exercising early beats holding the option.</div>}
      </ChartCard>
      <ChartCard title="Convergence as steps increase">
        <Plot
          height={200}
          xDomain={[1, 120]}
          yDomain={extent(conv.map((c) => c[1]).concat(bs), 0.15)}
          xLabel="Steps"
          yFormat={(v) => money(v, 2)}
          legend={[{ label: american ? 'American tree price' : 'Tree price', color: C.blue }, { label: 'Black–Scholes (European)', color: C.orange, dashed: true }]}
          crosshair={(x) => {
            const i = Math.max(0, Math.min(conv.length - 1, Math.round(x) - 1));
            return { x: conv[i][0], title: `${conv[i][0]} steps`, rows: [{ label: 'tree', value: money(conv[i][1], 4), color: C.blue }, { label: 'Black–Scholes', value: money(bs, 4), color: C.orange }] };
          }}
        >
          {(s) => (
            <>
              <HLine s={s} y={bs} color={C.orange} />
              <Line s={s} points={conv} color={C.blue} width={1.8} />
            </>
          )}
        </Plot>
      </ChartCard>
    </LabFrame>
  );
}

/* ------------------------------- Monte Carlo ------------------------------- */

export function MonteCarlo(props: WidgetProps) {
  const [logN, setLogN] = useState(num(props, 'logN', 4));
  const [K, setK] = useState(num(props, 'K', 100));
  const [sigma, setSigma] = useState(0.25);
  const [antithetic, setAntithetic] = useState(false);
  const [control, setControl] = useState(false);
  const [seed, reroll] = useSeed();
  const S = 100;
  const T = 1;
  const r = 0.03;
  const N = Math.round(10 ** logN);
  const exact = blackScholes({ S, K, T, r, sigma, type: 'call' }).price;

  const sim = useMemo(() => {
    const rng = new Random(seed);
    const drift = (r - 0.5 * sigma * sigma) * T;
    const vol = sigma * Math.sqrt(T);
    const disc = Math.exp(-r * T);
    const fwd = S * Math.exp(r * T);
    const samples = new Float64Array(N);
    const controls = new Float64Array(N);
    for (let i = 0; i < N; i++) {
      const z = rng.normal();
      const s1 = S * Math.exp(drift + vol * z);
      if (antithetic) {
        const s2 = S * Math.exp(drift - vol * z);
        samples[i] = disc * 0.5 * (Math.max(s1 - K, 0) + Math.max(s2 - K, 0));
        controls[i] = 0.5 * (s1 + s2) - fwd;
      } else {
        samples[i] = disc * Math.max(s1 - K, 0);
        controls[i] = s1 - fwd;
      }
    }
    let b = 0;
    if (control) {
      let cov = 0;
      let v = 0;
      const m = mean(samples);
      for (let i = 0; i < N; i++) {
        cov += (samples[i] - m) * controls[i];
        v += controls[i] * controls[i];
      }
      b = v > 0 ? cov / v : 0;
      for (let i = 0; i < N; i++) samples[i] -= b * controls[i];
    }
    // running estimate at checkpoints
    const xs: number[] = [];
    const est: number[] = [];
    const lo: number[] = [];
    const hi: number[] = [];
    let sum = 0;
    let sumSq = 0;
    let next = 10;
    for (let i = 0; i < N; i++) {
      sum += samples[i];
      sumSq += samples[i] * samples[i];
      const n = i + 1;
      if (n >= next || n === N) {
        const m = sum / n;
        const se = Math.sqrt(Math.max(0, sumSq / n - m * m) / n);
        xs.push(n);
        est.push(m);
        lo.push(m - 1.96 * se);
        hi.push(m + 1.96 * se);
        next = Math.ceil(next * 1.08);
      }
    }
    const m = sum / N;
    const se = Math.sqrt(Math.max(0, sumSq / N - m * m) / N);
    return { xs, est, lo, hi, m, se };
  }, [N, K, sigma, antithetic, control, seed]);

  const yd = extent([...sim.lo.slice(3), ...sim.hi.slice(3), exact], 0.1);

  return (
    <LabFrame
      compact={props.compact}
      stats={
        <>
          <Stat label="Monte Carlo price" value={money(sim.m, 4)} tone="brand" />
          <Stat label="Black–Scholes price" value={money(exact, 4)} />
          <Stat label="Standard error" value={fmt(sim.se, 4)} sub={`95% CI ± ${fmt(1.96 * sim.se, 4)}`} />
          <Stat label="Actual error" value={fmt(sim.m - exact, 4)} sub={`${fmt(Math.abs(sim.m - exact) / sim.se, 1)} standard errors`} />
        </>
      }
      controls={
        <>
          <Slider label="Number of paths" value={logN} min={2} max={5.5} step={0.1} onChange={setLogN} format={() => N.toLocaleString()} />
          <Slider label="Strike K" value={K} min={60} max={180} step={1} onChange={setK} format={(v) => money(v, 0)} />
          <Slider label="Volatility σ" value={sigma} min={0.05} max={0.8} step={0.01} onChange={setSigma} format={(v) => pct(v, 0)} />
          <Toggle checked={antithetic} onChange={setAntithetic} label="Antithetic variates" description="Pair each Z with −Z" />
          <Toggle checked={control} onChange={setControl} label="Control variate" description="Use S_T, whose mean is known" />
        </>
      }
      actions={<RerollButton onClick={reroll} />}
    >
      <ChartCard title="Running estimate of a 1-year call price with 95% confidence band">
        <Plot
          height={props.compact ? 260 : 330}
          xDomain={[sim.xs[0] ?? 1, N]}
          yDomain={yd}
          xLabel="Paths simulated"
          xFormat={(v) => (v >= 1000 ? `${Math.round(v / 1000)}K` : String(Math.round(v)))}
          yFormat={(v) => `$${fmt(v, 2)}`}
          legend={[
            { label: 'Monte Carlo estimate', color: C.blue },
            { label: '95% confidence band', color: C.blue, kind: 'box' },
            { label: 'Black–Scholes', color: C.orange, dashed: true },
          ]}
          crosshair={(x) => {
            const i = nearestIndex(sim.xs, x);
            return { x: sim.xs[i], title: `${sim.xs[i].toLocaleString()} paths`, rows: [{ label: 'estimate', value: money(sim.est[i], 4), color: C.blue }, { label: 'half-width', value: fmt((sim.hi[i] - sim.lo[i]) / 2, 4) }] };
          }}
        >
          {(s) => (
            <>
              <Band s={s} xs={sim.xs} lower={sim.lo} upper={sim.hi} color={C.blue} opacity={0.14} />
              <HLine s={s} y={exact} color={C.orange} />
              <Line s={s} xs={sim.xs} ys={sim.est} color={C.blue} />
            </>
          )}
        </Plot>
      </ChartCard>
      <Note>The error shrinks like σ/√N: 100× the paths buys one more correct digit. Variance reduction lowers σ instead — often a much cheaper way to get accuracy.</Note>
    </LabFrame>
  );
}

/* ------------------------------- Delta hedging ------------------------------- */

export function DeltaHedging(props: WidgetProps) {
  const [impVol, setImpVol] = useState(num(props, 'implied', 0.2));
  const [realVol, setRealVol] = useState(num(props, 'realized', 0.2));
  const [every, setEvery] = useState(1);
  const [seed, reroll] = useSeed();
  const S0 = 100;
  const K = 100;
  const T = 0.25;
  const r = 0.02;
  const mu = 0.05;

  const sim = useMemo(() => {
    const rng = new Random(seed);
    const tradingDays = 63;
    const steps = Math.max(1, Math.round(tradingDays / every));
    const dt = T / steps;
    const premium = blackScholes({ S: S0, K, T, r, sigma: impVol, type: 'call' }).price;
    const pnls: number[] = [];
    let samplePath: { t: number[]; S: number[]; pnl: number[] } | null = null;
    const M = 600;
    for (let m = 0; m < M; m++) {
      let S = S0;
      let delta = blackScholes({ S, K, T, r, sigma: impVol, type: 'call' }).delta;
      let cash = premium - delta * S;
      const track = m === 0 ? { t: [0], S: [S0], pnl: [0] } : null;
      for (let k = 1; k <= steps; k++) {
        S *= Math.exp((mu - 0.5 * realVol * realVol) * dt + realVol * Math.sqrt(dt) * rng.normal());
        cash *= Math.exp(r * dt);
        const tau = T - k * dt;
        if (k < steps) {
          const nd = blackScholes({ S, K, T: tau, r, sigma: impVol, type: 'call' }).delta;
          cash -= (nd - delta) * S;
          delta = nd;
        }
        if (track) {
          const optVal = tau > 1e-9 ? blackScholes({ S, K, T: tau, r, sigma: impVol, type: 'call' }).price : Math.max(S - K, 0);
          track.t.push(k * dt * 365);
          track.S.push(S);
          track.pnl.push(cash + delta * S - optVal);
        }
      }
      pnls.push(cash + delta * S - Math.max(S - K, 0));
      if (track) samplePath = track;
    }
    const vega = blackScholes({ S: S0, K, T, r, sigma: impVol, type: 'call' }).vega;
    return { pnls, samplePath: samplePath!, approx: vega * (impVol - realVol), premium };
  }, [impVol, realVol, every, seed]);

  const bins = histogram(sim.pnls, 40);
  const avg = mean(sim.pnls);
  const sd = std(sim.pnls);

  return (
    <LabFrame
      compact={props.compact}
      stats={
        <>
          <Stat label="Premium collected" value={money(sim.premium)} sub={`at ${pct(impVol, 0)} implied`} />
          <Stat label="Average hedged P&L" value={money(avg)} tone={avg >= 0 ? 'good' : 'bad'} />
          <Stat label="P&L std. dev." value={money(sd)} />
          <Stat label="Theory ≈ vega × (σ_imp − σ_real)" value={money(sim.approx)} />
        </>
      }
      controls={
        <>
          <Slider label="Implied vol (what you sold at)" value={impVol} min={0.05} max={0.6} step={0.01} onChange={setImpVol} format={(v) => pct(v, 0)} />
          <Slider label="Realized vol (what happens)" value={realVol} min={0.05} max={0.6} step={0.01} onChange={setRealVol} format={(v) => pct(v, 0)} />
          <Slider label="Re-hedge every … trading days" value={every} min={1} max={21} step={1} onChange={setEvery} />
          <Note>You sell one 3-month at-the-money call and delta-hedge it with stock, financing at r = 2%. 600 simulated paths.</Note>
        </>
      }
      actions={<RerollButton onClick={reroll} />}
    >
      <ChartCard title="Distribution of hedged P&L at expiry">
        <Plot
          height={props.compact ? 240 : 290}
          xDomain={[bins[0]?.x0 ?? -1, bins[bins.length - 1]?.x1 ?? 1]}
          yDomain={[0, Math.max(...bins.map((b) => b.count)) * 1.12]}
          xLabel="P&L per option ($)"
          yLabel="Paths"
        >
          {(s) => (
            <>
              <Bars s={s} bars={bins.map((b) => ({ x0: b.x0, x1: b.x1, y: b.count }))} color={(b) => ((b.x0 + b.x1) / 2 >= 0 ? C.blue : C.orange)} />
              <VLine s={s} x={0} dashed={false} color="var(--chart-axis)" width={1} />
              <VLine s={s} x={avg} label={`mean ${money(avg)}`} color="var(--qv-ink)" />
            </>
          )}
        </Plot>
      </ChartCard>
      <ChartCard title="One path: mark-to-market P&L of the hedged short call">
        <Plot height={180} xDomain={[0, T * 365]} yDomain={extent(sim.samplePath.pnl, 0.15, true)} xLabel="Calendar days" yFormat={(v) => money(v, 2)}>
          {(s) => (
            <>
              <HLine s={s} y={0} dashed={false} color="var(--chart-axis)" width={1} />
              <Line s={s} xs={sim.samplePath.t} ys={sim.samplePath.pnl} color={C.violet} />
            </>
          )}
        </Plot>
      </ChartCard>
      <Note>A delta-hedged option is a bet on volatility: each step you earn ≈ ½Γ S²(σ²_imp − σ²_real)Δt. Sell vol above what is realized and you profit on average; hedge less often and luck (dispersion) grows.</Note>
    </LabFrame>
  );
}

/* ------------------------------ Implied volatility ------------------------------ */

export function ImpliedVolLab(props: WidgetProps) {
  const [type, setType] = useState<OptionType>(str(props, 'type', 'call') as OptionType);
  const [S, setS] = useState(100);
  const [K, setK] = useState(num(props, 'K', 105));
  const [days, setDays] = useState(90);
  const [price, setPrice] = useState(num(props, 'price', 4.5));
  const [guess, setGuess] = useState(0.8);
  const r = 0.03;
  const T = days / 365;
  const res = impliedVol(price, { S, K, T, r, type }, { guess, tol: 1e-10 });
  const curveXs = Array.from({ length: 200 }, (_, i) => 0.01 + (1.49 * i) / 199);
  const curve = curveXs.map((v) => blackScholes({ S, K, T, r, sigma: v, type }).price);
  const lowerBound = type === 'call' ? Math.max(0, S - K * Math.exp(-r * T)) : Math.max(0, K * Math.exp(-r * T) - S);

  return (
    <LabFrame
      compact={props.compact}
      stats={
        <>
          <Stat label="Implied volatility" value={Number.isFinite(res.sigma) ? pct(res.sigma, 2) : 'none'} tone="brand" />
          <Stat label="Newton iterations" value={res.steps.length || '—'} />
          <Stat label="Arbitrage-free range" value={`${money(lowerBound)} – ${money(type === 'call' ? S : K * Math.exp(-r * T))}`} />
          <Stat label="Vega at solution" value={Number.isFinite(res.sigma) ? fmt(blackScholes({ S, K, T, r, sigma: res.sigma, type }).vega / 100, 3) : '—'} sub="per vol point" />
        </>
      }
      controls={
        <>
          <Segmented value={type} onChange={setType} options={[{ value: 'call', label: 'Call' }, { value: 'put', label: 'Put' }]} />
          <NumberField label="Market price of the option" value={price} onChange={setPrice} step={0.05} min={0} suffix="$" />
          <Slider label="Spot S" value={S} min={50} max={150} step={0.5} onChange={setS} format={(v) => money(v, 1)} />
          <Slider label="Strike K" value={K} min={50} max={150} step={1} onChange={setK} format={(v) => money(v, 0)} />
          <Slider label="Days to expiry" value={days} min={1} max={730} onChange={setDays} />
          <Slider label="Starting guess" value={guess} min={0.05} max={1.5} step={0.01} onChange={setGuess} format={(v) => pct(v, 0)} />
        </>
      }
    >
      <ChartCard title="Black–Scholes price as a function of volatility">
        <Plot
          height={props.compact ? 250 : 320}
          xDomain={[0, 1.5]}
          yDomain={extent([...curve, price], 0.08, true)}
          xLabel="Volatility σ"
          xFormat={(v) => `${Math.round(v * 100)}%`}
          yFormat={(v) => money(v, 0)}
          legend={[
            { label: 'Model price', color: C.blue },
            { label: 'Market price', color: C.orange, dashed: true },
            { label: 'Newton iterates', color: C.violet, kind: 'dot' },
          ]}
        >
          {(s) => (
            <>
              <Line s={s} xs={curveXs} ys={curve} color={C.blue} width={2.5} />
              <HLine s={s} y={price} color={C.orange} />
              {res.steps.map((st, i) => {
                const next = res.steps[i + 1];
                return next ? <line key={i} x1={s.x(st.sigma)} y1={s.y(st.price)} x2={s.x(next.sigma)} y2={s.y(price)} stroke={C.violet} strokeWidth={1.4} strokeDasharray="4 3" /> : null;
              })}
              <Dots s={s} points={res.steps.map((st) => [st.sigma, st.price] as [number, number])} color={C.violet} />
            </>
          )}
        </Plot>
      </ChartCard>
      {res.steps.length > 0 && (
        <div className="overflow-x-auto rounded-2xl border border-line">
          <table className="tabular w-full text-xs sm:text-sm">
            <thead className="bg-surface-2 text-left text-muted">
              <tr>
                <th className="px-2.5 py-2 font-semibold sm:px-4">Step</th>
                <th className="px-2.5 py-2 font-semibold sm:px-4">σ</th>
                <th className="px-2.5 py-2 font-semibold sm:px-4">Model price</th>
                <th className="px-2.5 py-2 font-semibold sm:px-4">Error</th>
              </tr>
            </thead>
            <tbody>
              {res.steps.slice(0, 8).map((st, i) => (
                <tr key={i} className={cn('border-t border-line', i === res.steps.length - 1 && 'bg-violet-500/[0.06]')}>
                  <td className="px-2.5 py-1.5 whitespace-nowrap sm:px-4 text-muted">{i}</td>
                  <td className="px-2.5 py-1.5 whitespace-nowrap sm:px-4 font-mono text-ink">{pct(st.sigma, 4)}</td>
                  <td className="px-2.5 py-1.5 whitespace-nowrap sm:px-4 font-mono text-ink">{fmt(st.price, 6)}</td>
                  <td className="px-2.5 py-1.5 whitespace-nowrap sm:px-4 font-mono text-ink">{(st.price - price).toExponential(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {!Number.isFinite(res.sigma) && <Note>No volatility reproduces this price — it lies outside the no-arbitrage bounds shown above.</Note>}
      <Note>Newton–Raphson: σₙ₊₁ = σₙ − (BS(σₙ) − price)/vega(σₙ). Because price is monotone in σ, the solution is unique when it exists.</Note>
    </LabFrame>
  );
}
