import { useMemo, useState } from 'react';
import { C, Dots, extent, HLine, Label, Line, nearestIndex, Plot, VLine } from '@/components/charts';
import { Segmented, Slider, Stat } from '@/components/ui';
import { fmt, money, pct, signed } from '@/lib/format';
import { useSeed } from '@/lib/hooks';
import { Random } from '@/lib/random';
import { linspace } from '@/lib/stats';
import { ChartCard, LabFrame, Note, RerollButton, num, str, type WidgetProps } from '../common';

/* ============================ Futures curves & roll yield ============================ */

interface Carry {
  r: number;
  /** Storage cost (per year, continuous). */
  u: number;
  /** Convenience (or dividend) yield. */
  y: number;
  /** Seasonal amplitude (log scale), peaking in January. */
  season: number;
}

const CURVE_PRESETS: Record<string, { label: string; carry: Carry }> = {
  contango: { label: 'Oil · contango', carry: { r: 0.04, u: 0.08, y: 0, season: 0 } },
  backwardation: { label: 'Oil · backwardation', carry: { r: 0.04, u: 0.03, y: 0.2, season: 0 } },
  gold: { label: 'Gold', carry: { r: 0.04, u: 0.003, y: 0.003, season: 0 } },
  equity: { label: 'Equity index', carry: { r: 0.04, u: 0, y: 0.015, season: 0 } },
  natgas: { label: 'Natural gas', carry: { r: 0.04, u: 0.06, y: 0.03, season: 0.18 } },
};

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const START_MONTH = 3; // the simulation starts in April
const seasonal = (calendarMonth: number, amp: number) => Math.exp(amp * Math.cos((2 * Math.PI * calendarMonth) / 12));

/** Futures price for delivery m months from "now" (calendar month `now`), given spot S. */
function futures(S: number, months: number, now: number, c: Carry): number {
  return S * Math.exp(((c.r + c.u - c.y) * months) / 12) * (seasonal(now + months, c.season) / seasonal(now, c.season));
}

export function FuturesCurve(props: WidgetProps) {
  const [preset, setPreset] = useState<string>(str(props, 'preset', 'contango'));
  const [carry, setCarry] = useState<Carry>(CURVE_PRESETS[str(props, 'preset', 'contango')]?.carry ?? CURVE_PRESETS.contango.carry);
  const [seed, reroll] = useSeed();
  const set = (patch: Partial<Carry>) => {
    setPreset('custom');
    setCarry((c) => ({ ...c, ...patch }));
  };
  const c = carry.r + carry.u - carry.y;
  const S0 = 100;

  const months = Array.from({ length: 25 }, (_, i) => i);
  const curve = months.map((m) => futures(S0, m, START_MONTH, carry));

  /* Five years of monthly rolling: hold the 2nd contract for a month, then roll. Spot is a seasonal log-OU process. */
  const sim = useMemo(() => {
    const rng = new Random(seed);
    const n = 60;
    const dt = 1 / 12;
    const kappa = 1.2;
    const sigma = 0.32;
    let x = 0;
    const spot = [S0];
    const er = [1];
    const tr = [1];
    for (let k = 1; k <= n; k++) {
      x += -kappa * x * dt + sigma * Math.sqrt(dt) * rng.normal();
      const now = START_MONTH + k;
      const S = S0 * Math.exp(x) * (seasonal(now, carry.season) / seasonal(START_MONTH, carry.season));
      const prevS = spot[k - 1];
      // bought last month at F(t, t+2); sell now at F(t+1, t+2) = futures(S, 1 month)
      const bought = futures(prevS, 2, now - 1, carry);
      const sold = futures(S, 1, now, carry);
      const ret = sold / bought - 1;
      er.push(er[k - 1] * (1 + ret));
      tr.push(tr[k - 1] * (1 + ret + (Math.exp(carry.r * dt) - 1)));
      spot.push(S);
    }
    return { t: Array.from({ length: n + 1 }, (_, i) => i / 12), spot: spot.map((s) => s / S0), er, tr };
  }, [seed, carry]);

  const spread12 = curve[12] / curve[1] - 1;
  const shape = Math.abs(spread12) < 0.005 ? 'Flat' : spread12 > 0 ? 'Contango' : 'Backwardation';
  const rollYield = Math.log(curve[1] / curve[2]) * 12;
  const last = sim.t.length - 1;

  return (
    <LabFrame
      compact={props.compact}
      stats={
        <>
          <Stat label="Curve shape" value={shape} sub={`12M vs 1M: ${signed(spread12 * 100, 1)}%`} tone={shape === 'Backwardation' ? 'good' : shape === 'Contango' ? 'bad' : undefined} />
          <Stat label="Net carry r + u − y" value={pct(c, 1)} sub="per year" />
          <Stat label="Roll yield, annualised" value={`${signed(rollYield * 100, 1)}%`} tone={rollYield >= 0 ? 'good' : 'bad'} />
          <Stat label="5y: spot vs. futures" value={`${signed((sim.spot[last] - 1) * 100, 0)}% vs ${signed((sim.tr[last] - 1) * 100, 0)}%`} sub="rolled, with interest" />
        </>
      }
      controls={
        <>
          <div>
            <div className="mb-1.5 text-sm font-medium text-ink-soft">Market</div>
            <select
              value={preset}
              onChange={(e) => {
                setPreset(e.target.value);
                if (CURVE_PRESETS[e.target.value]) setCarry(CURVE_PRESETS[e.target.value].carry);
              }}
              className="w-full rounded-xl border border-line bg-surface-2 px-3 py-2 text-sm text-ink outline-none"
            >
              {Object.entries(CURVE_PRESETS).map(([k, v]) => (
                <option key={k} value={k}>
                  {v.label}
                </option>
              ))}
              <option value="custom">Custom</option>
            </select>
          </div>
          <Slider label="Interest rate r" value={carry.r} min={0} max={0.1} step={0.0025} onChange={(v) => set({ r: v })} format={(v) => pct(v, 2)} />
          <Slider label="Storage cost u" value={carry.u} min={0} max={0.2} step={0.0025} onChange={(v) => set({ u: v })} format={(v) => pct(v, 2)} />
          <Slider label="Convenience yield y" value={carry.y} min={0} max={0.3} step={0.0025} onChange={(v) => set({ y: v })} format={(v) => pct(v, 2)} />
          <Slider label="Seasonality (winter peak)" value={carry.season} min={0} max={0.3} step={0.01} onChange={(v) => set({ season: v })} format={(v) => pct(v, 0)} />
        </>
      }
      actions={<RerollButton onClick={reroll} label="New price path" />}
    >
      <ChartCard title="Futures curve today (spot = $100, today is April)">
        <Plot
          height={props.compact ? 220 : 250}
          xDomain={[0, 24]}
          yDomain={extent(curve, 0.15)}
          xLabel="Months to delivery"
          xTickValues={[0, 3, 6, 9, 12, 15, 18, 21, 24]}
          yFormat={(v) => `$${fmt(v, 0)}`}
          crosshair={(x) => {
            const i = Math.max(0, Math.min(24, Math.round(x)));
            return { x: i, title: i === 0 ? 'Spot' : `${i}M contract (${MONTH_NAMES[(START_MONTH + i) % 12]})`, rows: [{ label: 'price', value: money(curve[i]), color: C.blue }] };
          }}
        >
          {(s) => (
            <>
              <HLine s={s} y={S0} label="spot" />
              <Line s={s} xs={months} ys={curve} color={C.blue} width={2.5} />
              <Dots s={s} points={months.slice(1).map((m) => [m, curve[m]] as [number, number])} color={C.blue} r={3.5} />
              <Dots s={s} points={[[0, S0]]} color={C.orange} r={6} />
            </>
          )}
        </Plot>
      </ChartCard>
      <ChartCard title="Five years of rolling the front contract (growth of $1)">
        <Plot
          height={props.compact ? 220 : 260}
          xDomain={[0, 5]}
          yDomain={extent([...sim.spot, ...sim.tr, ...sim.er, 1], 0.08)}
          xLabel="Years"
          yFormat={(v) => `$${fmt(v, 2)}`}
          legend={[
            { label: 'Spot price', color: C.orange },
            { label: 'Rolled futures + collateral interest', color: C.blue },
            { label: 'Rolled futures, excess return', color: C.aqua, dashed: true },
          ]}
          crosshair={(x) => {
            const i = nearestIndex(sim.t, x);
            return {
              x: sim.t[i],
              title: `Year ${fmt(sim.t[i], 2)}`,
              rows: [
                { label: 'spot', value: `$${fmt(sim.spot[i], 3)}`, color: C.orange },
                { label: 'futures TR', value: `$${fmt(sim.tr[i], 3)}`, color: C.blue },
                { label: 'futures ER', value: `$${fmt(sim.er[i], 3)}`, color: C.aqua },
              ],
            };
          }}
        >
          {(s) => (
            <>
              <HLine s={s} y={1} />
              <Line s={s} xs={sim.t} ys={sim.spot} color={C.orange} width={2} />
              <Line s={s} xs={sim.t} ys={sim.er} color={C.aqua} dashed />
              <Line s={s} xs={sim.t} ys={sim.tr} color={C.blue} width={2.5} />
            </>
          )}
        </Plot>
        <Note>
          Each month the position sells the contract it holds and buys the next one. In contango you keep selling cheap and buying dear, so the futures investor lags spot by roughly u − y per year even when the spot price goes nowhere. Expected seasonal moves are already priced into the curve, so rolling does not capture them.
        </Note>
      </ChartCard>
    </LabFrame>
  );
}

/* ============================ Automated market maker ============================ */

const POOL_ETH = 1000;
const POOL_USDC = 2_000_000;
const FEES = [
  { value: 0.0005, label: '0.05%' },
  { value: 0.003, label: '0.3%' },
  { value: 0.01, label: '1%' },
];

export interface SwapResult {
  /** Average execution price in USDC per ETH. */
  avgPrice: number;
  /** Fee paid, in USDC. */
  fee: number;
  x: number;
  y: number;
}

/** Constant-product swap. `dx > 0` buys ETH from the pool; `dx < 0` sells |dx| ETH into it. Fees stay in the pool. */
export function swap(x: number, y: number, dx: number, f: number): SwapResult {
  if (dx === 0) return { avgPrice: y / x, fee: 0, x, y };
  if (dx > 0) {
    const net = (y * dx) / (x - dx);
    const gross = net / (1 - f);
    return { avgPrice: gross / dx, fee: gross * f, x: x - dx, y: y + gross };
  }
  const sell = -dx;
  const out = (y * sell * (1 - f)) / (x + sell * (1 - f));
  return { avgPrice: out / sell, fee: sell * f * (y / x), x: x + sell, y: y - out };
}

/** Value of an LP position relative to holding the initial tokens, after the price moves by ratio r. */
export const impermanentLoss = (r: number) => (2 * Math.sqrt(r)) / (1 + r) - 1;

const RATIO_TICKS = [-3, -2, -1, 0, 1, 2, 3];
const ratioLabel = (l: number) => (l >= 0 ? `${2 ** l}×` : `1/${2 ** -l}×`);

export function AMMLab(props: WidgetProps) {
  const [mode, setMode] = useState<'swap' | 'lp'>(str(props, 'mode', 'swap'));
  const [dx, setDx] = useState(num(props, 'trade', 50));
  const [fee, setFee] = useState(0.003);
  const [logRatio, setLogRatio] = useState(num(props, 'logRatio', 1));
  const [volume, setVolume] = useState(0.2);
  const [days, setDays] = useState(30);

  const k = POOL_ETH * POOL_USDC;
  const p0 = POOL_USDC / POOL_ETH;
  const res = swap(POOL_ETH, POOL_USDC, dx, fee);
  const impact = res.avgPrice / p0 - 1;
  const newPrice = res.y / res.x;

  const curveXs = linspace(550, 1450, 120);
  const sizes = linspace(0, 0.3, 61);
  const impactCurve = sizes.map((q) => swap(POOL_ETH, POOL_USDC, q * POOL_ETH, fee).avgPrice / p0 - 1);

  /* LP view: a $40,000 deposit (10 ETH + 20,000 USDC) */
  const V0 = 40_000;
  const r = 2 ** logRatio;
  const ratios = linspace(-3, 3, 121);
  const hodl = (l: number) => (V0 * (1 + 2 ** l)) / 2;
  const lp = (l: number) => V0 * Math.sqrt(2 ** l);
  const fees = V0 * volume * fee * days;
  const il = impermanentLoss(r);
  const breakEvenVolume = (hodl(logRatio) - lp(logRatio)) / (V0 * fee * days);

  return (
    <LabFrame
      compact={props.compact}
      stats={
        mode === 'swap' ? (
          <>
            <Stat label={dx >= 0 ? 'Average price paid' : 'Average price received'} value={money(res.avgPrice)} sub={`pool price before: ${money(p0, 0)}`} />
            <Stat label="Price impact" value={`${signed(impact * 100, 2)}%`} tone={Math.abs(impact) > 0.05 ? 'bad' : undefined} />
            <Stat label="Fee paid" value={money(res.fee, 0)} sub="stays in the pool for LPs" />
            <Stat label="Pool price after" value={money(newPrice)} tone="brand" />
          </>
        ) : (
          <>
            <Stat label="Impermanent loss" value={`${fmt(il * 100, 2)}%`} tone={il < -0.02 ? 'bad' : undefined} sub="LP vs. holding" />
            <Stat label="LP position (before fees)" value={money(lp(logRatio), 0)} sub={`holding: ${money(hodl(logRatio), 0)}`} />
            <Stat label="Fee income" value={money(fees, 0)} tone="good" sub={`${days} days`} />
            <Stat label="Break-even daily volume" value={pct(breakEvenVolume, 0)} sub="of pool value per day" />
          </>
        )
      }
      controls={
        <>
          <Segmented value={mode} onChange={setMode} options={[{ value: 'swap', label: 'Swap' }, { value: 'lp', label: 'Provide liquidity' }]} />
          <div>
            <div className="mb-1.5 text-sm font-medium text-ink-soft">Fee tier</div>
            <Segmented size="sm" value={fee} onChange={setFee} options={FEES} />
          </div>
          {mode === 'swap' ? (
            <Slider label={dx >= 0 ? 'Buy ETH from the pool' : 'Sell ETH into the pool'} value={dx} min={-300} max={300} step={1} onChange={setDx} format={(v) => `${Math.abs(v)} ETH`} />
          ) : (
            <>
              <Slider label="ETH price change" value={logRatio} min={-3} max={3} step={0.05} onChange={setLogRatio} format={(v) => `${fmt(2 ** v, 2)}×`} />
              <Slider label="Daily volume (% of pool)" value={volume} min={0} max={1} step={0.01} onChange={setVolume} format={(v) => pct(v, 0)} />
              <Slider label="Days in the pool" value={days} min={1} max={365} step={1} onChange={setDays} />
            </>
          )}
          <Note>
            Pool: {POOL_ETH.toLocaleString()} ETH and {POOL_USDC.toLocaleString()} USDC, so x·y = k and the price is y/x = $2,000. All numbers are illustrative.
          </Note>
        </>
      }
    >
      {mode === 'swap' ? (
        <>
          <ChartCard title="The constant-product curve x · y = k">
            <Plot
              height={props.compact ? 240 : 290}
              xDomain={[550, 1450]}
              yDomain={[k / 1450, k / 550]}
              xLabel="ETH in the pool"
              yFormat={(v) => `${fmt(v / 1e6, 1)}M`}
              legend={[
                { label: 'Reachable pool states', color: C.blue },
                { label: 'Tangent: the marginal price', color: C.muted, dashed: true },
                { label: 'Before → after your trade', color: C.orange, kind: 'dot' },
              ]}
            >
              {(s) => (
                <>
                  <Line s={s} xs={curveXs} ys={curveXs.map((x) => k / x)} color={C.blue} width={2} />
                  <Line s={s} points={[[550, POOL_USDC + p0 * (POOL_ETH - 550)], [1450, POOL_USDC - p0 * (1450 - POOL_ETH)]]} color={C.muted} dashed />
                  <Line s={s} points={[[POOL_ETH, POOL_USDC], [res.x, res.y]]} color={C.orange} width={3} />
                  <Dots s={s} points={[[POOL_ETH, POOL_USDC]]} color={C.blue} r={6} />
                  <Dots s={s} points={[[res.x, res.y]]} color={C.orange} r={6} />
                  <Label s={s} x={res.x} y={res.y} dx={10} dy={dx >= 0 ? -6 : 14}>
                    after: {Math.round(res.x)} ETH
                  </Label>
                </>
              )}
            </Plot>
          </ChartCard>
          <ChartCard title="Price impact of buying ETH vs. trade size">
            <Plot height={200} xDomain={[0, 0.3]} yDomain={[0, Math.max(...impactCurve) * 1.05]} xLabel="Trade size (% of the pool’s ETH)" xFormat={(v) => `${Math.round(v * 100)}%`} yFormat={(v) => `${fmt(v * 100, 0)}%`}>
              {(s) => (
                <>
                  <Line s={s} xs={sizes} ys={impactCurve} color={C.blue} width={2.5} />
                  {dx > 0 && <Dots s={s} points={[[dx / POOL_ETH, impact]]} color={C.orange} r={6} />}
                </>
              )}
            </Plot>
            <Note>Buying a fraction q of the pool’s ETH costs an average of 1/(1 − q) times the pool price, before fees: impact is convex, so splitting a large order across time (and letting arbitrageurs restore the price) is cheaper.</Note>
          </ChartCard>
        </>
      ) : (
        <ChartCard title="Your $40,000 deposit after the ETH price moves">
          <Plot
            height={props.compact ? 260 : 330}
            xDomain={[-3, 3]}
            yDomain={[0, Math.max(hodl(3), lp(3) + fees) * 1.04]}
            xLabel="ETH price change"
            xTickValues={RATIO_TICKS}
            xFormat={ratioLabel}
            yFormat={(v) => `$${fmt(v / 1000, 0)}k`}
            legend={[
              { label: 'Hold 10 ETH + 20k USDC', color: C.orange },
              { label: 'LP position', color: C.blue },
              { label: 'LP + fee income', color: C.aqua, dashed: true },
            ]}
            crosshair={(x) => {
              const i = nearestIndex(ratios, x);
              const l = ratios[i];
              return { x: l, title: `Price ${fmt(2 ** l, 2)}×`, rows: [{ label: 'hold', value: money(hodl(l), 0), color: C.orange }, { label: 'LP', value: money(lp(l), 0), color: C.blue }, { label: 'impermanent loss', value: `${fmt(impermanentLoss(2 ** l) * 100, 2)}%` }] };
            }}
          >
            {(s) => (
              <>
                <VLine s={s} x={logRatio} label={`${fmt(r, 2)}×`} />
                <Line s={s} xs={ratios} ys={ratios.map(hodl)} color={C.orange} width={2.5} />
                <Line s={s} xs={ratios} ys={ratios.map((l) => lp(l) + fees)} color={C.aqua} dashed />
                <Line s={s} xs={ratios} ys={ratios.map(lp)} color={C.blue} width={2.5} />
              </>
            )}
          </Plot>
          <Note>
            An LP’s position is worth V₀·√r when the price moves by a factor r, while holding is worth V₀·(1 + r)/2. The gap is impermanent loss: arbitrageurs buy the pool’s ETH cheaply when the price rises (and dump ETH into it when it falls). Fee income is approximate: volume × fee × days.
          </Note>
        </ChartCard>
      )}
    </LabFrame>
  );
}
