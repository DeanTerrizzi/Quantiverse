import { useCallback, useState } from 'react';
import { Binary, LoaderCircle, Play } from 'lucide-react';
import { CodeEditor } from '@/components/CodeEditor';
import { CppConsentCard, CppOutput } from '@/components/CppExercise';
import { Badge, Button, Segmented } from '@/components/ui';
import { cppAssembly, runCpp, type CppCompiler, type CppOpt, type CppResponse } from '@/lib/cpp';
import { useProgress } from '@/store/progress';
import { str, type WidgetProps } from '../common';

export const CPP_EXAMPLES: Record<string, { label: string; opt: CppOpt; code: string }> = {
  hello: {
    label: 'C++23 basics',
    opt: '-O2',
    code: `#include <cmath>
#include <expected>
#include <print>
#include <string>
#include <vector>

// std::expected carries either a value or an error: no exceptions, no sentinel values.
std::expected<double, std::string> annualised_vol(const std::vector<double>& prices) {
    if (prices.size() < 3) return std::unexpected("need at least 3 prices");
    double sum = 0, sumsq = 0;
    for (std::size_t i = 1; i < prices.size(); ++i) {
        if (prices[i] <= 0 || prices[i - 1] <= 0) return std::unexpected("prices must be positive");
        const double r = std::log(prices[i] / prices[i - 1]);
        sum += r;
        sumsq += r * r;
    }
    const double n = static_cast<double>(prices.size() - 1);
    const double var = (sumsq - sum * sum / n) / (n - 1);
    return std::sqrt(var * 252.0);
}

int main() {
    const std::vector<double> good{100, 101.2, 100.7, 102.3, 101.9, 103.1};
    if (auto vol = annualised_vol(good)) std::println("annualised vol: {:.2f}%", 100 * *vol);
    if (auto bad = annualised_vol({100, -5, 101}); !bad) std::println("error: {}", bad.error());
}
`,
  },
  bs: {
    label: 'Black–Scholes',
    opt: '-O2',
    code: `#include <cmath>
#include <numbers>
#include <print>

double norm_cdf(double x) { return 0.5 * std::erfc(-x / std::numbers::sqrt2); }

struct Quote { double price, delta; };

Quote bs_call(double S, double K, double T, double r, double sigma) {
    const double sd = sigma * std::sqrt(T);
    const double d1 = (std::log(S / K) + (r + 0.5 * sigma * sigma) * T) / sd;
    const double d2 = d1 - sd;
    return {S * norm_cdf(d1) - K * std::exp(-r * T) * norm_cdf(d2), norm_cdf(d1)};
}

int main() {
    const auto [price, delta] = bs_call(100, 100, 1.0, 0.05, 0.2);   // structured bindings
    std::println("call = {:.4f}   delta = {:.4f}", price, delta);   // 10.4506, 0.6368
    // Put-call parity: P = C - S + K e^{-rT}
    std::println("put  = {:.4f}", price - 100 + 100 * std::exp(-0.05));
}
`,
  },
  mc: {
    label: 'Monte Carlo',
    opt: '-O2',
    code: `#include <cmath>
#include <numbers>
#include <print>
#include <random>

// European call by Monte Carlo with antithetic variates: each normal draw z is reused as -z.
int main() {
    const double S = 100, K = 100, T = 1, r = 0.05, sigma = 0.2;
    const int pairs = 200'000;
    std::mt19937_64 rng(42);                       // seeded: same numbers every run
    std::normal_distribution<double> normal(0.0, 1.0);
    const double drift = (r - 0.5 * sigma * sigma) * T, vol = sigma * std::sqrt(T), df = std::exp(-r * T);

    double sum = 0, sumsq = 0;
    for (int i = 0; i < pairs; ++i) {
        const double z = normal(rng);
        const double a = std::max(S * std::exp(drift + vol * z) - K, 0.0);
        const double b = std::max(S * std::exp(drift - vol * z) - K, 0.0);
        const double x = 0.5 * (a + b) * df;       // one antithetic pair = one sample
        sum += x;
        sumsq += x * x;
    }
    const double mean = sum / pairs;
    const double se = std::sqrt((sumsq / pairs - mean * mean) / pairs);
    std::println("MC price = {:.4f} +/- {:.4f}  (Black-Scholes 10.4506)", mean, 1.96 * se);
}
`,
  },
  cache: {
    label: 'Cache effects',
    opt: '-O2',
    code: `#include <chrono>
#include <cstdio>
#include <vector>

// Same arithmetic, different memory order. The matrix is stored row by row (row-major).
int main() {
    const int n = 2048;                                   // 2048 x 2048 floats = 16 MB
    std::vector<float> m(static_cast<std::size_t>(n) * n, 1.0f);
    auto time = [&](bool row_major) {
        const auto t0 = std::chrono::steady_clock::now();
        double sum = 0;
        for (int a = 0; a < n; ++a)
            for (int b = 0; b < n; ++b)
                sum += row_major ? m[static_cast<std::size_t>(a) * n + b]    // walk along a row: contiguous
                                 : m[static_cast<std::size_t>(b) * n + a];   // walk down a column: 8 KB jumps
        const double ms = std::chrono::duration<double, std::milli>(std::chrono::steady_clock::now() - t0).count();
        std::printf("%-13s %8.1f ms  (sum %.0f)\\n", row_major ? "row-major:" : "column-major:", ms, sum);
    };
    time(true);
    time(false);
}
`,
  },
  branch: {
    label: 'Branch prediction',
    opt: '-O0',
    code: `#include <algorithm>
#include <chrono>
#include <cstdio>
#include <random>
#include <vector>

// Try this at -O0 (a real branch: sorted data is much faster), then at -O2 (the compiler makes the
// loop branchless, so the difference disappears). Use "Show assembly" to see why.
__attribute__((noinline)) long long sum_big(const std::vector<int>& v) {
    long long sum = 0;
    for (int x : v)
        if (x >= 128) sum += x;
    return sum;
}

int main() {
    std::vector<int> data(1 << 20);
    std::mt19937 rng(42);
    for (int& x : data) x = static_cast<int>(rng() % 256);
    auto bench = [&](const char* label) {
        const auto t0 = std::chrono::steady_clock::now();
        long long s = 0;
        for (int rep = 0; rep < 20; ++rep) s += sum_big(data);
        const double ms = std::chrono::duration<double, std::milli>(std::chrono::steady_clock::now() - t0).count();
        std::printf("%-8s %7.1f ms  (checksum %lld)\\n", label, ms, s);
    };
    bench("random:");
    std::sort(data.begin(), data.end());
    bench("sorted:");
}
`,
  },
  ad: {
    label: 'Automatic Greeks',
    opt: '-O2',
    code: `#include <cmath>
#include <numbers>
#include <print>

// Forward-mode automatic differentiation: carry a value and its derivative through every operation.
struct Dual { double v, d; };
Dual operator+(Dual a, Dual b) { return {a.v + b.v, a.d + b.d}; }
Dual operator-(Dual a, Dual b) { return {a.v - b.v, a.d - b.d}; }
Dual operator*(Dual a, Dual b) { return {a.v * b.v, a.d * b.v + a.v * b.d}; }
Dual operator/(Dual a, Dual b) { return {a.v / b.v, (a.d * b.v - a.v * b.d) / (b.v * b.v)}; }
Dual exp(Dual a) { const double e = std::exp(a.v); return {e, e * a.d}; }
Dual log(Dual a) { return {std::log(a.v), a.d / a.v}; }
Dual sqrt(Dual a) { const double s = std::sqrt(a.v); return {s, a.d / (2 * s)}; }
Dual norm_cdf(Dual a) {                                   // d/dx N(x) = pdf(x)
    const double pdf = std::exp(-0.5 * a.v * a.v) / std::sqrt(2 * std::numbers::pi);
    return {0.5 * std::erfc(-a.v / std::numbers::sqrt2), pdf * a.d};
}
Dual c(double x) { return {x, 0.0}; }                     // a constant

// One generic pricer; the template parameter decides whether we also get a derivative.
template <class T>
T bs_call(T S, T K, T t, T r, T sigma) {
    T sd = sigma * sqrt(t);
    T d1 = (log(S / K) + (r + c(0.5) * sigma * sigma) * t) / sd;
    return S * norm_cdf(d1) - K * exp(c(0.0) - r * t) * norm_cdf(d1 - sd);
}

int main() {
    // Seed the derivative on the input we care about: d/dS gives delta, d/dsigma gives vega.
    const Dual delta = bs_call(Dual{100, 1}, c(100), c(1), c(0.05), c(0.2));
    const Dual vega = bs_call(c(100), c(100), c(1), c(0.05), Dual{0.2, 1});
    std::println("price {:.4f}  delta {:.4f}  vega {:.4f}", delta.v, delta.d, vega.d);   // 10.4506 0.6368 37.5240
}
`,
  },
};

export function CppSandbox(props: WidgetProps) {
  const requested: string = str(props, 'example', 'hello');
  const initial = requested in CPP_EXAMPLES ? requested : 'hello';
  const [example, setExample] = useState<string>(initial);
  const [code, setCode] = useState(CPP_EXAMPLES[initial].code);
  const [compiler, setCompiler] = useState<CppCompiler>('gcc');
  const [opt, setOpt] = useState<CppOpt>(CPP_EXAMPLES[initial].opt);
  const [running, setRunning] = useState<'run' | 'asm' | null>(null);
  const [pending, setPending] = useState<'run' | 'asm' | null>(null);
  const [res, setRes] = useState<CppResponse | null>(null);
  const allowed = useProgress((s) => s.settings.cppRemote);
  const setSettings = useProgress((s) => s.setSettings);

  const perform = useCallback(
    async (action: 'run' | 'asm') => {
      if (running) return;
      setRunning(action);
      setRes(null);
      const out = action === 'run' ? await runCpp(code, { compiler, opt }) : await cppAssembly(code, { compiler, opt });
      setRes(out);
      setRunning(null);
    },
    [code, compiler, opt, running],
  );
  const request = (action: 'run' | 'asm') => (allowed ? void perform(action) : setPending(action));

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-3">
        <Segmented
          size="sm"
          value={example}
          onChange={(k) => {
            setExample(k);
            setCode(CPP_EXAMPLES[k].code);
            setOpt(CPP_EXAMPLES[k].opt);
            setRes(null);
          }}
          options={Object.entries(CPP_EXAMPLES).map(([value, v]) => ({ value, label: v.label }))}
        />
        <div className="ml-auto">
          <Badge tone="info">C++23 · Compiler Explorer</Badge>
        </div>
      </div>
      <CodeEditor value={code} onChange={setCode} onRun={() => request('run')} language="cpp" minHeight={props.compact ? '220px' : '340px'} maxHeight="560px" />
      <div className="flex flex-wrap items-center gap-2">
        <Button variant="primary" onClick={() => request('run')} disabled={running !== null}>
          {running === 'run' ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Play className="h-4 w-4" />} Run
        </Button>
        <Button variant="secondary" onClick={() => request('asm')} disabled={running !== null}>
          {running === 'asm' ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Binary className="h-4 w-4" />} Show assembly
        </Button>
        <Segmented size="sm" value={compiler} onChange={setCompiler} options={[{ value: 'gcc', label: 'GCC 15' }, { value: 'clang', label: 'Clang 20' }]} />
        <Segmented size="sm" value={opt} onChange={setOpt} options={[{ value: '-O0', label: '-O0' }, { value: '-O2', label: '-O2' }, { value: '-O3', label: '-O3' }]} />
      </div>
      <div className="text-xs text-faint">
        <span className="keyboard-hint">⌘/Ctrl + Enter runs. </span>Code is compiled with -std=c++23 on Compiler Explorer (godbolt.org) and runs on a shared server, so timings are noisy: compare within a run, not across runs.
      </div>
      {pending && (
        <CppConsentCard
          onAllow={() => {
            setSettings({ cppRemote: true });
            const action = pending;
            setPending(null);
            void perform(action);
          }}
          onCancel={() => setPending(null)}
        />
      )}
      <CppOutput res={res} running={running !== null} />
    </div>
  );
}
