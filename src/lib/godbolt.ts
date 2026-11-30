/**
 * Compiles (and optionally runs) C++ on Compiler Explorer (https://godbolt.org).
 *
 * Shared by the desktop app (the Electron main process passes its `net.fetch`) and the mobile apps
 * (which call `fetch` directly — godbolt.org allows cross-origin requests). Nothing here touches the
 * DOM or Node APIs. The learner opts in before the first request; see `settings.cppRemote`.
 */

const API = 'https://godbolt.org/api/compiler';
export const COMPILERS = {
  gcc: { id: 'g152', name: 'x86-64 GCC 15.2' },
  clang: { id: 'clang2010', name: 'x86-64 Clang 20.1' },
} as const;
export type CppCompiler = keyof typeof COMPILERS;
export type CppOpt = '-O0' | '-O1' | '-O2' | '-O3';

const OPT_LEVELS = new Set(['-O0', '-O1', '-O2', '-O3']);
const MAX_SOURCE = 64 * 1024;
const MAX_STDIN = 16 * 1024;
const TIMEOUT_MS = 45_000;

export interface CppRequest {
  source: string;
  mode: 'run' | 'asm';
  compiler?: CppCompiler;
  opt?: CppOpt;
  stdin?: string;
}

export interface CppResponse {
  /** False when the service could not be reached or rejected the request. */
  ok: boolean;
  error?: string;
  compiler: string;
  buildOk: boolean;
  /** Compiler warnings and errors. */
  diagnostics: string;
  stdout: string;
  stderr: string;
  exitCode: number | null;
  timedOut: boolean;
  execMs?: number;
  asm?: string;
}

type FetchLike = (url: string, init: { method: string; headers: Record<string, string>; body: string; signal: AbortSignal }) => Promise<{ ok: boolean; status: number; json(): Promise<unknown> }>;

const ANSI = /\u001b\[[0-9;]*[A-Za-z]/g;

function joinLines(lines: unknown): string {
  if (!Array.isArray(lines)) return '';
  return lines
    .map((l) => (l && typeof l === 'object' && 'text' in l ? String((l as { text: unknown }).text ?? '') : ''))
    .join('\n')
    .replace(ANSI, '');
}

export function cppFailure(compiler: string, error: string): CppResponse {
  return { ok: false, error, compiler, buildOk: false, diagnostics: '', stdout: '', stderr: '', exitCode: null, timedOut: false };
}

function requestBody(source: string, mode: 'run' | 'asm', opt: string, stdin: string) {
  return mode === 'run'
    ? {
        source,
        options: {
          userArguments: `-std=c++23 ${opt} -pthread`,
          executeParameters: { args: [], stdin },
          compilerOptions: { executorRequest: true },
          filters: { execute: true },
          tools: [],
          libraries: [],
        },
        lang: 'c++',
        allowStoreCodeDebug: false,
      }
    : {
        source,
        options: {
          userArguments: `-std=c++23 ${opt}`,
          compilerOptions: { skipAsm: false, executorRequest: false },
          filters: { binary: false, commentOnly: true, demangle: true, directives: true, execute: false, intel: true, labels: true, libraryCode: false, trim: false },
          tools: [],
          libraries: [],
        },
        lang: 'c++',
        allowStoreCodeDebug: false,
      };
}

/** Validate the request, call Compiler Explorer with the given fetch implementation, and normalise the answer. */
export async function compileOnGodbolt(fetchImpl: FetchLike, raw: unknown): Promise<CppResponse> {
  const req = (raw ?? {}) as Partial<CppRequest>;
  const compiler = COMPILERS[req.compiler === 'clang' ? 'clang' : 'gcc'];
  if (typeof req.source !== 'string' || !req.source.trim()) return cppFailure(compiler.name, 'There is no code to compile.');
  if (req.source.length > MAX_SOURCE) return cppFailure(compiler.name, 'That program is too large to send (64 KB limit).');
  const mode = req.mode === 'asm' ? 'asm' : 'run';
  const opt = typeof req.opt === 'string' && OPT_LEVELS.has(req.opt) ? req.opt : '-O2';
  const stdin = typeof req.stdin === 'string' ? req.stdin.slice(0, MAX_STDIN) : '';

  const controller = new AbortController();
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<'timeout'>((resolve) => {
    timer = setTimeout(() => {
      controller.abort();
      resolve('timeout');
    }, TIMEOUT_MS);
  });

  try {
    const request = fetchImpl(`${API}/${compiler.id}/compile`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(requestBody(req.source, mode, opt, stdin)),
      signal: controller.signal,
    });
    const res = await Promise.race([request, timeout]);
    if (res === 'timeout') return cppFailure(compiler.name, 'Compiler Explorer took too long to respond. Please try again.');
    if (res.status === 429) return cppFailure(compiler.name, 'Compiler Explorer is busy right now (rate limited). Try again in a minute.');
    if (!res.ok) return cppFailure(compiler.name, `Compiler Explorer returned an error (HTTP ${res.status}).`);
    const d = (await res.json()) as Record<string, unknown>;

    if (mode === 'asm') {
      return {
        ok: true,
        compiler: compiler.name,
        buildOk: d.code === 0,
        diagnostics: [joinLines(d.stdout), joinLines(d.stderr)].filter(Boolean).join('\n'),
        stdout: '',
        stderr: '',
        exitCode: null,
        timedOut: Boolean(d.timedOut),
        asm: joinLines(d.asm),
      };
    }

    const build = (d.buildResult ?? {}) as Record<string, unknown>;
    const buildOk = build.code === 0;
    const execMs = Number(d.execTime);
    return {
      ok: true,
      compiler: compiler.name,
      buildOk,
      diagnostics: [joinLines(build.stdout), joinLines(build.stderr)].filter(Boolean).join('\n'),
      stdout: buildOk ? joinLines(d.stdout) : '',
      stderr: buildOk ? joinLines(d.stderr) : '',
      exitCode: Boolean(d.didExecute) && typeof d.code === 'number' ? d.code : null,
      timedOut: Boolean(d.timedOut),
      execMs: Number.isFinite(execMs) ? execMs : undefined,
    };
  } catch {
    return cppFailure(compiler.name, controller.signal.aborted ? 'Compiler Explorer took too long to respond. Please try again.' : 'Could not reach Compiler Explorer. Check your internet connection.');
  } finally {
    clearTimeout(timer);
  }
}
