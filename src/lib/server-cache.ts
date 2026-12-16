// In-isolate TTL cache for public content reads.
//
// Cloudflare Workers forbids sharing a Promise created during one
// request with another request: the shared promise may never settle
// after its originating request ends
// (handle_cross_request_promise_resolution). This cache therefore
// stores only resolved values, never in-flight promises. Concurrent
// cold requests each run their own loader in their own request
// context; the first resolved cacheable value is then reused for the
// TTL window. The edge Cache API in front of SSR is the layer that
// absorbs repeat page views.
//
// Hardening:
//  - Bounded: at most MAX_ENTRIES keys (search queries/slugs are
//    attacker-controlled key material; an unbounded Map in a long-lived
//    isolate is a memory leak). Oldest entries evict first.
//  - Callers can refuse to cache a degraded result (cacheIf), e.g. a
//    fallback payload produced while the DB was down — previously a
//    transient outage pinned fallback/empty content for the full TTL.
//  - Stale-if-error: if a reload throws and a previous value exists
//    (even past TTL, up to STALE_IF_ERROR_MS), serve it and log,
//    instead of turning a DB blip into a page 500. The error is still
//    logged, never silently hidden. A short resolved-timestamp
//    backoff stops every request during an outage from re-running
//    the failing loader (and its Supabase fan-out) while stale data
//    is available; after the backoff the next request retries.
type Entry = { at: number; value: unknown; lastErrorAt?: number };

const store = new Map<string, Entry>();

export const CONTENT_TTL_MS = 900_000; // 15 min: content changes only via admin; longer TTL cuts PostgREST egress
export const MAX_ENTRIES = 200;
export const STALE_IF_ERROR_MS = 3_600_000;
export const STALE_RETRY_BACKOFF_MS = 30_000;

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
  const now = Date.now();
  const hit = store.get(key);
  if (hit && now - hit.at < ttlMs) return hit.value as T;
  if (
    hit &&
    hit.lastErrorAt !== undefined &&
    now - hit.lastErrorAt < STALE_RETRY_BACKOFF_MS &&
    now - hit.at < STALE_IF_ERROR_MS
  ) {
    return hit.value as T;
  }

  const startedAt = now;
  let value: T;
  try {
    value = await load();
  } catch (error) {
    const stale = store.get(key);
    if (stale && Date.now() - stale.at < STALE_IF_ERROR_MS) {
      stale.lastErrorAt = Date.now();
      console.error(`[content-cache] reload failed for ${key}, serving stale:`, error);
      return stale.value as T;
    }
    throw error;
  }

  const cacheable = value !== null && value !== undefined && (options?.cacheIf?.(value) ?? true);
  if (cacheable) {
    const existing = store.get(key);
    // A slower concurrent loader that started earlier must not
    // overwrite a value another request resolved after it started.
    if (!existing || existing.at <= startedAt) {
      store.delete(key);
      store.set(key, { at: Date.now(), value });
      while (store.size > MAX_ENTRIES) {
        const oldest = store.keys().next().value;
        if (oldest === undefined) break;
        store.delete(oldest);
      }
    }
  }
  return value;
}

/** Test hook: number of stored entries. */
export function cachedContentSize(): number {
  return store.size;
}
