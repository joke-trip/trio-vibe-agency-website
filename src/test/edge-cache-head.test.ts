import { describe, expect, it } from "vitest";
import { EDGE_FRESH_MS, etagFor, publicCacheControl, withEdgeCache } from "@/lib/edge-cache";

const HTML = `<!doctype html><html><body>${"x".repeat(2000)}</body></html>`;

function fakeCache() {
  const store = new Map<string, Response>();
  return {
    store,
    match: async (key: Request) => store.get(key.url)?.clone(),
    put: async (key: Request, res: Response) => {
      store.set(key.url, res.clone());
    },
    delete: async (key: Request) => store.delete(key.url),
  };
}

describe("edge cache HEAD handling", () => {
  it("cold HEAD renders as GET, stores the GET entry, returns no body", async () => {
    const cache = fakeCache();
    const seen: string[] = [];
    const origin = async (override?: Request) => {
      seen.push(override?.method ?? "HEAD");
      // SSR HEAD has no body; only the GET override returns HTML.
      return new Response(override?.method === "GET" ? HTML : null, {
        status: 200,
        headers: { "content-type": "text/html; charset=utf-8" },
      });
    };
    const req = new Request("https://triovibe.agency/ar", { method: "HEAD" });
    const res = await withEdgeCache(req, new URL(req.url), {}, origin, cache, "v1");
    expect(res.status).toBe(200);
    expect(await res.text()).toBe("");
    expect(res.headers.get("content-length")).toBe(String(HTML.length));
    expect(res.headers.get("etag")).toBe(etagFor(HTML));
    expect(seen).toEqual(["GET"]);
    // Versioned entry + stable stale-if-error copy.
    expect(cache.store.size).toBe(2);

    // Warm HEAD answers from the GET cache without touching origin.
    const res2 = await withEdgeCache(
      new Request("https://triovibe.agency/ar", { method: "HEAD" }),
      new URL("https://triovibe.agency/ar"),
      {},
      async () => {
        throw new Error("origin must not run on HIT");
      },
      cache,
      "v1",
    );
    expect(res2.status).toBe(200);
    expect(res2.headers.get("x-tv-cache")).toBe("HIT");
    expect(await res2.text()).toBe("");
  });

  it("If-None-Match revalidation returns 304 from cache", async () => {
    const cache = fakeCache();
    const origin = async () =>
      new Response(HTML, { status: 200, headers: { "content-type": "text/html" } });
    const url = new URL("https://triovibe.agency/en");
    await withEdgeCache(new Request(url), url, {}, origin, cache, "v1");
    const res = await withEdgeCache(
      new Request(url, { headers: { "if-none-match": etagFor(HTML) } }),
      url,
      {},
      async () => {
        throw new Error("origin must not run on HIT");
      },
      cache,
      "v1",
    );
    expect(res.status).toBe(304);
    expect(await res.text()).toBe("");
  });

  it("ETag is stable across deployment versions and Vary is declared", async () => {
    const cache = fakeCache();
    const url = new URL("https://triovibe.agency/ar");
    const origin = async () =>
      new Response(HTML, { status: 200, headers: { "content-type": "text/html" } });
    const first = await withEdgeCache(new Request(url), url, {}, origin, cache, "v1");
    // Same body under a new deployment version: same validator.
    const second = await withEdgeCache(new Request(url), url, {}, origin, cache, "v2");
    expect(second.headers.get("etag")).toBe(first.headers.get("etag"));
    expect(first.headers.get("vary")).toContain("Accept-Encoding");
    expect(first.headers.get("vary")).not.toContain("Cookie");
    expect(first.headers.get("vary")).not.toContain("Authorization");
  });

  it("ETag ignores TanStack match timestamps but tracks content", () => {
    const render = (u: number, text = "x") =>
      `<!doctype html><html><body>${text.repeat(2000)}<script>matches:[{i:"__root__#",u:${u},s:"success",ssr:!0},{i:"#$lang#ar",u:${u + 1000},s:"success"}]</script></body></html>`;
    // Same content, different render timestamps: same validator, so
    // If-None-Match can finally answer 304.
    expect(etagFor(render(1797411926903))).toBe(etagFor(render(1797411930175)));
    // Real content change still changes the validator.
    expect(etagFor(render(1797411926903, "y"))).not.toBe(etagFor(render(1797411926903)));
  });

  it("SWR background revalidation is throttled per key", async () => {
    const cache = fakeCache();
    const url = new URL("https://triovibe.agency/ar/pricing");
    let originCalls = 0;
    let releaseRevalidation: () => void = () => undefined;
    const origin = async () => {
      originCalls++;
      // The background revalidation stays in flight until released,
      // so it cannot rewrite the entry fresh mid-test.
      if (originCalls > 1)
        await new Promise<void>((r) => {
          releaseRevalidation = r;
        });
      return new Response(HTML, { status: 200, headers: { "content-type": "text/html" } });
    };
    await withEdgeCache(new Request(url), url, {}, origin, cache, "v1");
    expect(originCalls).toBe(1);
    // Age the entry into the SWR window (past fresh, inside SWR).
    for (const [key, res] of cache.store) {
      const headers = new Headers(res.headers);
      headers.set("x-tv-cached-at", String(Date.now() - EDGE_FRESH_MS - 60_000));
      cache.store.set(key, new Response(await res.clone().text(), { status: 200, headers }));
    }
    const waits: Promise<unknown>[] = [];
    const ctx = {
      waitUntil: (p: Promise<unknown>) => {
        waits.push(p);
      },
    };
    for (let i = 0; i < 5; i++) {
      const res = await withEdgeCache(new Request(url), url, ctx, origin, cache, "v1");
      expect(res.headers.get("x-tv-cache")).toBe("STALE");
    }
    releaseRevalidation();
    await Promise.all(waits);
    // Five stale hits, exactly one background revalidation.
    expect(waits.length).toBe(1);
    expect(originCalls).toBe(2);
  });

  it("public cache policy revalidates but allows stale-if-error", () => {
    expect(publicCacheControl("html")).toContain("must-revalidate");
    expect(publicCacheControl("html")).toContain("stale-if-error=86400");
    expect(publicCacheControl("html")).not.toContain("s-maxage");
  });
});
