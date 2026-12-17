import { readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";
import {
  EDGE_SWR_MS,
  isCacheableRequest,
  isPrivatePath,
  isValidCachedBody,
  normalizedCacheUrl,
  withEdgeCache,
} from "@/lib/edge-cache";
import { cachedContent, cachedContentSize, MAX_ENTRIES } from "@/lib/server-cache";
import { fillGaps, preferDbBody } from "@/lib/content-merge";
import { auditMetadata } from "@/lib/audit.server";
import { isSafeDocumentPath, verifyDocumentSignature } from "@/lib/media.server";
import { articleOgImage, pageHead } from "@/components/seo/meta";
import { contactWebhookHeaders, signContactWebhook } from "@/lib/contact-webhook.server";

const html = (body = "x".repeat(2000)) =>
  new Response(`<!doctype html><html><body>${body}${"x".repeat(2000)}</body></html>`, {
    status: 200,
    headers: { "content-type": "text/html; charset=utf-8" },
  });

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

describe("edge cache validation", () => {
  it("rejects empty, short, non-HTML and error bodies for HTML pages", () => {
    expect(isValidCachedBody("html", 200, "text/html", "")).toBe(false);
    expect(isValidCachedBody("html", 200, "text/html", "<html></html>")).toBe(false);
    expect(
      isValidCachedBody(
        "html",
        200,
        "application/json",
        '{"unhandled":true,"message":"HTTPError"}',
      ),
    ).toBe(false);
    expect(isValidCachedBody("html", 500, "text/html", `<html>${"x".repeat(2000)}</html>`)).toBe(
      false,
    );
    expect(isValidCachedBody("html", 200, "text/html", `<html>${"x".repeat(2000)}</html>`)).toBe(
      true,
    );
  });

  it("validates feed bodies by kind", () => {
    expect(isValidCachedBody("rss", 200, "application/rss+xml", "<rss></rss>")).toBe(true);
    expect(isValidCachedBody("rss", 200, "text/html", "<html></html>")).toBe(false);
    expect(isValidCachedBody("sitemap", 200, "application/xml", "<urlset></urlset>")).toBe(true);
    expect(isValidCachedBody("robots", 200, "text/plain", "User-agent: *\nAllow: /")).toBe(true);
    expect(isValidCachedBody("robots", 200, "text/plain", "")).toBe(false);
  });

  it("never caches private paths or mutations; public pages ignore cookies", () => {
    for (const path of [
      "/",
      "/admin",
      "/admin/x",
      "/auth",
      "/api/documents/a.pdf",
      "/downloads/x.pdf",
      "/_serverFn/abc",
    ]) {
      expect(isPrivatePath(path)).toBe(true);
      expect(
        isCacheableRequest(
          new Request(`https://triovibe.agency${path}`),
          new URL(`https://triovibe.agency${path}`),
        ),
      ).toBe(false);
    }
    const cookieReq = new Request("https://triovibe.agency/ar", { headers: { cookie: "sb=1" } });
    expect(isCacheableRequest(cookieReq, new URL("https://triovibe.agency/ar"))).toBe(true);
    const post = new Request("https://triovibe.agency/ar", { method: "POST" });
    expect(isCacheableRequest(post, new URL("https://triovibe.agency/ar"))).toBe(false);
    expect(
      isCacheableRequest(
        new Request("https://triovibe.agency/arabic"),
        new URL("https://triovibe.agency/arabic"),
      ),
    ).toBe(false);
  });

  it("strips tracking params from the cache key", () => {
    const url = normalizedCacheUrl(
      new URL("https://triovibe.agency/ar/insights?page=2&utm_source=x&gclid=y"),
    );
    expect(url).toBe("https://triovibe.agency/ar/insights?page=2");
  });

  it("does not store an empty 200 and answers 502 no-store instead", async () => {
    const cache = fakeCache();
    const res = await withEdgeCache(
      new Request("https://triovibe.agency/ar"),
      new URL("https://triovibe.agency/ar"),
      {},
      async () => new Response("", { status: 200, headers: { "content-type": "text/html" } }),
      cache,
    );
    expect(res.status).toBe(502);
    expect(res.headers.get("cache-control")).toBe("no-store");
    expect(cache.entries.size).toBe(0);
  });

  it("deletes a poisoned empty HIT instead of serving it", async () => {
    const cache = fakeCache();
    await cache.put(
      new Request("https://triovibe.agency/ar"),
      new Response("", {
        status: 200,
        headers: { "content-type": "text/html", "x-tv-cached-at": String(Date.now()) },
      }),
    );
    const res = await withEdgeCache(
      new Request("https://triovibe.agency/ar"),
      new URL("https://triovibe.agency/ar"),
      {},
      async () => html("fresh"),
      cache,
    );
    expect(res.status).toBe(200);
    expect(await res.text()).toContain("fresh");
  });

  it("namespaces the cache by deployment version so a new release never serves old HTML", async () => {
    const cache = fakeCache();
    const url = new URL("https://triovibe.agency/ar");
    const first = await withEdgeCache(
      new Request(url),
      url,
      {},
      async () => html("old-release"),
      cache,
      "version-1",
    );
    expect(first.headers.get("x-tv-version")).toBe("version-1");
    // Same version: HIT from the stored entry, origin not consulted.
    const hit = await withEdgeCache(
      new Request(url),
      url,
      {},
      async () => html("should-not-appear"),
      cache,
      "version-1",
    );
    expect(hit.headers.get("x-tv-cache")).toBe("HIT");
    expect(await hit.text()).toContain("old-release");
    // New deployment version: the old entry is invisible, fresh HTML
    // is rendered and stored under the new namespace — no purge.
    const fresh = await withEdgeCache(
      new Request(url),
      url,
      {},
      async () => html("new-release"),
      cache,
      "version-2",
    );
    expect(fresh.headers.get("x-tv-cache")).toBe("MISS");
    expect(fresh.headers.get("x-tv-version")).toBe("version-2");
    expect(await fresh.text()).toContain("new-release");
    expect(normalizedCacheUrl(url, "version-2")).toContain("__tv_v=version-2");
  });

  it("serves stale past the old 4h SWR window and never leaks the storage cache header", async () => {
    const cache = fakeCache();
    const url = new URL("https://triovibe.agency/rss.xml");
    const good = () =>
      new Response("<rss><channel></channel></rss>", {
        status: 200,
        headers: { "content-type": "application/rss+xml" },
      });
    const first = await withEdgeCache(new Request(url), url, {}, async () => good(), cache);
    expect(first.headers.get("cache-control")).toBe(
      "public, no-cache, max-age=0, must-revalidate, stale-if-error=86400",
    );
    // Age the entry to 5h: past fresh and past the pre-2026-12-17
    // 4h SWR window, where this request used to run SSR
    // synchronously and a 1102 killed it before stale-if-error
    // could answer. Now stale is served immediately and the
    // failing origin only runs as background revalidation, which
    // must not overwrite the good entry.
    const stored = [...cache.entries.values()][0]!;
    const headers = new Headers(stored.headers);
    headers.set("x-tv-cached-at", String(Date.now() - 5 * 3_600_000));
    cache.entries.set(url.toString(), new Response(await stored.text(), { status: 200, headers }));
    let background: Promise<unknown> | undefined;
    const ctx = {
      waitUntil: (p: Promise<unknown>) => {
        background = p;
      },
    };
    const second = await withEdgeCache(
      new Request(url),
      url,
      ctx,
      async () => new Response("err", { status: 503 }),
      cache,
    );
    expect(second.status).toBe(200);
    expect(second.headers.get("x-tv-cache")).toBe("STALE");
    expect(second.headers.get("cache-control")).not.toContain("max-age=86400");
    await background;
    const kept = await cache.match(new Request(url.toString()));
    expect(await kept?.text()).toContain("<rss>");
    expect(EDGE_SWR_MS).toBe(86_400_000);
  });

  it("serves the previous deploy's copy stale when SSR fails after a release", async () => {
    const cache = fakeCache();
    const url = new URL("https://triovibe.agency/ar");
    const first = await withEdgeCache(
      new Request(url),
      url,
      {},
      async () => html("previous-release"),
      cache,
      "version-1",
    );
    expect(first.status).toBe(200);
    // New deployment namespace is empty; origin now 500s. The stable
    // stale-if-error copy must answer instead of the 500.
    const second = await withEdgeCache(
      new Request(url),
      url,
      {},
      async () => new Response("err", { status: 503 }),
      cache,
      "version-2",
    );
    expect(second.status).toBe(200);
    expect(second.headers.get("x-tv-cache")).toBe("STALE-ERROR");
    expect(await second.text()).toContain("previous-release");
    // And a thrown origin error takes the same path.
    const third = await withEdgeCache(
      new Request(url),
      url,
      {},
      async () => {
        throw new Error("1102");
      },
      cache,
      "version-2",
    );
    expect(third.status).toBe(200);
    expect(third.headers.get("x-tv-cache")).toBe("STALE-ERROR");
  });
});

describe("server content cache", () => {
  it("holds degraded values only for the short degraded TTL, not the full TTL", async () => {
    vi.useFakeTimers();
    try {
      let calls = 0;
      const load = async () => {
        calls++;
        return calls === 1 ? ([] as string[]) : ["ok"];
      };
      await cachedContent("test-degraded", load, 60_000, { cacheIf: (v) => v.length > 0 });
      // Inside the degraded window the loader is not re-run per
      // request (that fan-out stampede fed intermittent 503s)…
      const second = await cachedContent("test-degraded", load, 60_000, {
        cacheIf: (v) => v.length > 0,
      });
      expect(second).toEqual([]);
      expect(calls).toBe(1);
      // …but recovery is visible seconds later, not after the TTL.
      vi.advanceTimersByTime(10_001);
      const third = await cachedContent("test-degraded", load, 60_000, {
        cacheIf: (v) => v.length > 0,
      });
      expect(third).toEqual(["ok"]);
      expect(calls).toBe(2);
    } finally {
      vi.useRealTimers();
    }
  });

  it("serves the previous good value over a degraded reload", async () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    await cachedContent("test-degraded-stale", async () => ["good"], 1, {
      cacheIf: (v) => v.length > 0,
    });
    await new Promise((r) => setTimeout(r, 5));
    const value = await cachedContent("test-degraded-stale", async () => [] as string[], 60_000, {
      cacheIf: (v) => v.length > 0,
    });
    expect(value).toEqual(["good"]);
  });

  it("backs off a throwing loader with no stale value instead of re-running it per request", async () => {
    let calls = 0;
    const load = async (): Promise<string> => {
      calls++;
      throw new Error("db down");
    };
    await expect(cachedContent("test-failure-backoff", load, 60_000)).rejects.toThrow("db down");
    await expect(cachedContent("test-failure-backoff", load, 60_000)).rejects.toThrow("db down");
    expect(calls).toBe(1);
  });

  it("serves stale when a reload throws", async () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    await cachedContent("test-stale", async () => "v1", 1);
    await new Promise((r) => setTimeout(r, 5));
    const value = await cachedContent(
      "test-stale",
      async () => {
        throw new Error("db down");
      },
      1,
    );
    expect(value).toBe("v1");
  });

  it("never shares an in-flight promise between concurrent callers", async () => {
    let calls = 0;
    const load = async () => {
      const mine = ++calls;
      await new Promise((r) => setTimeout(r, 5));
      return mine;
    };
    const [a, b] = await Promise.all([
      cachedContent("test-no-share", load, 60_000),
      cachedContent("test-no-share", load, 60_000),
    ]);
    // Each caller ran its own loader in its own context (Workers
    // cross-request promise sharing is the P0 being removed); the
    // resolved value is then reused within the TTL.
    expect(calls).toBe(2);
    expect([a, b].sort()).toEqual([1, 2]);
    const third = await cachedContent("test-no-share", load, 60_000);
    expect(calls).toBe(2);
    expect(third).toBe(a);
  });

  it("stays bounded", async () => {
    for (let i = 0; i < MAX_ENTRIES + 20; i++) {
      await cachedContent(`test-bound-${i}`, async () => i, 60_000);
    }
    expect(cachedContentSize()).toBeLessThanOrEqual(MAX_ENTRIES);
  });
});

describe("fallback merge precedence", () => {
  it("published DB fields win, fallback fills gaps only", () => {
    const merged = fillGaps(
      { title_en: "DB title", excerpt_en: "", seo_title_en: null as string | null },
      { title_en: "Old code title", excerpt_en: "Code excerpt", seo_title_en: "Code SEO" },
      ["title_en", "excerpt_en", "seo_title_en"],
    );
    expect(merged).toEqual({
      title_en: "DB title",
      excerpt_en: "Code excerpt",
      seo_title_en: "Code SEO",
    });
  });

  it("real DB body wins over code body; stand-in body is filled", () => {
    const real = "y".repeat(600);
    expect(preferDbBody(real, "code")).toBe(real);
    expect(preferDbBody("short", "z".repeat(600))).toBe("z".repeat(600));
  });
});

describe("audit metadata redaction", () => {
  it("keeps changed keys and safe identifiers, drops bodies/PII", () => {
    const metadata = auditMetadata({
      slug: "seo",
      status: "published",
      body_en: "secret body",
      email: "a@b.c",
    });
    expect(metadata["slug"]).toBe("seo");
    expect(metadata["changed_keys"]).toContain("body_en");
    expect(JSON.stringify(metadata)).not.toContain("secret body");
    expect(JSON.stringify(metadata)).not.toContain("a@b.c");
  });
});

describe("private document signing", () => {
  it("rejects traversal and malformed signatures", async () => {
    expect(isSafeDocumentPath("content-plan/a.pdf")).toBe(true);
    expect(isSafeDocumentPath("../secret.pdf")).toBe(false);
    expect(isSafeDocumentPath("/etc/passwd")).toBe(false);
    process.env["DOCUMENT_SIGNING_SECRET"] = "test-secret";
    expect(await verifyDocumentSignature("../a.pdf", "9999999999", "a".repeat(64))).toBe(false);
    expect(await verifyDocumentSignature("a.pdf", "not-a-date", "a".repeat(64))).toBe(false);
    expect(
      await verifyDocumentSignature(
        "a.pdf",
        String(Math.floor(Date.now() / 1000) + 30 * 24 * 3600),
        "a".repeat(64),
      ),
    ).toBe(false);
    delete process.env["DOCUMENT_SIGNING_SECRET"];
  });
});

describe("seo helpers", () => {
  it("article og image has no cache-fragmenting query", () => {
    expect(articleOgImage({ siteUrl: "https://triovibe.agency", title: "Hello", lang: "en" })).toBe(
      "https://triovibe.agency/og-default.jpg?v=3",
    );
  });

  it("rejects http/data og images", () => {
    const head = pageHead({
      lang: "en",
      siteUrl: "https://triovibe.agency",
      path: "/en",
      title: "T",
      description: "D",
      image: "http://evil.example/x.png",
    });
    const og = head.meta.find((m) => "property" in m && m.property === "og:image") as {
      content: string;
    };
    expect(og.content).toBe("https://triovibe.agency/og-default.jpg?v=3");
  });
});

describe("migration and env hygiene", () => {
  it("contact security migration is idempotent-shaped and revokes anon insert", () => {
    const sql = readFileSync(
      "supabase/migrations/202612160001_contact_security_admin_grants.sql",
      "utf8",
    );
    expect(sql).toContain("revoke insert on public.contact_submissions from anon, authenticated");
    expect(sql).toContain("add column if not exists consent_at");
    expect(sql).toContain("create unique index if not exists");
    expect(sql).not.toMatch(/drop table|delete from|truncate/i);
  });

  it("admin binding migration binds confirmed accounts and drops user_metadata", () => {
    const sql = readFileSync("supabase/migrations/202612160003_admin_bind_user_id.sql", "utf8");
    expect(sql).toContain("email_confirmed_at is not null");
    expect(sql).toContain("set user_id = u.id");
    expect(sql).not.toContain("-> 'user_metadata'");
    expect(sql).not.toMatch(/drop table|delete from|truncate/i);
  });

  it("grants migration limits site_settings to the public keys", () => {
    const sql = readFileSync("supabase/migrations/202612160004_grants_site_settings.sql", "utf8");
    expect(sql).toContain("key in ('brand', 'contact', 'seo', 'analytics')");
    expect(sql).toContain("revoke insert, update, delete, truncate, references, trigger");
    expect(sql).toContain(
      "revoke all on public.contact_rate_limits from public, anon, authenticated",
    );
    expect(sql).not.toMatch(/drop table|delete from|truncate table/i);
  });

  it("contact webhook is HMAC-signed when a secret is configured", () => {
    const payload = JSON.stringify({ event: "new_brief" });
    const signed = contactWebhookHeaders(payload, "test-secret", "evt-1", 1_700_000_000_000);
    expect(signed["x-triovibe-timestamp"]).toBe("1700000000");
    expect(signed["x-triovibe-signature"]).toBe(
      signContactWebhook(payload, "test-secret", "1700000000"),
    );
    expect(signed["x-triovibe-signature"]).toMatch(/^sha256=[0-9a-f]{64}$/);
    expect(signed["x-triovibe-event-id"]).toBe("evt-1");
    // No secret available: unsigned, but still delivered.
    const unsigned = contactWebhookHeaders(payload, undefined, null);
    expect(unsigned["x-triovibe-signature"]).toBeUndefined();
  });

  it(".env.example names every server variable the code reads", () => {
    const example = readFileSync(".env.example", "utf8");
    for (const name of [
      "SUPABASE_URL",
      "SUPABASE_SERVICE_ROLE_KEY",
      "SITE_URL",
      "TURNSTILE_SECRET_KEY",
      "DOCUMENT_SIGNING_SECRET",
      "MEDIA_BASE_URL",
      "CONTACT_NOTIFICATION_WEBHOOK",
      "CONTACT_NOTIFICATION_WEBHOOK_SECRET",
    ]) {
      expect(example).toContain(`${name}=`);
    }
    expect(readFileSync(".gitignore", "utf8")).toContain(".env");
  });
});
