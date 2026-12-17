import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { EDGE_SWR_MS, withEdgeCache } from "@/lib/edge-cache";

// Intermittent Cloudflare 1102/503 round, 2026-12-17: sequential
// markets requests still 503'd (2/42 on /ar/markets/egypt, body
// "error code: 1102") while high-traffic pages stayed HIT. Root
// causes fixed here:
//  1. An entry aged 4–24h forced synchronous SSR in the request
//     path; a 1102 kills the invocation before stale-if-error can
//     serve the copy that was already in the Cache API. SWR now
//     covers the full 24h storage lifetime.
//  2. The markets loader re-ran getShellContent in parallel with
//     the parent /$lang loader; with resolved-value-only caching
//     that was a second settings+sectors Supabase fan-out on every
//     cold MISS. The loader is now static-catalogue only.
//  3. loadShellContent dynamically imported the service-role
//     client module just to build public R2 URLs.
const read = (path: string) => readFileSync(path, "utf8");

function fakeCache() {
  const entries = new Map<string, Response>();
  return {
    entries,
    match: async (key: Request) => entries.get(key.url)?.clone(),
    put: async (key: Request, res: Response) => {
      entries.set(key.url, res.clone());
    },
    delete: async (key: Request) => entries.delete(key.url),
  };
}

const html = (body: string) =>
  new Response(`<!doctype html><html><body>${body}${"x".repeat(2000)}</body></html>`, {
    status: 200,
    headers: { "content-type": "text/html; charset=utf-8" },
  });

describe("1102 round: stale serving and markets loader", () => {
  it("answers an aged markets HEAD from stale without awaiting SSR", async () => {
    const cache = fakeCache();
    const url = new URL("https://triovibe.agency/ar/markets/egypt");
    const first = await withEdgeCache(
      new Request(url),
      url,
      {},
      async () => html("egypt"),
      cache,
      "v1",
    );
    expect(first.headers.get("x-tv-cache")).toBe("MISS");
    // Age every stored copy (versioned + stable) to 12h.
    for (const [key, stored] of [...cache.entries]) {
      const headers = new Headers(stored.headers);
      headers.set("x-tv-cached-at", String(Date.now() - 12 * 3_600_000));
      cache.entries.set(key, new Response(await stored.text(), { status: 200, headers }));
    }
    let originCalls = 0;
    let background: Promise<unknown> | undefined;
    const ctx = {
      waitUntil: (p: Promise<unknown>) => {
        background = p;
      },
    };
    const head = await withEdgeCache(
      new Request(url, { method: "HEAD" }),
      url,
      ctx,
      async () => {
        originCalls++;
        throw new Error("1102");
      },
      cache,
      "v1",
    );
    // The user-visible answer is the stale entry; the failing SSR
    // only ever ran as background revalidation.
    expect(head.status).toBe(200);
    expect(head.headers.get("x-tv-cache")).toBe("STALE");
    expect(Number(head.headers.get("content-length"))).toBeGreaterThan(2000);
    await background;
    expect(originCalls).toBe(1);
    expect(EDGE_SWR_MS).toBe(86_400_000);
  });

  it("markets loader does no shell fetch and shell builds media URLs without the admin client", () => {
    const markets = read("src/routes/$lang.markets.$market.tsx");
    expect(markets).not.toContain("getShellContent");
    expect(markets).toContain('getRouteApi("/$lang")');
    const shell = read("src/lib/shell.functions.ts");
    expect(shell).not.toContain("integrations/supabase/client.server");
    expect(shell).toContain('publicPaths("media"');
  });
});
