import { useMemo, useState } from 'react';
import { C, Dots, extent, HLine, Line, nearestIndex, Plot, VLine } from '@/components/charts';
import { Segmented, Slider, Stat } from '@/components/ui';
import { fmt, pct } from '@/lib/format';
import { invert } from '@/lib/mathx';
import { ChartCard, LabFrame, Note, num, str, type WidgetProps } from '../common';

/* ----------------------------------- Curve builder ----------------------------------- */

export const CURVE_TENORS = [1, 2, 3, 5, 7, 10, 15, 20, 30];
const PRESETS: Record<string, { label: string; rates: number[] }> = {
  normal: { label: 'Upward', rates: [3.0, 3.3, 3.55, 3.85, 4.05, 4.25, 4.4, 4.45, 4.4] },
  inverted: { label: 'Inverted', rates: [5.2, 4.8, 4.5, 4.2, 4.05, 3.95, 3.9, 3.85, 3.7] },
  humped: { label: 'Humped', rates: [3.8, 4.2, 4.4, 4.5, 4.45, 4.35, 4.25, 4.15, 4.0] },
};
export type Interp = 'flat' | 'linear' | 'cubic';
const INTERP_LABEL: Record<Interp, string> = { flat: 'Flat forwards', linear: 'Linear zero', cubic: 'Cubic spline' };

/** Natural cubic spline through (xs, ys); flat outside [x0, xn]. */
function naturalSpline(xs: number[], ys: number[]): (x: number) => number {
  const n = xs.length;
  const h = xs.slice(1).map((x, i) => x - xs[i]);
  const M = new Array<number>(n).fill(0);
  if (n > 2) {
    const a: number[] = [];
    const b: number[] = [];
    const c: number[] = [];
    const d: number[] = [];
    for (let i = 1; i < n - 1; i++) {
      a.push(h[i - 1]);
      b.push(2 * (h[i - 1] + h[i]));
      c.push(h[i]);
      d.push(6 * ((ys[i + 1] - ys[i]) / h[i] - (ys[i] - ys[i - 1]) / h[i - 1]));
    }
    // Thomas algorithm for the tridiagonal system
    for (let i = 1; i < b.length; i++) {
      const w = a[i] / b[i - 1];
      b[i] -= w * c[i - 1];
      d[i] -= w * d[i - 1];
    }
    const sol = new Array<number>(b.length);
    for (let i = b.length - 1; i >= 0; i--) sol[i] = (d[i] - (i < b.length - 1 ? c[i] * sol[i + 1] : 0)) / b[i];
    for (let i = 1; i < n - 1; i++) M[i] = sol[i - 1];
  }
  return (x: number) => {
    if (x <= xs[0]) return ys[0];
    if (x >= xs[n - 1]) return ys[n - 1];
    let i = 0;
    while (x > xs[i + 1]) i++;
    const t = x - xs[i];
    const hi = h[i];
    const slope = (ys[i + 1] - ys[i]) / hi - (hi * (2 * M[i] + M[i + 1])) / 6;
    return ys[i] + slope * t + (M[i] / 2) * t * t + ((M[i + 1] - M[i]) / (6 * hi)) * t * t * t;
  };
}

/** ln P(0, t) from continuously compounded zero rates at the pillars. */
export function logDiscount(zeros: number[], interp: Interp): (t: number) => number {
  const T = CURVE_TENORS;
  if (interp === 'flat') {
    const xs = [0, ...T];
    const ls = [0, ...zeros.map((z, i) => -z * T[i])];
    return (t: number) => {
      if (t <= 0) return 0;
      let i = 0;
      while (i < xs.length - 2 && t > xs[i + 1]) i++;
      return ls[i] + ((ls[i + 1] - ls[i]) * (t - xs[i])) / (xs[i + 1] - xs[i]);
    };
  }
  if (interp === 'linear') {
    return (t: number) => {
      if (t <= T[0]) return -zeros[0] * t;
      let i = 0;
      while (i < T.length - 2 && t > T[i + 1]) i++;
      const w = Math.min(1, (t - T[i]) / (T[i + 1] - T[i]));
      return -(zeros[i] + w * (zeros[i + 1] - zeros[i])) * t;
    };
  }
  const spline = naturalSpline(T, zeros);
  return (t: number) => -spline(t) * t;
}

/** Par-swap pricing errors for annual-pay swaps (year fraction 1) at every pillar. */
function parErrors(zeros: number[], par: number[], interp: Interp): number[] {
  const lnP = logDiscount(zeros, interp);
  const P = Array.from({ length: CURVE_TENORS[CURVE_TENORS.length - 1] + 1 }, (_, k) => Math.exp(lnP(k)));
  return CURVE_TENORS.map((T, j) => {
    let annuity = 0;
    for (let k = 1; k <= T; k++) annuity += P[k];
    return par[j] * annuity - (1 - P[T]);
  });
}

/** Solve for the pillar zero rates that reprice every par swap (Newton with a numerical Jacobian). */
export function buildCurve(par: number[], interp: Interp): { zeros: number[]; maxError: number } {
  let zeros = par.map((s) => Math.log(1 + s));
  let err = parErrors(zeros, par, interp);
  for (let iter = 0; iter < 40 && Math.max(...err.map(Math.abs)) > 1e-14; iter++) {
    const eps = 1e-7;
    const J = par.map(() => new Array<number>(par.length).fill(0));
    for (let j = 0; j < zeros.length; j++) {
      const bumped = zeros.slice();
      bumped[j] += eps;
      const e2 = parErrors(bumped, par, interp);
      for (let i = 0; i < par.length; i++) J[i][j] = (e2[i] - err[i]) / eps;
    }
    const inv = invert(J);
    if (!inv) break;
    zeros = zeros.map((z, j) => z - inv[j].reduce((s, v, i) => s + v * err[i], 0));
    err = parErrors(zeros, par, interp);
  }
  return { zeros, maxError: Math.max(...err.map(Math.abs)) };
}

const GRID = Array.from({ length: 1495 }, (_, i) => 0.1 + i * 0.02);

/** Instantaneous forward rates f(t) = −d ln P / dt on GRID. */
export function forwardCurve(zeros: number[], interp: Interp): number[] {
  const lnP = logDiscount(zeros, interp);
  const h = 1e-4;
  return GRID.map((t) => -(lnP(t + h) - lnP(t - h)) / (2 * h));
}

export function CurveBuilder(props: WidgetProps) {
  const [preset, setPreset] = useState<string>(str(props, 'preset', 'normal'));
  const [interp, setInterp] = useState<Interp>(str(props, 'interp', 'flat'));
  const [bumpIdx, setBumpIdx] = useState(num(props, 'bumpTenor', 5));
  const [bumpBp, setBumpBp] = useState(10);
  const par = useMemo(() => (PRESETS[preset] ?? PRESETS.normal).rates.map((r) => r / 100), [preset]);

  const base = useMemo(() => {
    const { zeros, maxError } = buildCurve(par, interp);
    const lnP = logDiscount(zeros, interp);
    return { zeros, maxError, fwd: forwardCurve(zeros, interp), zero: GRID.map((t) => -lnP(t) / t) };
  }, [par, interp]);

  const bumped = useMemo(() => {
    const p2 = par.slice();
    p2[bumpIdx] += bumpBp / 10_000;
    const { zeros } = buildCurve(p2, interp);
    const fwd = forwardCurve(zeros, interp);
    return fwd.map((f, i) => (f - base.fwd[i]) * 10_000);
  }, [par, interp, bumpIdx, bumpBp, base]);

  let maxJump = 0;
  for (let i = 1; i < GRID.length; i++) maxJump = Math.max(maxJump, Math.abs(base.fwd[i] - base.fwd[i - 1]));
  const lo = bumpIdx > 0 ? CURVE_TENORS[bumpIdx - 1] : 0;
  const hi = bumpIdx < CURVE_TENORS.length - 1 ? CURVE_TENORS[bumpIdx + 1] : 30;
  let spill = 0;
  GRID.forEach((t, i) => {
    if (t < lo - 0.05 || t > hi + 0.05) spill = Math.max(spill, Math.abs(bumped[i]));
  });
  const ys = [...base.fwd, ...base.zero, ...par].map((v) => v * 100);
  const tenor = CURVE_TENORS[bumpIdx];

  return (
    <LabFrame
      compact={props.compact}
      stats={
        <>
          <Stat label="Inputs repriced to" value={base.maxError < 1e-12 ? '< 10⁻¹²' : base.maxError.toExponential(1)} tone={base.maxError < 1e-10 ? 'good' : 'bad'} sub="largest par-swap error" />
          <Stat label="10-year zero rate" value={pct(base.zeros[5], 3)} sub="continuously compounded" />
          <Stat label="Largest forward jump" value={`${fmt(maxJump * 10_000, 1)} bp`} sub="between neighbouring points" />
          <Stat label="Bump spill-over" value={`${fmt(spill, 2)} bp`} tone={spill > 0.5 ? 'bad' : 'good'} sub={`forward change beyond ${lo}y–${hi}y`} />
        </>
      }
      controls={
        <>
          <div className="space-y-1.5">
            <div className="text-sm font-medium text-ink">Curve shape</div>
            <Segmented size="sm" value={preset} onChange={setPreset} options={Object.entries(PRESETS).map(([value, p]) => ({ value, label: p.label }))} />
          </div>
          <div className="space-y-1.5">
            <div className="text-sm font-medium text-ink">Interpolation</div>
            <Segmented size="sm" value={interp} onChange={setInterp} options={(Object.keys(INTERP_LABEL) as Interp[]).map((value) => ({ value, label: INTERP_LABEL[value] }))} />
          </div>
          <Slider label="Bumped quote" value={bumpIdx} min={0} max={CURVE_TENORS.length - 1} step={1} onChange={setBumpIdx} format={(v) => `${CURVE_TENORS[v]}-year swap`} />
          <Slider label="Bump size" value={bumpBp} min={-25} max={25} step={1} onChange={setBumpBp} format={(v) => `${v > 0 ? '+' : ''}${v} bp`} />
          <Note>Nine annual-pay par OIS quotes (1y to 30y) are bootstrapped exactly with each interpolation. Every method reprices the inputs; they disagree about everything in between.</Note>
        </>
      }
    >
      <ChartCard title="Par quotes, zero rates and instantaneous forwards">
        <Plot
          height={props.compact ? 230 : 280}
          xDomain={[0, 30]}
          yDomain={extent(ys, 0.08)}
          xLabel="Years"
          xTickValues={[0, 5, 10, 15, 20, 25, 30]}
          yFormat={(v) => `${fmt(v, 1)}%`}
          legend={[
            { label: 'Forward rate', color: C.orange },
            { label: 'Zero rate', color: C.blue },
            { label: 'Par quote', color: 'var(--qv-ink)' },
          ]}
          crosshair={(x) => {
            const i = nearestIndex(GRID, x);
            return {
              x: GRID[i],
              title: `${fmt(GRID[i], 2)} years`,
              rows: [
                { label: 'forward', value: pct(base.fwd[i], 3), color: C.orange },
                { label: 'zero', value: pct(base.zero[i], 3), color: C.blue },
              ],
            };
          }}
        >
          {(s) => (
            <>
              <Line s={s} xs={GRID} ys={base.zero.map((v) => v * 100)} color={C.blue} width={2} />
              <Line s={s} xs={GRID} ys={base.fwd.map((v) => v * 100)} color={C.orange} width={2} />
              <Dots s={s} points={CURVE_TENORS.map((T, j) => [T, par[j] * 100] as [number, number])} color="var(--qv-ink)" r={4} />
            </>
          )}
        </Plot>
      </ChartCard>
      <ChartCard title={`Change in forwards after ${bumpBp > 0 ? '+' : ''}${bumpBp} bp on the ${tenor}-year quote`}>
        <Plot
          height={props.compact ? 170 : 200}
          xDomain={[0, 30]}
          yDomain={extent([...bumped, 0, (bumpBp || 1) * 1.2, -(Math.abs(bumpBp) || 1) * 0.3], 0.1)}
          xLabel="Years"
          xTickValues={[0, 5, 10, 15, 20, 25, 30]}
          yFormat={(v) => `${fmt(v, 0)} bp`}
          crosshair={(x) => {
            const i = nearestIndex(GRID, x);
            return { x: GRID[i], title: `${fmt(GRID[i], 2)} years`, rows: [{ label: 'Δ forward', value: `${fmt(bumped[i], 2)} bp`, color: C.violet }] };
          }}
        >
          {(s) => (
            <>
              <HLine s={s} y={0} dashed={false} />
              <VLine s={s} x={tenor} label={`${tenor}y`} />
              <Line s={s} xs={GRID} ys={bumped} color={C.violet} width={2} />
            </>
          )}
        </Plot>
      </ChartCard>
      <Note>
        Flat forwards and linear zeros are local: a bump moves forwards only between the neighbouring pillars. The cubic spline is smooth but global, so the same bump ripples along the whole curve,
        which makes hedge ratios jumpy.
      </Note>
    </LabFrame>
  );
}
