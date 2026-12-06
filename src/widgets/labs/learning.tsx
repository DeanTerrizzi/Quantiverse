import { useCallback, useMemo, useRef, useState } from 'react';
import { FastForward, Pause, Play, RotateCcw } from 'lucide-react';
import { C, Dots, HLine, Line, nearestIndex, Plot } from '@/components/charts';
import { Button, Slider, Stat } from '@/components/ui';
import { fmt, pct } from '@/lib/format';
import { useAnimationFrame } from '@/lib/hooks';
import { Random } from '@/lib/random';
import { ChartCard, LabFrame, LabStatus, Note, num, useLabStatus, type WidgetProps } from '../common';

/* ===================== Reinforcement learning for execution ===================== */

/** Lots to sell and decision periods. */
export const LOTS = 12;
export const PERIODS = 6;
const MAX_EPISODES = 50_000;
const EPISODES_PER_FRAME = 120;

export interface ExecEnv {
  /** Penalty per (lot held)² per period — risk aversion × variance. */
  risk: number;
  /** Standard deviation of the P&L noise per lot held. */
  noise: number;
}

/** Expected cost of selling `a` lots with `left` lots still held afterwards. Impact is quadratic (convex). */
export const stepCost = (a: number, left: number, env: ExecEnv) => a * a + env.risk * left * left;

/** Exact dynamic-programming solution: V[t][q] = min over a of stepCost + V[t+1][q − a]. */
export function solveExecutionDP(env: ExecEnv): { cost: number; schedule: number[] } {
  const V: number[][] = Array.from({ length: PERIODS + 1 }, () => new Array(LOTS + 1).fill(Infinity));
  const A: number[][] = Array.from({ length: PERIODS }, () => new Array(LOTS + 1).fill(0));
  V[PERIODS][0] = 0;
  for (let t = PERIODS - 1; t >= 0; t--) {
    for (let q = 0; q <= LOTS; q++) {
      for (let a = 0; a <= q; a++) {
        const c = stepCost(a, q - a, env) + V[t + 1][q - a];
        if (c < V[t][q]) {
          V[t][q] = c;
          A[t][q] = a;
        }
      }
    }
  }
  const schedule: number[] = [];
  let q = LOTS;
  for (let t = 0; t < PERIODS; t++) {
    schedule.push(A[t][q]);
    q -= A[t][q];
  }
  return { cost: V[0][LOTS], schedule };
}

export function scheduleCost(schedule: number[], env: ExecEnv): number {
  let q = LOTS;
  let c = 0;
  for (const a of schedule) {
    q -= a;
    c += stepCost(a, q, env);
  }
  return c;
}

const idx = (t: number, q: number, a: number) => (t * (LOTS + 1) + q) * (LOTS + 1) + a;
/** Allowed actions: anything up to the inventory — except the last period, where everything must go. */
const lowestAction = (t: number, q: number) => (t === PERIODS - 1 ? q : 0);

function greedy(Q: Float64Array, t: number, q: number): number {
  let best = lowestAction(t, q);
  for (let a = best + 1; a <= q; a++) if (Q[idx(t, q, a)] > Q[idx(t, q, best)]) best = a;
  return best;
}
function maxQ(Q: Float64Array, t: number, q: number): number {
  let m = -Infinity;
  for (let a = lowestAction(t, q); a <= q; a++) m = Math.max(m, Q[idx(t, q, a)]);
  return m;
}

/** One episode of tabular Q-learning with ε-greedy exploration. Returns the realised cost. */
export function qLearningEpisode(Q: Float64Array, env: ExecEnv, alpha: number, epsilon: number, rng: Random): number {
  let q = LOTS;
  let total = 0;
  for (let t = 0; t < PERIODS; t++) {
    const lo = lowestAction(t, q);
    const a = rng.next() < epsilon ? rng.int(lo, q) : greedy(Q, t, q);
    const left = q - a;
    const cost = stepCost(a, left, env) - env.noise * left * rng.normal();
    const future = t + 1 < PERIODS ? maxQ(Q, t + 1, left) : 0;
    const k = idx(t, q, a);
    Q[k] += alpha * (-cost + future - Q[k]);
    total += cost;
    q = left;
  }
  return total;
}

export function greedySchedule(Q: Float64Array): number[] {
  const out: number[] = [];
  let q = LOTS;
  for (let t = 0; t < PERIODS; t++) {
    const a = greedy(Q, t, q);
    out.push(a);
    q -= a;
  }
  return out;
}

const inventoryPath = (schedule: number[]) => schedule.reduce((path, a) => [...path, path[path.length - 1] - a], [LOTS]);
const TWAP = new Array(PERIODS).fill(LOTS / PERIODS);
const PERIOD_XS = Array.from({ length: PERIODS + 1 }, (_, i) => i);

export function RLExecution(props: WidgetProps) {
  const [risk, setRisk] = useState(num(props, 'risk', 0.4));
  const [noise, setNoise] = useState(num(props, 'noise', 1));
  const [alpha, setAlpha] = useState(num(props, 'alpha', 0.1));
  const [epsilon, setEpsilon] = useState(num(props, 'epsilon', 0.15));
  const [running, setRunning] = useState(false);
  const [episodes, setEpisodes] = useState(0);
  const [curve, setCurve] = useState<[number, number][]>([]);
  const Q = useRef(new Float64Array(PERIODS * (LOTS + 1) * (LOTS + 1)));
  const rng = useRef(new Random());
  /** Source of truth for the episode count, so consecutive animation frames never double-count. */
  const trained = useRef(0);
  const env = useMemo<ExecEnv>(() => ({ risk, noise }), [risk, noise]);
  const optimal = useMemo(() => solveExecutionDP(env), [env]);
  const twapCost = scheduleCost(TWAP, env);

  const reset = useCallback(() => {
    Q.current = new Float64Array(PERIODS * (LOTS + 1) * (LOTS + 1));
    rng.current = new Random();
    trained.current = 0;
    setEpisodes(0);
    setCurve([]);
    setRunning(false);
  }, []);

  const train = (n: number) => {
    const target = Math.min(MAX_EPISODES, trained.current + n);
    for (let e = trained.current; e < target; e++) qLearningEpisode(Q.current, env, alpha, epsilon, rng.current);
    trained.current = target;
    const cost = scheduleCost(greedySchedule(Q.current), env);
    setEpisodes(target);
    setCurve((c) => [...c, [target, cost] as [number, number]].slice(-600));
    if (target >= MAX_EPISODES) setRunning(false);
    return cost;
  };
  const [status, say, clearStatus] = useLabStatus();
  const progress = (cost: number) => {
    const g = cost / optimal.cost - 1;
    return g < 1e-9 ? 'Its plan is now the best possible one.' : `Its plan costs ${pct(g, 1)} more than the best possible one.`;
  };
  useAnimationFrame(() => train(EPISODES_PER_FRAME), running);

  const learned = greedySchedule(Q.current);
  const learnedCost = scheduleCost(learned, env);
  const gap = learnedCost / optimal.cost - 1;
  const yMax = Math.max(twapCost, ...curve.map((p) => p[1])) * 1.08;
  const xMax = Math.max(2000, episodes);

  const changeEnv = (f: () => void) => {
    f();
    reset();
    clearStatus();
  };

  return (
    <LabFrame
      compact={props.compact}
      stats={
        <>
          <Stat label="Episodes trained" value={episodes.toLocaleString()} />
          <Stat label="Agent’s expected cost" value={episodes ? fmt(learnedCost, 1) : '—'} sub={episodes ? `${gap < 1e-9 ? 'optimal!' : `${pct(gap, 1)} above optimal`}` : 'untrained'} tone={episodes && gap < 1e-9 ? 'good' : undefined} />
          <Stat label="Optimal cost (DP)" value={fmt(optimal.cost, 1)} sub={optimal.schedule.join(' · ')} tone="brand" />
          <Stat label="TWAP cost" value={fmt(twapCost, 1)} sub="2 lots every period" />
        </>
      }
      controls={
        <>
          <Slider label="Risk penalty λσ²" value={risk} min={0} max={1.5} step={0.05} onChange={(v) => changeEnv(() => setRisk(v))} format={(v) => fmt(v, 2)} />
          <Slider label="Reward noise σ" value={noise} min={0} max={3} step={0.1} onChange={(v) => changeEnv(() => setNoise(v))} format={(v) => fmt(v, 1)} />
          <Slider label="Learning rate α" value={alpha} min={0.01} max={1} step={0.01} onChange={setAlpha} format={(v) => fmt(v, 2)} />
          <Slider label="Exploration ε" value={epsilon} min={0} max={0.5} step={0.01} onChange={setEpsilon} format={(v) => pct(v, 0)} />
          <Note>
            Sell {LOTS} lots over {PERIODS} periods. Each period costs (lots sold)² in impact plus λσ²·(lots still held)² in risk; realised rewards also carry noise. Changing the environment resets the agent.
          </Note>
          <LabStatus status={status} />
        </>
      }
      actions={
        <>
          <Button
            variant="primary"
            size="sm"
            onClick={() => {
              say(running ? `Paused after ${episodes.toLocaleString()} episodes. ${progress(learnedCost)}` : 'Training… the learning curve and the numbers update as the agent practises.');
              setRunning((r) => !r);
            }}
            disabled={episodes >= MAX_EPISODES}
          >
            {running ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />} {running ? 'Pause' : 'Train'}
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              const cost = train(2000);
              say(`Trained ${Math.min(2000, MAX_EPISODES - episodes).toLocaleString()} more episodes (${Math.min(MAX_EPISODES, episodes + 2000).toLocaleString()} in total). ${progress(cost)}`);
            }}
            disabled={running || episodes >= MAX_EPISODES}
          >
            <FastForward className="h-4 w-4" /> +2,000
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              reset();
              say('Agent reset: it has forgotten everything it learned.');
            }}
          >
            <RotateCcw className="h-4 w-4" /> Reset agent
          </Button>
        </>
      }
    >
      <ChartCard title="Learning curve: expected cost of the agent’s greedy policy">
        <Plot
          height={props.compact ? 220 : 260}
          xDomain={[0, xMax]}
          yDomain={[Math.max(0, optimal.cost * 0.9), yMax]}
          xLabel="Training episodes"
          xFormat={(v) => (v >= 1000 ? `${fmt(v / 1000, 0)}k` : `${v}`)}
          yFormat={(v) => fmt(v, 0)}
          legend={[
            { label: 'Agent (greedy policy)', color: C.blue },
            { label: 'Optimal (DP)', color: C.orange, dashed: true },
            { label: 'TWAP', color: C.muted, dashed: true },
          ]}
          crosshair={(x) => {
            if (!curve.length) return null;
            const i = nearestIndex(
              curve.map((p) => p[0]),
              x,
            );
            return { x: curve[i][0], title: `${curve[i][0].toLocaleString()} episodes`, rows: [{ label: 'agent cost', value: fmt(curve[i][1], 1), color: C.blue }, { label: 'optimal', value: fmt(optimal.cost, 1), color: C.orange }] };
          }}
        >
          {(s) => (
            <>
              <HLine s={s} y={twapCost} label="TWAP" />
              <HLine s={s} y={optimal.cost} color={C.orange} label="optimal" />
              {curve.length > 0 && <Line s={s} points={[[0, curve[0][1]], ...curve]} color={C.blue} width={2} />}
            </>
          )}
        </Plot>
      </ChartCard>
      <ChartCard title="Inventory left after each period">
        <Plot
          height={props.compact ? 200 : 230}
          xDomain={[0, PERIODS]}
          yDomain={[0, LOTS + 0.5]}
          xLabel="Period"
          xTickValues={PERIOD_XS}
          legend={[
            { label: 'Agent', color: C.blue },
            { label: 'Optimal', color: C.orange },
            { label: 'TWAP', color: C.muted, dashed: true },
          ]}
          crosshair={(x) => {
            const i = Math.max(0, Math.min(PERIODS, Math.round(x)));
            return { x: i, title: `After period ${i}`, rows: [{ label: 'agent', value: `${inventoryPath(learned)[i]} lots`, color: C.blue }, { label: 'optimal', value: `${inventoryPath(optimal.schedule)[i]} lots`, color: C.orange }] };
          }}
        >
          {(s) => (
            <>
              <Line s={s} xs={PERIOD_XS} ys={inventoryPath(TWAP)} color={C.muted} dashed />
              <Line s={s} xs={PERIOD_XS} ys={inventoryPath(optimal.schedule)} color={C.orange} width={2.5} />
              <Dots s={s} points={inventoryPath(optimal.schedule).map((v, i) => [i, v] as [number, number])} color={C.orange} />
              {episodes > 0 && <Line s={s} xs={PERIOD_XS} ys={inventoryPath(learned)} color={C.blue} width={2.5} />}
              {episodes > 0 && <Dots s={s} points={inventoryPath(learned).map((v, i) => [i, v] as [number, number])} color={C.blue} />}
            </>
          )}
        </Plot>
        <Note>
          Agent’s schedule: {episodes ? learned.join(' · ') : '—'} lots per period. The agent never sees the cost formula: it only learns from noisy rewards via the update Q(s,a) ← Q(s,a) + α[r + max Q(s′,·) − Q(s,a)].
        </Note>
      </ChartCard>
    </LabFrame>
  );
}
