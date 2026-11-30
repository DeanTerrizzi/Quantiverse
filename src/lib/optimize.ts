/** Derivative-free minimisation (Nelder–Mead simplex), used for model calibration in the labs. */

export interface NelderMeadResult {
  x: number[];
  fx: number;
  iterations: number;
}

export interface NelderMeadOptions {
  /** Initial simplex step (relative to |x| when |x| > 1). */
  step?: number;
  maxIter?: number;
  /** Stop when the spread of function values across the simplex falls below this. */
  tol?: number;
}

/**
 * Nelder–Mead as a generator: yields the best point after every iteration, so a UI can animate
 * the search (call `next()` a few times per frame). The return value is the final result.
 */
export function* nelderMeadSteps(f: (x: number[]) => number, x0: number[], opts: NelderMeadOptions = {}): Generator<NelderMeadResult, NelderMeadResult> {
  const n = x0.length;
  const step = opts.step ?? 0.25;
  const maxIter = opts.maxIter ?? 400;
  const tol = opts.tol ?? 1e-10;
  let simplex = [x0.slice()];
  for (let i = 0; i < n; i++) {
    const v = x0.slice();
    v[i] += v[i] === 0 ? step : step * Math.max(1, Math.abs(v[i]));
    simplex.push(v);
  }
  let values = simplex.map(f);
  let it = 0;
  for (; it < maxIter; it++) {
    const order = values.map((v, i) => [v, i] as const).sort((a, b) => a[0] - b[0]);
    simplex = order.map(([, i]) => simplex[i]);
    values = order.map(([v]) => v);
    if (Math.abs(values[n] - values[0]) < tol) break;
    const centroid = new Array(n).fill(0);
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) centroid[j] += simplex[i][j] / n;
    const at = (t: number) => centroid.map((c, j) => c + t * (simplex[n][j] - c));
    const xr = at(-1);
    const fr = f(xr);
    if (fr < values[0]) {
      const xe = at(-2);
      const fe = f(xe);
      if (fe < fr) {
        simplex[n] = xe;
        values[n] = fe;
      } else {
        simplex[n] = xr;
        values[n] = fr;
      }
    } else if (fr < values[n - 1]) {
      simplex[n] = xr;
      values[n] = fr;
    } else {
      const xc = fr < values[n] ? at(-0.5) : at(0.5);
      const fc = f(xc);
      if (fc < Math.min(fr, values[n])) {
        simplex[n] = xc;
        values[n] = fc;
      } else {
        for (let i = 1; i <= n; i++) {
          simplex[i] = simplex[i].map((v, j) => simplex[0][j] + 0.5 * (v - simplex[0][j]));
          values[i] = f(simplex[i]);
        }
      }
    }
    const b = values.indexOf(Math.min(...values));
    yield { x: simplex[b], fx: values[b], iterations: it + 1 };
  }
  const best = values.indexOf(Math.min(...values));
  return { x: simplex[best], fx: values[best], iterations: it };
}

export function nelderMead(f: (x: number[]) => number, x0: number[], opts: NelderMeadOptions = {}): NelderMeadResult {
  const gen = nelderMeadSteps(f, x0, opts);
  let r = gen.next();
  while (!r.done) r = gen.next();
  return r.value;
}
