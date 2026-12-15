// Every server-side fetch to Supabase gets a hard timeout. Without one
// a hung PostgREST/Auth request hangs the Worker request with it
// (the CPU/time pattern behind 1102/503 bursts), and the edge cache
// never gets a response to validate or fall back from.
export const SUPABASE_FETCH_TIMEOUT_MS = 5_000;

export function withFetchTimeout(init: RequestInit | undefined, timeoutMs = SUPABASE_FETCH_TIMEOUT_MS): RequestInit {
  const timeout = AbortSignal.timeout(timeoutMs);
  const signal = init?.signal
    ? (typeof AbortSignal.any === "function" ? AbortSignal.any([init.signal, timeout]) : timeout)
    : timeout;
  return { ...init, signal };
}
