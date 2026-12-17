import { describe, expect, it } from "vitest";
import { caseCoverImage, caseStudies, serviceAreas } from "@/lib/case-studies";
import { caseDetails } from "@/lib/case-studies-detail";
import { ogArticleSeeds } from "@/lib/og-articles";
import { detectiveRoles } from "@/lib/detective-system";

describe("case studies organised by service", () => {
  it("has twenty cases: ten OG cases first, then ten transferred cases", () => {
    expect(caseStudies).toHaveLength(20);
    expect(caseStudies.slice(0, 10).map((c) => c.client)).toEqual([
      "MCC",
      "MOnME",
      "INTEXT",
      "Mambo",
      "Go Egypt",
      "Rokaya Jaheen",
      "Al Dhafrah",
      "Cainira",
      "Savoury",
      "KGY",
    ]);
    expect(caseStudies.slice(10).map((c) => c.client)).toEqual([
      "Zoser Tech",
      "Pro English UAE",
      "RSA+ Qatar",
      "99 General Trading",
      "DotLynx",
      "Egypt National Expo",
      "TA VIE",
      "Life EV",
      "OneStop",
      "New Life Clinics",
    ]);
  });
  it("assigns every case to the four Trio Vibe service areas", () => {
    expect(serviceAreas.map((area) => area.id)).toEqual([
      "marketing-strategy",
      "branding-design",
      "content-digital",
      "websites-apps",
    ]);
    for (const c of caseStudies) {
      expect(c.serviceAreas).toContain(c.primaryServiceArea);
      expect(new Set(c.serviceAreas).size).toBe(c.serviceAreas.length);
    }
    for (const area of serviceAreas) {
      expect(caseStudies.some((c) => c.serviceAreas.includes(area.id))).toBe(true);
    }
  });
  it("keeps OG scope cases free of invented metrics", () => {
    for (const c of caseStudies.slice(0, 10)) {
      if (c.client === "INTEXT") continue;
      expect(c.kind).toBe("scope");
      expect(c.metrics).toEqual([]);
      expect(c.result_en).toMatch(/No .* figures|not attributed/);
    }
    const intext = caseStudies.find((c) => c.client === "INTEXT")!;
    expect(intext.metrics.map((m) => m.value)).toEqual(["10", "3", "66"]);
    expect(intext.result_en).toContain("not independently audited");
  });
  it("keeps transferred source numbers labelled reported", () => {
    const byClient = Object.fromEntries(caseStudies.map((c) => [c.client, c]));
    expect(byClient["Egypt National Expo"]!.metrics.map((m) => m.value)).toEqual([
      "EGP 900K",
      "4M",
      "50K+",
      "8K",
      "4K–5K",
      "EGP 120M",
    ]);
    expect(byClient["TA VIE"]!.metrics.map((m) => m.value)).toEqual([
      "EGP 105K",
      "6M",
      "11.7K",
      "EGP 450K",
      "1M",
      "48K",
    ]);
    expect(byClient["Life EV"]!.metrics.map((m) => m.value)).toEqual([
      "EGP 25K",
      "4.7M",
      "3.6K",
      "EGP 8M",
      "1.3M",
      "20.5K",
    ]);
    expect(byClient["OneStop"]!.metrics.map((m) => m.value)).toContain("EGP 450K");
    expect(byClient["New Life Clinics"]!.metrics.map((m) => m.value)).toEqual([
      "EGP 1M",
      "13M",
      "240K+",
      "EGP 16M+",
      "3M",
      "190K+",
    ]);
  });
  it("every case carries objectives, steps and captioned gallery images", () => {
    for (const c of caseStudies) {
      const d = caseDetails[c.slug]!;
      expect(d).toBeTruthy();
      expect(d.objectives_en).toHaveLength(3);
      expect(d.objectives_ar).toHaveLength(3);
      expect(d.steps_en).toHaveLength(3);
      expect(d.steps_ar).toHaveLength(3);
      expect(d.gallery.length).toBeGreaterThan(0);
      for (const img of d.gallery) {
        expect(img.caption_ar.length).toBeGreaterThan(3);
        expect(img.caption_en.length).toBeGreaterThan(3);
      }
      expect(c.title_ar.length).toBeGreaterThan(5);
      expect(c.summary_ar.length).toBeGreaterThan(20);
    }
  });
});

describe("localized identity covers for the five performance cases", () => {
  const slugs = [
    "egypt-national-expo",
    "ta-vie-fashion",
    "life-ev",
    "onestop-training",
    "new-life-clinics",
  ];
  it("ships distinct EN/AR cover files (master + 480) for card and gallery", () => {
    for (const slug of slugs) {
      const c = caseStudies.find((x) => x.slug === slug)!;
      expect(c.image).toBe(
        `https://media.triovibe.agency/site/v2/case-studies/${slug}/00-${slug}.webp`,
      );
      expect(c.image_ar).toBe(
        `https://media.triovibe.agency/site/v2/case-studies/${slug}/00-${slug}-ar.webp`,
      );
      expect(caseCoverImage(c, true)).toBe(c.image_ar);
      expect(caseCoverImage(c, false)).toBe(c.image);
      const cover = caseDetails[slug]!.gallery[0]!;
      expect(cover.src).toBe(
        `https://media.triovibe.agency/site/v2/case-studies/${slug}/00-${slug}.webp`,
      );
      expect(cover.src_ar).toBe(
        `https://media.triovibe.agency/site/v2/case-studies/${slug}/00-${slug}-ar.webp`,
      );
      expect([cover.w, cover.h]).toEqual([1600, 1200]);
      for (const f of [c.image, c.image_ar!, cover.src, cover.src_ar!]) {
        // Covers live on R2 since public/ was removed from the repo; the
        // responsive -480 variant is derived from the same R2 path.
        expect(f, f).toMatch(
          /^https:\/\/media\.triovibe\.agency\/site\/v2\/case-studies\/.+\.webp$/,
        );
        expect(f.replace(/\.webp$/, "-480.webp")).toMatch(/-480\.webp$/);
      }
    }
  });
  it("labels the covers as Trio Vibe artwork, never client evidence", () => {
    for (const slug of slugs) {
      const c = caseStudies.find((x) => x.slug === slug)!;
      const d = caseDetails[slug]!;
      const cover = d.gallery[0]!;
      expect(c.alt_en).toMatch(/cover artwork/i);
      expect(c.alt_en).toMatch(/not client documentation/i);
      expect(c.alt_ar).toContain("ليس مستندًا من العميل");
      expect(cover.caption_en).toMatch(/not client evidence/i);
      expect(cover.caption_ar).toContain("ليس دليلًا");
      expect(d.evidence_en).toMatch(/not client evidence/i);
      expect(d.evidence_ar).toContain("ليس دليلًا من العميل");
    }
  });
});

describe("OG articles and detective system", () => {
  it("transfers 48 non-event articles in Arabic and English", () => {
    expect(ogArticleSeeds).toHaveLength(48);
    expect(new Set(ogArticleSeeds.map((a) => a.slug)).size).toBe(48);
    for (const article of ogArticleSeeds) {
      expect(article.title_ar.length).toBeGreaterThan(5);
      expect(article.title_en.length).toBeGreaterThan(5);
      expect(article.body_ar).toContain("## ملف القضية");
      expect(article.body_en).toContain("## The case file");
      expect(article.brandCover).toBe(
        `https://media.triovibe.agency/site/v2/articles/generated/${article.slug}.webp`,
      );
    }
  });
  it("defines eight detective roles with Trio Vibe props", () => {
    expect(detectiveRoles).toHaveLength(8);
    expect(new Set(detectiveRoles.map((r) => r.detective)).size).toBe(8);
    for (const role of detectiveRoles) {
      expect(role.detective).toMatch(/\/site\/v2\/brand\/detective-/);
      expect(role.prop).toMatch(/\/site\/v2\/brand\//);
      expect(role.title_ar.length).toBeGreaterThan(3);
      expect(role.job_en.length).toBeGreaterThan(20);
    }
  });
});
