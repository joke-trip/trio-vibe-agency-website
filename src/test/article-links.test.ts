import { describe, expect, it } from "vitest";
import {
  articleLinks,
  fallbackArticles,
  fallbackArticlesForSector,
  fallbackArticlesForService,
  fallbackSectors,
  fallbackServices,
  linkableArticles,
  UNPUBLISHED_FALLBACK_SLUGS,
} from "@/lib/fallback-content";

const slugs = fallbackArticles.map((a) => a.slug_en);
const catOf = new Map(fallbackArticles.map((a) => [a.slug_en, a.category_id]));

describe("article internal linking", () => {
  it("links every article to two valid, distinct related articles", () => {
    expect(slugs).toHaveLength(59);
    for (const slug of slugs) {
      const link = articleLinks[slug];
      expect(link, slug).toBeTruthy();
      expect(link!.related).toHaveLength(2);
      expect(new Set(link!.related).size).toBe(2);
      for (const related of link!.related) {
        expect(slugs).toContain(related);
        expect(related).not.toBe(slug);
      }
    }
  });

  it("leaves no article orphaned and does not concentrate inbound links", () => {
    const inbound = new Map(slugs.map((s) => [s, 0]));
    // Only published articles render related lists; the unpublished
    // seeds' hand-picked entries never reach a page.
    for (const slug of slugs) {
      if (UNPUBLISHED_FALLBACK_SLUGS.has(slug)) continue;
      for (const related of articleLinks[slug]!.related)
        inbound.set(related, (inbound.get(related) ?? 0) + 1);
    }
    // Was 25/59 with no inbound related link (first-two-in-category).
    // The six unpublished seeds intentionally have no inbound links:
    // linking to them was the 12 broken article URLs (6 slugs x 2).
    expect(slugs.filter((s) => !inbound.get(s)).sort()).toEqual(
      [...UNPUBLISHED_FALLBACK_SLUGS].sort(),
    );
    expect(Math.max(...inbound.values())).toBeLessThanOrEqual(3);
  });

  it("keeps related links topical: most share the article's category", () => {
    let sameCategory = 0;
    let total = 0;
    for (const slug of slugs)
      for (const related of articleLinks[slug]!.related) {
        total += 1;
        if (catOf.get(related) === catOf.get(slug)) sameCategory += 1;
      }
    expect(sameCategory / total).toBeGreaterThan(0.6);
    // Spot checks on shared subject matter, not catalogue position.
    expect(articleLinks["website-speed-business-decision"]!.related).toContain(
      "website-that-sells",
    );
    expect(articleLinks["menu-pricing-cost-and-feeling"]!.related).toContain(
      "new-restaurant-decide-before-decor",
    );
    expect(articleLinks["b2b-marketing-target-accounts"]!.related).toContain(
      "b2b-buying-committee",
    );
  });

  it("spreads service destinations across the catalogue, all valid", () => {
    const destinations = new Set(Object.values(articleLinks).map((l) => l.service));
    // Was a handful of role-mapped services for every transferred article.
    expect(destinations.size).toBeGreaterThan(15);
    for (const slug of destinations)
      expect(
        fallbackServices.some((s) => s.slug === slug),
        slug,
      ).toBe(true);
    expect(articleLinks["packaging-decisions-before-design"]!.service).toBe("packaging-design");
    expect(articleLinks["local-seo-google-business-profile"]!.service).toBe("local-seo");
    expect(articleLinks["website-speed-business-decision"]!.service).toBe("technical-seo");
    expect(articleLinks["selling-on-facebook-whatsapp-ceiling"]!.service).toBe(
      "whatsapp-marketing",
    );
    expect(articleLinks["before-talking-to-an-investor"]!.service).toBe("pitch-deck-design");
  });

  it("does not rotate markets by catalogue position", () => {
    const markets = Object.values(articleLinks).map((l) => l.market);
    expect(new Set(markets)).toEqual(new Set(["egypt", "saudi-arabia", "uae"]));
    // Transferred articles name no market, so they take the home
    // market instead of an index-based rotation.
    const transferred = slugs.slice(11);
    for (const slug of transferred) expect(articleLinks[slug]!.market).toBe("egypt");
  });

  it("only assigns a sector the article itself names, and valid sectors", () => {
    for (const link of Object.values(articleLinks))
      expect(fallbackSectors.some((s) => s.slug === link.sector)).toBe(true);
    expect(articleLinks["social-media-for-clinics"]!.sector).toBe("medical-clinics");
    expect(articleLinks["construction-marketing"]!.sector).toBe("construction");
    expect(articleLinks["website-store-or-app"]!.sector).toBe("products-ecommerce");
  });

  it("service and sector pages get their own articles, not the first two", () => {
    const seo = fallbackArticlesForService("seo").map((a) => a.slug_en);
    expect(seo).toContain("seo-ai-search-people-first");
    const pricing = fallbackArticlesForService("pricing-strategy").map((a) => a.slug_en);
    expect(pricing).not.toEqual(seo);
    expect(pricing.some((s) => s.includes("pricing") || s.includes("price"))).toBe(true);
    // social-media-for-clinics / construction-marketing are
    // unpublished seeds: sector pages must not link to their 404s.
    expect(fallbackArticlesForSector("medical-clinics").map((a) => a.slug_en)).toEqual([
      "clinic-lead-cost-method",
    ]);
    expect(fallbackArticlesForSector("construction").map((a) => a.slug_en)).toEqual([]);
  });
});

describe("unpublished fallback articles are never linked", () => {
  it("excludes them from the link graph and every related list", () => {
    for (const slug of UNPUBLISHED_FALLBACK_SLUGS) {
      expect(linkableArticles.some((a) => a.slug === slug)).toBe(false);
      for (const link of Object.values(articleLinks))
        expect(link.related).not.toContain(slug);
      for (const service of fallbackServices)
        expect(
          fallbackArticlesForService(service.slug).map((a) => a.slug_en),
        ).not.toContain(slug);
      for (const sector of fallbackSectors)
        expect(
          fallbackArticlesForSector(sector.slug).map((a) => a.slug_en),
        ).not.toContain(slug);
    }
  });
});
