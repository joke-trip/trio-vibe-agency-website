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
//  - Callers can refuse full-TTL caching of a degraded result
//    (cacheIf), e.g. a fallback payload produced while the DB was
//    down — previously a transient outage pinned fallback/empty
//    content for the full TTL. Refused values (and nulls, e.g.
//    negative redirect lookups) are still held for a short degraded
//    TTL: holding nothing at all meant every request during an
//    outage — or every crawler 404 probe — re-ran the full Supabase
//    fan-out, the stampede pattern behind intermittent 503s. When a
//    previous good value exists it wins over the degraded reload
//    (stale-if-error below) instead of being overwritten by it.
//  - A loader that throws with no stale value to serve is backed
//    off briefly per key (message only, never the Error object or
//    its Promise), so a cold isolate during a DB outage fails fast
//    into the edge stale-if-error layer instead of every request
//    paying the full failing fan-out.
//  - Stale-if-error: if a reload throws and a previous value exists
//    (even past TTL, up to STALE_IF_ERROR_MS), serve it and log,
//    instead of turning a DB blip into a page 500. The error is still
//    logged, never silently hidden. A short resolved-timestamp
//    backoff stops every request during an outage from re-running
//    the failing loader (and its Supabase fan-out) while stale data
//    is available; after the backoff the next request retries.
type Entry = {
  at: number;
  value: unknown;
  lastErrorAt?: number;
  ttlMs?: number;
  degraded?: boolean;
};

const store = new Map<string, Entry>();

export const CONTENT_TTL_MS = 1_800_000; // 30 min: content changes only via admin; longer TTL cuts PostgREST egress and cold-origin fan-outs (admin edits surface within the window; deploys bypass via the versioned edge key)
export const MAX_ENTRIES = 200;
export const STALE_IF_ERROR_MS = 3_600_000;
export const STALE_RETRY_BACKOFF_MS = 30_000;
export const DEGRADED_TTL_MS = 10_000;
export const FAILURE_BACKOFF_MS = 5_000;

const failures = new Map<string, { at: number; message: string }>();

function evict<K, V>(map: Map<K, V>) {
  while (map.size > MAX_ENTRIES) {
    const oldest = map.keys().next().value;
    if (oldest === undefined) break;
    map.delete(oldest);
  }
}

export type CachedContentOptions<T> = {
  /** Return false to keep the value out of the full-TTL cache; it is
   *  still held for DEGRADED_TTL_MS (see header). */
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
  if (hit && now - hit.at < (hit.ttlMs ?? ttlMs)) return hit.value as T;
  const failure = failures.get(key);
  if ((!hit || hit.degraded) && failure && now - failure.at < FAILURE_BACKOFF_MS) {
    throw new Error(failure.message);
  }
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
    if (stale && !stale.degraded && Date.now() - stale.at < STALE_IF_ERROR_MS) {
      stale.lastErrorAt = Date.now();
      console.error(`[content-cache] reload failed for ${key}, serving stale:`, error);
      return stale.value as T;
    }
    failures.delete(key);
    failures.set(key, {
      at: Date.now(),
      message: error instanceof Error ? error.message : "Content load failed.",
    });
    evict(failures);
    throw error;
  }

  failures.delete(key);
  const cacheable = value !== null && value !== undefined && (options?.cacheIf?.(value) ?? true);
  const existing = store.get(key);
  // A slower concurrent loader that started earlier must not
  // overwrite a value another request resolved after it started.
  const mayStore = !existing || existing.at <= startedAt;
  if (cacheable) {
    if (mayStore) {
      store.delete(key);
      store.set(key, { at: Date.now(), value });
      evict(store);
    }
    return value;
  }
  // Degraded/null result: a previous good value stays authoritative
  // (and the backoff above serves it without re-loading); with no
  // good value, hold the degraded one briefly so the next requests
  // do not each re-run the failing fan-out.
  if (existing && !existing.degraded && Date.now() - existing.at < STALE_IF_ERROR_MS) {
    existing.lastErrorAt = Date.now();
    console.error(`[content-cache] degraded reload for ${key}, serving stale.`);
    return existing.value as T;
  }
  if (mayStore) {
    store.delete(key);
    store.set(key, { at: Date.now(), value, ttlMs: DEGRADED_TTL_MS, degraded: true });
    evict(store);
  }
  return value;
}

/** Test hook: number of stored entries. */
export function cachedContentSize(): number {
  return store.size;
}
