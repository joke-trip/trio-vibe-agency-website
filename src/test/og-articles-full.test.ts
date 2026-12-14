import { describe, expect, it } from "vitest";
import { ogArticleSeeds } from "@/lib/og-articles";
import { ogArticleBodies } from "@/lib/og-article-bodies.server";

describe("full OG articles", () => {
  it("has a full Arabic and English body for every transferred article", () => {
    expect(ogArticleSeeds).toHaveLength(48);
    for (const seed of ogArticleSeeds) {
      const body = ogArticleBodies[seed.slug];
      expect(body, seed.slug).toBeTruthy();
      expect(body!.en.split(/\s+/).length).toBeGreaterThan(1500);
      expect(body!.ar.split(/\s+/).length).toBeGreaterThan(1200);
      expect(body!.en).not.toMatch(/\bOG\b|ogagencye/);
      expect(body!.ar).not.toMatch(/\bOG\b|ogagencye/);
      expect(body!.en).toContain("](/en/services/");
      expect(body!.ar).toContain("](/ar/services/");
      expect(body!.en).toContain("](/en/contact?intent=diagnostic)");
    }
  });
  it("gives every article a unique cover", () => {
    expect(new Set(ogArticleSeeds.map((a) => a.brandCover)).size).toBe(48);
  });
});
