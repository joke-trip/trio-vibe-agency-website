import "./lib/error-capture";

import { consumeLastCapturedError } from "./lib/error-capture";
import { renderErrorPage } from "./lib/error-page";
import { runWithRequestEnv } from "./lib/request-env.server";
import { languageRedirect, SHORT_REDIRECTS } from "./lib/short-redirects";
import {
  addVary,
  cacheKind,
  isPrivatePath,
  publicCacheControl,
  withEdgeCache,
} from "./lib/edge-cache";
import { darkMediaMigrationFetch } from "./lib/dark-media-migration.server";
import logoSvg from "./assets/trio-vibe-logo.svg?raw";
import { ICON_180_PNG_BASE64, ICON_192_PNG_BASE64, ICON_512_PNG_BASE64 } from "./lib/icon-data";

type ServerEntry = {
  fetch: (request: Request, env: unknown, ctx: unknown) => Promise<Response> | Response;
};

// Only the resolved entry is kept in module scope, never its import
// Promise: Workers forbids sharing a Promise created during one
// request with another (handle_cross_request_promise_resolution —
// the shared promise may never settle once its request ends, which
// surfaced as intermittent SSR 500s on cache misses). Concurrent
// first requests each await their own import() in their own request
// context; later requests reuse the resolved value.
let serverEntry: ServerEntry | undefined;

async function getServerEntry(): Promise<ServerEntry> {
  if (serverEntry) return serverEntry;
  const m = await import("@tanstack/react-start/server-entry");
  serverEntry = (m.default ?? m) as ServerEntry;
  return serverEntry;
}

// Deployment version namespaces the edge cache: each Cloudflare
// deploy gets a fresh key space automatically, so new HTML is served
// immediately and no manual purge is ever needed. The version is a
// resolved string, immutable for the isolate's lifetime, so it is
// resolved once instead of re-importing cloudflare:workers (or
// re-reading the binding) on every request.
let resolvedVersion: string | undefined;
let versionImportAttempted = false;

async function deploymentVersion(env: unknown): Promise<string | undefined> {
  if (resolvedVersion) return resolvedVersion;
  // Prefer the build commit SHA: the client bundle embeds the same
  // __TV_BUILD_ID__, so a stale iPhone session can compare its own
  // build against x-tv-version and reload itself after a deploy.
  // CF_VERSION_METADATA (a per-deployment UUID) is only a fallback.
  let version =
    typeof __TV_BUILD_ID__ !== "undefined" && __TV_BUILD_ID__ !== "dev"
      ? __TV_BUILD_ID__
      : (env as { CF_VERSION_METADATA?: { id?: string } } | undefined)?.CF_VERSION_METADATA?.id;
  if (!version && !versionImportAttempted) {
    try {
      const cf = (await import(/* @vite-ignore */ "cloudflare:workers")) as {
        env?: { CF_VERSION_METADATA?: { id?: string } };
      };
      version = cf.env?.CF_VERSION_METADATA?.id;
    } catch {
      /* not on Workers */
    }
    // Set only after this request's own attempt settles: concurrent
    // first requests each try in their own context rather than
    // sharing a promise or falling back to a different version.
    versionImportAttempted = true;
  }
  if (version) resolvedVersion = version;
  return version;
}

// h3 swallows in-handler throws into a normal 500 Response with body
// {"unhandled":true,"message":"HTTPError"} — try/catch alone never fires for those.
async function normalizeCatastrophicSsrResponse(response: Response): Promise<Response> {
  if (response.status < 500) return response;
  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.includes("application/json")) return response;
  // The swallowed-error payload is a few dozen bytes; never clone and
  // decode a large JSON error body just to check for it.
  const declaredLength = Number(response.headers.get("content-length") ?? 0);
  if (declaredLength > 1024) return response;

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
function applyHeaders(request: Request, response: Response, knownUrl?: URL): Response {
  const url = knownUrl ?? new URL(request.url);
  const headers = new Headers(response.headers);
  headers.set("x-content-type-options", "nosniff");
  headers.set("x-frame-options", "DENY");
  headers.set("referrer-policy", "strict-origin-when-cross-origin");
  headers.set("permissions-policy", "camera=(), microphone=(), geolocation=()");
  // CSP: 'unsafe-inline' stays for script-src/style-src, deliberately.
  // TanStack Start emits inline dehydrated-state scripts (and the
  // pages emit JSON-LD blocks) with no nonce plumbing through this
  // entry, and React inline style attributes plus the inlined
  // critical CSS need style 'unsafe-inline'; removing either breaks
  // hydration or first paint. Hashing/nonce-ing them would mean
  // rewriting SSR HTML in the edge-cache path (body validation, ETag)
  // — not safe without a framework-supported nonce. What CAN be
  // tightened is: no inline event-handler attributes anywhere
  // (script-src-attr 'none'; the error page uses an anchor reload),
  // and manifest-src pinned to 'self' with the new manifest.
  // Re-checked 2026-12-16: @tanstack/react-start/router expose no
  // nonce plumbing for the dehydrated inline scripts, and 54 React
  // inline style attributes + the critical-CSS <style> block need
  // style 'unsafe-inline' (hashing the critical block would break
  // on every style edit). Removing either unsafe-inline waits on
  // framework nonce support; do not strip them by hand.
  headers.set(
    "content-security-policy",
    "default-src 'self'; script-src 'self' 'unsafe-inline' https://challenges.cloudflare.com; script-src-attr 'none'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: https://media.triovibe.agency https://*.supabase.co; font-src 'self' data:; connect-src 'self' https://*.supabase.co wss://*.supabase.co https://challenges.cloudflare.com; frame-src https://challenges.cloudflare.com; media-src 'self' blob: https://media.triovibe.agency; worker-src 'self' blob:; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'; manifest-src 'self'",
  );
  headers.set("strict-transport-security", "max-age=31536000; includeSubDomains");
  const privatePath = isPrivatePath(url.pathname);
  if (privatePath || response.status === 404) headers.set("x-robots-tag", "noindex, nofollow");
  const assetPath = /^\/(assets|brand|brand-logos|client-logos|articles|case-studies)\//.test(
    url.pathname,
  );
  const kind = cacheKind(url.pathname);
  if (privatePath || (request.method !== "GET" && request.method !== "HEAD")) {
    // Admin/auth/api/downloads/root-language and every mutation:
    // never stored by any cache, whatever the handler set. Root
    // varies by Accept-Language, so it also declares Vary.
    headers.set("cache-control", "private, no-store");
    if (url.pathname === "/") addVary(headers, "Accept-Language");
  } else if (response.status >= 500 || response.status === 429) {
    // Errors must never be cached (previously a 500 HTML page left
    // with no cache-control at all, and a 404 asset was immutable).
    headers.set("cache-control", "no-store");
  } else if (
    (request.method === "GET" || request.method === "HEAD") &&
    response.status === 200 &&
    kind !== null &&
    kind !== "html"
  ) {
    // Feeds get the same downstream policy the edge cache applies
    // (revalidate + stale-if-error), including on cookie/authorization
    // requests that bypass the edge cache — the route-level headers
    // alone had no stale-if-error fallback.
    headers.set("cache-control", publicCacheControl(kind));
    addVary(headers, "Accept-Encoding");
  } else if (assetPath && response.status === 200) {
    headers.set(
      "cache-control",
      url.pathname.startsWith("/assets/")
        ? "public, max-age=31536000, immutable"
        : "public, max-age=2592000, stale-while-revalidate=604800",
    );
  } else if (response.status === 404) {
    // Short negative cache for public 404s only — never for assets
    // (a missing hashed asset must not be pinned for a year) and
    // never for private paths (handled above).
    headers.set(
      "cache-control",
      assetPath ? "no-store" : "public, s-maxage=60, stale-while-revalidate=300",
    );
  } else if (response.status === 301 || response.status === 308) {
    if (!headers.get("cache-control"))
      headers.set("cache-control", "public, max-age=86400, s-maxage=86400");
  } else if (
    (request.method === "GET" || request.method === "HEAD") &&
    response.status === 200 &&
    (headers.get("content-type") ?? "").includes("text/html")
  ) {
    // Browsers and shared caches revalidate every time; the
    // deployment-versioned Cache API layer (lib/edge-cache.ts) is
    // the only storage allowed to answer, so a new deploy is
    // visible on the next request without any manual purge while
    // repeat views still hit the edge.
    headers.set(
      "cache-control",
      "public, no-cache, max-age=0, must-revalidate, stale-if-error=86400",
    );
    // Identity body, compressed per Accept-Encoding at the edge;
    // Public HTML is not personalized by cookie/authorization, so
    // shared caches key only on encoding. Merged with
    // (never replacing) whatever Vary the origin declared.
    addVary(headers, "Accept-Encoding");
  }
  if (request.method === "HEAD") {
    // Explicit HEAD handling outside the edge cache too: same status
    // and headers as GET and no body on the wire. An origin-declared
    // content-length is preserved; the body is never cloned and read
    // just to count it (that turned HEAD into a full GET's CPU).
    // Cacheable public HEADs get an exact length from the edge cache.
    return new Response(null, {
      status: response.status,
      statusText: response.statusText,
      headers,
    });
  }
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

export default {
  async fetch(request: Request, env: unknown, ctx: unknown) {
    // Browsers and crawlers probe /favicon.ico even when the page
    // declares a PNG icon; it 404'd. Send them to the real icon.
    const url = new URL(request.url);
    const migrationResponse = await darkMediaMigrationFetch(request, env);
    if (migrationResponse) return migrationResponse;
    if (url.pathname === "/api/__backfill-derivatives") {
      // One-time derivatives backfill endpoint, closed 2026-12-16.
      return applyHeaders(
        request,
        new Response(JSON.stringify({ error: "gone" }), {
          status: 410,
          headers: { "content-type": "application/json", "cache-control": "private, no-store" },
        }),
        url,
      );
    }
    // ?page=1 is the same document as the bare listing URL; serving
    // both split canonical signals and minted a second edge entry.
    if (
      (request.method === "GET" || request.method === "HEAD") &&
      /^\/(ar|en)\/insights(\/category\/[^/]+)?$/.test(url.pathname) &&
      url.searchParams.get("page") === "1"
    ) {
      const target = new URL(url.toString());
      target.searchParams.delete("page");
      return applyHeaders(
        request,
        new Response(null, { status: 301, headers: { location: target.pathname + target.search } }),
        url,
      );
    }
    // /AR, /EN/Services etc. 404'd: canonical paths are lowercase.
    // Only language/section prefixes redirect — hashed asset names
    // and media paths are case-sensitive and never rewritten.
    if ((request.method === "GET" || request.method === "HEAD") && /[A-Z]/.test(url.pathname)) {
      const first = (url.pathname.split("/")[1] ?? "").toLowerCase();
      if (
        [
          "ar",
          "en",
          "about",
          "contact",
          "insights",
          "pricing",
          "privacy",
          "services",
          "terms",
          "work",
          "markets",
        ].includes(first)
      ) {
        return applyHeaders(
          request,
          new Response(null, {
            status: 301,
            headers: { location: url.pathname.toLowerCase() + url.search },
          }),
          url,
        );
      }
    }
    const redirectTarget =
      SHORT_REDIRECTS[url.pathname.replace(/\/$/, "") || "/"] ?? languageRedirect(url.pathname);
    if (redirectTarget && (request.method === "GET" || request.method === "HEAD")) {
      return applyHeaders(
        request,
        new Response(null, { status: 301, headers: { location: redirectTarget + url.search } }),
        url,
      );
    }
    if (url.pathname === "/brand/trio-vibe-logo-v3.svg") {
      // Owner-supplied logo, served from the bundle at a versioned path:
      // one cacheable file for header, hero, footer, loader and favicon.
      return applyHeaders(
        request,
        new Response(request.method === "HEAD" ? null : logoSvg, {
          headers: {
            "content-type": "image/svg+xml; charset=utf-8",
            "cache-control": "public, max-age=31536000, immutable",
          },
        }),
        url,
      );
    }
    const iconPng = {
      "/brand/trio-vibe-icon-180.png": ICON_180_PNG_BASE64,
      "/brand/trio-vibe-icon-192.png": ICON_192_PNG_BASE64,
      "/brand/trio-vibe-icon-512.png": ICON_512_PNG_BASE64,
    }[url.pathname];
    if (iconPng) {
      const bytes = Uint8Array.from(atob(iconPng), (c) => c.charCodeAt(0));
      return applyHeaders(
        request,
        new Response(request.method === "HEAD" ? null : bytes, {
          headers: {
            "content-type": "image/png",
            "content-length": String(bytes.length),
            "cache-control": "public, max-age=31536000, immutable",
          },
        }),
        url,
      );
    }
    if (url.pathname === "/manifest.json") {
      return applyHeaders(
        request,
        new Response(null, {
          status: 301,
          headers: {
            location: "/manifest.webmanifest",
            "cache-control": "public, max-age=2592000, immutable",
          },
        }),
        url,
      );
    }
    if (url.pathname === "/favicon.ico" || url.pathname === "/brand/trio-vibe-logo-v2.svg") {
      return applyHeaders(
        request,
        new Response(null, {
          status: 301,
          headers: {
            location: "/brand/trio-vibe-logo-v3.svg",
            "cache-control": "public, max-age=2592000, immutable",
          },
        }),
        url,
      );
    }
    try {
      // The SSR entry is loaded lazily inside origin: an edge-cache
      // HIT/STALE answer never imports or runs the SSR bundle at all,
      // which is the cheapest possible response on a cold isolate.
      const origin = async (requestOverride?: Request) => {
        const effective = requestOverride ?? request;
        const handler = await getServerEntry();
        return applyHeaders(
          effective,
          await normalizeCatastrophicSsrResponse(
            await runWithRequestEnv(env, () => handler.fetch(effective, env, ctx)),
          ),
          url,
        );
      };
      const version = await deploymentVersion(env);
      return await withEdgeCache(request, url, ctx, origin, undefined, version);
    } catch (error) {
      console.error(error);
      return applyHeaders(
        request,
        new Response(renderErrorPage(), {
          status: 500,
          headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" },
        }),
        url,
      );
    }
  },
};
