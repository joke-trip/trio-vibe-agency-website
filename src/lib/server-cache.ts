// In-isolate TTL cache with in-flight dedupe for public content reads.
// Concurrent cold requests for the same page used to each fan out to
// ~17 Supabase queries and re-render from scratch; under a burst that
// is the CPU pattern behind Cloudflare 1102/503. One loader runs per
// key, everyone else shares its promise/result for the TTL window.
// Errors are never cached. Content edits in admin appear within the
// TTL (5 minutes), matching the edge s-maxage in src/server.ts.
const store = new Map<string, { at: number; value: unknown }>();
const inflight = new Map<string, Promise<unknown>>();

export const CONTENT_TTL_MS = 300_000;

export async function cachedContent<T>(key: string, load: () => Promise<T>, ttlMs = CONTENT_TTL_MS): Promise<T> {
  const hit = store.get(key);
  if (hit && Date.now() - hit.at < ttlMs) return hit.value as T;
  const pending = inflight.get(key);
  if (pending) return pending as Promise<T>;
  const promise = load()
    .then((value) => {
      if (value !== null && value !== undefined) store.set(key, { at: Date.now(), value });
      return value;
    })
    .finally(() => inflight.delete(key));
  inflight.set(key, promise);
  return promise;
}
