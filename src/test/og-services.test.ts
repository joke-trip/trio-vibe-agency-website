import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { ogServices } from "@/lib/og-services";
import { fallbackServices } from "@/lib/fallback-content";

describe("transferred services taxonomy", () => {
  it("has 30 new pages; with existing equivalents the taxonomy is 37", () => {
    expect(ogServices).toHaveLength(30);
    const slugs = new Set(fallbackServices.map((s) => s.slug));
    for (const slug of [
      "market-research",
      "seo",
      "website-design-development",
      "mobile-apps",
      "strategy",
      "websites-apps",
    ]) {
      expect(slugs.has(slug), slug).toBe(true);
    }
    // No events/parties service transferred.
    expect([...slugs].some((s) => /event|exhibition|party/.test(s))).toBe(false);
  });
  it("every transferred service maps to a detective role and an R2 prop", () => {
    for (const s of ogServices) {
      expect(s.role.length).toBeGreaterThan(3);
      // Props live on R2 since public/ was removed from the repo.
      expect(s.prop, s.prop).toMatch(/^https:\/\/media\.triovibe\.agency\/site\/v2\/.+\.webp$/);
    }
  });
  it("five case covers no longer use the 3D supporting image", () => {
    const detail = readFileSync("src/lib/case-studies-detail.ts", "utf8");
    expect(detail).not.toContain("ليست دليلًا");
    expect(detail).not.toContain("3D");
    for (const slug of [
      "new-life-clinics",
      "onestop-training",
      "life-ev",
      "ta-vie-fashion",
      "egypt-national-expo",
    ]) {
      expect(detail).toContain(slug);
    }
  });
});
