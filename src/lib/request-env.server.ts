import { AsyncLocalStorage } from "node:async_hooks";
const storage = new AsyncLocalStorage<Record<string, unknown>>();
// Bindings are identical for every request in an isolate; the module
// cache is only a fallback for framework paths that drop async context.
let isolateEnv: Record<string, unknown> = {};
export function runWithRequestEnv<T>(env: unknown, fn: () => T): T {
  isolateEnv = (env ?? {}) as Record<string, unknown>;
  return storage.run(isolateEnv, fn);
}
export function requestEnv(): Record<string, unknown> {
  return storage.getStore() ?? isolateEnv;
}

export function captureRequestEnv(env: unknown) {
  if (env && typeof env === "object") isolateEnv = env as Record<string, unknown>;
}
