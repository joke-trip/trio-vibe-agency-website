import { describe, expect, it } from "vitest";
import { caseStudies } from "@/lib/case-studies";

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
    expect(byClient["Egypt National Expo"]!.metrics.map((m) => m.value)).toEqual(["4M", "50K+"]);
    expect(byClient["TA VIE"]!.metrics.map((m) => m.value)).toEqual(["6M", "11.7K"]);
    expect(byClient["Life EV"]!.metrics.map((m) => m.value)).toEqual(["4.7M", "3.6K"]);
    expect(byClient["OneStop"]!.metrics.map((m) => m.value)).toContain("EGP 450K");
    expect(byClient["New Life Clinics"]!.metrics.map((m) => m.value)).toEqual(["13M", "240K+"]);
    for (const c of caseStudies.slice(5)) {
      expect(c.kind).toBe("performance");
      for (const m of c.metrics) expect(m.label_en).toContain("reported");
      expect(c.result_en).toContain("not independently audited");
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
