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
//  - Only anonymous GET/HEAD of public language pages and the three
//    feed files are cacheable. Cookies/authorization bypass entirely
//    (a personalized response must never enter or leave the shared
//    cache), as do admin/auth/api/downloads/_serverFn/root.
//  - A response is stored — and a stored entry is served — only after
//    validating status, content-type and body shape for its kind.
//    Empty/invalid entries are deleted, never served as HIT.
//  - On origin 5xx/429/invalid/empty (or a thrown error) a still-valid
//    cached entry is served stale for up to a day (stale-if-error);
//    without one, an invalid 200 becomes a no-store 502 instead of a
//    blank 200 that browsers/CDNs might keep.
//  - Tracking parameters (utm_*, click ids) are stripped from the
//    cache key so campaign links share one entry instead of minting
//    unbounded variants; ?page=1 is canonicalised away by the caller.
//  - The cache key is namespaced by the Worker deployment version
//    (CF_VERSION_METADATA binding). The Cache API survives deploys,
//    so without this a new release kept serving the previous HTML —
//    referencing hashed assets the new deploy had already deleted —
//    until the fresh+SWR window expired, and every edit appeared to
//    need a manual purge. A new deployment now mints a new key
//    namespace automatically; old entries are orphaned and expire.
//  - Browsers/shared caches downstream always revalidate HTML and
//    feeds (max-age=0, must-revalidate): the versioned edge cache
//    above is the only layer allowed to answer from storage, so a
//    deploy is visible on the very next request with no purge.

export const EDGE_FRESH_MS = 600_000;
export const EDGE_SWR_MS = 4_200_000;
export const EDGE_STALE_IF_ERROR_MS = 86_400_000;

const TRACKING_PARAMS = new Set([
  "gclid", "fbclid", "msclkid", "ttclid", "twclid", "li_fat_id",
  "mc_cid", "mc_eid", "igshid", "_ga", "_gl", "ref", "source",
]);

export function isPrivatePath(pathname: string): boolean {
  return (
    pathname === "/" ||
    pathname === "/admin" || pathname.startsWith("/admin/") ||
    pathname === "/auth" || pathname.startsWith("/auth/") ||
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
  if (request.headers.has("authorization") || request.headers.has("cookie")) return false;
  if (isPrivatePath(url.pathname)) return false;
  return cacheKind(url.pathname) !== null;
}

/** Cache key URL: tracking params removed, remaining params sorted,
 *  namespaced by deployment version so a new release never reads the
 *  previous release's HTML from the deploy-surviving Cache API. */
export function normalizedCacheUrl(url: URL, version?: string): string {
  const clean = new URL(url.toString());
  for (const key of [...clean.searchParams.keys()]) {
    if (key.startsWith("utm_") || TRACKING_PARAMS.has(key)) clean.searchParams.delete(key);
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
 * render and must not be cached or served as a hit.
 */
export function isValidCachedBody(kind: CacheKind, status: number, contentType: string, body: string): boolean {
  if (status !== 200 || !body || body.trim().length === 0) return false;
  const type = contentType.toLowerCase();
  if (kind === "html") {
    if (!type.includes("text/html")) return false;
    if (body.length < 1000) return false;
    const lower = body.toLowerCase();
    return lower.includes("<html") && lower.includes("</html>") && !lower.includes('"unhandled":true');
  }
  if (kind === "rss") {
    return (type.includes("xml")) && body.includes("<rss") && body.includes("</rss>");
  }
  if (kind === "sitemap") {
    return type.includes("xml") && body.includes("<urlset") && body.includes("</urlset>");
  }
  return type.includes("text/plain") && body.includes("User-agent:");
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
  return "public, max-age=0, must-revalidate, stale-if-error=86400";
}

/** Weak ETag from body + deployment version (cyrb53; not security). */
export function etagFor(body: string, version?: string): string {
  let h1 = 0xdeadbeef ^ body.length;
  let h2 = 0x41c6ce57 ^ body.length;
  const seed = version ?? "";
  for (let i = 0; i < seed.length; i++) {
    const ch = seed.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  for (let i = 0; i < body.length; i++) {
    const ch = body.charCodeAt(i);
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

type WaitCtx = { waitUntil?: (p: Promise<unknown>) => void };
type EdgeCache = {
  match: (key: Request) => Promise<Response | undefined>;
  put: (key: Request, res: Response) => Promise<void>;
  delete?: (key: Request) => Promise<boolean>;
};

function serveCached(request: Request, kind: CacheKind, cached: Response, body: string, state: string, version?: string): Response {
  const headers = new Headers(cached.headers);
  headers.delete("x-tv-cached-at");
  headers.delete("set-cookie");
  headers.set("x-tv-cache", state);
  if (version) headers.set("x-tv-version", version);
  // Never leak the internal storage header (max-age=86400) to browsers.
  headers.set("cache-control", publicCacheControl(kind));
  const etag = headers.get("etag") ?? etagFor(body, version);
  headers.set("etag", etag);
  if (ifNoneMatchHits(request, etag)) {
    headers.delete("content-length");
    return new Response(null, { status: 304, headers });
  }
  if (request.method === "HEAD") {
    // HEAD answers from the GET cache entry: same headers, no body,
    // content-length of the body a GET would have returned.
    headers.set("content-length", String(new TextEncoder().encode(body).length));
    return new Response(null, { status: 200, headers });
  }
  headers.delete("content-length");
  return new Response(body, { status: 200, headers });
}

export async function withEdgeCache(
  request: Request,
  url: URL,
  ctx: unknown,
  origin: (requestOverride?: Request) => Promise<Response>,
  cacheOverride?: EdgeCache,
  version?: string,
): Promise<Response> {
  const cache = cacheOverride ?? (globalThis as { caches?: { default?: EdgeCache } }).caches?.default;
  const kind = cacheKind(url.pathname);
  if (!cache || !kind || !isCacheableRequest(request, url)) return origin();

  const key = new Request(normalizedCacheUrl(url, version), { method: "GET" });
  let cached: Response | undefined;
  let cachedBody = "";
  let age = Infinity;
  try {
    cached = await cache.match(key);
    if (cached) {
      cachedBody = await cached.clone().text();
      const cachedAt = Number(cached.headers.get("x-tv-cached-at") ?? 0);
      age = cachedAt ? Date.now() - cachedAt : Infinity;
      if (!isValidCachedBody(kind, cached.status, cached.headers.get("content-type") ?? "", cachedBody)) {
        // Poisoned/empty entry from before this validation existed:
        // drop it and treat as a miss — never serve an empty HIT.
        await cache.delete?.(key).catch(() => undefined);
        cached = undefined;
        cachedBody = "";
        age = Infinity;
      }
    }
  } catch {
    cached = undefined;
  }
  const hasUsableStale = Boolean(cached) && age < EDGE_STALE_IF_ERROR_MS;

  const store = async (res: Response, body: string): Promise<boolean> => {
    if (!isValidCachedBody(kind, res.status, res.headers.get("content-type") ?? "", body)) return false;
    const headers = new Headers(res.headers);
    headers.delete("set-cookie");
    headers.set("cache-control", "public, max-age=86400");
    headers.set("x-tv-cached-at", String(Date.now()));
    headers.set("etag", etagFor(body, version));
    if (version) headers.set("x-tv-version", version);
    try {
      await cache.put(key, new Response(body, { status: 200, headers }));
      return true;
    } catch {
      return false;
    }
  };

  if (cached && age < EDGE_FRESH_MS) return serveCached(request, kind, cached, cachedBody, "HIT", version);
  // HEAD is answered from a GET render: SSR returns no body for HEAD,
  // which body validation (correctly) rejects — that turned every
  // cold-cache HEAD into a 502 MISS-INVALID. The GET response is
  // validated and stored under the GET key; the caller strips the
  // body. A HEAD response itself is never cache.put.
  const getRequest = request.method === "HEAD"
    ? new Request(request.url, { method: "GET", headers: request.headers })
    : undefined;
  if (cached && age < EDGE_SWR_MS) {
    // Revalidate in the background; store() validates, so a broken
    // revalidation can never overwrite the good stale entry.
    (ctx as WaitCtx)?.waitUntil?.(
      origin(getRequest)
        .then(async (res) => { await store(res, await res.clone().text()); })
        .catch(() => undefined),
    );
    return serveCached(request, kind, cached, cachedBody, "STALE", version);
  }

  let fresh: Response;
  try {
    fresh = await origin(getRequest);
  } catch (error) {
    if (hasUsableStale) return serveCached(request, kind, cached!, cachedBody, "STALE-ERROR", version);
    throw error;
  }

  if (fresh.status >= 500 || fresh.status === 429) {
    if (hasUsableStale) return serveCached(request, kind, cached!, cachedBody, "STALE-ERROR", version);
    const headers = new Headers(fresh.headers);
    headers.set("cache-control", "no-store");
    headers.set("x-tv-cache", "MISS");
  if (version) headers.set("x-tv-version", version);
    return new Response(request.method === "HEAD" ? null : fresh.body, { status: fresh.status, statusText: fresh.statusText, headers });
  }

  if (fresh.status === 200) {
    const body = await fresh.clone().text();
    if (!isValidCachedBody(kind, fresh.status, fresh.headers.get("content-type") ?? "", body)) {
      if (hasUsableStale) return serveCached(request, kind, cached!, cachedBody, "STALE-ERROR", version);
      console.error(`[edge-cache] invalid 200 body for ${url.pathname} (${body.length} bytes, ${fresh.headers.get("content-type") ?? "no content-type"})`);
      return new Response("Temporarily unavailable", {
        status: 502,
        headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store", "x-tv-cache": "MISS-INVALID", "retry-after": "60" },
      });
    }
    await store(fresh, body);
    const headers = new Headers(fresh.headers);
    headers.set("x-tv-cache", "MISS");
    if (version) headers.set("x-tv-version", version);
    headers.set("cache-control", publicCacheControl(kind));
    const etag = etagFor(body, version);
    headers.set("etag", etag);
    if (ifNoneMatchHits(request, etag)) {
      headers.delete("content-length");
      return new Response(null, { status: 304, headers });
    }
    if (request.method === "HEAD") {
      headers.set("content-length", String(new TextEncoder().encode(body).length));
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
  return new Response(request.method === "HEAD" ? null : fresh.body, { status: fresh.status, statusText: fresh.statusText, headers });
}
