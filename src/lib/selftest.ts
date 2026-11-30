/**
 * Self-test for the mobile smoke builds only (built with VITE_QV_SELFTEST=1 in mobile.yml; release
 * builds never include it). Runs real Python (Pyodide + NumPy from the CDN) and a real C++ compile on
 * Compiler Explorer inside the app, and logs the outcome for the emulator scripts to check.
 */
import { compileOnGodbolt } from './godbolt';
import { python } from './python';

export async function runSelfTest(): Promise<void> {
  try {
    const r = await python.run('import numpy as np\nprint(int(np.arange(10).sum()))', { timeoutMs: 90_000 });
    console.info(r.ok && r.output.includes('45') ? '[quantiverse] python ok' : `[quantiverse] python failed: ${r.phase} ${r.error ?? r.output}`);
  } catch (e) {
    console.info(`[quantiverse] python failed: ${String(e)}`);
  }
  try {
    const c = await compileOnGodbolt((url, init) => fetch(url, init), { source: '#include <cstdio>\nint main() { std::printf("%d\\n", 6 * 7); }', mode: 'run' });
    console.info(c.ok && c.buildOk && c.stdout.includes('42') ? '[quantiverse] cpp ok' : `[quantiverse] cpp failed: ${c.error ?? c.diagnostics ?? c.stdout}`);
  } catch (e) {
    console.info(`[quantiverse] cpp failed: ${String(e)}`);
  }
}
