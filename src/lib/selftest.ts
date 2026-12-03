/**
 * Self-test for the mobile smoke builds only (built with VITE_QV_SELFTEST=1 in mobile.yml; release
 * builds never include it). Runs real Python (Pyodide + NumPy from the CDN) and a real C++ compile on
 * Compiler Explorer inside the app, and logs the outcome for the emulator scripts to check.
 */
import { compileOnGodbolt } from './godbolt';
import { python } from './python';

export async function runSelfTest(): Promise<void> {
  const { useProgress } = await import('@/store/progress');
  // A relaunch (Android's large-text test) is there to check the layout, so that check comes first.
  const relaunch = useProgress.getState().profile.onboarded;
  if (relaunch) await checkAnswerBoxes();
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
  if (!relaunch) {
    await checkAnswerBoxes();
    await pause(8000); // time for the smoke scripts to photograph the quiz before the editor opens
  }
  await openCodeEditor();
}

const pause = (ms: number) => new Promise((r) => setTimeout(r, ms));
const buttonWith = (re: RegExp) => [...document.querySelectorAll('button')].find((b) => re.test(b.textContent ?? ''));
/** Polls until `find` returns something, or gives up after `ms` (slow simulators need the patience). */
async function waitFor<T>(find: () => T | null | undefined, ms = 15_000): Promise<T | null> {
  for (let waited = 0; waited < ms; waited += 250) {
    const found = find();
    if (found) return found;
    await pause(250);
  }
  return find() ?? null;
}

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

/**
 * Answer boxes must show their whole placeholder and stay on screen at any screen and text size. The
 * quiz box once cut its hint off on phones, and the drill answer rows ran off narrow screens. Ends on
 * the quiz so the smoke tests' screenshots show it.
 */
async function checkAnswerBoxes(): Promise<void> {
  const problems: string[] = [];
  const textWidth = (text: string, like: HTMLElement) => {
    const s = getComputedStyle(like);
    const span = document.createElement('span');
    span.textContent = text;
    span.style.cssText = 'position:absolute;left:-9999px;top:0;visibility:hidden;white-space:pre';
    span.style.font = s.font;
    span.style.letterSpacing = s.letterSpacing;
    document.body.appendChild(span);
    const w = span.getBoundingClientRect().width;
    span.remove();
    return w;
  };
  const answerBox = () => document.querySelector<HTMLInputElement>('main input[placeholder]');
  const inspect = (where: string) => {
    const boxes = [...document.querySelectorAll<HTMLInputElement>('main input[placeholder]')];
    if (!boxes.length) problems.push(`${where}: no answer box (showing ${location.hash}, "${document.querySelector('main h1')?.textContent?.trim() ?? 'no heading'}")`);
    for (const box of boxes) {
      const s = getComputedStyle(box);
      const room = box.clientWidth - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight);
      const need = textWidth(box.placeholder, box);
      if (need > room + 0.5) problems.push(`${where}: "${box.placeholder}" needs ${Math.round(need)}px, has ${Math.round(room)}px`);
      const hint = box.getAttribute('aria-describedby') ? document.getElementById(box.getAttribute('aria-describedby')!) : null;
      if (hint && (hint.getBoundingClientRect().height < 4 || hint.scrollWidth > hint.clientWidth + 1)) problems.push(`${where}: the hint under the box is hidden`);
      for (const el of (box.closest('.card') ?? box.parentElement!).querySelectorAll<HTMLElement>('input, button')) {
        const r = el.getBoundingClientRect();
        if (r.width && (r.right > window.innerWidth + 1 || r.left < -1)) problems.push(`${where}: "${(el.textContent || (el as HTMLInputElement).placeholder || el.tagName).trim()}" runs off the screen`);
      }
    }
  };
  try {
    // Wait for each page and its answer box rather than a fixed time: the iPad simulator is slow.
    for (const [where, hash, start] of [
      ['Sequences', '#/interview/sequences', /^\s*Start sprint\s*$/],
      ['Mental Math', '#/interview/mental-math', /^\s*Start\s*$/],
    ] as const) {
      window.location.hash = hash;
      const button = await waitFor(() => buttonWith(start));
      if (!button) problems.push(`${where}: no Start button`);
      button?.click();
      await waitFor(answerBox);
      await pause(600); // let the layout settle before measuring
      inspect(where);
    }
    window.location.hash = '#/lesson/what-is-quant';
    // The quiz's own box (the drill's box can linger for a moment after the route changes).
    if (!(await waitFor(() => document.querySelector('main input[placeholder="Your answer"]')))) problems.push('lesson quiz: no "Your answer" box');
    await pause(1500);
    inspect('lesson quiz');
    document.querySelector('main input[placeholder]')?.scrollIntoView({ block: 'center' });
    (document.activeElement as HTMLElement | null)?.blur?.();
    await pause(800);
  } catch (e) {
    problems.push(String(e));
  }
  console.info(problems.length ? `[quantiverse] answer boxes cut off: ${problems.join('; ')}` : `[quantiverse] answer boxes ok (${window.innerWidth}px wide)`);
}
