// Every server-side fetch to Supabase gets a hard timeout. Without one
// a hung PostgREST/Auth request hangs the Worker request with it
// (the CPU/time pattern behind 1102/503 bursts), and the edge cache
// never gets a response to validate or fall back from.
// 2.5s, not 5s: loaders chain 3-4 sequential phases (batch -> guard
// -> media), so a 5s per-fetch cap still allowed the ~20s origin
// MISSes measured 2026-12-16. Normal PostgREST reads answer in
// well under a second; past 2.5s the fallback/stale path is better
// than holding the request.
export const SUPABASE_FETCH_TIMEOUT_MS = 2_500;

export function withFetchTimeout(
  init: RequestInit | undefined,
  timeoutMs = SUPABASE_FETCH_TIMEOUT_MS,
): RequestInit {
  const timeout = AbortSignal.timeout(timeoutMs);
  const signal = init?.signal
    ? typeof AbortSignal.any === "function"
      ? AbortSignal.any([init.signal, timeout])
      : timeout
    : timeout;
  return { ...init, signal };
}
