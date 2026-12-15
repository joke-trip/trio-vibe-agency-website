import "./lib/error-capture";

import { consumeLastCapturedError } from "./lib/error-capture";
import { renderErrorPage } from "./lib/error-page";
import { runWithRequestEnv } from "./lib/request-env.server";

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
  const assetPath = /^\/(assets|brand|brand-logos|client-logos|articles|case-studies)\//.test(url.pathname);
  if (assetPath) {
    headers.set("cache-control", url.pathname.startsWith("/assets/")
      ? "public, max-age=31536000, immutable"
      : "public, max-age=2592000, stale-while-revalidate=604800");
  } else if (request.method === "GET" && response.status === 200 && !privatePath && (headers.get("content-type") ?? "").includes("text/html")) {
    // 60s s-maxage sent nearly every view back to SSR; a burst then
    // queued on the worker (1102/503). Public pages change only on an
    // admin edit, so cache 10 minutes at the edge, serve stale for an
    // hour while revalidating, and keep serving stale for a day if the
    // origin errors instead of surfacing the 503.
    headers.set("cache-control", "public, s-maxage=600, stale-while-revalidate=3600, stale-if-error=86400");
  }
  return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
}

export default {
  async fetch(request: Request, env: unknown, ctx: unknown) {
    // Browsers and crawlers probe /favicon.ico even when the page
    // declares a PNG icon; it 404'd. Send them to the real icon.
    if (new URL(request.url).pathname === "/favicon.ico") {
      return applyHeaders(request, new Response(null, { status: 301, headers: { location: "/favicon.png", "cache-control": "public, max-age=2592000, immutable" } }));
    }
    try {
      const handler = await getServerEntry();
      const response = await runWithRequestEnv(env, () => handler.fetch(request, env, ctx));
      return applyHeaders(request, await normalizeCatastrophicSsrResponse(response));
    } catch (error) {
      console.error(error);
      return applyHeaders(request, new Response(renderErrorPage(), {
        status: 500,
        headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" },
      }));
    }
  },
};
