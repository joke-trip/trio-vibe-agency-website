import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { pageHead } from "@/components/seo/meta";
import { EDGE_FRESH_MS, EDGE_SWR_MS } from "@/lib/edge-cache";
import { CONTENT_TTL_MS } from "@/lib/server-cache";
import { SUPABASE_FETCH_TIMEOUT_MS } from "@/lib/fetch-timeout";

// Backend/perf/SEO round 2026-12-16 (comprehensive review 15:43):
// origin MISS latency, manifest, case schema, stale lastmod,
// duplicated OG, silent admin cap, CSP remainder.
const read = (path: string) => readFileSync(path, "utf8");
const ogImage = (path: string) =>
  pageHead({
    lang: "en",
    siteUrl: "https://triovibe.agency",
    path,
    title: "T — Trio Vibe",
    description: "D.",
  }).meta.find((m) => "property" in m && m.property === "og:image");

describe("origin latency caps and caches", () => {
  it("caps each Supabase fetch at 2.5s and keeps longer caches", () => {
    expect(SUPABASE_FETCH_TIMEOUT_MS).toBe(2_500);
    expect(CONTENT_TTL_MS).toBe(1_800_000);
    expect(EDGE_FRESH_MS).toBe(1_800_000);
    // SWR extended 4h -> 24h on 2026-12-17 (markets 1102 round):
    // stale-if-error cannot answer when a 1102 kills the invocation
    // during synchronous SSR, so stale+background-revalidate now
    // covers the whole storage lifetime. See lib/edge-cache.ts.
    expect(EDGE_SWR_MS).toBe(86_400_000);
  });
  it("starts the fallback guard in parallel with the first batch", () => {
    for (const file of [
      "src/lib/home.functions.ts",
      "src/lib/seo.functions.ts",
      "src/lib/insights.functions.ts",
      "src/routes/sitemap[.]xml.ts",
      "src/routes/rss[.]xml.ts",
    ]) {
      expect(read(file), file).toContain("guardPromise");
    }
  });
});

describe("manifest", () => {
  it("exists, is linked, and /manifest.json redirects to it", () => {
    expect(read("src/routes/manifest[.]webmanifest.ts")).toContain("/manifest.webmanifest");
    expect(read("src/routes/__root.tsx")).toContain(
      '{ rel: "manifest", href: "/manifest.webmanifest" }',
    );
    expect(read("src/server.ts")).toContain('url.pathname === "/manifest.json"');
    expect(read("src/server.ts")).toContain("manifest-src 'self'");
  });
});

describe("SEO schema, lastmod, OG", () => {
  it("case pages use CreativeWork, not Article", () => {
    const route = read("src/routes/$lang.work.case.$slug.tsx");
    expect(route).toContain('"@type": "CreativeWork"');
    expect(route).not.toContain('"@type": "Article"');
  });
  it("sitemap lastmod floors at the code-content date", () => {
    const sitemap = read("src/routes/sitemap[.]xml.ts");
    expect(sitemap.match(/CODE_CONTENT_UPDATED_AT/g)?.length).toBeGreaterThanOrEqual(10);
  });
  it("generic pages get distinct OG images; home keeps the default", () => {
    const images = [
      "/en/about",
      "/en/contact",
      "/en/pricing",
      "/en/privacy",
      "/en/terms",
      "/en/services",
      "/en/work",
      "/en/markets/egypt",
      "/en/markets/saudi-arabia",
      "/en/markets/uae",
    ].map((path) => ogImage(path));
    const contents = images.map((m) => (m && "content" in m ? m.content : ""));
    expect(new Set(contents).size).toBe(contents.length);
    expect(contents.every((c) => c.includes("media.triovibe.agency"))).toBe(true);
    const home = ogImage("/en");
    expect(home && "content" in home ? home.content : "").toContain("/og-default.jpg");
  });
});

describe("admin cap and CI", () => {
  it("admin fetch reports truncation instead of silently capping at 250", () => {
    const admin = read("src/admin/admin.functions.ts");
    expect(admin).toContain("ADMIN_ROW_LIMIT + 1");
    expect(admin).toContain("truncated");
    expect(read("src/admin/table-editor.tsx")).toContain("Showing the first");
  });
  it("CI gates include typecheck, lint, test and build", () => {
    const ci = read(".github/workflows/ci.yml");
    for (const gate of ["npm run typecheck", "npm run lint", "npm test", "npm run build"]) {
      expect(ci).toContain(gate);
    }
  });
});
