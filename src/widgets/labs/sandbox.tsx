import { useCallback, useEffect, useState } from 'react';
import { Play, Square } from 'lucide-react';
import { CodeEditor } from '@/components/CodeEditor';
import { OutputConsole, PythonStatusPill } from '@/components/CodeExercise';
import { Button, Segmented } from '@/components/ui';
import { python, type RunResult } from '@/lib/python';
import type { WidgetProps } from '../common';

const EXAMPLES: Record<string, { label: string; code: string }> = {
  coins: {
    label: 'Coin flips',
    code: `import numpy as np

rng = np.random.default_rng(42)
flips = rng.integers(0, 2, size=100_000)   # 0 = tails, 1 = heads
print("Fraction of heads:", flips.mean())

# Longest streak of heads
runs, best, cur = [], 0, 0
for f in flips[:10_000]:
    cur = cur + 1 if f else 0
    best = max(best, cur)
print("Longest run of heads in 10,000 flips:", best)
`,
  },
  pi: {
    label: 'Monte Carlo π',
    code: `import numpy as np

rng = np.random.default_rng(0)
for n in [1_000, 10_000, 100_000, 1_000_000]:
    x, y = rng.random(n), rng.random(n)
    pi_hat = 4 * np.mean(x**2 + y**2 <= 1)
    print(f"n = {n:>9,}   pi ≈ {pi_hat:.5f}   error = {abs(pi_hat - np.pi):.5f}")
`,
  },
  gbm: {
    label: 'GBM + pandas',
    code: `import numpy as np
import pandas as pd

rng = np.random.default_rng(7)
days, mu, sigma = 252 * 3, 0.08, 0.25
dt = 1 / 252
log_ret = (mu - 0.5 * sigma**2) * dt + sigma * np.sqrt(dt) * rng.standard_normal(days)
prices = pd.Series(100 * np.exp(np.cumsum(log_ret)),
                   index=pd.bdate_range("2023-01-02", periods=days))

rets = prices.pct_change().dropna()
print(prices.tail())
print("\\nAnnualised vol:", round(rets.std() * np.sqrt(252), 4))
print("Max drawdown:", round((prices / prices.cummax() - 1).min(), 4))
print("\\nMonthly returns:")
print(prices.resample("ME").last().pct_change().dropna().round(4).head(6))
`,
  },
  plot: {
    label: 'Plot paths',
    code: `import numpy as np
import matplotlib.pyplot as plt

# 20 geometric Brownian motion paths — figures appear below the output.
rng = np.random.default_rng(1)
days, mu, sigma = 252, 0.08, 0.25
dt = 1 / 252
z = rng.standard_normal((20, days))
paths = 100 * np.exp(np.cumsum((mu - 0.5 * sigma**2) * dt + sigma * np.sqrt(dt) * z, axis=1))

fig, ax = plt.subplots(figsize=(7, 3.6))
ax.plot(np.arange(1, days + 1), paths.T, lw=1, alpha=0.7)
ax.axhline(100, color="black", lw=1, ls="--")
ax.set(title="Simulated stock prices", xlabel="Trading day", ylabel="Price")
plt.show()

print("Median final price:", round(float(np.median(paths[:, -1])), 2))
`,
  },
  bs: {
    label: 'Black–Scholes',
    code: `from math import log, sqrt, exp, erf

def N(x):
    return 0.5 * (1 + erf(x / sqrt(2)))

def bs_call(S, K, T, r, sigma):
    d1 = (log(S / K) + (r + 0.5 * sigma**2) * T) / (sigma * sqrt(T))
    d2 = d1 - sigma * sqrt(T)
    return S * N(d1) - K * exp(-r * T) * N(d2)

for K in [80, 90, 100, 110, 120]:
    print(f"K = {K:>3}:  call = {bs_call(100, K, 1.0, 0.05, 0.2):7.4f}")
`,
  },
};

export function PythonSandbox(props: WidgetProps) {
  const [example, setExample] = useState('coins');
  const [code, setCode] = useState(EXAMPLES.coins.code);
  const [output, setOutput] = useState('');
  const [result, setResult] = useState<RunResult | null>(null);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    python.warmUp();
  }, []);

  const run = useCallback(async () => {
    if (running) return;
    setRunning(true);
    setOutput('');
    setResult(null);
    const res = await python.run(code, { onOutput: (t) => setOutput((o) => o + t), timeoutMs: 30000 });
    setResult(res);
    setRunning(false);
  }, [code, running]);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-3">
        <Segmented
          size="sm"
          value={example}
          onChange={(k) => {
            setExample(k);
            setCode(EXAMPLES[k].code);
          }}
          options={Object.entries(EXAMPLES).map(([k, v]) => ({ value: k, label: v.label }))}
        />
        <div className="ml-auto">
          <PythonStatusPill />
        </div>
      </div>
      <CodeEditor value={code} onChange={setCode} onRun={() => void run()} minHeight={props.compact ? '200px' : '320px'} maxHeight="560px" />
      <div className="flex items-center gap-2">
        <Button variant="primary" onClick={() => void run()} disabled={running}>
          <Play className="h-4 w-4" /> Run
        </Button>
        {running && (
          <Button variant="ghost" onClick={() => python.stop()}>
            <Square className="h-4 w-4" /> Stop
          </Button>
        )}
        <span className="text-xs text-faint">
          <span className="keyboard-hint">⌘/Ctrl + Enter runs. </span>NumPy, pandas and matplotlib (plots appear below) load on demand.
        </span>
      </div>
      <OutputConsole output={output} result={result} running={running} />
    </div>
  );
}
