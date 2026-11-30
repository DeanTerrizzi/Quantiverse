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
  await openCodeEditor();
}

/**
 * Opens the Python sandbox with its editor centred on screen, so the Android script can tap the middle
 * of the screen to bring up the real on-screen keyboard and check the row of code keys.
 */
async function openCodeEditor(): Promise<void> {
  const { useProgress } = await import('@/store/progress');
  if (!useProgress.getState().profile.onboarded) {
    useProgress.getState().completeOnboarding({ name: 'Test', avatar: '🧑‍🚀', experience: 'some', role: 'developer', dailyGoal: 50 });
  }
  window.location.hash = '#/labs/python-sandbox';
  for (let i = 0; i < 60; i++) {
    await new Promise((r) => setTimeout(r, 500));
    const editor = document.querySelector('.cm-editor');
    if (!editor) continue;
    editor.scrollIntoView({ block: 'center' });
    await new Promise((r) => setTimeout(r, 800));
    const r = editor.getBoundingClientRect();
    console.info(`[quantiverse] editor ready ${Math.round(r.top)}-${Math.round(r.bottom)} of ${window.innerHeight}`);
    return;
  }
  console.info('[quantiverse] editor not found');
}
