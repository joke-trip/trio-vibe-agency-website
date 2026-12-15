import { AsyncLocalStorage } from "node:async_hooks";
const storage = new AsyncLocalStorage<Record<string, unknown>>();
export function runWithRequestEnv<T>(env: unknown, fn: () => T): T {
  return storage.run((env ?? {}) as Record<string, unknown>, fn);
}
export function requestEnv(): Record<string, unknown> {
  return storage.getStore() ?? {};
}
