import { describe, expect, it } from "vitest";
import { caseProfiles, portfolioSectors, portfolioServices, serviceLabels } from "@/lib/portfolio-content";
import { caseSections } from "@/lib/master-audit-content";
import { brandsForSector } from "@/lib/brand-groups";
import { fallbackSectors } from "@/lib/fallback-content";

describe("portfolio case profiles", () => {
  it("covers exactly the four documented cases", () => {
    expect(Object.keys(caseProfiles).sort()).toEqual(["beauty-select", "khadija", "luxury", "reflection-point"]);
  });
  it("every case has sector, service, did/achieved and full narrative in both languages", () => {
    for (const profile of Object.values(caseProfiles)) {
      expect(profile.sector).toBeTruthy();
      expect(profile.services.length).toBeGreaterThan(0);
      for (const key of profile.services) expect(serviceLabels[key]).toBeTruthy();
      for (const field of ["did", "achieved", "challenge", "strategy", "execution", "result", "lesson"] as const) {
        expect(profile[`${field}_ar`].length).toBeGreaterThan(10);
        expect(profile[`${field}_en`].length).toBeGreaterThan(10);
      }
    }
  });
  it("keeps documented numbers with their labels, nothing invented", () => {
    expect(caseProfiles["reflection-point"]!.achieved_en).toContain("33×");
    expect(caseProfiles["reflection-point"]!.result_en).toContain("not ROAS");
    expect(caseProfiles["beauty-select"]!.achieved_en).toContain("21 to 78");
    expect(caseProfiles["luxury"]!.achieved_en).toContain("4.33× ROAS");
    expect(caseProfiles["khadija"]!.achieved_en).toContain("158,900 SAR");
    expect(caseProfiles["khadija"]!.result_en).toContain("not an average");
  });
  it("filters expose every sector and service used", () => {
    expect(portfolioSectors).toHaveLength(4);
    expect(portfolioServices).toEqual(["media-buying", "performance", "e-commerce"]);
  });
  it("case sections follow challenge → strategy → execution → result → lesson", () => {
    expect(caseSections("khadija").map((s) => s.key)).toEqual(["challenge", "strategy", "execution", "result", "lesson"]);
    expect(caseSections("unknown")).toEqual([]);
  });
  it("unified portfolio: every case lives inside a real sector with its companies", () => {
    const sectorSlugs = fallbackSectors.map((s) => s.slug);
    expect(sectorSlugs).toHaveLength(8);
    for (const profile of Object.values(caseProfiles)) {
      expect(sectorSlugs).toContain(profile.archiveSector);
      expect(brandsForSector(profile.archiveSector).length).toBeGreaterThan(0);
    }
    // Every sector carries grouped companies, so no sector box is empty.
    for (const slug of sectorSlugs) expect(brandsForSector(slug).length).toBeGreaterThan(0);
  });
});
