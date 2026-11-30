// Runs every coding exercise's reference solution against its tests in the same runtime the app uses:
// Python in Pyodide, C++ on Compiler Explorer (godbolt.org). Also checks that the starter code does NOT
// pass, so the tests are meaningful.
// Usage: npm run check:exercises            (or: node scripts/check-exercises.mjs src/content [--skip-cpp])
import { loadPyodide } from 'pyodide';
import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const skipCpp = args.includes('--skip-cpp');
const root = args.find((a) => !a.startsWith('--')) ?? 'src/content';

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((d) => (d.isDirectory() ? walk(path.join(dir, d.name)) : d.name.endsWith('.md') ? [path.join(dir, d.name)] : []));
}

function sections(text) {
  const out = {};
  let cur = null;
  const header = {};
  for (const line of text.split('\n')) {
    const m = line.match(/^---\s*([a-z][\w-]*)\s*$/i);
    if (m) {
      cur = m[1].toLowerCase();
      out[cur] = [];
      continue;
    }
    if (cur) out[cur].push(line);
    else {
      const h = line.match(/^([A-Za-z_][\w-]*)\s*:\s*(.*)$/);
      if (h) header[h[1].toLowerCase()] = h[2].trim();
    }
  }
  for (const k of Object.keys(out)) out[k] = out[k].join('\n').trim();
  return { header, out };
}

function extract(file) {
  const text = fs.readFileSync(file, 'utf8');
  const blocks = [];
  const re = /^:::(exercise|problem)\s*$([\s\S]*?)^:::\s*$/gm;
  let m;
  while ((m = re.exec(text))) {
    const { header, out } = sections(m[2]);
    const lang = header.lang === 'cpp' ? 'cpp' : 'python';
    if (m[1] === 'exercise') blocks.push({ id: header.id, file, lang, starter: out.starter ?? '', solution: out.solution ?? '', tests: out.tests ?? '' });
    else if (out.starter !== undefined && out.tests) blocks.push({ id: header.id, file, lang, starter: out.starter, solution: out.reference ?? '', tests: out.tests });
  }
  return blocks;
}

/* ------------------------------ C++ (godbolt) ------------------------------ */
// Keep in sync with withTests()/judge() in src/lib/cpp.ts.
const PASS_MARKER = 'ALL TESTS PASSED';
const FAIL_PREFIX = 'TEST FAILED: ';
const PRELUDE = `#include <cmath>
#include <cstdio>
#include <cstdlib>
#include <string>
#include <vector>
#define QV_CHECK(cond, msg) do { if (!(cond)) { std::printf("${FAIL_PREFIX}%s\\n", msg); std::exit(1); } } while (0)
#define QV_CLOSE(a, b, tol, msg) QV_CHECK(std::fabs(static_cast<double>(a) - static_cast<double>(b)) <= (tol), msg)`;
const withTests = (code, tests) => `${code}\n\n// ---------------- tests ----------------\n${PRELUDE}\n\nint main() {\n${tests}\n    std::printf("${PASS_MARKER}\\n");\n    return 0;\n}\n`;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function runCpp(source) {
  const body = {
    source,
    options: { userArguments: '-std=c++23 -O2 -pthread', executeParameters: { args: [], stdin: '' }, compilerOptions: { executorRequest: true }, filters: { execute: true }, tools: [], libraries: [] },
    lang: 'c++',
    allowStoreCodeDebug: false,
  };
  for (let attempt = 1; attempt <= 4; attempt++) {
    try {
      const res = await fetch('https://godbolt.org/api/compiler/g152/compile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(90_000),
      });
      if (res.status === 429 || res.status >= 500) throw new Error(`HTTP ${res.status}`);
      if (!res.ok) return `HTTP ${res.status}`;
      const d = await res.json();
      const lines = (xs) => (xs ?? []).map((x) => x.text).join('\n').replace(/\u001b\[[0-9;]*[A-Za-z]/g, '');
      if (d.buildResult?.code !== 0) return `compile error: ${lines(d.buildResult?.stderr).split('\n').filter((l) => l.includes('error')).slice(0, 2).join(' | ')}`;
      const out = lines(d.stdout);
      const failed = out.split('\n').find((l) => l.startsWith(FAIL_PREFIX));
      if (failed) return failed;
      if (d.code !== 0) return `exit code ${d.code} ${lines(d.stderr).slice(0, 200)}`;
      return out.includes(PASS_MARKER) ? null : 'tests did not finish';
    } catch (e) {
      if (attempt === 4) return `Compiler Explorer unreachable: ${e.message ?? e}`;
      await sleep(5000 * attempt);
    }
  }
  return 'unreachable';
}

/* --------------------------------- Python ---------------------------------- */
let py = null;
async function runPython(ex, code) {
  if (!py) {
    py = await loadPyodide();
    await py.loadPackage(['numpy', 'pandas']);
  }
  const ns = py.globals.get('dict')();
  try {
    await py.loadPackagesFromImports(code + '\n' + ex.tests);
    await py.runPythonAsync(code, { globals: ns });
    await py.runPythonAsync(ex.tests, { globals: ns });
    return null;
  } catch (e) {
    return String(e.message ?? e).split('\n').slice(-3).join(' | ');
  } finally {
    ns.destroy();
  }
}

const exercises = walk(root).flatMap(extract);
const cppCount = exercises.filter((e) => e.lang === 'cpp').length;
console.log(`Found ${exercises.length} exercises (${exercises.length - cppCount} Python, ${cppCount} C++${skipCpp ? ', C++ skipped' : ''})`);
let failures = 0;
for (const ex of exercises) {
  if (ex.lang === 'cpp' && skipCpp) continue;
  const run = (code) => (ex.lang === 'cpp' ? runCpp(withTests(code, ex.tests)) : runPython(ex, code));
  const solErr = ex.solution ? await run(ex.solution) : 'no reference solution';
  const starterErr = await run(ex.starter);
  const ok = solErr === null && starterErr !== null;
  if (!ok) failures++;
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${ex.lang === 'cpp' ? '[c++] ' : ''}${ex.id}${solErr ? `\n      solution failed: ${solErr}` : ''}${starterErr === null ? '\n      WARNING: starter code already passes the tests' : ''}`);
}
console.log(failures ? `\n${failures} problem(s)` : '\nAll exercises OK');
process.exit(failures ? 1 : 0);
