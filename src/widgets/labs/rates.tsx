import { useMemo, useState } from 'react';
import { C, Dots, extent, HLine, Line, nearestIndex, Plot } from '@/components/charts';
import { Segmented, Slider, Stat } from '@/components/ui';
import { fmt, money, pct } from '@/lib/format';
import { useSeed } from '@/lib/hooks';
import { bondMetrics, futureValue } from '@/lib/quant';
import { Random } from '@/lib/random';
import { ChartCard, LabFrame, Note, RerollButton, num, type WidgetProps } from '../common';

/* ------------------------------ Bond calculator ------------------------------ */

export function BondCalculator(props: WidgetProps) {
  const [coupon, setCoupon] = useState(num(props, 'coupon', 0.05));
  const [years, setYears] = useState(num(props, 'years', 10));
  const [ytm, setYtm] = useState(num(props, 'ytm', 0.05));
  const [freq, setFreq] = useState(2);
  const face = 100;
  const m = bondMetrics({ face, couponRate: coupon, ytm, years, freq });
  const ys = Array.from({ length: 151 }, (_, i) => 0.001 + (0.149 * i) / 150);
  const prices = ys.map((y) => bondMetrics({ face, couponRate: coupon, ytm: y, years, freq }).price);
  const durLine = ys.map((y) => m.price * (1 - m.modifiedDuration * (y - ytm)));
  const convLine = ys.map((y) => m.price * (1 - m.modifiedDuration * (y - ytm) + 0.5 * m.convexity * (y - ytm) ** 2));
  const shock = 0.01;
  const actualUp = bondMetrics({ face, couponRate: coupon, ytm: ytm + shock, years, freq }).price - m.price;

  return (
    <LabFrame
      compact={props.compact}
      stats={
        <>
          <Stat label="Price (per $100 face)" value={money(m.price, 3)} tone="brand" sub={m.price > face ? 'premium' : m.price < face ? 'discount' : 'par'} />
          <Stat label="Modified duration" value={`${fmt(m.modifiedDuration, 2)} yrs`} sub={`Macaulay ${fmt(m.macaulayDuration, 2)}`} />
          <Stat label="Convexity" value={fmt(m.convexity, 1)} />
          <Stat label="+100bp yield shock" value={money(actualUp, 2)} sub={`duration predicts ${money(-m.modifiedDuration * m.price * shock, 2)}`} />
        </>
      }
      controls={
        <>
          <Slider label="Coupon rate" value={coupon} min={0} max={0.12} step={0.0025} onChange={setCoupon} format={(v) => pct(v, 2)} />
          <Slider label="Maturity (years)" value={years} min={0.5} max={30} step={0.5} onChange={setYears} />
          <Slider label="Yield to maturity" value={ytm} min={0.001} max={0.15} step={0.0005} onChange={setYtm} format={(v) => pct(v, 2)} />
          <Segmented value={freq} onChange={setFreq} options={[{ value: 1, label: 'Annual' }, { value: 2, label: 'Semi-annual' }, { value: 4, label: 'Quarterly' }]} />
        </>
      }
    >
      <ChartCard title="Price–yield curve">
        <Plot
          height={props.compact ? 260 : 330}
          xDomain={[0, 0.15]}
          yDomain={extent(prices, 0.06)}
          xLabel="Yield"
          xFormat={(v) => `${fmt(v * 100, 0)}%`}
          yFormat={(v) => money(v, 0)}
          legend={[
            { label: 'Actual price', color: C.blue },
            { label: 'Duration (tangent) approximation', color: C.orange, dashed: true },
            { label: 'Duration + convexity', color: C.aqua, dashed: true },
          ]}
          crosshair={(x) => {
            const i = nearestIndex(ys, x);
            return { x: ys[i], title: `Yield ${pct(ys[i], 2)}`, rows: [{ label: 'price', value: money(prices[i], 2), color: C.blue }, { label: 'duration approx.', value: money(durLine[i], 2), color: C.orange }, { label: '+ convexity', value: money(convLine[i], 2), color: C.aqua }] };
          }}
        >
          {(s) => (
            <>
              <Line s={s} xs={ys} ys={durLine} color={C.orange} dashed />
              <Line s={s} xs={ys} ys={convLine} color={C.aqua} dashed />
              <Line s={s} xs={ys} ys={prices} color={C.blue} width={2.5} />
              <Dots s={s} points={[[ytm, m.price]]} color="var(--qv-ink)" r={5} />
            </>
          )}
        </Plot>
      </ChartCard>
      <Note>ΔP/P ≈ −D_mod·Δy + ½·Convexity·(Δy)². The curve bends upward (positive convexity), so a straight duration line always underestimates the bond’s price after a big move.</Note>
    </LabFrame>
  );
}

/* ------------------------------- Short-rate models ------------------------------- */

function vasicekYield(r0: number, kappa: number, theta: number, sigma: number, tau: number) {
  const B = (1 - Math.exp(-kappa * tau)) / kappa;
  const lnA = (theta - (sigma * sigma) / (2 * kappa * kappa)) * (B - tau) - (sigma * sigma * B * B) / (4 * kappa);
  return -(lnA - B * r0) / tau;
}
function cirYield(r0: number, kappa: number, theta: number, sigma: number, tau: number) {
  const g = Math.sqrt(kappa * kappa + 2 * sigma * sigma);
  const e = Math.exp(g * tau) - 1;
  const den = (g + kappa) * e + 2 * g;
  const B = (2 * e) / den;
  const lnA = ((2 * kappa * theta) / (sigma * sigma)) * Math.log((2 * g * Math.exp(((kappa + g) * tau) / 2)) / den);
  return -(lnA - B * r0) / tau;
}

export function ShortRate(props: WidgetProps) {
  const [model, setModel] = useState<'vasicek' | 'cir'>('vasicek');
  const [r0, setR0] = useState(num(props, 'r0', 0.02));
  const [kappa, setKappa] = useState(0.5);
  const [theta, setTheta] = useState(0.045);
  const [sigma, setSigma] = useState(model === 'cir' ? 0.08 : 0.015);
  const [seed, reroll] = useSeed();
  const T = 10;

  const sim = useMemo(() => {
    const rng = new Random(seed);
    const steps = 240;
    const dt = T / steps;
    const ts = Array.from({ length: steps + 1 }, (_, k) => k * dt);
    const paths: number[][] = [];
    let negatives = 0;
    for (let m = 0; m < 400; m++) {
      let r = r0;
      const path = m < 15 ? [r] : null;
      let neg = false;
      for (let k = 1; k <= steps; k++) {
        const z = rng.normal();
        if (model === 'vasicek') r += kappa * (theta - r) * dt + sigma * Math.sqrt(dt) * z;
        else {
          const rp = Math.max(r, 0);
          r = r + kappa * (theta - rp) * dt + sigma * Math.sqrt(rp * dt) * z;
        }
        if (r < 0) neg = true;
        path?.push(model === 'cir' ? Math.max(r, 0) : r);
      }
      if (neg) negatives++;
      if (path) paths.push(path);
    }
    return { ts, paths, pNeg: negatives / 400 };
  }, [model, r0, kappa, theta, sigma, seed]);

  const taus = Array.from({ length: 60 }, (_, i) => 0.25 + (29.75 * i) / 59);
  const curve = taus.map((t) => (model === 'vasicek' ? vasicekYield(r0, kappa, theta, sigma, t) : cirYield(r0, kappa, theta, sigma, t)));
  const feller = 2 * kappa * theta >= sigma * sigma;

  return (
    <LabFrame
      compact={props.compact}
      stats={
        <>
          <Stat label="Long-run mean θ" value={pct(theta, 2)} />
          <Stat label="Half-life of shocks" value={`${fmt(Math.log(2) / kappa, 1)} yrs`} />
          <Stat label={model === 'vasicek' ? 'Paths that go negative' : 'Feller condition 2κθ ≥ σ²'} value={model === 'vasicek' ? pct(sim.pNeg, 1) : feller ? 'satisfied' : 'violated'} tone={model === 'cir' && !feller ? 'bad' : undefined} />
          <Stat label="30-year yield" value={pct(curve[curve.length - 1], 2)} />
        </>
      }
      controls={
        <>
          <Segmented
            value={model}
            onChange={(v) => {
              setModel(v);
              setSigma(v === 'cir' ? 0.08 : 0.015);
            }}
            options={[{ value: 'vasicek', label: 'Vasicek' }, { value: 'cir', label: 'CIR' }]}
          />
          <Slider label="Current short rate r₀" value={r0} min={0} max={0.12} step={0.0025} onChange={setR0} format={(v) => pct(v, 2)} />
          <Slider label="Mean-reversion speed κ" value={kappa} min={0.05} max={3} step={0.05} onChange={setKappa} format={(v) => fmt(v, 2)} />
          <Slider label="Long-run mean θ" value={theta} min={0.005} max={0.1} step={0.0025} onChange={setTheta} format={(v) => pct(v, 2)} />
          <Slider label="Volatility σ" value={sigma} min={0.002} max={model === 'cir' ? 0.25 : 0.05} step={0.001} onChange={setSigma} format={(v) => fmt(v, 3)} />
          <Note>{model === 'vasicek' ? 'Vasicek: dr = κ(θ − r)dt + σ dW. Gaussian, analytically tractable, but rates can turn negative.' : 'CIR: dr = κ(θ − r)dt + σ√r dW. Volatility shrinks near zero, keeping rates non-negative.'}</Note>
        </>
      }
      actions={<RerollButton onClick={reroll} />}
    >
      <ChartCard title="Simulated short-rate paths (10 years)">
        <Plot height={props.compact ? 230 : 280} xDomain={[0, T]} yDomain={extent(sim.paths.flat(), 0.06, true)} xLabel="Years" yFormat={(v) => `${fmt(v * 100, 1)}%`}>
          {(s) => (
            <>
              <HLine s={s} y={0} dashed={false} color="var(--chart-axis)" width={1} />
              <HLine s={s} y={theta} label="θ" />
              {sim.paths.map((p, i) => (
                <Line key={i} s={s} xs={sim.ts} ys={p} color={C.blue} width={1.4} opacity={i === 0 ? 1 : 0.35} />
              ))}
            </>
          )}
        </Plot>
      </ChartCard>
      <ChartCard title="Model-implied yield curve today">
        <Plot height={190} xDomain={[0, 30]} yDomain={extent(curve.concat(r0), 0.15)} xLabel="Maturity (years)" yFormat={(v) => `${fmt(v * 100, 2)}%`}>
          {(s) => <Line s={s} xs={taus} ys={curve} color={C.violet} width={2.5} />}
        </Plot>
      </ChartCard>
    </LabFrame>
  );
}

/* ---------------------------------- Compounding ---------------------------------- */

export function Compounding(props: WidgetProps) {
  const [principal, setPrincipal] = useState(10000);
  const [rate, setRate] = useState(num(props, 'rate', 0.07));
  const [years, setYears] = useState(30);
  const ts = Array.from({ length: 121 }, (_, i) => (years * i) / 120);
  const simple = ts.map((t) => principal * (1 + rate * t));
  const annual = ts.map((t) => futureValue(principal, rate, t, 1));
  const cont = ts.map((t) => futureValue(principal, rate, t, Infinity));
  const exactDouble = Math.log(2) / Math.log(1 + rate);

  return (
    <LabFrame
      compact={props.compact}
      stats={
        <>
          <Stat label="Simple interest" value={money(simple[simple.length - 1], 0)} />
          <Stat label="Annual compounding" value={money(annual[annual.length - 1], 0)} tone="brand" />
          <Stat label="Continuous compounding" value={money(cont[cont.length - 1], 0)} />
          <Stat label="Doubling time" value={`${fmt(exactDouble, 1)} yrs`} sub={`Rule of 72: ${fmt(72 / (rate * 100), 1)} yrs`} />
        </>
      }
      controls={
        <>
          <Slider label="Starting amount" value={principal} min={1000} max={100000} step={1000} onChange={setPrincipal} format={(v) => money(v, 0)} />
          <Slider label="Annual rate" value={rate} min={0.005} max={0.2} step={0.0025} onChange={setRate} format={(v) => pct(v, 2)} />
          <Slider label="Years" value={years} min={1} max={60} onChange={setYears} />
        </>
      }
    >
      <ChartCard title="Growth of your money">
        <Plot
          height={props.compact ? 250 : 320}
          xDomain={[0, years]}
          yDomain={[0, cont[cont.length - 1] * 1.05]}
          xLabel="Years"
          yFormat={(v) => (v >= 1e6 ? `$${fmt(v / 1e6, 1)}M` : `$${Math.round(v / 1000)}K`)}
          legend={[
            { label: 'Simple', color: 'var(--qv-faint)' },
            { label: 'Compounded annually', color: C.blue },
            { label: 'Compounded continuously', color: C.orange, dashed: true },
          ]}
          crosshair={(x) => {
            const i = nearestIndex(ts, x);
            return { x: ts[i], title: `Year ${fmt(ts[i], 1)}`, rows: [{ label: 'simple', value: money(simple[i], 0) }, { label: 'annual', value: money(annual[i], 0), color: C.blue }, { label: 'continuous', value: money(cont[i], 0), color: C.orange }] };
          }}
        >
          {(s) => (
            <>
              <Line s={s} xs={ts} ys={simple} color="var(--qv-faint)" />
              <Line s={s} xs={ts} ys={annual} color={C.blue} width={2.5} />
              <Line s={s} xs={ts} ys={cont} color={C.orange} dashed />
            </>
          )}
        </Plot>
      </ChartCard>
      <Note>Compound growth is exponential: FV = PV(1 + r)ᵗ, or PV·e^(rt) continuously. Small differences in rate become enormous over decades.</Note>
    </LabFrame>
  );
}
