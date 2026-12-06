import { app, type BrowserWindow } from 'electron';
import fs from 'node:fs';
import path from 'node:path';

interface Shot {
  name: string;
  hash: string;
  wait?: number;
  /** Optional CSS selector to scroll into view before capturing. */
  scrollTo?: string;
  /** Optional JS snippet executed in the page before capturing. */
  js?: string;
  theme?: 'dark' | 'light';
  /**
   * Optional button or link to hold pressed while capturing, to check press feedback: a CSS selector, or
   * "text=Label" for the first visible button or link whose text is Label.
   */
  press?: string;
}

const DEFAULT_SHOTS: Shot[] = [
  { name: 'home', hash: '#/' },
  { name: 'learn', hash: '#/learn' },
  { name: 'track', hash: '#/learn/orbit' },
  { name: 'lesson', hash: '#/lesson/black-scholes-formula', wait: 2200 },
  { name: 'practice', hash: '#/practice' },
  { name: 'labs', hash: '#/labs' },
  { name: 'lab', hash: '#/labs/efficient-frontier', wait: 1800 },
  { name: 'interview', hash: '#/interview' },
  { name: 'flashcards', hash: '#/flashcards' },
  { name: 'profile', hash: '#/profile' },
];

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export async function runScreenshotTour(win: BrowserWindow, outDir: string) {
  let shots = DEFAULT_SHOTS;
  if (process.env.QV_SHOTS) {
    try {
      shots = JSON.parse(process.env.QV_SHOTS) as Shot[];
    } catch {
      /* keep defaults */
    }
  }
  fs.mkdirSync(outDir, { recursive: true });
  // Surface renderer problems in the terminal so tours double as smoke tests.
  win.webContents.on('console-message', (details) => {
    if (details.level === 'error' || details.level === 'warning') {
      console.log(`[renderer ${details.level}] ${details.message.slice(0, 300)}`);
    }
  });
  await sleep(1500);
  // QV_TOUCH=1 emulates a touch screen (pointer: coarse), for checking phone-only UI such as the code keys.
  if (process.env.QV_TOUCH === '1') {
    try {
      win.webContents.debugger.attach('1.3');
      await win.webContents.debugger.sendCommand('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
      await win.webContents.debugger.sendCommand('Emulation.setEmitTouchEventsForMouse', { enabled: true, configuration: 'mobile' });
      // The tour window usually isn't the focused app; emulate focus so focus events fire.
      await win.webContents.debugger.sendCommand('Emulation.setFocusEmulationEnabled', { enabled: true });
      win.webContents.reload();
      await sleep(2500);
    } catch (err) {
      console.error('touch emulation failed:', err);
    }
  }
  for (const shot of shots) {
    try {
      const theme = shot.theme ?? 'dark';
      await win.webContents.executeJavaScript(
        `window.__qvSetTheme && window.__qvSetTheme(${JSON.stringify(theme)}); window.location.hash = ${JSON.stringify(shot.hash)}; void 0;`,
      );
      await sleep(shot.wait ?? 1400);
      if (shot.scrollTo) {
        await win.webContents.executeJavaScript(
          `(() => { const el = document.querySelector(${JSON.stringify(shot.scrollTo)}); if (el) el.scrollIntoView({ block: 'start' }); })(); void 0;`,
        );
        await sleep(700);
      }
      if (shot.js) {
        // Snippets may use `await`; they run inside an async function that we wait for.
        await win.webContents.executeJavaScript(`(async () => { ${shot.js}; })()`);
        await sleep(900);
      }
      let pressed: { x: number; y: number } | null = null;
      if (shot.press) {
        pressed = await win.webContents.executeJavaScript(`(() => {
          const want = ${JSON.stringify(shot.press)};
          const visible = (e) => e.getClientRects().length > 0;
          const el = want.startsWith('text=')
            ? [...document.querySelectorAll('button, a[href], [role="button"]')].find((e) => visible(e) && e.textContent.trim() === want.slice(5))
            : [...document.querySelectorAll(want)].find(visible);
          if (!el) return null;
          el.scrollIntoView({ block: 'center' });
          const r = el.getBoundingClientRect();
          return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) };
        })()`);
        if (pressed) {
          await sleep(300);
          win.webContents.sendInputEvent({ type: 'mouseDown', x: pressed.x, y: pressed.y, button: 'left', clickCount: 1 });
          await sleep(250);
        } else console.log(`press target not found: ${shot.press}`);
      }
      const image = await win.webContents.capturePage();
      if (pressed) win.webContents.sendInputEvent({ type: 'mouseUp', x: pressed.x, y: pressed.y, button: 'left', clickCount: 1 });
      const size = image.getSize();
      const resized = size.width > 1600 ? image.resize({ width: Math.round(size.width / 2), quality: 'best' }) : image;
      fs.writeFileSync(path.join(outDir, `${shot.name}.png`), resized.toPNG());
      const crashed = await win.webContents.executeJavaScript(`document.body.innerText.includes('hit a snag') || document.body.innerText.includes('Lost in space')`);
      console.log(`captured ${shot.name}${crashed ? '  [CRASH OR NOT FOUND]' : ''}`);
    } catch (err) {
      console.error(`failed ${shot.name}:`, err);
    }
  }
  app.quit();
}
