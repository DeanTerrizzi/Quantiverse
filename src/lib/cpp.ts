/**
 * C++ support: code is compiled and run on Compiler Explorer (godbolt.org) through the main
 * process (electron/cpp.ts — keep the shapes below in sync). Nothing is sent until the learner
 * opts in, which is stored as `settings.cppRemote`.
 */
import { compileCppRemote } from './platform';

export type CppCompiler = 'gcc' | 'clang';
export type CppOpt = '-O0' | '-O1' | '-O2' | '-O3';

export interface CppRequest {
  source: string;
  mode: 'run' | 'asm';
  compiler?: CppCompiler;
  opt?: CppOpt;
  stdin?: string;
}

export interface CppResponse {
  ok: boolean;
  error?: string;
  compiler: string;
  buildOk: boolean;
  diagnostics: string;
  stdout: string;
  stderr: string;
  exitCode: number | null;
  timedOut: boolean;
  execMs?: number;
  asm?: string;
}

export const CPP_SERVICE = 'Compiler Explorer (godbolt.org)';
export const PASS_MARKER = 'ALL TESTS PASSED';
const FAIL_PREFIX = 'TEST FAILED: ';

/**
 * Included between the learner's code and the exercise tests. Tests are plain statements; the
 * harness wraps them in `main()` and prints the pass marker if every check succeeds.
 */
export const CPP_TEST_PRELUDE = `#include <cmath>
#include <cstdio>
#include <cstdlib>
#include <string>
#include <vector>
#define QV_CHECK(cond, msg) do { if (!(cond)) { std::printf("${FAIL_PREFIX}%s\\n", msg); std::exit(1); } } while (0)
#define QV_CLOSE(a, b, tol, msg) QV_CHECK(std::fabs(static_cast<double>(a) - static_cast<double>(b)) <= (tol), msg)`;

export function withTests(code: string, tests: string): string {
  return `${code}\n\n// ---------------- tests ----------------\n${CPP_TEST_PRELUDE}\n\nint main() {\n${tests}\n    std::printf("${PASS_MARKER}\\n");\n    return 0;\n}\n`;
}

export interface CppVerdict {
  passed: boolean;
  /** 'service' = could not reach Compiler Explorer; 'build' = compile error; 'test' = a check failed. */
  kind: 'pass' | 'service' | 'build' | 'runtime' | 'test';
  message: string;
}

const tail = (text: string, lines = 12) => text.split('\n').filter(Boolean).slice(-lines).join('\n');

export function judge(res: CppResponse): CppVerdict {
  if (!res.ok) return { passed: false, kind: 'service', message: res.error ?? `${CPP_SERVICE} is unavailable.` };
  if (!res.buildOk) return { passed: false, kind: 'build', message: tail(res.diagnostics) || 'The code did not compile.' };
  if (res.timedOut) return { passed: false, kind: 'runtime', message: 'The program timed out. Look for an infinite loop or very large inputs.' };
  const failed = res.stdout.split('\n').find((l) => l.startsWith(FAIL_PREFIX));
  if (failed) return { passed: false, kind: 'test', message: failed.slice(FAIL_PREFIX.length) };
  if (res.exitCode !== 0) return { passed: false, kind: 'runtime', message: `The program exited with code ${res.exitCode}${res.stderr ? `:\n${tail(res.stderr, 6)}` : '.'}` };
  if (!res.stdout.includes(PASS_MARKER)) return { passed: false, kind: 'runtime', message: 'The tests did not finish.' };
  return { passed: true, kind: 'pass', message: 'All tests passed' };
}

export function runCpp(source: string, opts: { compiler?: CppCompiler; opt?: CppOpt; stdin?: string } = {}): Promise<CppResponse> {
  return compileCppRemote({ source, mode: 'run', ...opts });
}

export function cppAssembly(source: string, opts: { compiler?: CppCompiler; opt?: CppOpt } = {}): Promise<CppResponse> {
  return compileCppRemote({ source, mode: 'asm', ...opts });
}
