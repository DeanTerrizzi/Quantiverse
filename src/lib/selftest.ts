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
  await checkOnboardingSelection();
  await checkLabNeedsInteraction();
  await openCodeEditor();
}

const pause = (ms: number) => new Promise((r) => setTimeout(r, ms));
const buttonWith = (re: RegExp) => [...document.querySelectorAll('button')].find((b) => re.test(b.textContent ?? ''));

/**
 * On a fresh install, step through onboarding and check that a chosen option looks different from the
 * others (a stylesheet bug once made selections invisible on every platform).
 */
async function checkOnboardingSelection(): Promise<void> {
  const { useProgress } = await import('@/store/progress');
  if (useProgress.getState().profile.onboarded) return;
  try {
    buttonWith(/Let.s go/)?.click();
    await pause(500);
    const input = document.querySelector('input');
    if (input) {
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set?.call(input, 'Test');
      input.dispatchEvent(new Event('input', { bubbles: true }));
    }
    await pause(300);
    buttonWith(/Continue/)?.click();
    await pause(600);
    const options = [...document.querySelectorAll<HTMLButtonElement>('button[aria-pressed]')];
    options[2]?.click();
    await pause(500);
    const look = (b: HTMLElement | undefined) => (b ? `${getComputedStyle(b).borderTopColor}|${getComputedStyle(b).boxShadow}` : '');
    const visible = options.length >= 3 && options[2].getAttribute('aria-pressed') === 'true' && look(options[2]) !== look(options[0]);
    console.info(visible ? '[quantiverse] onboarding selection visible' : `[quantiverse] onboarding selection invisible (${options.length} options)`);
  } catch (e) {
    console.info(`[quantiverse] onboarding selection invisible: ${String(e)}`);
  }
}

/** Opening a lesson with a lab inside must not award the lab's XP until the learner uses the lab. */
async function checkLabNeedsInteraction(): Promise<void> {
  const { useProgress } = await import('@/store/progress');
  if (!useProgress.getState().profile.onboarded) {
    useProgress.getState().completeOnboarding({ name: 'Test', avatar: '🧑‍🚀', experience: 'some', role: 'developer', dailyGoal: 50 });
  }
  const before = useProgress.getState().xp;
  window.location.hash = '#/lesson/bars-from-ticks';
  await pause(4000);
  const s = useProgress.getState();
  console.info(!s.labs['price-bars'] && s.xp === before ? '[quantiverse] lab xp ok' : '[quantiverse] lab xp awarded without interaction');
}

/**
 * Opens the Python sandbox with its editor centred on screen, so the Android script can tap the middle
 * of the screen to bring up the real on-screen keyboard and check the row of code keys.
 */
async function openCodeEditor(): Promise<void> {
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
