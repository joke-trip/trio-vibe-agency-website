import { describe, expect, it } from "vitest";
import { caseStudies } from "@/lib/case-studies";
import { caseDetails } from "@/lib/case-studies-detail";

describe("transferred case studies", () => {
  it("has the ten cases from the previous site in order", () => {
    expect(caseStudies.map((c) => c.client)).toEqual([
      "Zoser Tech", "Pro English UAE", "RSA+ Qatar", "99 General Trading", "DotLynx",
      "Egypt National Expo", "TA VIE", "Life EV", "OneStop", "New Life Clinics",
    ]);
  });
  it("first five are scope with no performance metrics", () => {
    for (const c of caseStudies.slice(0, 5)) {
      expect(c.kind).toBe("scope");
      expect(c.metrics).toEqual([]);
      expect(c.result_en).toMatch(/No .* (figures|performance)|not published/);
    }
  });
  it("last five keep source numbers exactly, labelled reported", () => {
    const byClient = Object.fromEntries(caseStudies.map((c) => [c.client, c]));
    expect(byClient["Egypt National Expo"]!.metrics.map((m) => m.value)).toEqual(["EGP 900K", "4M", "50K+", "8K", "4K–5K", "EGP 120M"]);
    expect(byClient["TA VIE"]!.metrics.map((m) => m.value)).toEqual(["EGP 105K", "6M", "11.7K", "EGP 450K", "1M", "48K"]);
    expect(byClient["Life EV"]!.metrics.map((m) => m.value)).toEqual(["EGP 25K", "4.7M", "3.6K", "EGP 8M", "1.3M", "20.5K"]);
    expect(byClient["OneStop"]!.metrics.map((m) => m.value)).toContain("EGP 450K");
    expect(byClient["New Life Clinics"]!.metrics.map((m) => m.value)).toEqual(["EGP 1M", "13M", "240K+", "EGP 16M+", "3M", "190K+"]);
    for (const c of caseStudies.slice(5)) {
      expect(c.kind).toBe("performance");
      for (const m of c.metrics) expect(m.label_en).toContain("reported");
      expect(c.result_en).toContain("not independently audited");
    }
  });
  it("every case carries its full gallery, objectives and steps", () => {
    const counts = Object.fromEntries(caseStudies.map((c) => [c.slug, caseDetails[c.slug]?.gallery.length]));
    expect(counts).toEqual({
      "zoser-tech-egypt": 15, "proenglish-uae": 15, "rsa-plus-qatar": 1,
      "99-general-trading-uae": 1, "dotlynx-integrated-digital-growth": 4,
      "egypt-national-expo": 3, "ta-vie-fashion": 1, "life-ev": 3,
      "onestop-training": 3, "new-life-clinics": 2,
    });
    for (const c of caseStudies) {
      const d = caseDetails[c.slug]!;
      expect(d.objectives_en).toHaveLength(3);
      expect(d.objectives_ar).toHaveLength(3);
      expect(d.steps_en).toHaveLength(3);
      expect(d.steps_ar).toHaveLength(3);
      for (const img of d.gallery) {
        expect(img.src).toMatch(new RegExp(`^/case-studies/${c.slug}/`));
        expect(img.caption_ar.length).toBeGreaterThan(3);
        expect(img.caption_en.length).toBeGreaterThan(3);
      }
    }
    expect(caseDetails["proenglish-uae"]!.video).toContain("reel.b64.txt");
    // Owner instruction 2026-12-14: results/overview deck pages removed;
    // the figures are already written at the top of each case file.
    for (const c of caseStudies) {
      for (const img of caseDetails[c.slug]!.gallery) {
        expect(img.src).not.toMatch(/-(results|overview)\.svg$/);
        expect(img.caption_en).not.toMatch(/results page|project overview/i);
        expect(img.caption_ar).not.toMatch(/صفحة النتائج|نظرة عامة أصلية/);
      }
    }
  });
  it("every case has both languages and its original image", () => {
    for (const c of caseStudies) {
      expect(c.title_ar.length).toBeGreaterThan(5);
      expect(c.summary_ar.length).toBeGreaterThan(20);
      expect(c.image).toBe(`/case-studies/${c.slug}.svg`);
    }
  });
});
