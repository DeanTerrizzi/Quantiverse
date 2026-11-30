/**
 * Desktop entry point for C++: requests go from the main process, so the renderer keeps its strict
 * CSP and never talks to the network itself. The logic lives in src/lib/godbolt.ts, shared with
 * the mobile apps.
 */
import { net } from 'electron';
import { compileOnGodbolt, type CppResponse } from '../src/lib/godbolt';

export function compileCpp(request: unknown): Promise<CppResponse> {
  return compileOnGodbolt((url, init) => net.fetch(url, init), request);
}
