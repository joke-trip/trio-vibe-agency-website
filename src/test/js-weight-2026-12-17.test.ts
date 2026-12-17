import { describe, expect, it } from "vitest";
import { articleBrandCover } from "@/lib/article-brand-cover";
import { fallbackArticles } from "@/lib/fallback-content";
import {
  BRAND_DERIVATIVES_PUBLISHED,
  BRAND_DERIVATIVE_WIDTHS,
  BRAND_IMAGE_DIMS,
  brandSrcSet,
} from "@/components/ui/brand-image-dims";
import {
  validateHomeInput,
  validateInsightsListInput,
  validateLangInput,
  validateSectorInput,
  validateSeoPathInput,
} from "@/lib/input-validators";

describe("article brand covers stay out of the entry chunk", () => {
  it("covers every fallback article slug with the generated pattern", () => {
    for (const article of fallbackArticles) {
      expect(articleBrandCover[article.slug_en]).toBe(
        `https://media.triovibe.agency/site/v2/articles/generated/${article.slug_en}.webp`,
      );
    }
    expect(Object.keys(articleBrandCover)).toHaveLength(fallbackArticles.length);
  });

  it("leaves unknown slugs undefined so callers use the media cover", () => {
    expect(articleBrandCover["not-a-real-article"]).toBeUndefined();
  });
});

describe("brand derivatives", () => {
  it("lists only widths below the original for known assets", () => {
    for (const [src, widths] of Object.entries(BRAND_DERIVATIVE_WIDTHS)) {
      const dims = BRAND_IMAGE_DIMS[src];
      expect(dims, src).toBeDefined();
      for (const width of widths) expect(width).toBeLessThan(dims!.width);
    }
  });

  it("emits srcSet for the derivatives verified live on R2", () => {
    // All 55 files in ~/workspace/trio-vibe-brand-derivatives/
    // manifest.json were verified 2026-12-17: HTTP 200, image/webp,
    // exact byte size and RIFF/WEBP magic bytes.
    expect(BRAND_DERIVATIVES_PUBLISHED).toBe(true);
    expect(brandSrcSet("https://media.triovibe.agency/site/v2/brand/detective-hero.webp")).toBe(
      "https://media.triovibe.agency/site/v2/brand/detective-hero-240.webp 240w, " +
        "https://media.triovibe.agency/site/v2/brand/detective-hero-480.webp 480w, " +
        "https://media.triovibe.agency/site/v2/brand/detective-hero.webp 533w",
    );
    // Assets with no smaller derivative keep serving src only.
    expect(
      brandSrcSet("https://media.triovibe.agency/site/v2/brand/detective-presenting.webp"),
    ).toBeUndefined();
  });
});

describe("public input validators (zod replacements)", () => {
  it("accepts valid input, applies defaults, strips unknown keys", () => {
    expect(validateLangInput({ lang: "ar", extra: 1 })).toEqual({ lang: "ar" });
    expect(validateHomeInput({ lang: "en" })).toEqual({ lang: "en", scope: undefined });
    expect(validateHomeInput({ lang: "en", scope: "home" })).toEqual({
      lang: "en",
      scope: "home",
    });
    expect(validateInsightsListInput({ lang: "ar" })).toEqual({
      lang: "ar",
      query: "",
      category: "",
      page: 1,
    });
    expect(validateSectorInput({ lang: "en", slug: "beauty-aesthetics" })).toEqual({
      lang: "en",
      slug: "beauty-aesthetics",
      page: 1,
    });
    expect(validateSeoPathInput({ path: "/ar" })).toEqual({ path: "/ar" });
  });

  it("rejects invalid input", () => {
    expect(() => validateLangInput({ lang: "fr" })).toThrow();
    expect(() => validateLangInput(null)).toThrow();
    expect(() => validateHomeInput({ lang: "en", scope: "everything" })).toThrow();
    expect(() => validateInsightsListInput({ lang: "ar", page: 0 })).toThrow();
    expect(() => validateInsightsListInput({ lang: "ar", page: 1.5 })).toThrow();
    expect(() => validateInsightsListInput({ lang: "ar", query: "x".repeat(101) })).toThrow();
    expect(() => validateSectorInput({ lang: "en", slug: "Bad Slug" })).toThrow();
    expect(() => validateSeoPathInput({ path: "x".repeat(501) })).toThrow();
  });
});
