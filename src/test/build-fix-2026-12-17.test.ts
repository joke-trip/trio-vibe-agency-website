import { describe, expect, it } from "vitest";
import { languageRedirect, SHORT_REDIRECTS } from "@/lib/short-redirects";
import { localSrcSet } from "@/lib/responsive-image";
import { parseInternalHref } from "@/components/ui/internal-href";

// Behaviour tests for the build/hydration/perf/P3 round (2026-12-17
// comprehensive review): redirect targets the server answers with
// 301, and the srcSet guard that keeps brand images off variants
// that do not exist on R2.
describe("languageRedirect (server answers these with 301)", () => {
  it("prefixes deep section links with the English canonical, preserving depth", () => {
    expect(languageRedirect("/services/logo-design")).toBe("/en/services/logo-design");
    expect(languageRedirect("/work/case/mcc")).toBe("/en/work/case/mcc");
    expect(languageRedirect("/insights/category/tips")).toBe("/en/insights/category/tips");
  });

  it("lands the markets index on the primary market in the same language", () => {
    expect(languageRedirect("/markets")).toBe("/en/markets/egypt");
    expect(languageRedirect("/ar/markets")).toBe("/ar/markets/egypt");
    expect(languageRedirect("/en/markets")).toBe("/en/markets/egypt");
  });

  it("ignores already-localised and unknown paths", () => {
    expect(languageRedirect("/ar/work")).toBeNull();
    expect(languageRedirect("/en")).toBeNull();
    expect(languageRedirect("/admin")).toBeNull();
    expect(languageRedirect("/")).toBeNull();
  });

  it("every short redirect target is a localised canonical path", () => {
    for (const [from, to] of Object.entries(SHORT_REDIRECTS)) {
      expect(from.startsWith("/")).toBe(true);
      expect(/^\/(ar|en)\//.test(to)).toBe(true);
      expect(to.endsWith("/")).toBe(false);
    }
  });
});

describe("localSrcSet brand guard", () => {
  it("does not invent -480/-960 variants for brand props (they 404 on R2)", () => {
    expect(
      localSrcSet("https://media.triovibe.agency/site/v2/brand/detective-notes.webp"),
    ).toBeUndefined();
  });

  it("still builds the two-step srcSet for case-study and article covers", () => {
    expect(
      localSrcSet("https://media.triovibe.agency/site/v2/case-studies/mcc/mcc-card.webp"),
    ).toBe(
      "https://media.triovibe.agency/site/v2/case-studies/mcc/mcc-card-480.webp 480w, https://media.triovibe.agency/site/v2/case-studies/mcc/mcc-card.webp 960w",
    );
  });
});

describe("parseInternalHref", () => {
  it("keeps hash and numeric page search for client-side navigation", () => {
    expect(parseInternalHref("/ar/insights?page=2#top")).toEqual({
      to: "/$lang/insights",
      params: { lang: "ar" },
      search: { page: 2 },
      hash: "top",
    });
  });

  it("leaves file-like and unlocalised hrefs to native anchors", () => {
    expect(parseInternalHref("/ar/downloads/price-list.pdf")).toBeNull();
    expect(parseInternalHref("/work")).toBeNull();
    expect(parseInternalHref("https://example.com/ar/work")).toBeNull();
  });
});
