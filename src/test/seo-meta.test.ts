import { describe, expect, it } from "vitest";
import {
  articleOgImage,
  fitTitle,
  marketTitle,
  pageHead,
  pickOgImage,
} from "@/components/seo/meta";
import { fitMetaDescription, trimMetaDescription } from "@/lib/seo-text";

// SEO round 2026-12-16: no ellipsis-truncated descriptions, titles
// fitted to 60 chars without dropping meaning/owner numbers, and
// page-specific OG images instead of the generic default.
describe("meta description fitting", () => {
  it("composes a 150-160 char snippet with no ellipsis from short copy", () => {
    const description = fitMetaDescription(
      "Brand identity systems for clinics.",
      "en",
      "We define the logo, colours, type and photography rules, then apply them across signage, packaging, social posts and the booking journey so patients recognise the clinic before they read its name.",
    );
    expect(description.length).toBeGreaterThanOrEqual(140);
    expect(description.length).toBeLessThanOrEqual(160);
    expect(description).not.toContain("…");
    expect(description).toMatch(/[.!؟]$/);
  });

  it("trims a long Arabic description on a word boundary, closed cleanly", () => {
    const description = fitMetaDescription(
      "بنبني هوية العيادة من الشعار والألوان والخطوط وأسلوب التصوير، ونطبقها على اللافتات والمطبوعات ومنشورات السوشيال ميديا ورحلة الحجز كاملة، عشان المريض يتعرف على العيادة ويثق فيها قبل ما يقرأ اسمها أو يقارنها بمنافس قريب منه في نفس المنطقة.",
      "ar",
    );
    expect(description.length).toBeLessThanOrEqual(160);
    expect(description).not.toContain("…");
    expect(description).toMatch(/[.!؟]$/);
  });

  it("keeps a number-bearing sentence instead of trimming it away", () => {
    const description = fitMetaDescription(
      "A complete identity and content system for a growing clinic group, built around trust, clear services and a booking path that works on a phone in a few steps for every patient. The programme produced 121 campaigns across three markets.",
      "en",
    );
    expect(description).toContain("121 campaigns");
    expect(description.length).toBeLessThanOrEqual(160);
    expect(description).not.toContain("…");
  });

  it("trimMetaDescription never ships an ellipsis", () => {
    const trimmed = trimMetaDescription(
      "Book a marketing diagnostic or start a branding, content or media-buying project in Egypt, Saudi Arabia or the UAE. Tell us your goal and market; we reply within one business day with the first step.",
    );
    expect(trimmed.length).toBeLessThanOrEqual(160);
    expect(trimmed).not.toContain("…");
    expect(trimmed).toMatch(/[.!؟]$/);
  });
});

describe("title fitting", () => {
  it("fits the home, pricing and services titles to 60 chars", () => {
    for (const title of [
      "Marketing & Design Agency in Egypt, Saudi Arabia & the UAE — Trio Vibe",
      "Marketing Agency Pricing in Egypt, Saudi Arabia & UAE — Trio Vibe",
      "Marketing, Branding, Content & Website Services in Egypt, Saudi Arabia & the UAE — Trio Vibe",
      "خدمات التسويق والعلامة والمحتوى والمواقع في مصر والسعودية والإمارات — Trio Vibe",
      "About Trio Vibe — Creative & Growth Agency in Egypt, Saudi Arabia & UAE",
    ]) {
      const fitted = fitTitle(title);
      expect(fitted.length, title).toBeLessThanOrEqual(60);
      expect(fitted).not.toContain("…");
      expect(fitted).not.toMatch(/[,،]$/);
    }
  });

  it("keeps the full market list when compaction makes it fit", () => {
    expect(fitTitle("Marketing & Design Agency in Egypt, Saudi Arabia & the UAE — Trio Vibe")).toBe(
      "Marketing & Design Agency in Egypt, Saudi & UAE — Trio Vibe",
    );
  });

  it("does not imply a shorter market list than the page serves", () => {
    const fitted = fitTitle(
      "خدمات التسويق والعلامة والمحتوى والمواقع في مصر والسعودية والإمارات — Trio Vibe",
    );
    expect(fitted).not.toMatch(/والسعودية$/);
  });

  it("preserves an owner-number segment", () => {
    const fitted = fitTitle("Case studies with measured results — 121 campaigns — Trio Vibe");
    expect(fitted).toContain("121 campaigns");
    expect(fitted.length).toBeLessThanOrEqual(60);
  });

  it("marketTitle appends the market only when the topic survives", () => {
    expect(marketTitle("Market Research Services — Trio Vibe", "en").length).toBeLessThanOrEqual(
      60,
    );
    expect(marketTitle("Market Research Services — Trio Vibe", "en")).toContain("Egypt");
    const long = marketTitle(
      "Customer Communications, Automation & Retention Services — Trio Vibe",
      "en",
    );
    expect(long.length).toBeLessThanOrEqual(60);
    expect(long).toContain("Retention");
  });
});

describe("page-specific OG images", () => {
  it("pickOgImage skips SVG/signed candidates for a real raster", () => {
    expect(
      pickOgImage([
        "https://media.triovibe.agency/site/v2/case-studies/x.svg",
        "https://example.supabase.co/storage/v1/object/sign/media/x.webp",
        "https://media.triovibe.agency/site/v2/case-studies/x.webp",
      ]),
    ).toBe("https://media.triovibe.agency/site/v2/case-studies/x.webp");
    expect(pickOgImage([undefined, null, ""])).toBeUndefined();
  });

  it("articleOgImage uses the article cover, generic only as last resort", () => {
    expect(
      articleOgImage({
        siteUrl: "https://triovibe.agency",
        title: "T",
        lang: "en",
        coverSrc: "https://media.triovibe.agency/site/v2/articles/generated/x.webp",
      }),
    ).toBe("https://media.triovibe.agency/site/v2/articles/generated/x.webp");
    expect(articleOgImage({ siteUrl: "https://triovibe.agency", title: "T", lang: "ar" })).toBe(
      "https://triovibe.agency/og-default.jpg?v=3",
    );
  });

  it("pageHead ships the specific image and a clean description", () => {
    const head = pageHead({
      lang: "en",
      siteUrl: "https://triovibe.agency",
      path: "/en/work/case/x",
      title: "X — Case study — Trio Vibe",
      description:
        "A complete identity and content system for a growing clinic group, built around trust, clear services and a booking path that works on a phone in a few steps for every patient who finds the clinic online.",
      image: "https://media.triovibe.agency/site/v2/case-studies/x.webp",
    });
    const og = head.meta.find((m) => "property" in m && m.property === "og:image");
    const description = head.meta.find((m) => "name" in m && m.name === "description");
    expect(og?.content).toBe("https://media.triovibe.agency/site/v2/case-studies/x.webp");
    expect(description?.content?.length ?? 0).toBeLessThanOrEqual(160);
    expect(description?.content).not.toContain("…");
  });
});
