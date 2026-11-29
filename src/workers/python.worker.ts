/// <reference lib="webworker" />
/* Runs Python (Pyodide + NumPy/pandas) off the main thread so the UI never freezes. */

const PYODIDE_VERSION = '314.0.8';
const INDEX_URL = `https://cdn.jsdelivr.net/pyodide/v${PYODIDE_VERSION}/full/`;

type InMsg = { type: 'init' } | { type: 'run'; id: number; code: string; tests?: string };

/* eslint-disable @typescript-eslint/no-explicit-any */
let py: any = null;
let loading: Promise<any> | null = null;
let activeId = 0;

const post = (m: unknown) => (self as unknown as DedicatedWorkerGlobalScope).postMessage(m);

async function getPyodide(): Promise<any> {
  if (py) return py;
  loading ??= (async () => {
    post({ type: 'status', status: 'loading', detail: 'Downloading the Python runtime (first time only)…' });
    const mod: any = await import(/* @vite-ignore */ `${INDEX_URL}pyodide.mjs`);
    const instance = await mod.loadPyodide({ indexURL: INDEX_URL });
    instance.setStdout({ batched: (s: string) => post({ type: 'out', id: activeId, stream: 'stdout', text: s }) });
    instance.setStderr({ batched: (s: string) => post({ type: 'out', id: activeId, stream: 'stderr', text: s }) });
    post({ type: 'status', status: 'loading', detail: 'Loading NumPy…' });
    await instance.loadPackage('numpy', { messageCallback: () => undefined });
    py = instance;
    post({ type: 'status', status: 'ready', detail: `Python ${instance.version ?? ''}`.trim() });
    return instance;
  })();
  try {
    return await loading;
  } catch (err) {
    loading = null;
    throw err;
  }
}

/** Strip Pyodide-internal frames from tracebacks so learners only see their own code. */
function cleanError(err: unknown): string {
  const msg = String((err as { message?: string })?.message ?? err);
  const out: string[] = [];
  let skipping = false;
  for (const line of msg.split('\n')) {
    if (/^\s*File "/.test(line)) {
      skipping = !/File "<(exec|your code|tests|string)>"/.test(line);
      if (!skipping) out.push(line.replace('<your code>', 'your code').replace('<tests>', 'tests'));
      continue;
    }
    if (skipping && /^\s{2,}/.test(line)) continue;
    skipping = false;
    out.push(line);
  }
  return out.join('\n').trim();
}

async function run(id: number, code: string, tests?: string) {
  activeId = id;
  const t0 = performance.now();
  let instance: any;
  try {
    instance = await getPyodide();
  } catch {
    post({ type: 'status', status: 'error', detail: 'Could not download Python. An internet connection is needed the first time.' });
    post({ type: 'result', id, ok: false, phase: 'load', error: 'Could not load the Python runtime. Check your internet connection — it is downloaded once (~15 MB) and then cached.' });
    return;
  }
  try {
    await instance.loadPackagesFromImports(`${code}\n${tests ?? ''}`, { messageCallback: () => undefined });
  } catch {
    /* a missing package will surface as an ImportError below */
  }
  const ns = instance.globals.get('dict')();
  post({ type: 'started', id });
  try {
    await instance.runPythonAsync(code, { globals: ns, filename: '<your code>' });
  } catch (err) {
    post({ type: 'result', id, ok: false, phase: 'code', error: cleanError(err), ms: performance.now() - t0 });
    ns.destroy?.();
    return;
  }
  if (tests && tests.trim()) {
    try {
      await instance.runPythonAsync(tests, { globals: ns, filename: '<tests>' });
      post({ type: 'result', id, ok: true, phase: 'tests', ms: performance.now() - t0 });
    } catch (err) {
      post({ type: 'result', id, ok: false, phase: 'tests', error: cleanError(err), ms: performance.now() - t0 });
    }
  } else {
    post({ type: 'result', id, ok: true, phase: 'code', ms: performance.now() - t0 });
  }
  ns.destroy?.();
}

self.onmessage = (e: MessageEvent<InMsg>) => {
  const msg = e.data;
  if (msg.type === 'init') {
    getPyodide().catch(() => post({ type: 'status', status: 'error', detail: 'Could not download Python. An internet connection is needed the first time.' }));
  } else if (msg.type === 'run') {
    void run(msg.id, msg.code, msg.tests);
  }
};
