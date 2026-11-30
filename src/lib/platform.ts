/** Typed access to the Electron preload bridge, with browser fallbacks for `vite dev` in a normal browser. */
import type { CppRequest, CppResponse } from './cpp';

export interface AppInfo {
  version: string;
  platform: string;
  arch: string;
  electron?: string;
  chrome?: string;
  isPackaged: boolean;
  isScreenshot: boolean;
  /** Screenshot runs normally seed a demo profile; this skips it to show onboarding. */
  freshProfile?: boolean;
  repoUrl: string;
  dataPath?: string;
}

export type UpdateStatus =
  | { state: 'idle' }
  | { state: 'dev' }
  | { state: 'checking'; manual: boolean }
  | { state: 'none'; version: string; manual: boolean }
  | { state: 'available'; version: string; url: string; notes?: string; manual: boolean; canAutoInstall: boolean }
  | { state: 'downloading'; version: string; percent: number }
  | { state: 'downloaded'; version: string }
  | { state: 'error'; message: string; manual: boolean };

interface Bridge {
  info: AppInfo;
  storage: {
    getItem(key: string): string | null;
    setItem(key: string, value: string): Promise<boolean>;
    setItemSync(key: string, value: string): boolean;
    removeItem(key: string): Promise<boolean>;
  };
  openExternal(url: string): Promise<void>;
  showDataFolder(): Promise<string>;
  checkForUpdates(): Promise<UpdateStatus>;
  installUpdate(): Promise<boolean>;
  onUpdateStatus(cb: (s: UpdateStatus) => void): () => void;
  onNavigate(cb: (route: string) => void): () => void;
  onCommand(cb: (name: string) => void): () => void;
  compileCpp(request: CppRequest): Promise<CppResponse>;
}

declare global {
  interface Window {
    qv?: Bridge;
    __qvSetTheme?: (theme: 'dark' | 'light') => void;
  }
}

const bridge: Bridge | undefined = typeof window !== 'undefined' ? window.qv : undefined;

export const isElectron = Boolean(bridge);
export const REPO_URL = 'https://github.com/DeanTerrizzi/Quantiverse';

export const appInfo: AppInfo = bridge?.info ?? {
  version: __APP_VERSION__,
  platform: 'web',
  arch: '',
  isPackaged: false,
  isScreenshot: typeof location !== 'undefined' && new URLSearchParams(location.search).has('demo'),
  repoUrl: REPO_URL,
};

export const isMac = appInfo.platform === 'darwin';

export function openExternal(url: string) {
  if (bridge) void bridge.openExternal(url);
  else window.open(url, '_blank', 'noopener,noreferrer');
}

export function showDataFolder() {
  if (bridge) void bridge.showDataFolder();
}

export async function checkForUpdates(): Promise<UpdateStatus> {
  if (!bridge) return { state: 'dev' };
  return bridge.checkForUpdates();
}

export function installUpdate() {
  if (bridge) void bridge.installUpdate();
}

export function onUpdateStatus(cb: (s: UpdateStatus) => void): () => void {
  return bridge ? bridge.onUpdateStatus(cb) : () => undefined;
}

export function onNavigate(cb: (route: string) => void): () => void {
  return bridge ? bridge.onNavigate(cb) : () => undefined;
}

export function onCommand(cb: (name: string) => void): () => void {
  return bridge ? bridge.onCommand(cb) : () => undefined;
}

/** Compile (and optionally run) C++ on Compiler Explorer via the main process. Desktop only. */
export async function compileCppRemote(request: CppRequest): Promise<CppResponse> {
  if (!bridge) {
    return { ok: false, error: 'C++ runs in the desktop app.', compiler: '', buildOk: false, diagnostics: '', stdout: '', stderr: '', exitCode: null, timedOut: false };
  }
  return bridge.compileCpp(request);
}

/* ------------------------- zustand-compatible storage ------------------------ */

const pending = new Map<string, string>();
let timer: ReturnType<typeof setTimeout> | undefined;

function flush() {
  if (!bridge) return;
  for (const [k, v] of pending) void bridge.storage.setItem(k, v);
  pending.clear();
}

/** Durable storage: a JSON file in the app's data folder (Electron) or localStorage (browser). */
export const durableStorage = {
  getItem(name: string): string | null {
    if (bridge) return pending.get(name) ?? bridge.storage.getItem(name);
    try {
      return localStorage.getItem(name);
    } catch {
      return null;
    }
  },
  setItem(name: string, value: string) {
    if (!bridge) {
      try {
        localStorage.setItem(name, value);
      } catch {
        /* storage full or blocked */
      }
      return;
    }
    pending.set(name, value);
    clearTimeout(timer);
    timer = setTimeout(flush, 300);
  },
  removeItem(name: string) {
    pending.delete(name);
    if (bridge) void bridge.storage.removeItem(name);
    else {
      try {
        localStorage.removeItem(name);
      } catch {
        /* ignore */
      }
    }
  },
};

if (typeof window !== 'undefined') {
  window.addEventListener('beforeunload', () => {
    if (!bridge) return;
    for (const [k, v] of pending) bridge.storage.setItemSync(k, v);
    pending.clear();
  });
}
