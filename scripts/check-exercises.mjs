// Runs every coding exercise's reference solution against its tests in Pyodide (same runtime as the app).
// Also checks that the starter code does NOT pass (so tests are meaningful).
// Usage: npm run check:exercises   (or: node scripts/check-exercises.mjs src/content)
import { loadPyodide } from 'pyodide';
import fs from 'node:fs';
import path from 'node:path';

const root = process.argv[2] ?? 'src/content';
if (!root) throw new Error('pass the src/content directory');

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
    if (m[1] === 'exercise') blocks.push({ id: header.id, file, starter: out.starter ?? '', solution: out.solution ?? '', tests: out.tests ?? '' });
    else if (out.starter !== undefined && out.tests) blocks.push({ id: header.id, file, starter: out.starter, solution: out.reference ?? '', tests: out.tests });
  }
  return blocks;
}

const exercises = walk(root).flatMap(extract);
console.log(`Found ${exercises.length} exercises`);
const py = await loadPyodide();
await py.loadPackage(['numpy', 'pandas']);
let failures = 0;
for (const ex of exercises) {
  const run = async (code) => {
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
  };
  const solErr = ex.solution ? await run(ex.solution) : 'no reference solution';
  const starterErr = await run(ex.starter);
  const ok = solErr === null && starterErr !== null;
  if (!ok) failures++;
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${ex.id}${solErr ? `\n      solution failed: ${solErr}` : ''}${starterErr === null ? '\n      WARNING: starter code already passes the tests' : ''}`);
}
console.log(failures ? `\n${failures} problem(s)` : '\nAll exercises OK');
process.exit(failures ? 1 : 0);
