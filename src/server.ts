import "./lib/error-capture";

import { consumeLastCapturedError } from "./lib/error-capture";
import { renderErrorPage } from "./lib/error-page";
import { runWithRequestEnv } from "./lib/request-env.server";
import { languageRedirect, SHORT_REDIRECTS } from "./lib/short-redirects";

type ServerEntry = {
  fetch: (request: Request, env: unknown, ctx: unknown) => Promise<Response> | Response;
};

let serverEntryPromise: Promise<ServerEntry> | undefined;

async function getServerEntry(): Promise<ServerEntry> {
  if (!serverEntryPromise) {
    serverEntryPromise = import("@tanstack/react-start/server-entry").then(
      (m) => (m.default ?? m) as ServerEntry,
    );
  }
  return serverEntryPromise;
}

// h3 swallows in-handler throws into a normal 500 Response with body
// {"unhandled":true,"message":"HTTPError"} — try/catch alone never fires for those.
async function normalizeCatastrophicSsrResponse(response: Response): Promise<Response> {
  if (response.status < 500) return response;
  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.includes("application/json")) return response;

  const body = await response.clone().text();
  if (!isH3SwallowedErrorBody(body)) return response;

  console.error(consumeLastCapturedError() ?? new Error(`h3 swallowed SSR error: ${body}`));
  return new Response(renderErrorPage(), {
    status: 500,
    headers: { "content-type": "text/html; charset=utf-8" },
  });
}

function isH3SwallowedErrorBody(body: string): boolean {
  try {
    const payload = JSON.parse(body) as { unhandled?: unknown; message?: unknown };
    return payload.unhandled === true && payload.message === "HTTPError";
  } catch {
    return false;
  }
}

// Hosting compresses every response at the edge. Never compress a body (gzip, brotli,
// CompressionStream) or set content-encoding here or in a server route: the body gets encoded
// twice and renders garbled.
function applyHeaders(request: Request, response: Response): Response {
  const url = new URL(request.url);
  const headers = new Headers(response.headers);
  headers.set("x-content-type-options", "nosniff");
  headers.set("x-frame-options", "DENY");
  headers.set("referrer-policy", "strict-origin-when-cross-origin");
  headers.set("permissions-policy", "camera=(), microphone=(), geolocation=()");
  headers.set("content-security-policy", "default-src 'self'; script-src 'self' 'unsafe-inline' https://challenges.cloudflare.com; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: https://media.triovibe.agency https://*.supabase.co; font-src 'self' data:; connect-src 'self' https://*.supabase.co wss://*.supabase.co https://challenges.cloudflare.com; frame-src https://challenges.cloudflare.com; media-src 'self' blob: https://media.triovibe.agency; worker-src 'self' blob:; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'");
  headers.set("strict-transport-security", "max-age=31536000; includeSubDomains");
  const privatePath = url.pathname.startsWith("/admin") || url.pathname.startsWith("/auth") || url.pathname.startsWith("/api/");
  if (privatePath || response.status === 404) headers.set("x-robots-tag", "noindex, nofollow");
  if (response.status === 404) headers.set("cache-control", "public, s-maxage=300, stale-while-revalidate=3600");
  if (url.pathname === "/") { headers.set("cache-control", "private, no-store"); headers.set("vary", "Accept-Language"); }
  else if (response.status === 301 || response.status === 308) headers.set("cache-control", "public, max-age=86400, s-maxage=86400");
  const assetPath = /^\/(assets|brand|brand-logos|client-logos|articles|case-studies)\//.test(url.pathname);
  if (assetPath) {
    headers.set("cache-control", url.pathname.startsWith("/assets/")
      ? "public, max-age=31536000, immutable"
      : "public, max-age=2592000, stale-while-revalidate=604800");
  } else if ((request.method === "GET" || request.method === "HEAD") && response.status === 200 && !privatePath && (headers.get("content-type") ?? "").includes("text/html")) {
    // 60s s-maxage sent nearly every view back to SSR; a burst then
    // queued on the worker (1102/503). Public pages change only on an
    // admin edit, so cache 10 minutes at the edge, serve stale for an
    // hour while revalidating, and keep serving stale for a day if the
    // origin errors instead of surfacing the 503.
    headers.set("cache-control", "public, s-maxage=600, stale-while-revalidate=3600, stale-if-error=86400");
  }
  return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
}


// Cloudflare does not cache HTML from s-maxage alone (no Cache Rule),
// so every visit used to SSR and bursts died as 1102/503. The Cache
// API makes the edge cache real: fresh 10 min, stale-while-revalidate
// 1 h, stale-if-error 1 day. Anonymous public GET/HEAD only.
const FRESH_MS = 600_000, SWR_MS = 4_200_000, STALE_IF_ERROR_MS = 86_400_000;
function cacheable(request: Request, url: URL): boolean {
  if (request.method !== "GET" && request.method !== "HEAD") return false;
  if (request.headers.has("authorization")) return false;
  const p = url.pathname;
  if (p === "/" || p.startsWith("/admin") || p.startsWith("/auth") || p.startsWith("/api/") || p.startsWith("/_serverFn") || p.startsWith("/downloads/")) return false;
  return p.startsWith("/ar") || p.startsWith("/en") || p === "/rss.xml" || p === "/sitemap.xml" || p === "/robots.txt";
}
type WaitCtx = { waitUntil?: (p: Promise<unknown>) => void };
async function withEdgeCache(request: Request, url: URL, ctx: unknown, origin: () => Promise<Response>): Promise<Response> {
  const cache = (globalThis as { caches?: { default?: Cache } }).caches?.default;
  if (!cache || !cacheable(request, url)) return origin();
  const key = new Request(url.toString(), { method: "GET" });
  const cached = await cache.match(key).catch(() => undefined);
  const cachedAt = cached ? Number(cached.headers.get("x-tv-cached-at") ?? 0) : 0;
  const age = cachedAt ? Date.now() - cachedAt : Infinity;
  const serve = (res: Response, state: string) => {
    const headers = new Headers(res.headers);
    headers.delete("x-tv-cached-at");
    headers.set("x-tv-cache", state);
    if ((headers.get("content-type") ?? "").includes("text/html")) headers.set("cache-control", "public, s-maxage=600, stale-while-revalidate=3600, stale-if-error=86400");
    return new Response(request.method === "HEAD" ? null : res.body, { status: res.status, statusText: res.statusText, headers });
  };
  const store = async (res: Response) => {
    if (res.status !== 200) return;
    const headers = new Headers(res.headers);
    headers.delete("set-cookie");
    headers.set("cache-control", "public, max-age=86400");
    headers.set("x-tv-cached-at", String(Date.now()));
    await cache.put(key, new Response(res.clone().body, { status: 200, headers })).catch(() => undefined);
  };
  if (cached && age < FRESH_MS) return serve(cached, "HIT");
  if (cached && age < SWR_MS) {
    (ctx as WaitCtx)?.waitUntil?.(origin().then(store).catch(() => undefined));
    return serve(cached, "STALE");
  }
  try {
    const fresh = await origin();
    if (fresh.status >= 500 && cached && age < STALE_IF_ERROR_MS) return serve(cached, "STALE-ERROR");
    // Await the put: the nitro ctx does not reliably expose
    // waitUntil, and a floating put was killed with the response.
    await store(fresh.clone());
    const headers = new Headers(fresh.headers); headers.set("x-tv-cache", "MISS");
    return new Response(request.method === "HEAD" ? null : fresh.body, { status: fresh.status, statusText: fresh.statusText, headers });
  } catch (error) {
    if (cached && age < STALE_IF_ERROR_MS) return serve(cached, "STALE-ERROR");
    throw error;
  }
}

export default {
  async fetch(request: Request, env: unknown, ctx: unknown) {
    // Browsers and crawlers probe /favicon.ico even when the page
    // declares a PNG icon; it 404'd. Send them to the real icon.
    const url = new URL(request.url);
    const redirectTarget = SHORT_REDIRECTS[url.pathname.replace(/\/$/, "") || "/"] ?? languageRedirect(url.pathname);
    if (redirectTarget && (request.method === "GET" || request.method === "HEAD")) {
      return applyHeaders(request, new Response(null, { status: 301, headers: { location: redirectTarget + url.search } }));
    }
    if (url.pathname === "/favicon.ico") {
      return applyHeaders(request, new Response(null, { status: 301, headers: { location: "/favicon.png", "cache-control": "public, max-age=2592000, immutable" } }));
    }
    try {
      const handler = await getServerEntry();
      const origin = async () => applyHeaders(request, await normalizeCatastrophicSsrResponse(
        await runWithRequestEnv(env, () => handler.fetch(request, env, ctx))));
      return await withEdgeCache(request, url, ctx, origin);
    } catch (error) {
      console.error(error);
      return applyHeaders(request, new Response(renderErrorPage(), {
        status: 500,
        headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" },
      }));
    }
  },
};
