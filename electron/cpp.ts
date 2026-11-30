/**
 * Compiles and runs C++ on Compiler Explorer (https://godbolt.org) for the in-app C++ exercises
 * and playground. Requests are made from the main process, so the renderer keeps its strict CSP
 * and never talks to the network itself. The user opts in before the first request
 * (see src/lib/cpp.ts); nothing is sent until they do.
 *
 * Keep the request/response shapes in sync with src/lib/cpp.ts.
 */
import { net } from 'electron';

const API = 'https://godbolt.org/api/compiler';
const COMPILERS = {
  gcc: { id: 'g152', name: 'x86-64 GCC 15.2' },
  clang: { id: 'clang2010', name: 'x86-64 Clang 20.1' },
} as const;
type CompilerKey = keyof typeof COMPILERS;
const OPT_LEVELS = new Set(['-O0', '-O1', '-O2', '-O3']);
const MAX_SOURCE = 64 * 1024;
const MAX_STDIN = 16 * 1024;
const TIMEOUT_MS = 45_000;

export interface CppRequest {
  source: string;
  mode: 'run' | 'asm';
  compiler?: CompilerKey;
  opt?: string;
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

const ANSI = /\u001b\[[0-9;]*[A-Za-z]/g;

function joinLines(lines: unknown): string {
  if (!Array.isArray(lines)) return '';
  return lines
    .map((l) => (l && typeof l === 'object' && 'text' in l ? String((l as { text: unknown }).text ?? '') : ''))
    .join('\n')
    .replace(ANSI, '');
}

function failure(compiler: string, error: string): CppResponse {
  return { ok: false, error, compiler, buildOk: false, diagnostics: '', stdout: '', stderr: '', exitCode: null, timedOut: false };
}

export async function compileCpp(raw: unknown): Promise<CppResponse> {
  const req = (raw ?? {}) as Partial<CppRequest>;
  const key: CompilerKey = req.compiler === 'clang' ? 'clang' : 'gcc';
  const compiler = COMPILERS[key];
  if (typeof req.source !== 'string' || !req.source.trim()) return failure(compiler.name, 'There is no code to compile.');
  if (req.source.length > MAX_SOURCE) return failure(compiler.name, 'That program is too large to send (64 KB limit).');
  const mode = req.mode === 'asm' ? 'asm' : 'run';
  const opt = typeof req.opt === 'string' && OPT_LEVELS.has(req.opt) ? req.opt : '-O2';
  const stdin = typeof req.stdin === 'string' ? req.stdin.slice(0, MAX_STDIN) : '';

  const body =
    mode === 'run'
      ? {
          source: req.source,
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
          source: req.source,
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

  const controller = new AbortController();
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<'timeout'>((resolve) => {
    timer = setTimeout(() => {
      controller.abort();
      resolve('timeout');
    }, TIMEOUT_MS);
  });

  try {
    const request = net.fetch(`${API}/${compiler.id}/compile`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
    const res = await Promise.race([request, timeout]);
    if (res === 'timeout') return failure(compiler.name, 'Compiler Explorer took too long to respond. Please try again.');
    if (res.status === 429) return failure(compiler.name, 'Compiler Explorer is busy right now (rate limited). Try again in a minute.');
    if (!res.ok) return failure(compiler.name, `Compiler Explorer returned an error (HTTP ${res.status}).`);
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
    const didExecute = Boolean(d.didExecute);
    const execMs = Number(d.execTime);
    return {
      ok: true,
      compiler: compiler.name,
      buildOk,
      diagnostics: [joinLines(build.stdout), joinLines(build.stderr)].filter(Boolean).join('\n'),
      stdout: buildOk ? joinLines(d.stdout) : '',
      stderr: buildOk ? joinLines(d.stderr) : '',
      exitCode: didExecute && typeof d.code === 'number' ? d.code : null,
      timedOut: Boolean(d.timedOut),
      execMs: Number.isFinite(execMs) ? execMs : undefined,
    };
  } catch {
    return failure(compiler.name, controller.signal.aborted ? 'Compiler Explorer took too long to respond. Please try again.' : 'Could not reach Compiler Explorer. Check your internet connection.');
  } finally {
    clearTimeout(timer);
  }
}
