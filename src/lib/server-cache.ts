// In-isolate TTL cache with in-flight dedupe for public content reads.
// Concurrent cold requests for the same page used to each fan out to
// ~17 Supabase queries and re-render from scratch; under a burst that
// is the CPU pattern behind Cloudflare 1102/503. One loader runs per
// key, everyone else shares its promise/result for the TTL window.
//
// Hardening over the first version:
//  - Bounded: at most MAX_ENTRIES keys (search queries/slugs are
//    attacker-controlled key material; an unbounded Map in a long-lived
//    isolate is a memory leak). Oldest entries evict first.
//  - Callers can refuse to cache a degraded result (cacheIf), e.g. a
//    fallback payload produced while the DB was down — previously a
//    transient outage pinned fallback/empty content for the full TTL.
//  - Stale-if-error: if a reload throws and a previous value exists
//    (even past TTL, up to STALE_IF_ERROR_MS), serve it and log,
//    instead of turning a DB blip into a page 500. The error is still
//    logged, never silently hidden, and the stale entry is not
//    refreshed, so the next request retries the loader.
const store = new Map<string, { at: number; value: unknown }>();
const inflight = new Map<string, Promise<unknown>>();

export const CONTENT_TTL_MS = 300_000;
export const MAX_ENTRIES = 200;
export const STALE_IF_ERROR_MS = 3_600_000;

export type CachedContentOptions<T> = {
  /** Return false to serve the value without storing it. */
  cacheIf?: (value: T) => boolean;
};

export async function cachedContent<T>(
  key: string,
  load: () => Promise<T>,
  ttlMs = CONTENT_TTL_MS,
  options?: CachedContentOptions<T>,
): Promise<T> {
  const hit = store.get(key);
  if (hit && Date.now() - hit.at < ttlMs) return hit.value as T;
  const pending = inflight.get(key);
  if (pending) return pending as Promise<T>;
  const promise = load()
    .then((value) => {
      const cacheable = value !== null && value !== undefined && (options?.cacheIf?.(value) ?? true);
      if (cacheable) {
        store.delete(key);
        store.set(key, { at: Date.now(), value });
        while (store.size > MAX_ENTRIES) {
          const oldest = store.keys().next().value;
          if (oldest === undefined) break;
          store.delete(oldest);
        }
      }
      return value;
    })
    .catch((error) => {
      const stale = store.get(key);
      if (stale && Date.now() - stale.at < STALE_IF_ERROR_MS) {
        console.error(`[content-cache] reload failed for ${key}, serving stale:`, error);
        return stale.value as T;
      }
      throw error;
    })
    .finally(() => inflight.delete(key));
  inflight.set(key, promise);
  return promise;
}

/** Test hook: number of stored entries. */
export function cachedContentSize(): number {
  return store.size;
}
