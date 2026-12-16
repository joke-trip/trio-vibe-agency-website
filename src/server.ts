import "./lib/error-capture";

import { consumeLastCapturedError } from "./lib/error-capture";
import { renderErrorPage } from "./lib/error-page";
import { runWithRequestEnv } from "./lib/request-env.server";
import { languageRedirect, SHORT_REDIRECTS } from "./lib/short-redirects";
import { isPrivatePath, withEdgeCache } from "./lib/edge-cache";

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
async function applyHeaders(request: Request, response: Response): Promise<Response> {
  const url = new URL(request.url);
  const headers = new Headers(response.headers);
  headers.set("x-content-type-options", "nosniff");
  headers.set("x-frame-options", "DENY");
  headers.set("referrer-policy", "strict-origin-when-cross-origin");
  headers.set("permissions-policy", "camera=(), microphone=(), geolocation=()");
  headers.set("content-security-policy", "default-src 'self'; script-src 'self' 'unsafe-inline' https://challenges.cloudflare.com; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: https://media.triovibe.agency https://*.supabase.co; font-src 'self' data:; connect-src 'self' https://*.supabase.co wss://*.supabase.co https://challenges.cloudflare.com; frame-src https://challenges.cloudflare.com; media-src 'self' blob: https://media.triovibe.agency; worker-src 'self' blob:; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'");
  headers.set("strict-transport-security", "max-age=31536000; includeSubDomains");
  const privatePath = isPrivatePath(url.pathname);
  if (privatePath || response.status === 404) headers.set("x-robots-tag", "noindex, nofollow");
  const assetPath = /^\/(assets|brand|brand-logos|client-logos|articles|case-studies)\//.test(url.pathname);
  if (privatePath || request.method !== "GET" && request.method !== "HEAD") {
    // Admin/auth/api/downloads/root-language and every mutation:
    // never stored by any cache, whatever the handler set. Root
    // varies by Accept-Language, so it also declares Vary.
    headers.set("cache-control", "private, no-store");
    if (url.pathname === "/") headers.set("vary", "Accept-Language");
  } else if (response.status >= 500 || response.status === 429) {
    // Errors must never be cached (previously a 500 HTML page left
    // with no cache-control at all, and a 404 asset was immutable).
    headers.set("cache-control", "no-store");
  } else if (assetPath && response.status === 200) {
    headers.set("cache-control", url.pathname.startsWith("/assets/")
      ? "public, max-age=31536000, immutable"
      : "public, max-age=2592000, stale-while-revalidate=604800");
  } else if (response.status === 404) {
    // Short negative cache for public 404s only — never for assets
    // (a missing hashed asset must not be pinned for a year) and
    // never for private paths (handled above).
    headers.set("cache-control", assetPath ? "no-store" : "public, s-maxage=60, stale-while-revalidate=300");
  } else if (response.status === 301 || response.status === 308) {
    if (!headers.get("cache-control")) headers.set("cache-control", "public, max-age=86400, s-maxage=86400");
  } else if ((request.method === "GET" || request.method === "HEAD") && response.status === 200 && (headers.get("content-type") ?? "").includes("text/html")) {
    // Browsers and shared caches revalidate every time; the
    // deployment-versioned Cache API layer (lib/edge-cache.ts) is
    // the only storage allowed to answer, so a new deploy is
    // visible on the next request without any manual purge while
    // repeat views still hit the edge.
    headers.set("cache-control", "public, max-age=0, must-revalidate, stale-if-error=86400");
  }
  if (request.method === "HEAD") {
    // Explicit HEAD handling outside the edge cache too: same status
    // and headers as GET, content-length of the would-be body, and
    // no body on the wire.
    if (response.body && !headers.has("content-length")) {
      const bytes = await response.clone().arrayBuffer().catch(() => null);
      if (bytes) headers.set("content-length", String(bytes.byteLength));
    }
    return new Response(null, { status: response.status, statusText: response.statusText, headers });
  }
  return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
}


export default {
  async fetch(request: Request, env: unknown, ctx: unknown) {
    // Browsers and crawlers probe /favicon.ico even when the page
    // declares a PNG icon; it 404'd. Send them to the real icon.
    const url = new URL(request.url);
    if (url.pathname === "/api/__backfill-derivatives") {
      // One-time derivatives backfill endpoint, closed 2026-12-16.
      return applyHeaders(request, new Response(JSON.stringify({ error: "gone" }), {
        status: 410,
        headers: { "content-type": "application/json", "cache-control": "private, no-store" },
      }));
    }
    // ?page=1 is the same document as the bare listing URL; serving
    // both split canonical signals and minted a second edge entry.
    if ((request.method === "GET" || request.method === "HEAD") && /^\/(ar|en)\/insights(\/category\/[^/]+)?$/.test(url.pathname) && url.searchParams.get("page") === "1") {
      const target = new URL(url.toString());
      target.searchParams.delete("page");
      return applyHeaders(request, new Response(null, { status: 301, headers: { location: target.pathname + target.search } }));
    }
    // /AR, /EN/Services etc. 404'd: canonical paths are lowercase.
    // Only language/section prefixes redirect — hashed asset names
    // and media paths are case-sensitive and never rewritten.
    if ((request.method === "GET" || request.method === "HEAD") && /[A-Z]/.test(url.pathname)) {
      const first = (url.pathname.split("/")[1] ?? "").toLowerCase();
      if (["ar", "en", "about", "contact", "insights", "pricing", "privacy", "services", "terms", "work", "markets"].includes(first)) {
        return applyHeaders(request, new Response(null, { status: 301, headers: { location: url.pathname.toLowerCase() + url.search } }));
      }
    }
    const redirectTarget = SHORT_REDIRECTS[url.pathname.replace(/\/$/, "") || "/"] ?? languageRedirect(url.pathname);
    if (redirectTarget && (request.method === "GET" || request.method === "HEAD")) {
      return applyHeaders(request, new Response(null, { status: 301, headers: { location: redirectTarget + url.search } }));
    }
    if (url.pathname === "/favicon.ico") {
      return applyHeaders(request, new Response(null, { status: 301, headers: { location: "https://media.triovibe.agency/site/v1/brand/trio-vibe-logo.svg", "cache-control": "public, max-age=2592000, immutable" } }));
    }
    try {
      const handler = await getServerEntry();
      const origin = async (requestOverride?: Request) => {
        const effective = requestOverride ?? request;
        return applyHeaders(effective, await normalizeCatastrophicSsrResponse(
          await runWithRequestEnv(env, () => handler.fetch(effective, env, ctx))));
      };
      // Deployment version namespaces the edge cache: each Cloudflare
      // deploy gets a fresh key space automatically, so new HTML is
      // served immediately and no manual purge is ever needed. The
      // version_metadata binding is the primary source; the build-time
      // commit id covers environments where the binding is absent.
      let version = (env as { CF_VERSION_METADATA?: { id?: string } } | undefined)?.CF_VERSION_METADATA?.id;
      if (!version) {
        try {
          const cf = await import(/* @vite-ignore */ "cloudflare:workers") as {
            env?: { CF_VERSION_METADATA?: { id?: string } };
          };
          version = cf.env?.CF_VERSION_METADATA?.id;
        } catch { /* not on Workers */ }
      }
      if (!version && typeof __TV_BUILD_ID__ !== "undefined" && __TV_BUILD_ID__ !== "dev") {
        version = __TV_BUILD_ID__;
      }
      return await withEdgeCache(request, url, ctx, origin, undefined, version);
    } catch (error) {
      console.error(error);
      return applyHeaders(request, new Response(renderErrorPage(), {
        status: 500,
        headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" },
      }));
    }
  },
};
