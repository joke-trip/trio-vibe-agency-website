import { readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";
import {
  isCacheableRequest,
  normalizedCacheUrl,
  publicVary,
  withEdgeCache,
} from "@/lib/edge-cache";
import { adminMatch } from "@/admin/admin-access";
import {
  imageMagicOk,
  MEDIA_DERIVATIVE_MAX_BYTES,
  MEDIA_UPLOAD_TOTAL_MAX_BYTES,
} from "@/admin/admin.functions";
import { loadPublicSettings } from "@/lib/public-client.server";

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
const htmlOrigin = async () =>
  new Response(HTML, {
    status: 200,
    headers: {
      "content-type": "text/html; charset=utf-8",
      vary: "Cookie, Authorization, Accept-Encoding",
    },
  });

describe("backend fix 2026-12-17: edge cache sharing", () => {
  it("cookie/authorization visitors share the public entry; Vary drops both", async () => {
    const cache = fakeCache();
    let renders = 0;
    const origin = async () => {
      renders++;
      return htmlOrigin();
    };
    const first = new Request("https://triovibe.agency/ar?utm_source=meta&gclid=abc", {
      headers: { cookie: "_ga=1" },
    });
    const res1 = await withEdgeCache(first, new URL(first.url), {}, origin, cache, "v1");
    expect(res1.headers.get("x-tv-cache")).toBe("MISS");
    expect(res1.headers.get("vary")).toBe("Accept-Encoding");
    const second = new Request("https://triovibe.agency/ar", {
      headers: { authorization: "Bearer x", cookie: "sb=1" },
    });
    const res2 = await withEdgeCache(second, new URL(second.url), {}, origin, cache, "v1");
    expect(res2.headers.get("x-tv-cache")).toBe("HIT");
    expect(res2.headers.get("vary")).toBe("Accept-Encoding");
    expect(renders).toBe(1);
  });

  it("never caches admin/auth/api/root or contact prefill; bare contact caches", () => {
    for (const path of [
      "/admin",
      "/auth",
      "/api/documents/x",
      "/",
      "/_serverFn/x",
      "/downloads/x.pdf",
    ]) {
      const req = new Request(`https://triovibe.agency${path}`);
      expect(isCacheableRequest(req, new URL(req.url)), path).toBe(false);
    }
    const prefill = new Request(
      "https://triovibe.agency/ar/contact?intent=diagnostic&summary=secret",
    );
    expect(isCacheableRequest(prefill, new URL(prefill.url))).toBe(false);
    const bare = new Request("https://triovibe.agency/ar/contact?utm_source=meta");
    expect(isCacheableRequest(bare, new URL(bare.url))).toBe(true);
    const post = new Request("https://triovibe.agency/ar", { method: "POST" });
    expect(isCacheableRequest(post, new URL(post.url))).toBe(false);
  });

  it("cache key keeps only SSR-significant params", () => {
    const key = normalizedCacheUrl(
      new URL("https://triovibe.agency/ar/insights?utm_source=x&page=2&bogus=1&q=seo"),
      "v1",
    );
    expect(key).toContain("page=2");
    expect(key).toContain("q=seo");
    expect(key).not.toContain("utm_source");
    expect(key).not.toContain("bogus");
    expect(
      normalizedCacheUrl(new URL("https://triovibe.agency/rss.xml?lang=ar&utm_source=x")),
    ).toContain("lang=ar");
  });

  it("a Set-Cookie public response is served private and never stored", async () => {
    const cache = fakeCache();
    const origin = async () =>
      new Response(HTML, {
        status: 200,
        headers: { "content-type": "text/html", "set-cookie": "session=1; Path=/" },
      });
    const req = new Request("https://triovibe.agency/en");
    const res = await withEdgeCache(req, new URL(req.url), {}, origin, cache, "v1");
    expect(res.headers.get("cache-control")).toBe("private, no-store");
    expect(cache.store.size).toBe(0);
  });

  it("trailing slash on a public document is a permanent 301, query preserved, no SSR", async () => {
    let renders = 0;
    const origin = async () => {
      renders++;
      return htmlOrigin();
    };
    const req = new Request("https://triovibe.agency/ar/services/?utm_source=x");
    const res = await withEdgeCache(req, new URL(req.url), {}, origin, fakeCache(), "v1");
    expect(res.status).toBe(301);
    expect(res.headers.get("location")).toBe("/ar/services?utm_source=x");
    expect(renders).toBe(0);
    const root = new Request("https://triovibe.agency/");
    const rootRes = await withEdgeCache(root, new URL(root.url), {}, origin, fakeCache(), "v1");
    expect(rootRes.status).toBe(200);
  });

  it("publicVary keeps other dimensions, drops cookie/authorization", () => {
    const headers = new Headers({ vary: "Accept-Language, Cookie, Authorization" });
    publicVary(headers);
    expect(headers.get("vary")).toBe("Accept-Language, Accept-Encoding");
  });
});

describe("backend fix 2026-12-17: admin hardening", () => {
  it("verified-email bind happens only at aal2", () => {
    const base = { email: "owner@example.com", email_verified: true };
    expect(adminMatch({ ...base, aal: "aal1" }, false)).toEqual({
      kind: "verified_email",
      bindUserId: false,
    });
    expect(adminMatch(base, false)).toEqual({ kind: "verified_email", bindUserId: false });
    expect(adminMatch({ ...base, aal: "aal2" }, false)).toEqual({
      kind: "verified_email",
      bindUserId: true,
    });
  });

  it("derivative magic bytes: webp/avif brands checked, disguised files rejected", () => {
    const bytes = (text: string, prefix: number[] = []) =>
      new Uint8Array([...prefix, ...[...text].map((c) => c.charCodeAt(0))]);
    expect(imageMagicOk("image/webp", bytes("RIFFxxxxWEBP"))).toBe(true);
    expect(imageMagicOk("image/webp", bytes("RIFFxxxxWAVE"))).toBe(false);
    expect(imageMagicOk("image/avif", bytes("ftypavif", [0, 0, 0, 24]))).toBe(true);
    expect(imageMagicOk("image/avif", bytes("ftypisom", [0, 0, 0, 24]))).toBe(false);
    expect(imageMagicOk("image/png", new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0, 0]))).toBe(true);
    expect(imageMagicOk("image/jpeg", new Uint8Array([0xff, 0xd8, 0xff, 0xe0]))).toBe(true);
    expect(imageMagicOk("image/webp", bytes("<script>alert(1)"))).toBe(false);
    expect(MEDIA_DERIVATIVE_MAX_BYTES).toBeLessThan(MEDIA_UPLOAD_TOTAL_MAX_BYTES);
  });

  it("migration encodes pricing columns, redirect seed and invoker RPCs", () => {
    const sql = readFileSync(
      "supabase/migrations/202612170001_backend_atomicity_pricing_redirects.sql",
      "utf8",
    );
    for (const column of [
      "deliverables_en",
      "deliverables_ar",
      "excluded_en",
      "excluded_ar",
      "duration_en",
      "duration_ar",
    ]) {
      expect(sql).toContain(`add column if not exists ${column}`);
    }
    expect(sql).toContain("on conflict (old_path) do nothing");
    expect(sql).toContain("create or replace function public.admin_save_article_relations");
    // Four-parameter signature: article + services + sectors + related.
    // A three-parameter reading (p_related_ids/p_tag_ids) does not match
    // this migration or the Admin caller; there are no article tags.
    for (const param of [
      "p_article_id uuid",
      "p_service_ids uuid[]",
      "p_sector_ids uuid[]",
      "p_related_ids uuid[]",
    ]) {
      expect(sql).toContain(param);
    }
    expect(sql).toContain(
      "grant execute on function public.admin_save_article_relations(uuid, uuid[], uuid[], uuid[]) to authenticated",
    );
    const admin = readFileSync("src/admin/admin.functions.ts", "utf8");
    for (const arg of ["p_article_id:", "p_service_ids:", "p_sector_ids:", "p_related_ids:"]) {
      expect(admin).toContain(arg);
    }
    expect(admin).not.toContain("p_tag_ids");
    expect(sql).toContain("create or replace function public.admin_reorder_rows");
    expect(sql).not.toContain("security definer");
    expect(sql).toContain(
      "revoke execute on function public.admin_reorder_rows(text, uuid[]) from public, anon",
    );
    const readme = readFileSync("supabase/migrations/README.md", "utf8");
    expect(readme).toContain("202612160005");
    expect(readme).toContain("202612170001");
  });

  it("public-min headers match public headers (CSP + auth noindex)", () => {
    const pub = readFileSync("public/_headers", "utf8");
    const min = readFileSync("public-min/_headers", "utf8");
    expect(min).toBe(pub);
    expect(pub).toContain("Content-Security-Policy:");
    expect(pub).toContain("/auth\n  X-Robots-Tag: noindex, nofollow");
  });
});

describe("backend fix 2026-12-17: shared settings read", () => {
  it("loadPublicSettings queries once per TTL window", async () => {
    process.env["SUPABASE_URL"] = "https://example.supabase.co";
    process.env["SUPABASE_PUBLISHABLE_KEY"] = "sb_publishable_test";
    const fetchMock = vi.fn(
      async () =>
        new Response(JSON.stringify([{ key: "brand", value: { name_en: "Trio Vibe" } }]), {
          status: 200,
          headers: { "content-type": "application/json" },
        }),
    );
    vi.stubGlobal("fetch", fetchMock);
    try {
      const [a, b] = await Promise.all([loadPublicSettings(), loadPublicSettings()]);
      const c = await loadPublicSettings();
      expect(a).toEqual(b);
      expect(c[0]?.key).toBe("brand");
      // Concurrent cold calls may each run their own loader (Workers
      // promise rule); the resolved value is then shared.
      expect(fetchMock.mock.calls.length).toBeLessThanOrEqual(2);
      const before = fetchMock.mock.calls.length;
      await loadPublicSettings();
      expect(fetchMock.mock.calls.length).toBe(before);
    } finally {
      vi.unstubAllGlobals();
    }
  });
});
