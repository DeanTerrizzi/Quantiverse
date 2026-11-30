import { useMemo, useRef, useState } from 'react';
import { Play, Square } from 'lucide-react';
import { C, Dots, extent, HLine, Label, Line, nearestIndex, Plot } from '@/components/charts';
import { Button, Segmented, Slider, Stat } from '@/components/ui';
import { fmt, pct } from '@/lib/format';
import { hestonCalls, hestonSmile, type HestonParams } from '@/lib/heston';
import { useAnimationFrame, useSeed } from '@/lib/hooks';
import { nelderMeadSteps, type NelderMeadResult } from '@/lib/optimize';
import { blackScholes, normCdf } from '@/lib/quant';
import { Random } from '@/lib/random';
import { linearRegression, linspace } from '@/lib/stats';
import { ChartCard, LabFrame, Note, RerollButton, num, str, type WidgetProps } from '../common';

/* ================================ Heston ================================= */

const S0 = 100;
const RATE = 0.02;
const SMILE_TENORS = [
  { T: 1 / 12, label: '1M', color: C.blue },
  { T: 0.5, label: '6M', color: C.orange },
  { T: 2, label: '2Y', color: C.aqua },
];

interface MarketPreset {
  label: string;
  /** Quadratic smile in log-moneyness k = ln(K/F): σ = a + b·k + c·k² per quoted maturity. */
  quotes: { T: number; a: number; b: number; c: number; kMax: number }[];
}

/** Stylised (synthetic) market smiles — shaped like real markets, not taken from any data vendor. */
const MARKETS: Record<string, MarketPreset> = {
  equity: {
    label: 'Equity index',
    quotes: [
      { T: 0.25, a: 0.16, b: -0.42, c: 0.55, kMax: 0.18 },
      { T: 1, a: 0.18, b: -0.24, c: 0.22, kMax: 0.3 },
    ],
  },
  fx: {
    label: 'FX pair',
    quotes: [
      { T: 0.25, a: 0.085, b: -0.03, c: 1.1, kMax: 0.1 },
      { T: 1, a: 0.09, b: -0.02, c: 0.45, kMax: 0.2 },
    ],
  },
  stock: {
    label: 'Single stock',
    quotes: [
      { T: 0.25, a: 0.34, b: -0.22, c: 0.7, kMax: 0.3 },
      { T: 1, a: 0.31, b: -0.14, c: 0.25, kMax: 0.45 },
    ],
  },
  commodity: {
    label: 'Commodity',
    quotes: [
      { T: 0.25, a: 0.3, b: 0.22, c: 0.5, kMax: 0.3 },
      { T: 1, a: 0.28, b: 0.12, c: 0.2, kMax: 0.45 },
    ],
  },
};

interface Quote {
  T: number;
  K: number;
  iv: number;
  price: number;
  vega: number;
}

function marketQuotes(preset: MarketPreset): Quote[] {
  const out: Quote[] = [];
  for (const q of preset.quotes) {
    const F = S0 * Math.exp(RATE * q.T);
    for (const k of linspace(-q.kMax, q.kMax, 9)) {
      const K = F * Math.exp(k);
      const iv = q.a + q.b * k + q.c * k * k;
      const bs = blackScholes({ S: S0, K, T: q.T, r: RATE, sigma: iv, type: 'call' });
      out.push({ T: q.T, K, iv, price: bs.price, vega: Math.max(bs.vega, 1e-3) });
    }
  }
  return out;
}

const toX = (p: HestonParams) => [Math.log(p.v0), Math.log(p.theta), Math.log(p.kappa), Math.log(p.xi), Math.atanh(p.rho)];
function fromX(x: number[]): HestonParams {
  const c = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
  return {
    v0: c(Math.exp(x[0]), 0.0004, 1.2),
    theta: c(Math.exp(x[1]), 0.0004, 1.2),
    kappa: c(Math.exp(x[2]), 0.05, 15),
    xi: c(Math.exp(x[3]), 0.02, 2.5),
    rho: c(Math.tanh(x[4]), -0.98, 0.98),
  };
}

/** Vega-weighted price errors ≈ implied-vol errors, without inverting Black–Scholes inside the loop. */
function calibrationError(p: HestonParams, quotes: Quote[]): number {
  const byT = new Map<number, Quote[]>();
  for (const q of quotes) byT.set(q.T, [...(byT.get(q.T) ?? []), q]);
  let sse = 0;
  for (const [T, qs] of byT) {
    const prices = hestonCalls(S0, qs.map((q) => q.K), T, RATE, 0, p);
    qs.forEach((q, i) => {
      const e = (prices[i] - q.price) / q.vega;
      sse += e * e;
    });
  }
  return Math.sqrt(sse / quotes.length);
}

function ivRmse(p: HestonParams, quotes: Quote[]): number {
  const byT = new Map<number, Quote[]>();
  for (const q of quotes) byT.set(q.T, [...(byT.get(q.T) ?? []), q]);
  let sse = 0;
  let n = 0;
  for (const [T, qs] of byT) {
    const ivs = hestonSmile(S0, qs.map((q) => q.K), T, RATE, 0, p);
    qs.forEach((q, i) => {
      if (Number.isFinite(ivs[i])) {
        sse += (ivs[i] - q.iv) ** 2;
        n++;
      }
    });
  }
  return n ? Math.sqrt(sse / n) : NaN;
}

export function HestonLab(props: WidgetProps) {
  const [mode, setMode] = useState<'explore' | 'calibrate'>(str(props, 'mode', 'explore'));
  const [view, setView] = useState<'term' | 'density'>('term');
  const [p, setP] = useState<HestonParams>({
    v0: num(props, 'vol0', 0.2) ** 2,
    theta: num(props, 'volLong', 0.22) ** 2,
    kappa: num(props, 'kappa', 2),
    xi: num(props, 'xi', 0.6),
    rho: num(props, 'rho', -0.7),
  });
  const [market, setMarket] = useState<string>(str(props, 'market', 'equity'));
  const [running, setRunning] = useState(false);
  const [iters, setIters] = useState(0);
  const gen = useRef<Generator<NelderMeadResult, NelderMeadResult> | null>(null);
  const set = (patch: Partial<HestonParams>) => setP((q) => ({ ...q, ...patch }));

  const quotes = useMemo(() => marketQuotes(MARKETS[market] ?? MARKETS.equity), [market]);

  /* ----- explore: smiles at three tenors ----- */
  const moneyness = useMemo(() => linspace(0.7, 1.3, 49), []);
  const smiles = useMemo(
    () => (mode === 'explore' ? SMILE_TENORS.map((t) => hestonSmile(S0, moneyness.map((m) => m * S0), t.T, RATE, 0, p)) : []),
    [mode, moneyness, p],
  );

  /* ----- calibrate: model smiles at the quoted tenors ----- */
  const calib = useMemo(() => {
    if (mode !== 'calibrate') return null;
    const preset = MARKETS[market] ?? MARKETS.equity;
    return preset.quotes.map((q) => {
      const F = S0 * Math.exp(RATE * q.T);
      const ks = linspace(-q.kMax * 1.15, q.kMax * 1.15, 41);
      const strikes = ks.map((k) => F * Math.exp(k));
      return { T: q.T, ks, iv: hestonSmile(S0, strikes, q.T, RATE, 0, p) };
    });
  }, [mode, market, p]);
  const rmse = useMemo(() => (mode === 'calibrate' ? ivRmse(p, quotes) : NaN), [mode, p, quotes]);

  /* ----- term structure of ATM vol vs. the model's "fair" variance ----- */
  const terms = useMemo(() => linspace(0.05, 3, 25), []);
  const atmTerm = useMemo(() => (mode === 'explore' && view === 'term' ? terms.map((T) => hestonSmile(S0, [S0 * Math.exp(RATE * T)], T, RATE, 0, p)[0]) : []), [mode, view, terms, p]);
  const fairVol = terms.map((T) => {
    const x = p.kappa * T;
    return Math.sqrt(p.theta + (p.v0 - p.theta) * ((1 - Math.exp(-x)) / x));
  });

  /* ----- 6-month risk-neutral density via Breeden–Litzenberger ----- */
  const density = useMemo(() => {
    if (mode !== 'explore' || view !== 'density') return null;
    const T = 0.5;
    const Ks = linspace(50, 160, 221);
    const dK = Ks[1] - Ks[0];
    const calls = hestonCalls(S0, Ks, T, RATE, 0, p);
    const atm = hestonSmile(S0, [S0 * Math.exp(RATE * T)], T, RATE, 0, p)[0];
    const xs: number[] = [];
    const heston: number[] = [];
    const logn: number[] = [];
    const F = S0 * Math.exp(RATE * T);
    const sd = atm * Math.sqrt(T);
    for (let i = 1; i < Ks.length - 1; i++) {
      const K = Ks[i];
      xs.push(K);
      heston.push(Math.max(0, (Math.exp(RATE * T) * (calls[i - 1] - 2 * calls[i] + calls[i + 1])) / (dK * dK)));
      const z = (Math.log(K / F) + 0.5 * sd * sd) / sd;
      logn.push(Math.exp(-0.5 * z * z) / (K * sd * Math.sqrt(2 * Math.PI)));
    }
    const left = xs.reduce((s, K, i) => (K < 80 ? s + heston[i] * dK : s), 0);
    const leftLn = normCdf((Math.log(80 / F) + 0.5 * sd * sd) / sd);
    return { xs, heston, logn, left, leftLn };
  }, [mode, view, p]);

  /* ----- stats ----- */
  const sixM = useMemo(() => hestonSmile(S0, [90, S0 * Math.exp(RATE * 0.5), 110], 0.5, RATE, 0, p), [p]);
  const feller = 2 * p.kappa * p.theta >= p.xi * p.xi;

  /* ----- animated calibration ----- */
  const startCalibration = () => {
    gen.current = nelderMeadSteps((x) => calibrationError(fromX(x), quotes), toX(p), { step: 0.3, maxIter: 600, tol: 1e-9 });
    setIters(0);
    setRunning(true);
  };
  useAnimationFrame(() => {
    const g = gen.current;
    if (!g) return;
    const t0 = performance.now();
    let last: NelderMeadResult | null = null;
    let done = false;
    while (performance.now() - t0 < 18) {
      const r = g.next();
      last = r.value;
      if (r.done) {
        done = true;
        break;
      }
    }
    if (last) {
      setP(fromX(last.x));
      setIters(last.iterations);
    }
    if (done) {
      gen.current = null;
      setRunning(false);
    }
  }, running);
  const stop = () => {
    gen.current = null;
    setRunning(false);
  };

  const smileDomain = extent(smiles.flat().filter(Number.isFinite), 0.1);
  const calibDomain = calib ? extent([...calib.flatMap((c) => c.iv).filter(Number.isFinite), ...quotes.map((q) => q.iv)], 0.1) : ([0, 1] as [number, number]);

  return (
    <LabFrame
      compact={props.compact}
      stats={
        mode === 'explore' ? (
          <>
            <Stat label="6M ATM implied vol" value={pct(sixM[1], 1)} sub={`spot vol √v₀ = ${pct(Math.sqrt(p.v0), 1)}`} tone="brand" />
            <Stat label="6M skew (90% − 110%)" value={`${fmt((sixM[0] - sixM[2]) * 100, 1)} pts`} />
            <Stat label="Feller 2κθ ≥ ξ²" value={feller ? 'Satisfied' : 'Violated'} tone={feller ? 'good' : 'bad'} sub={`${fmt(2 * p.kappa * p.theta, 3)} vs ${fmt(p.xi * p.xi, 3)}`} />
            <Stat label="Variance half-life" value={`${fmt(Math.LN2 / p.kappa, 2)}y`} sub="ln 2 / κ" />
          </>
        ) : (
          <>
            <Stat label="Fit error (RMSE)" value={Number.isFinite(rmse) ? `${fmt(rmse * 100, 2)} vol pts` : '—'} tone={rmse < 0.005 ? 'good' : rmse > 0.02 ? 'bad' : 'brand'} />
            <Stat label="Optimizer iterations" value={iters || '—'} sub="Nelder–Mead" />
            <Stat label="Fitted ρ" value={fmt(p.rho, 2)} />
            <Stat label="Feller 2κθ ≥ ξ²" value={feller ? 'Satisfied' : 'Violated'} tone={feller ? 'good' : 'bad'} />
          </>
        )
      }
      controls={
        <>
          <Segmented value={mode} onChange={(m) => {
              stop();
              setMode(m);
            }} options={[{ value: 'explore', label: 'Explore' }, { value: 'calibrate', label: 'Calibrate' }]} />
          {mode === 'calibrate' && (
            <div>
              <div className="mb-1.5 text-sm font-medium text-ink-soft">Market to fit</div>
              <Segmented size="sm" value={market} onChange={(m) => {
                  stop();
                  setMarket(m);
                }} options={Object.entries(MARKETS).map(([value, m]) => ({ value, label: m.label }))} />
            </div>
          )}
          <Slider label="Spot vol √v₀" value={Math.sqrt(p.v0)} min={0.05} max={0.7} step={0.005} onChange={(v) => set({ v0: v * v })} format={(v) => pct(v, 1)} />
          <Slider label="Long-run vol √θ" value={Math.sqrt(p.theta)} min={0.05} max={0.7} step={0.005} onChange={(v) => set({ theta: v * v })} format={(v) => pct(v, 1)} />
          <Slider label="Mean reversion κ" value={p.kappa} min={0.1} max={10} step={0.05} onChange={(v) => set({ kappa: v })} format={(v) => fmt(v, 2)} />
          <Slider label="Vol of vol ξ" value={p.xi} min={0.05} max={2} step={0.01} onChange={(v) => set({ xi: v })} format={(v) => fmt(v, 2)} />
          <Slider label="Correlation ρ" value={p.rho} min={-0.95} max={0.95} step={0.01} onChange={(v) => set({ rho: v })} format={(v) => fmt(v, 2)} />
          {mode === 'explore' && <Segmented size="sm" value={view} onChange={setView} options={[{ value: 'term', label: 'ATM term structure' }, { value: 'density', label: '6M density' }]} />}
        </>
      }
      actions={
        mode === 'calibrate' ? (
          running ? (
            <Button variant="secondary" size="sm" onClick={stop}>
              <Square className="h-4 w-4" /> Stop
            </Button>
          ) : (
            <Button variant="primary" size="sm" onClick={startCalibration}>
              <Play className="h-4 w-4" /> Calibrate
            </Button>
          )
        ) : undefined
      }
    >
      {mode === 'explore' ? (
        <>
          <ChartCard title="Implied volatility smile by maturity">
            <Plot
              height={props.compact ? 250 : 300}
              xDomain={[0.7, 1.3]}
              yDomain={smileDomain}
              xLabel="Strike / spot"
              xFormat={(v) => `${Math.round(v * 100)}%`}
              yFormat={(v) => `${Math.round(v * 100)}%`}
              legend={SMILE_TENORS.map((t) => ({ label: t.label, color: t.color }))}
              crosshair={(x) => {
                const i = nearestIndex(moneyness, x);
                return { x: moneyness[i], title: `Strike ${Math.round(moneyness[i] * 100)}% of spot`, rows: SMILE_TENORS.map((t, j) => ({ label: t.label, value: Number.isFinite(smiles[j]?.[i]) ? pct(smiles[j][i], 2) : '—', color: t.color })) };
              }}
            >
              {(s) => (
                <>
                  {SMILE_TENORS.map((t, j) => (
                    <Line key={t.label} s={s} xs={moneyness} ys={smiles[j] ?? []} color={t.color} width={2.5} />
                  ))}
                </>
              )}
            </Plot>
          </ChartCard>
          {view === 'term' ? (
            <ChartCard title="ATM implied vol vs. maturity">
              <Plot
                height={props.compact ? 200 : 230}
                xDomain={[0, 3]}
                yDomain={extent([...atmTerm, ...fairVol, Math.sqrt(p.theta)], 0.12)}
                xLabel="Maturity (years)"
                yFormat={(v) => `${fmt(v * 100, 0)}%`}
                legend={[
                  { label: 'ATM implied vol', color: C.blue },
                  { label: '√ expected average variance', color: C.orange, dashed: true },
                  { label: 'Long-run vol √θ', color: C.muted, dashed: true },
                ]}
                crosshair={(x) => {
                  const i = nearestIndex(terms, x);
                  return { x: terms[i], title: `T = ${fmt(terms[i], 2)}y`, rows: [{ label: 'ATM vol', value: pct(atmTerm[i], 2), color: C.blue }, { label: 'fair vol', value: pct(fairVol[i], 2), color: C.orange }] };
                }}
              >
                {(s) => (
                  <>
                    <HLine s={s} y={Math.sqrt(p.theta)} />
                    <Line s={s} xs={terms} ys={fairVol} color={C.orange} dashed />
                    <Line s={s} xs={terms} ys={atmTerm} color={C.blue} width={2.5} />
                  </>
                )}
              </Plot>
            </ChartCard>
          ) : (
            density && (
              <ChartCard title="Risk-neutral density of the 6-month price (Breeden–Litzenberger)">
                <Plot
                  height={props.compact ? 200 : 230}
                  xDomain={[50, 160]}
                  yDomain={[0, Math.max(...density.heston, ...density.logn) * 1.1]}
                  xLabel="Price in 6 months"
                  xFormat={(v) => `$${Math.round(v)}`}
                  yFormat={(v) => fmt(v, 3)}
                  legend={[
                    { label: 'Heston density', color: C.blue },
                    { label: 'Lognormal, same ATM vol', color: C.orange, dashed: true },
                  ]}
                >
                  {(s) => (
                    <>
                      <Line s={s} xs={density.xs} ys={density.logn} color={C.orange} dashed />
                      <Line s={s} xs={density.xs} ys={density.heston} color={C.blue} width={2.5} />
                    </>
                  )}
                </Plot>
                <Note>
                  P(price below $80): Heston {pct(density.left, 1)} vs lognormal {pct(density.leftLn, 1)}. Negative correlation moves probability into the left tail — that is the skew.
                </Note>
              </ChartCard>
            )
          )}
        </>
      ) : (
        calib && (
          <ChartCard title={`Fit Heston to the ${MARKETS[market]?.label.toLowerCase()} smiles (dots = market quotes)`}>
            <Plot
              height={props.compact ? 280 : 360}
              xDomain={[Math.min(...calib.map((c) => c.ks[0])), Math.max(...calib.map((c) => c.ks[c.ks.length - 1]))]}
              yDomain={calibDomain}
              xLabel="Log-moneyness ln(K/F)"
              xFormat={(v) => fmt(v, 2)}
              yFormat={(v) => `${Math.round(v * 100)}%`}
              legend={[
                { label: '3M model', color: C.blue },
                { label: '3M market', color: C.blue, kind: 'dot' },
                { label: '1Y model', color: C.orange },
                { label: '1Y market', color: C.orange, kind: 'dot' },
              ]}
            >
              {(s) => (
                <>
                  {calib.map((c, j) => (
                    <Line key={c.T} s={s} xs={c.ks} ys={c.iv} color={j === 0 ? C.blue : C.orange} width={2.5} />
                  ))}
                  {calib.map((c, j) => (
                    <Dots key={`m${c.T}`} s={s} points={quotes.filter((q) => q.T === c.T).map((q) => [Math.log(q.K / (S0 * Math.exp(RATE * q.T))), q.iv] as [number, number])} color={j === 0 ? C.blue : C.orange} r={5} />
                  ))}
                </>
              )}
            </Plot>
            <Note>
              Start from any slider settings and press Calibrate: Nelder–Mead searches the five parameters to minimise vega-weighted price errors. Watch for the 3M skew — Heston often cannot make it steep enough without an extreme vol of vol. The market smiles here are stylised, not real data.
            </Note>
          </ChartCard>
        )
      )}
    </LabFrame>
  );
}

/* ============================ Rough volatility ============================ */

/** Fractional Gaussian noise by Hosking's (Durbin–Levinson) method — exact, O(n²). */
export function fractionalNoise(H: number, z: ArrayLike<number>): number[] {
  const n = z.length;
  const gamma = (k: number) => 0.5 * (Math.abs(k + 1) ** (2 * H) - 2 * Math.abs(k) ** (2 * H) + Math.abs(k - 1) ** (2 * H));
  const g = Array.from({ length: n }, (_, k) => gamma(k));
  const x = new Array<number>(n);
  x[0] = z[0];
  let phi: number[] = [];
  let v = 1;
  for (let t = 1; t < n; t++) {
    let acc = g[t];
    for (let j = 1; j < t; j++) acc -= phi[j - 1] * g[t - j];
    const ptt = acc / v;
    const next = new Array<number>(t);
    for (let j = 1; j < t; j++) next[j - 1] = phi[j - 1] - ptt * phi[t - j - 1];
    next[t - 1] = ptt;
    phi = next;
    v *= 1 - ptt * ptt;
    let m = 0;
    for (let j = 1; j <= t; j++) m += phi[j - 1] * x[t - j];
    x[t] = m + Math.sqrt(Math.max(v, 0)) * z[t];
  }
  return x;
}

/** Fit H from the scaling of E[(X(t+Δ) − X(t))²] ∝ Δ^{2H}. */
export function estimateHurst(path: number[], lags = [1, 2, 4, 8, 16, 32]): { H: number; points: [number, number][]; intercept: number } {
  const points: [number, number][] = lags.map((L) => {
    let s = 0;
    for (let i = L; i < path.length; i++) s += (path[i] - path[i - L]) ** 2;
    return [Math.log10(L), Math.log10(s / (path.length - L))];
  });
  const reg = linearRegression(
    points.map((p) => p[0]),
    points.map((p) => p[1]),
  );
  return { H: reg.beta / 2, points, intercept: reg.alpha };
}

const N_STEPS = 1000;
const SKEW_TICKS = [1 / 52, 1 / 12, 0.25, 1, 3];
const SKEW_LABELS = ['1w', '1m', '3m', '1y', '3y'];

export function RoughVol(props: WidgetProps) {
  const [H, setH] = useState(num(props, 'H', 0.1));
  const [eta, setEta] = useState(num(props, 'eta', 0.9));
  const [view, setView] = useState<'paths' | 'vol' | 'skew'>(str(props, 'view', 'paths'));
  const [seed, reroll] = useSeed();

  const z = useMemo(() => {
    const rng = new Random(seed);
    return Array.from({ length: N_STEPS }, () => rng.normal());
  }, [seed]);
  const ts = useMemo(() => linspace(0, 1, N_STEPS + 1), []);
  const build = (h: number) => {
    const noise = fractionalNoise(h, z);
    const scale = (1 / N_STEPS) ** h;
    const path = [0];
    for (const e of noise) path.push(path[path.length - 1] + e * scale);
    return path;
  };
  const fbm = useMemo(() => build(H), [H, z]); // eslint-disable-line react-hooks/exhaustive-deps
  const bm = useMemo(() => build(0.5), [z]); // eslint-disable-line react-hooks/exhaustive-deps
  const est = useMemo(() => estimateHurst(fbm), [fbm]);

  const volPath = (path: number[], h: number) => path.map((w, i) => 0.2 * Math.exp(eta * w - 0.5 * eta * eta * ts[i] ** (2 * h)));
  const roughVol = useMemo(() => volPath(fbm, H), [fbm, H, eta]); // eslint-disable-line react-hooks/exhaustive-deps
  const smoothVol = useMemo(() => volPath(bm, 0.5), [bm, eta]); // eslint-disable-line react-hooks/exhaustive-deps

  /* ATM skew term structure: exact Heston skew (finite differences of implied vol) vs. a rough power law */
  const skew = useMemo(() => {
    if (view !== 'skew') return null;
    const heston: HestonParams = { v0: 0.04, theta: 0.04, kappa: 2, xi: 0.6, rho: -0.7 };
    const taus = linspace(Math.log10(1 / 52), Math.log10(3), 30).map((l) => 10 ** l);
    const dk = 0.02;
    const hs = taus.map((T) => {
      const F = S0 * Math.exp(RATE * T);
      const [lo, hi] = hestonSmile(S0, [F * Math.exp(-dk), F * Math.exp(dk)], T, RATE, 0, heston);
      return Math.abs((hi - lo) / (2 * dk));
    });
    const anchor = hs[nearestIndex(taus, 1)];
    const rough = taus.map((T) => anchor * T ** (H - 0.5));
    return { lx: taus.map(Math.log10), hs: hs.map(Math.log10), rough: rough.map(Math.log10) };
  }, [view, H]);

  const character = H < 0.3 ? 'Rough' : H < 0.45 ? 'Somewhat rough' : H <= 0.55 ? 'Brownian' : 'Smooth / trending';

  return (
    <LabFrame
      compact={props.compact}
      stats={
        <>
          <Stat label="Hurst exponent H" value={fmt(H, 2)} tone="brand" sub={character} />
          <Stat label="Estimated H" value={fmt(est.H, 3)} sub="variogram estimate" />
          <Stat label="Increment correlation" value={fmt(2 ** (2 * H - 1) - 1, 2)} sub="consecutive steps" />
          <Stat label="Skew exponent" value={fmt(H - 0.5, 2)} sub="ATM skew ∝ τ^(H − ½)" />
        </>
      }
      controls={
        <>
          <Segmented value={view} onChange={setView} options={[{ value: 'paths', label: 'fBM paths' }, { value: 'vol', label: 'Vol path' }, { value: 'skew', label: 'Skew' }]} />
          <Slider label="Hurst exponent H" value={H} min={0.03} max={0.95} step={0.01} onChange={setH} format={(v) => fmt(v, 2)} />
          {view === 'vol' && <Slider label="Vol of log-vol η" value={eta} min={0.2} max={2.5} step={0.05} onChange={setEta} format={(v) => fmt(v, 2)} />}
          <Note>Every path uses the same random numbers, so you see the effect of H alone. H = ½ is ordinary Brownian motion.</Note>
        </>
      }
      actions={<RerollButton onClick={reroll} />}
    >
      {view === 'paths' && (
        <>
          <ChartCard title="Fractional Brownian motion vs. Brownian motion (same random numbers)">
            <Plot
              height={props.compact ? 240 : 290}
              xDomain={[0, 1]}
              yDomain={extent([...fbm, ...bm], 0.08)}
              xLabel="Time"
              legend={[
                { label: `fBM, H = ${fmt(H, 2)}`, color: C.blue },
                { label: 'Brownian motion, H = 0.5', color: C.orange },
              ]}
            >
              {(s) => (
                <>
                  <Line s={s} xs={ts} ys={bm} color={C.orange} width={1.5} opacity={0.8} />
                  <Line s={s} xs={ts} ys={fbm} color={C.blue} width={1.5} />
                </>
              )}
            </Plot>
          </ChartCard>
          <ChartCard title="Measuring roughness: log variogram vs. log lag (slope = 2H)">
            <Plot height={200} xDomain={[-0.1, 1.65]} yDomain={extent([...est.points.map((q) => q[1]), est.intercept, est.intercept + 2 * est.H * 1.6], 0.1)} xLabel="log₁₀ lag (steps)" yFormat={(v) => fmt(v, 1)} xFormat={(v) => fmt(v, 1)}>
              {(s) => (
                <>
                  <Line s={s} points={[[-0.1, est.intercept - 0.2 * est.H], [1.65, est.intercept + 3.3 * est.H]]} color={C.orange} dashed />
                  <Dots s={s} points={est.points} color={C.blue} r={5} />
                  <Label s={s} x={0.05} y={est.points[est.points.length - 1][1]} dy={4}>
                    slope {fmt(2 * est.H, 3)} → H ≈ {fmt(est.H, 3)}
                  </Label>
                </>
              )}
            </Plot>
          </ChartCard>
        </>
      )}
      {view === 'vol' && (
        <ChartCard title="Volatility path: σₜ = 20% · exp(η Wᴴₜ − ½η²t²ᴴ) over one year">
          <Plot
            height={props.compact ? 260 : 330}
            xDomain={[0, 1]}
            yDomain={[0, Math.max(...roughVol, ...smoothVol) * 1.05]}
            xLabel="Years"
            yFormat={(v) => `${Math.round(v * 100)}%`}
            legend={[
              { label: `Rough (H = ${fmt(H, 2)})`, color: C.blue },
              { label: 'Classical (H = 0.5)', color: C.orange },
            ]}
            crosshair={(x) => {
              const i = nearestIndex(ts, x);
              return { x: ts[i], title: `Day ${Math.round(ts[i] * 252)}`, rows: [{ label: 'rough', value: pct(roughVol[i], 1), color: C.blue }, { label: 'classical', value: pct(smoothVol[i], 1), color: C.orange }] };
            }}
          >
            {(s) => (
              <>
                <HLine s={s} y={0.2} />
                <Line s={s} xs={ts} ys={smoothVol} color={C.orange} width={1.5} opacity={0.85} />
                <Line s={s} xs={ts} ys={roughVol} color={C.blue} width={1.5} />
              </>
            )}
          </Plot>
          <Note>Gatheral, Jaisson &amp; Rosenbaum (2018) found that log realised volatility behaves like fBM with H ≈ 0.1 across many markets: far rougher than the H = 0.5 assumed by classical stochastic-vol models.</Note>
        </ChartCard>
      )}
      {view === 'skew' && skew && (
        <ChartCard title="ATM skew term structure (log–log)">
          <Plot
            height={props.compact ? 260 : 330}
            xDomain={[skew.lx[0], skew.lx[skew.lx.length - 1]]}
            yDomain={extent([...skew.hs, ...skew.rough], 0.08)}
            xLabel="Maturity"
            xTickValues={SKEW_TICKS.map(Math.log10)}
            xFormat={(v) => SKEW_LABELS[nearestIndex(SKEW_TICKS.map(Math.log10), v)]}
            yFormat={(v) => fmt(10 ** v, 2)}
            legend={[
              { label: 'Heston (exact)', color: C.blue },
              { label: `Rough vol power law τ^(${fmt(H - 0.5, 2)})`, color: C.orange },
            ]}
          >
            {(s) => (
              <>
                <Line s={s} xs={skew.lx} ys={skew.hs} color={C.blue} width={2.5} />
                <Line s={s} xs={skew.lx} ys={skew.rough} color={C.orange} width={2.5} />
              </>
            )}
          </Plot>
          <Note>Skew = |∂σ/∂k| at the money. Heston’s skew flattens to a constant as maturity shrinks; a rough model’s keeps steepening like τ^(H − ½), much like equity-index markets. Both curves are matched at one year.</Note>
        </ChartCard>
      )}
    </LabFrame>
  );
}
