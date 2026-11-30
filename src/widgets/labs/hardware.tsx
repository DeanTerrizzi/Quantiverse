import { useMemo, useState } from 'react';
import { Bars, C, Dots, extent, HLine, Label, Line, nearestIndex, Plot, VLine } from '@/components/charts';
import { Segmented, Slider, Stat, Toggle } from '@/components/ui';
import { fmt, pct } from '@/lib/format';
import { amat, amdahl, blockedColumnWalk, branchOutcomes, counterThroughput, fieldScan, gustafson, matrixWalk, predict, simulate, strided, withOverhead, workingSet, type BranchPattern, type CacheConfig, type PredictorKind } from '@/lib/hardware';
import { ChartCard, LabFrame, Note, num, str, type WidgetProps } from '../common';

/* ============================== Cache simulator ============================== */

type CacheView = 'stride' | 'working' | 'matrix' | 'layout';
const KB = 1024;
const sizeLabel = (bytes: number) => (bytes >= KB * KB ? `${bytes / KB / KB} MB` : bytes >= KB ? `${bytes / KB} KB` : `${bytes} B`);

export function CacheLab(props: WidgetProps) {
  const [view, setView] = useState<CacheView>(str(props, 'view', 'stride') as CacheView);
  const [size, setSize] = useState(32 * KB);
  const [line, setLine] = useState(64);
  const [ways, setWays] = useState(8);
  const [stride, setStride] = useState(4);
  const [n, setN] = useState(256);
  const [padRows, setPadRows] = useState(false);
  const [record, setRecord] = useState(64);
  const cfg: CacheConfig = { size, line, ways };
  const lines = size / line;

  const strideSweep = useMemo(() => {
    const strides = Array.from({ length: 32 }, (_, i) => i + 1);
    return { strides, miss: strides.map((s) => simulate(cfg, strided(1 << 17, 8, s)).missRate) };
  }, [size, line, ways]); // eslint-disable-line react-hooks/exhaustive-deps

  const workingSweep = useMemo(() => {
    if (view !== 'working') return null;
    const exps = Array.from({ length: 11 }, (_, i) => 10 + i); // 1 KB .. 1 MB
    return { lx: exps, miss: exps.map((e) => simulate(cfg, workingSet(2 ** e, 3)).missRate) };
  }, [view, size, line, ways]); // eslint-disable-line react-hooks/exhaustive-deps

  const matrix = useMemo(() => {
    if (view !== 'matrix') return null;
    const rowLen = padRows ? n + 8 : n; // padding: each row is 64 bytes longer than the data
    const walk = (order: 'row' | 'column') => {
      const sim = matrixWalk(n, 8, order);
      return simulate(cfg, (function* () {
        for (const a of sim) {
          const elem = a / 8;
          yield (Math.floor(elem / n) * rowLen + (elem % n)) * 8;
        }
      })());
    };
    const tiled = simulate(cfg, (function* () {
      for (const a of blockedColumnWalk(n, 8, 16)) {
        const elem = a / 8;
        yield (Math.floor(elem / n) * rowLen + (elem % n)) * 8;
      }
    })());
    return [
      { label: 'Row by row', miss: walk('row').missRate, color: C.blue },
      { label: 'Column by column', miss: walk('column').missRate, color: C.orange },
      { label: 'Tiled (16 × 16)', miss: tiled.missRate, color: C.aqua },
    ];
  }, [view, n, padRows, size, line, ways]); // eslint-disable-line react-hooks/exhaustive-deps

  const layout = useMemo(() => {
    if (view !== 'layout') return null;
    const sizes = [8, 16, 24, 32, 48, 64, 96, 128, 192, 256];
    return { sizes, aos: sizes.map((r) => simulate(cfg, fieldScan(1 << 14, r, 'aos')).missRate), soa: simulate(cfg, fieldScan(1 << 14, record, 'soa')).missRate };
  }, [view, record, size, line, ways]); // eslint-disable-line react-hooks/exhaustive-deps

  const headline =
    view === 'stride'
      ? strideSweep.miss[stride - 1]
      : view === 'working'
        ? workingSweep?.miss[Math.min(10, Math.max(0, Math.round(Math.log2(size)) - 10))] ?? 0
        : view === 'matrix'
          ? matrix?.[1].miss ?? 0
          : layout
            ? simulate(cfg, fieldScan(1 << 14, record, 'aos')).missRate
            : 0;

  return (
    <LabFrame
      compact={props.compact}
      stats={
        <>
          <Stat label={view === 'matrix' ? 'Column-walk miss rate' : view === 'layout' ? 'Array-of-structs miss rate' : 'Miss rate'} value={pct(headline, 1)} tone={headline > 0.5 ? 'bad' : headline < 0.2 ? 'good' : undefined} />
          <Stat label="Avg. access time" value={`${fmt(amat(headline), 0)} cycles`} sub="4 + miss rate × 200" />
          <Stat label="Cache lines" value={lines.toLocaleString()} sub={`${sizeLabel(size)} ÷ ${line} B`} />
          <Stat label="Organisation" value={ways >= lines ? 'Fully assoc.' : `${lines / ways} sets × ${ways}`} sub={ways === 1 ? 'direct-mapped' : `${ways}-way, LRU`} />
        </>
      }
      controls={
        <>
          <Segmented size="sm" value={view} onChange={setView} options={[{ value: 'stride', label: 'Stride' }, { value: 'working', label: 'Working set' }, { value: 'matrix', label: 'Matrix walk' }, { value: 'layout', label: 'AoS vs SoA' }]} />
          <div>
            <div className="mb-1.5 text-sm font-medium text-ink-soft">Cache size</div>
            <Segmented size="sm" value={size} onChange={setSize} options={[4, 16, 32, 256].map((k) => ({ value: k * KB, label: `${k} KB` }))} />
          </div>
          <div>
            <div className="mb-1.5 text-sm font-medium text-ink-soft">Line size</div>
            <Segmented size="sm" value={line} onChange={setLine} options={[32, 64, 128].map((b) => ({ value: b, label: `${b} B` }))} />
          </div>
          <div>
            <div className="mb-1.5 text-sm font-medium text-ink-soft">Associativity</div>
            <Segmented size="sm" value={ways} onChange={setWays} options={[1, 2, 8, 16].map((w) => ({ value: w, label: w === 1 ? 'Direct' : `${w}-way` }))} />
          </div>
          {view === 'stride' && <Slider label="Stride (8-byte elements)" value={stride} min={1} max={32} step={1} onChange={setStride} />}
          {view === 'matrix' && (
            <>
              <Slider label="Matrix size n × n (doubles)" value={n} min={64} max={512} step={64} onChange={setN} format={(v) => `${v} × ${v}`} />
              <Toggle checked={padRows} onChange={setPadRows} label="Pad each row by 64 bytes" description="Breaks power-of-two strides that map every row to the same set." />
            </>
          )}
          {view === 'layout' && <Slider label="Record size (array of structs)" value={record} min={8} max={256} step={8} onChange={setRecord} format={(v) => `${v} B`} />}
        </>
      }
    >
      {view === 'stride' && (
        <ChartCard title="Reading every k-th double of a 1 MB array: miss rate vs. stride">
          <Plot
            height={props.compact ? 240 : 290}
            xDomain={[1, 32]}
            yDomain={[0, 1.05]}
            xLabel="Stride (elements)"
            yFormat={(v) => `${Math.round(v * 100)}%`}
            crosshair={(x) => {
              const i = nearestIndex(strideSweep.strides, x);
              return { x: strideSweep.strides[i], title: `Stride ${strideSweep.strides[i]} (${strideSweep.strides[i] * 8} bytes)`, rows: [{ label: 'miss rate', value: pct(strideSweep.miss[i], 1), color: C.blue }] };
            }}
          >
            {(s) => (
              <>
                <VLine s={s} x={line / 8} label={`one line = ${line / 8} doubles`} />
                <Line s={s} xs={strideSweep.strides} ys={strideSweep.miss} color={C.blue} width={2.5} />
                <Dots s={s} points={[[stride, strideSweep.miss[stride - 1]]]} color={C.orange} r={6} />
              </>
            )}
          </Plot>
          <Note>Every miss brings in a whole line. With stride 1 you use all of it; once the stride reaches the line size, every access is a miss and most of each fetched line is wasted.</Note>
        </ChartCard>
      )}
      {view === 'working' && workingSweep && (
        <ChartCard title="Sweeping a working set three times: miss rate vs. working-set size">
          <Plot
            height={props.compact ? 240 : 290}
            xDomain={[10, 20]}
            yDomain={[0, Math.max(0.2, ...workingSweep.miss) * 1.1]}
            xLabel="Working set"
            xTickValues={[10, 12, 14, 16, 18, 20]}
            xFormat={(v) => sizeLabel(2 ** v)}
            yFormat={(v) => `${Math.round(v * 100)}%`}
            crosshair={(x) => {
              const i = nearestIndex(workingSweep.lx, x);
              return { x: workingSweep.lx[i], title: `Working set ${sizeLabel(2 ** workingSweep.lx[i])}`, rows: [{ label: 'miss rate', value: pct(workingSweep.miss[i], 1), color: C.blue }] };
            }}
          >
            {(s) => (
              <>
                <VLine s={s} x={Math.log2(size)} label={`cache = ${sizeLabel(size)}`} />
                <Line s={s} xs={workingSweep.lx} ys={workingSweep.miss} color={C.blue} width={2.5} />
                <Dots s={s} points={workingSweep.lx.map((x, i) => [x, workingSweep.miss[i]] as [number, number])} color={C.blue} r={3.5} />
              </>
            )}
          </Plot>
          <Note>While the data fits, only the first pass misses. One byte past capacity, LRU evicts each line just before it is needed again and every pass misses: the cache cliff.</Note>
        </ChartCard>
      )}
      {view === 'matrix' && matrix && (
        <ChartCard title={`Summing a ${n} × ${n} matrix of doubles stored row by row`}>
          <Plot height={props.compact ? 240 : 280} xDomain={[0, 3]} yDomain={[0, 1.05]} xTickValues={[0.5, 1.5, 2.5]} xFormat={(v) => matrix[Math.min(2, Math.floor(v))].label} yFormat={(v) => `${Math.round(v * 100)}%`} ariaLabel="Miss rate by traversal order">
            {(s) => (
              <>
                <Bars s={s} bars={matrix.map((m, i) => ({ x0: i + 0.2, x1: i + 0.8, y: m.miss }))} color={(_, i) => matrix[i].color} />
                {matrix.map((m, i) => (
                  <Label key={m.label} s={s} x={i + 0.5} y={m.miss} anchor="middle" dy={-6}>
                    {pct(m.miss, 1)}
                  </Label>
                ))}
              </>
            )}
          </Plot>
          <Note>
            A column walk touches one element per line before jumping a whole row ahead. Tiling visits a small block at a time, so its lines are reused before eviction. With power-of-two
            sizes, rows can land in the same cache set: turn on padding and watch the conflicts disappear.
          </Note>
        </ChartCard>
      )}
      {view === 'layout' && layout && (
        <ChartCard title="Reading one 8-byte field (say, the price) from 16,384 orders">
          <Plot
            height={props.compact ? 240 : 290}
            xDomain={[8, 256]}
            yDomain={[0, 1.05]}
            xLabel="Record size in bytes (array of structs)"
            yFormat={(v) => `${Math.round(v * 100)}%`}
            legend={[
              { label: 'Array of structs', color: C.orange },
              { label: 'Struct of arrays', color: C.blue, dashed: true },
            ]}
          >
            {(s) => (
              <>
                <HLine s={s} y={layout.soa} color={C.blue} />
                <Line s={s} xs={layout.sizes} ys={layout.aos} color={C.orange} width={2.5} />
                <Dots s={s} points={[[record, simulate(cfg, fieldScan(1 << 14, record, 'aos')).missRate]]} color={C.orange} r={6} />
              </>
            )}
          </Plot>
          <Note>With structs, each line you fetch is mostly other fields you never read. Storing each field in its own array packs eight prices per 64-byte line, which is why columnar layouts dominate analytics and market-data code.</Note>
        </ChartCard>
      )}
    </LabFrame>
  );
}

/* ============================== Branch predictor ============================== */

const PATTERNS: { value: BranchPattern; label: string; blurb: string }[] = [
  { value: 'random', label: 'Random data', blurb: 'if (x >= 128) over random bytes: a coin flip every time.' },
  { value: 'sorted', label: 'Sorted data', blurb: 'The same test over sorted bytes: all not-taken, then all taken.' },
  { value: 'biased', label: '90% taken', blurb: 'A branch that is usually taken, like an error check.' },
  { value: 'alternating', label: 'Alternating', blurb: 'Taken, not taken, taken… a perfectly regular pattern.' },
  { value: 'loop', label: 'Loop exit', blurb: 'An inner loop of four iterations: taken three times, then exits.' },
];
const PREDICTORS: { value: PredictorKind; label: string }[] = [
  { value: 'always', label: 'Always taken' },
  { value: 'onebit', label: '1-bit' },
  { value: 'twobit', label: '2-bit counter' },
  { value: 'gshare', label: 'Global history' },
];

export function BranchLab(props: WidgetProps) {
  const [pattern, setPattern] = useState<BranchPattern>(str(props, 'pattern', 'random') as BranchPattern);
  const [kind, setKind] = useState<PredictorKind>('twobit');
  const [history, setHistory] = useState(4);
  const [penalty, setPenalty] = useState(num(props, 'penalty', 15));
  const outcomes = useMemo(() => branchOutcomes(pattern, 8000), [pattern]);
  const results = useMemo(() => PREDICTORS.map((p) => predict(outcomes, p.value, history)), [outcomes, history]);
  const chosen = results[PREDICTORS.findIndex((p) => p.value === kind)];
  const missRate = 1 - chosen.accuracy;
  const branchy = 1 + missRate * penalty;
  const branchless = 2.5;
  const strip = 48;

  return (
    <LabFrame
      compact={props.compact}
      stats={
        <>
          <Stat label="Prediction accuracy" value={pct(chosen.accuracy, 1)} tone={chosen.accuracy > 0.95 ? 'good' : chosen.accuracy < 0.7 ? 'bad' : undefined} />
          <Stat label="Mispredictions" value={`${fmt(missRate * 1000, 0)} per 1,000`} />
          <Stat label="Cycles per iteration" value={fmt(branchy, 2)} sub={`1 + miss rate × ${penalty}`} />
          <Stat label="Branchless version" value={`${fmt(branchless, 1)} cycles`} sub={branchless < branchy ? 'wins here' : 'loses here'} tone={branchless < branchy ? 'good' : undefined} />
        </>
      }
      controls={
        <>
          <div>
            <div className="mb-1.5 text-sm font-medium text-ink-soft">Data the branch sees</div>
            <Segmented size="sm" value={pattern} onChange={setPattern} options={PATTERNS.map(({ value, label }) => ({ value, label }))} />
          </div>
          <div>
            <div className="mb-1.5 text-sm font-medium text-ink-soft">Predictor</div>
            <Segmented size="sm" value={kind} onChange={setKind} options={PREDICTORS} />
          </div>
          {kind === 'gshare' && <Slider label="History bits" value={history} min={1} max={8} step={1} onChange={setHistory} />}
          <Slider label="Misprediction penalty" value={penalty} min={5} max={25} step={1} onChange={setPenalty} format={(v) => `${v} cycles`} />
          <Note>{PATTERNS.find((p) => p.value === pattern)?.blurb}</Note>
        </>
      }
    >
      <ChartCard title="Accuracy of each predictor on this data">
        <Plot height={props.compact ? 220 : 250} xDomain={[0, 4]} yDomain={[0, 1.05]} xTickValues={[0.5, 1.5, 2.5, 3.5]} xFormat={(v) => PREDICTORS[Math.min(3, Math.floor(v))].label} yFormat={(v) => `${Math.round(v * 100)}%`} ariaLabel="Accuracy by predictor">
          {(s) => (
            <>
              <HLine s={s} y={0.5} label="coin flip" />
              <Bars s={s} bars={results.map((r, i) => ({ x0: i + 0.2, x1: i + 0.8, y: r.accuracy }))} color={(_, i) => (PREDICTORS[i].value === kind ? C.blue : C.muted)} />
              {results.map((r, i) => (
                <Label key={i} s={s} x={i + 0.5} y={r.accuracy} anchor="middle" dy={-6}>
                  {pct(r.accuracy, 1)}
                </Label>
              ))}
            </>
          )}
        </Plot>
      </ChartCard>
      <ChartCard title={`The first ${strip} executions: what happened vs. what was predicted`}>
        <svg viewBox={`0 0 ${strip * 14 + 80} 74`} className="w-full" role="img" aria-label="Branch outcomes and predictions">
          <text x={0} y={16} fontSize={10} fill="var(--chart-text)">
            actual
          </text>
          <text x={0} y={38} fontSize={10} fill="var(--chart-text)">
            predicted
          </text>
          {outcomes.slice(0, strip).map((t, i) => {
            const p = chosen.predictions[i];
            const x = 70 + i * 14;
            return (
              <g key={i}>
                <rect x={x} y={6} width={10} height={14} rx={2.5} fill={t ? C.blue : 'transparent'} stroke={C.blue} strokeWidth={1.5} />
                <rect x={x} y={28} width={10} height={14} rx={2.5} fill={p ? C.aqua : 'transparent'} stroke={C.aqua} strokeWidth={1.5} />
                {p !== t && (
                  <text x={x + 5} y={60} fontSize={11} fontWeight={700} textAnchor="middle" fill="var(--qv-bad)">
                    ✕
                  </text>
                )}
              </g>
            );
          })}
        </svg>
        <Note>Filled = taken, outlined = not taken, ✕ = misprediction. Each ✕ flushes the pipeline: the processor throws away the work it started on the wrong path.</Note>
      </ChartCard>
    </LabFrame>
  );
}

/* ========================= Parallel speedup & false sharing ========================= */

export function ParallelLab(props: WidgetProps) {
  const [view, setView] = useState<'scaling' | 'sharing'>(str(props, 'view', 'scaling') as 'scaling' | 'sharing');
  const [f, setF] = useState(num(props, 'serial', 0.1));
  const [overhead, setOverhead] = useState(0.002);
  const [maxCores, setMaxCores] = useState(64);
  const [transfer, setTransfer] = useState(60);
  const cores = useMemo(() => Array.from({ length: maxCores }, (_, i) => i + 1), [maxCores]);
  const amd = cores.map((n) => amdahl(f, n));
  const gus = cores.map((n) => gustafson(f, n));
  const real = cores.map((n) => withOverhead(f, n, overhead));
  const bestN = real.indexOf(Math.max(...real)) + 1;
  const threads = Array.from({ length: 16 }, (_, i) => i + 1);
  const packed = threads.map((t) => counterThroughput(t, false, 1, transfer));
  const padded = threads.map((t) => counterThroughput(t, true, 1, transfer));

  return (
    <LabFrame
      compact={props.compact}
      stats={
        view === 'scaling' ? (
          <>
            <Stat label="Speedup limit" value={f > 0 ? `${fmt(1 / f, 1)}×` : '∞'} sub="1 / serial fraction" tone="brand" />
            <Stat label={`Amdahl at ${maxCores} cores`} value={`${fmt(amd[maxCores - 1], 1)}×`} sub={`efficiency ${pct(amd[maxCores - 1] / maxCores, 0)}`} />
            <Stat label="Best core count" value={bestN} sub="once coordination costs count" />
            <Stat label="Gustafson (scaled)" value={`${fmt(gus[maxCores - 1], 1)}×`} sub="bigger problem, same time" />
          </>
        ) : (
          <>
            <Stat label="8 threads, padded" value={`${fmt(padded[7], 1)} / cycle`} tone="good" />
            <Stat label="8 threads, shared line" value={`${fmt(packed[7], 2)} / cycle`} tone="bad" />
            <Stat label="Slowdown" value={`${fmt(padded[7] / packed[7], 0)}×`} />
            <Stat label="Line transfer cost" value={`${transfer} cycles`} />
          </>
        )
      }
      controls={
        <>
          <Segmented value={view} onChange={setView} options={[{ value: 'scaling', label: 'Scaling laws' }, { value: 'sharing', label: 'False sharing' }]} />
          {view === 'scaling' ? (
            <>
              <Slider label="Serial fraction f" value={f} min={0} max={0.5} step={0.01} onChange={setF} format={(v) => pct(v, 0)} />
              <Slider label="Coordination cost per extra core" value={overhead} min={0} max={0.01} step={0.0005} onChange={setOverhead} format={(v) => pct(v, 2)} />
              <div>
                <div className="mb-1.5 text-sm font-medium text-ink-soft">Cores</div>
                <Segmented size="sm" value={maxCores} onChange={setMaxCores} options={[8, 16, 64].map((c) => ({ value: c, label: `up to ${c}` }))} />
              </div>
            </>
          ) : (
            <>
              <Slider label="Cost to steal a cache line" value={transfer} min={10} max={200} step={5} onChange={setTransfer} format={(v) => `${v} cycles`} />
              <Note>Each thread increments its own counter. Packed counters sit in one 64-byte line, so every write must first pull the line away from whichever core wrote last. Padding gives each counter its own line.</Note>
            </>
          )}
        </>
      }
    >
      {view === 'scaling' ? (
        <ChartCard title="Speedup vs. number of cores">
          <Plot
            height={props.compact ? 260 : 330}
            xDomain={[1, maxCores]}
            yDomain={[0, Math.min(maxCores, Math.max(...gus)) * 1.05]}
            xLabel="Cores"
            yFormat={(v) => `${fmt(v, 0)}×`}
            legend={[
              { label: 'Ideal (linear)', color: C.muted, dashed: true },
              { label: "Amdahl's law", color: C.blue },
              { label: 'Amdahl + coordination cost', color: C.orange },
              { label: "Gustafson's law", color: C.aqua, dashed: true },
            ]}
            crosshair={(x) => {
              const i = nearestIndex(cores, x);
              return { x: cores[i], title: `${cores[i]} cores`, rows: [{ label: 'Amdahl', value: `${fmt(amd[i], 2)}×`, color: C.blue }, { label: 'with overhead', value: `${fmt(real[i], 2)}×`, color: C.orange }, { label: 'Gustafson', value: `${fmt(gus[i], 2)}×`, color: C.aqua }] };
            }}
          >
            {(s) => (
              <>
                <Line s={s} xs={cores} ys={cores} color={C.muted} dashed />
                <Line s={s} xs={cores} ys={gus} color={C.aqua} dashed />
                <Line s={s} xs={cores} ys={amd} color={C.blue} width={2.5} />
                <Line s={s} xs={cores} ys={real} color={C.orange} width={2.5} />
                {f > 0 && <HLine s={s} y={1 / f} label={`limit ${fmt(1 / f, 1)}×`} />}
              </>
            )}
          </Plot>
          <Note>Amdahl fixes the problem size: the serial part never shrinks, so speedup flattens at 1/f. Gustafson grows the problem with the machine. Real systems also pay for coordination, which makes some core count optimal.</Note>
        </ChartCard>
      ) : (
        <ChartCard title="Counter increments per cycle, all threads combined (model)">
          <Plot
            height={props.compact ? 260 : 330}
            xDomain={[1, 16]}
            yDomain={extent([0, ...padded], 0.05)}
            xLabel="Threads"
            legend={[
              { label: 'Padded: one counter per cache line', color: C.blue },
              { label: 'Packed: counters share a line', color: C.orange },
            ]}
            crosshair={(x) => {
              const i = nearestIndex(threads, x);
              return { x: threads[i], title: `${threads[i]} threads`, rows: [{ label: 'padded', value: fmt(padded[i], 2), color: C.blue }, { label: 'packed', value: fmt(packed[i], 3), color: C.orange }] };
            }}
          >
            {(s) => (
              <>
                <Line s={s} xs={threads} ys={padded} color={C.blue} width={2.5} />
                <Line s={s} xs={threads} ys={packed} color={C.orange} width={2.5} />
              </>
            )}
          </Plot>
          <Note>More threads make the shared-line version slower than a single thread: the cores spend their time passing the line back and forth. In C++ the fix is one word: alignas(64).</Note>
        </ChartCard>
      )}
    </LabFrame>
  );
}
