// Edge (Cloudflare Cache API) policy for anonymous public pages.
//
// Why this module exists: the previous inline cache in src/server.ts
// stored ANY 200 response — including empty bodies, truncated HTML and
// JSON error payloads returned with status 200 — and then served that
// entry as a HIT for 10 minutes (stale for an hour). One bad SSR
// render could therefore pin a blank page at the edge. It also served
// the stored `cache-control: public, max-age=86400` back to browsers
// for RSS/sitemap/robots, cached 404s under /assets/ as immutable for
// a year (via applyHeaders), and never set no-store on admin/auth/api.
//
// Rules implemented here:
//  - Only GET/HEAD of public language pages and the three feed files
//    are cacheable; admin/auth/api/downloads/_serverFn/root never are.
//    Public SSR is not personalized: no public loader reads cookies or
//    authorization and no public response sets a cookie (verified
//    2026-12-17 across routes/lib), so a cookie-bearing visitor shares
//    the same entry instead of minting a cold SSR render — that bypass
//    was a direct 1102/MISS-TTFB contributor once analytics cookies
//    exist. Two guards keep this safe if that ever changes: a response
//    carrying Set-Cookie is never stored (served private, no-store),
//    and contact prefill params (intent/summary/...) bypass entirely
//    because they render visitor-supplied values into the page.
//  - A response is stored only after validating status, content-type
//    and body shape for its kind. Entries written by this module carry
//    resolved metadata (cached-at, content ETag, byte length), so a
//    HIT/STALE answer streams the stored body without decoding,
//    re-encoding or re-hashing hundreds of KB on every request —
//    that per-hit body work was pure Worker CPU. Legacy entries
//    without that metadata are body-validated before serving, and
//    empty/invalid entries are deleted, never served as HIT.
//  - On origin 5xx/429/invalid/empty (or a thrown error) a still-valid
//    cached entry is served stale for up to a day (stale-if-error);
//    without one, an invalid 200 becomes a no-store 502 instead of a
//    blank 200 that browsers/CDNs might keep.
//  - Only params that actually change SSR output stay in the cache
//    key (page/category/q/service/lang); tracking and unknown params
//    are stripped so campaign links share one entry instead of
//    minting unbounded variants. ?page=1 is canonicalised by caller.
//  - The fresh/SWR cache key is namespaced by the Worker deployment
//    version (CF_VERSION_METADATA binding). The Cache API survives
//    deploys, so without this a new release kept serving the previous
//    HTML — referencing hashed assets the new deploy had already
//    deleted — until the fresh+SWR window expired, and every edit
//    appeared to need a manual purge. A new deployment now mints a
//    new key namespace automatically; old entries are orphaned and
//    expire.
//  - A second, version-independent copy is kept under a stable key
//    and is read ONLY when the origin fails. Version namespacing
//    alone made stale-if-error theoretical right after a deploy (the
//    new namespace is empty, so the first SSR failure was a 500 even
//    though the previous release's page was still in the Cache API).
//    The stable copy is never served fresh/SWR, so deploys stay
//    visible immediately; it only answers instead of a 5xx.
//  - The ETag is a deterministic hash of the body alone (not the
//    deployment version), so an unchanged page keeps its validator
//    across deploys and If-None-Match revalidation can answer 304.
//  - Browsers/shared caches downstream always revalidate HTML and
//    feeds (max-age=0, must-revalidate): the versioned edge cache
//    above is the only layer allowed to answer from storage, so a
//    deploy is visible on the very next request with no purge.

// Fresh 30 min / SWR 24h: first-crawl HIT was 34/292 and origin
// MISSes reached 20s, so repeat views must stay on the edge longer.
// The deployment-versioned key still makes every deploy visible
// immediately; only admin-only content edits wait out the fresh
// window (then SWR revalidates in the background, so the next
// request is fresh again).
//
// SWR was 4h, with stale-if-error covering 4–24h — but that window
// still ran SSR synchronously in the request path, and stale-if-
// error only helps when SSR returns/throws. A Cloudflare 1102
// (Worker resource limit, intermittent on cold isolates/PoPs)
// kills the invocation before any stale copy can be served, which
// is exactly what low-traffic pages (markets: 2/42 sequential 503
// with body "error code: 1102" on 2026-12-17, while high-traffic
// pages stayed HIT) kept hitting once their PoP entry aged past
// 4h. Serving stale + background revalidation for the whole 24h
// storage lifetime removes SSR from the request path whenever an
// entry exists; a background revalidation that fails or is killed
// costs nothing user-visible. Synchronous SSR now happens only
// with no entry under 24h in that PoP (first visit / evicted /
// new deploy namespace).
export const EDGE_FRESH_MS = 1_800_000;
export const EDGE_SWR_MS = 86_400_000;
export const EDGE_STALE_IF_ERROR_MS = 86_400_000;

// The complete set of query params any public route reads during SSR
// (insights page/category/q, work service, rss lang). Everything else
// — utm_*, click ids, typos, probes — cannot change the document, so
// it must not fragment the cache key.
const CACHE_KEY_PARAMS = new Set(["page", "category", "q", "service", "lang"]);
// Contact prefill params render visitor-supplied values (calculator
// summary, chosen plan...) into SSR HTML: personalized, never cached.
const CONTACT_PREFILL_PARAMS = [
  "service",
  "market",
  "scope",
  "timeline",
  "budget",
  "plan",
  "intent",
  "summary",
];

export function isPrivatePath(pathname: string): boolean {
  return (
    pathname === "/" ||
    pathname === "/admin" ||
    pathname.startsWith("/admin/") ||
    pathname === "/auth" ||
    pathname.startsWith("/auth/") ||
    pathname.startsWith("/api/") ||
    pathname.startsWith("/downloads/") ||
    pathname.startsWith("/_serverFn")
  );
}

export type CacheKind = "html" | "rss" | "sitemap" | "robots";

export function cacheKind(pathname: string): CacheKind | null {
  if (pathname === "/rss.xml") return "rss";
  if (pathname === "/sitemap.xml") return "sitemap";
  if (pathname === "/robots.txt") return "robots";
  if (/^\/(ar|en)(\/|$)/.test(pathname)) return "html";
  return null;
}

export function isCacheableRequest(request: Request, url: URL): boolean {
  if (request.method !== "GET" && request.method !== "HEAD") return false;
  if (isPrivatePath(url.pathname)) return false;
  if (
    /^\/(ar|en)\/contact$/.test(url.pathname) &&
    CONTACT_PREFILL_PARAMS.some((param) => url.searchParams.has(param))
  )
    return false;
  return cacheKind(url.pathname) !== null;
}

/** Cache key URL: tracking params removed, remaining params sorted,
 *  namespaced by deployment version so a new release never reads the
 *  previous release's HTML from the deploy-surviving Cache API. With
 *  no version this is the stable stale-if-error key. */
export function normalizedCacheUrl(url: URL, version?: string): string {
  const clean = new URL(url.toString());
  for (const key of [...clean.searchParams.keys()]) {
    if (!CACHE_KEY_PARAMS.has(key)) clean.searchParams.delete(key);
  }
  if (version) clean.searchParams.set("__tv_v", version);
  clean.searchParams.sort();
  clean.hash = "";
  return clean.toString();
}

/**
 * Body-shape validation per kind. Deliberately strict: a real page of
 * this site is tens of KB of HTML with a closing </html>; feeds are
 * complete XML documents. Anything else with status 200 is a broken
 * render and must not be cached or served as a hit. Only the head and
 * tail are inspected — lowercasing/scanning the whole body on every
 * store was measurable Worker CPU for zero extra safety, since the
 * opening marker lives at the start and the closing marker at the end.
 */
export function isValidCachedBody(
  kind: CacheKind,
  status: number,
  contentType: string,
  body: string,
): boolean {
  if (status !== 200 || !body) return false;
  const type = contentType.toLowerCase();
  const head = body.slice(0, 4096);
  const tail = body.length > 4096 ? body.slice(-4096) : body;
  if (kind === "html") {
    if (!type.includes("text/html")) return false;
    if (body.length < 1000) return false;
    return (
      /<html(?:\s|>)/i.test(head) && /<\/html>/i.test(tail) && !head.includes('"unhandled":true')
    );
  }
  if (kind === "rss") {
    return type.includes("xml") && head.includes("<rss") && tail.includes("</rss>");
  }
  if (kind === "sitemap") {
    return type.includes("xml") && head.includes("<urlset") && tail.includes("</urlset>");
  }
  return type.includes("text/plain") && head.includes("User-agent:");
}

export function publicCacheControl(_kind: CacheKind): string {
  // Downstream (browser + any shared cache in front of the Worker)
  // must revalidate every time; the versioned Cache API layer is the
  // only storage allowed to answer, which keeps deploys visible
  // immediately while repeat views still hit the edge. No s-maxage:
  // a shared cache in front of the Worker keys by URL only, so it
  // would keep serving the previous deploy's HTML (the versioned
  // Cache API namespace cannot help there). stale-if-error lets that
  // layer answer with its last good copy instead of a 503/1102 when
  // SSR fails, and the ETag below makes revalidation cheap (304).
  return "public, no-cache, max-age=0, must-revalidate, stale-if-error=86400";
}

/** Weak ETag from the body alone (cyrb53; not security). Deliberately
 *  version-independent: identical HTML keeps the same validator
 *  across deploys, so revalidation stays a 304 instead of a full
 *  re-download after every release.
 *
 *  One volatile field is excluded from the hash: TanStack Router's
 *  dehydrated match timestamps (`{i:"#$lang#ar",u:<epoch-ms>,s:"success"}`)
 *  change on every SSR render, so hashing them verbatim minted a new
 *  ETag for byte-identical content and If-None-Match never answered
 *  304 (verified live 2026-12-16: two renders of /ar differed only in
 *  those three `u:` values). The pattern is anchored to the match
 *  serialization shape so article text is never normalized away. */
export function etagFor(body: string): string {
  const stable = body.replace(/(\{i:"[^"]*",u:)\d{10,}(,s:")/g, "$10$2");
  let h1 = 0xdeadbeef ^ body.length;
  let h2 = 0x41c6ce57 ^ body.length;
  for (let i = 0; i < stable.length; i++) {
    const ch = stable.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return `W/"${(h2 >>> 0).toString(16)}${(h1 >>> 0).toString(16)}-${body.length.toString(16)}"`;
}

function ifNoneMatchHits(request: Request, etag: string): boolean {
  const header = request.headers.get("if-none-match");
  if (!header) return false;
  return header.split(",").some((tag) => {
    const t = tag.trim();
    return t === "*" || t === etag || t.replace(/^W\//, "") === etag.replace(/^W\//, "");
  });
}

/** Vary for a public document: Accept-Encoding only (plus any other
 *  origin-declared dimension). Cookie/Authorization are removed, not
 *  merged: the document does not vary by them (see header), and
 *  declaring them fragmented every downstream shared cache into
 *  per-visitor variants — the opposite of sharing. src/server.ts
 *  still merges them onto origin responses; this policy, applied on
 *  every serve/store path here, is the one that reaches clients for
 *  cacheable public GET/HEAD. */
export function publicVary(headers: Headers): void {
  const kept = (headers.get("vary") ?? "")
    .split(",")
    .map((v) => v.trim())
    .filter(Boolean)
    .filter((v) => !["cookie", "authorization"].includes(v.toLowerCase()));
  if (!kept.some((v) => v.toLowerCase() === "accept-encoding")) kept.push("Accept-Encoding");
  headers.set("vary", kept.join(", "));
}

/** Merge values into Vary without dropping what the origin declared. */
export function addVary(headers: Headers, ...values: string[]): void {
  const existing = headers.get("vary");
  if (existing?.trim() === "*") return;
  const seen = new Set(
    (existing ?? "")
      .split(",")
      .map((v) => v.trim().toLowerCase())
      .filter(Boolean),
  );
  const merged = existing ? [existing] : [];
  for (const value of values) {
    if (!seen.has(value.toLowerCase())) {
      seen.add(value.toLowerCase());
      merged.push(value);
    }
  }
  headers.set("vary", merged.join(", "));
}

type WaitCtx = { waitUntil?: (p: Promise<unknown>) => void };

// Background SWR revalidation throttle, per cache key per isolate.
// Only resolved timestamps are stored (never the revalidation
// Promise — sharing one across requests is what Workers forbids).
// Without this, every request inside the SWR window spawned a full
// background SSR render, so a popular page in that window turned
// each hit into origin CPU — the burst pattern behind intermittent
// Cloudflare 503/1102s. One revalidation per key per minute per
// isolate is plenty: the entry is already being served stale.
export const EDGE_REVALIDATE_THROTTLE_MS = 60_000;
const MAX_REVALIDATION_KEYS = 200;
const lastRevalidationAt = new Map<string, number>();

function claimRevalidation(key: string): boolean {
  const now = Date.now();
  const last = lastRevalidationAt.get(key);
  if (last !== undefined && now - last < EDGE_REVALIDATE_THROTTLE_MS) return false;
  lastRevalidationAt.delete(key);
  lastRevalidationAt.set(key, now);
  while (lastRevalidationAt.size > MAX_REVALIDATION_KEYS) {
    const oldest = lastRevalidationAt.keys().next().value;
    if (oldest === undefined) break;
    lastRevalidationAt.delete(oldest);
  }
  return true;
}
type EdgeCache = {
  match: (key: Request) => Promise<Response | undefined>;
  put: (key: Request, res: Response) => Promise<void>;
  delete?: (key: Request) => Promise<boolean>;
};

type CachedEntry = {
  response: Response;
  /** Set only when the body had to be read (legacy entry validation). */
  body?: string;
  age: number;
  etag: string;
  byteLength: number;
};

function contentTypeMatches(kind: CacheKind, contentType: string): boolean {
  const type = contentType.toLowerCase();
  if (kind === "html") return type.includes("text/html");
  if (kind === "robots") return type.includes("text/plain");
  return type.includes("xml");
}

/**
 * Read one cache entry. Entries stored by this module are trusted via
 * their resolved metadata (they were body-validated before put), so
 * the body is not decoded here. Anything without complete metadata
 * is body-validated; invalid entries are deleted and reported as a
 * miss so a poisoned/empty entry is never served.
 */
async function readEntry(
  cache: EdgeCache,
  key: Request,
  kind: CacheKind,
): Promise<CachedEntry | undefined> {
  let cached: Response | undefined;
  try {
    cached = await cache.match(key);
  } catch {
    return undefined;
  }
  if (!cached || cached.status !== 200) return undefined;
  const cachedAt = Number(cached.headers.get("x-tv-cached-at") ?? 0);
  const age = cachedAt ? Date.now() - cachedAt : Infinity;
  const etag = cached.headers.get("etag") ?? "";
  const byteLength = Number(
    cached.headers.get("x-tv-byte-length") ?? cached.headers.get("content-length") ?? 0,
  );
  const minBytes = kind === "html" ? 1000 : 1;
  if (
    cachedAt > 0 &&
    etag &&
    byteLength >= minBytes &&
    contentTypeMatches(kind, cached.headers.get("content-type") ?? "")
  ) {
    return { response: cached, age, etag, byteLength };
  }
  const body = await cached
    .clone()
    .text()
    .catch(() => "");
  if (!isValidCachedBody(kind, cached.status, cached.headers.get("content-type") ?? "", body)) {
    await cache.delete?.(key).catch(() => undefined);
    return undefined;
  }
  return {
    response: cached,
    body,
    age,
    etag: etag || etagFor(body),
    byteLength: byteLength || new Blob([body]).size,
  };
}

function serveCached(
  request: Request,
  kind: CacheKind,
  entry: CachedEntry,
  state: string,
  version?: string,
): Response {
  const headers = new Headers(entry.response.headers);
  headers.delete("x-tv-cached-at");
  headers.delete("x-tv-byte-length");
  headers.delete("set-cookie");
  headers.set("x-tv-cache", state);
  if (version) headers.set("x-tv-version", version);
  // Never leak the internal storage header (max-age=86400) to browsers.
  headers.set("cache-control", publicCacheControl(kind));
  headers.set("etag", entry.etag);
  // Identity body, compressed per Accept-Encoding at the edge; the
  // document does not vary by cookie/authorization.
  publicVary(headers);
  if (ifNoneMatchHits(request, entry.etag)) {
    headers.delete("content-length");
    return new Response(null, { status: 304, headers });
  }
  if (request.method === "HEAD") {
    // HEAD answers from the GET cache entry: same headers, no body,
    // content-length of the body a GET would have returned.
    headers.set("content-length", String(entry.byteLength));
    return new Response(null, { status: 200, headers });
  }
  headers.delete("content-length");
  // Stream the stored body as-is when it was never decoded; only
  // legacy entries (body already read for validation) go via string.
  return new Response(entry.body ?? entry.response.body, { status: 200, headers });
}

export async function withEdgeCache(
  request: Request,
  url: URL,
  ctx: unknown,
  origin: (requestOverride?: Request) => Promise<Response>,
  cacheOverride?: EdgeCache,
  version?: string,
): Promise<Response> {
  // Trailing-slash canonicalisation for public documents: the router
  // answered 307 (temporary) after a full SSR render. The canonical
  // URL is permanent, so answer 301 here, before any SSR/cache work.
  // Root "/" is excluded (language negotiation, never a 301) and
  // private paths keep their own handling.
  if (
    (request.method === "GET" || request.method === "HEAD") &&
    url.pathname.length > 1 &&
    url.pathname.endsWith("/") &&
    !isPrivatePath(url.pathname) &&
    cacheKind(url.pathname.replace(/\/+$/, "")) !== null
  ) {
    const location = url.pathname.replace(/\/+$/, "") + url.search;
    return new Response(null, {
      status: 301,
      headers: {
        location,
        "cache-control": "public, max-age=86400, s-maxage=86400",
        "x-content-type-options": "nosniff",
        "x-frame-options": "DENY",
        "referrer-policy": "strict-origin-when-cross-origin",
        "strict-transport-security": "max-age=31536000; includeSubDomains",
      },
    });
  }
  const cache =
    cacheOverride ?? (globalThis as { caches?: { default?: EdgeCache } }).caches?.default;
  const kind = cacheKind(url.pathname);
  if (!cache || !kind || !isCacheableRequest(request, url)) return origin();

  const key = new Request(normalizedCacheUrl(url, version), { method: "GET" });
  const stableKey = version ? new Request(normalizedCacheUrl(url), { method: "GET" }) : key;
  const entry = await readEntry(cache, key, kind);
  const hasUsableStale = Boolean(entry) && entry!.age < EDGE_STALE_IF_ERROR_MS;

  /** Last good copy for an origin failure: the versioned entry when
   *  usable, otherwise the stable cross-deploy copy (read lazily, so
   *  the happy path pays no extra cache lookup). */
  const staleOnError = async (): Promise<Response | undefined> => {
    if (hasUsableStale) return serveCached(request, kind, entry!, "STALE-ERROR", version);
    if (stableKey !== key) {
      const stable = await readEntry(cache, stableKey, kind);
      if (stable && stable.age < EDGE_STALE_IF_ERROR_MS) {
        return serveCached(request, kind, stable, "STALE-ERROR", version);
      }
    }
    return undefined;
  };

  const store = async (res: Response, body: string): Promise<string | undefined> => {
    // A Set-Cookie on a public document means it just became
    // personalized: never store it in the shared cache.
    if (res.headers.has("set-cookie")) return undefined;
    if (!isValidCachedBody(kind, res.status, res.headers.get("content-type") ?? "", body))
      return undefined;
    const etag = etagFor(body);
    const headers = new Headers(res.headers);
    headers.delete("set-cookie");
    headers.delete("content-length");
    headers.set("cache-control", "public, max-age=86400");
    headers.set("x-tv-cached-at", String(Date.now()));
    headers.set("x-tv-byte-length", String(new Blob([body]).size));
    headers.set("etag", etag);
    if (version) headers.set("x-tv-version", version);
    publicVary(headers);
    try {
      const puts = [cache.put(key, new Response(body, { status: 200, headers }))];
      if (stableKey !== key) {
        puts.push(cache.put(stableKey, new Response(body, { status: 200, headers })));
      }
      await Promise.all(puts);
    } catch {
      // A failed put only costs the next request a re-render; the
      // validated body is still served below.
    }
    return etag;
  };

  if (entry && entry.age < EDGE_FRESH_MS) return serveCached(request, kind, entry, "HIT", version);
  // HEAD is answered from a GET render: SSR returns no body for HEAD,
  // which body validation (correctly) rejects — that turned every
  // cold-cache HEAD into a 502 MISS-INVALID. The GET response is
  // validated and stored under the GET key; the caller strips the
  // body. A HEAD response itself is never cache.put.
  const getRequest =
    request.method === "HEAD"
      ? new Request(request.url, { method: "GET", headers: request.headers })
      : undefined;
  if (entry && entry.age < EDGE_SWR_MS) {
    // Revalidate in the background, throttled per key (see
    // claimRevalidation); store() validates, so a broken
    // revalidation can never overwrite the good stale entry. The
    // promise is created and consumed inside this request's
    // waitUntil scope — it is never shared with another request.
    if (claimRevalidation(key.url)) {
      (ctx as WaitCtx)?.waitUntil?.(
        origin(getRequest)
          .then(async (res) => {
            if (res.status === 200) await store(res, await res.text());
          })
          .catch(() => undefined),
      );
    }
    return serveCached(request, kind, entry, "STALE", version);
  }

  let fresh: Response;
  try {
    fresh = await origin(getRequest);
  } catch (error) {
    const stale = await staleOnError();
    if (stale) return stale;
    throw error;
  }

  if (fresh.status >= 500 || fresh.status === 429) {
    const stale = await staleOnError();
    if (stale) return stale;
    const headers = new Headers(fresh.headers);
    headers.set("cache-control", "no-store");
    headers.set("x-tv-cache", "MISS");
    if (version) headers.set("x-tv-version", version);
    return new Response(request.method === "HEAD" ? null : fresh.body, {
      status: fresh.status,
      statusText: fresh.statusText,
      headers,
    });
  }

  if (fresh.status === 200) {
    let body: string;
    try {
      body = await fresh.text();
    } catch (error) {
      // A body stream that dies mid-read is an origin failure like
      // any other: serve the last good copy instead of letting the
      // throw become a 500 with a usable stale entry sitting unused.
      const stale = await staleOnError();
      if (stale) return stale;
      throw error;
    }
    if (!isValidCachedBody(kind, fresh.status, fresh.headers.get("content-type") ?? "", body)) {
      const stale = await staleOnError();
      if (stale) return stale;
      console.error(
        `[edge-cache] invalid 200 body for ${url.pathname} (${body.length} bytes, ${fresh.headers.get("content-type") ?? "no content-type"})`,
      );
      return new Response("Temporarily unavailable", {
        status: 502,
        headers: {
          "content-type": "text/plain; charset=utf-8",
          "cache-control": "no-store",
          "x-tv-cache": "MISS-INVALID",
          "retry-after": "60",
        },
      });
    }
    const personalized = fresh.headers.has("set-cookie");
    const etag = (await store(fresh, body)) ?? etagFor(body);
    const headers = new Headers(fresh.headers);
    headers.set("x-tv-cache", "MISS");
    if (version) headers.set("x-tv-version", version);
    headers.set("cache-control", personalized ? "private, no-store" : publicCacheControl(kind));
    headers.set("etag", etag);
    publicVary(headers);
    if (ifNoneMatchHits(request, etag)) {
      headers.delete("content-length");
      return new Response(null, { status: 304, headers });
    }
    if (request.method === "HEAD") {
      headers.set("content-length", String(new Blob([body]).size));
      return new Response(null, { status: 200, headers });
    }
    headers.delete("content-length");
    return new Response(body, { status: 200, headers });
  }

  // Redirects/404s pass through uncached by the Cache API; header
  // policy for them lives in applyHeaders (src/server.ts).
  const headers = new Headers(fresh.headers);
  headers.set("x-tv-cache", "MISS");
  if (version) headers.set("x-tv-version", version);
  return new Response(request.method === "HEAD" ? null : fresh.body, {
    status: fresh.status,
    statusText: fresh.statusText,
    headers,
  });
}
