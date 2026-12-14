import { describe, expect, it } from "vitest";
import { TESTIMONIALS } from "@/lib/testimonials";
import { ogClientLogos } from "@/lib/og-client-logos";
import { caseStudies } from "@/lib/case-studies";
import { clientLogoRows, testimonialRows, workCaseGalleryRows, workCaseRows, workCaseSectionRows, workCaseStepRows } from "@/lib/content-seed";
import { toClientLogos, toTestimonials } from "@/lib/work-content";

// The point of these tests: the table path must render exactly what the
// built-in copy renders. If a mapping ever drops or reshapes a field, the
// public page would change, and this fails first.
describe("phase B content seed", () => {
  it("round-trips testimonials character for character", () => {
    expect(toTestimonials(testimonialRows())).toEqual(TESTIMONIALS);
  });

  it("round-trips client logos", () => {
    expect(toClientLogos(clientLogoRows())).toEqual(ogClientLogos);
  });

  it("seeds one row per case, with its slug", () => {
    const rows = workCaseRows();
    expect(rows).toHaveLength(caseStudies.length);
    expect(rows.map((row) => row.slug)).toEqual(caseStudies.map((study) => study.slug));
  });

  it("keeps every gallery image and every alt text", () => {
    const rows = workCaseGalleryRows();
    expect(rows.length).toBeGreaterThan(400);
    for (const row of rows) {
      expect(typeof row["src"]).toBe("string");
      expect(String(row["src"])).not.toBe("");
    }
    expect(rows.every((row) => row["case_slug"] && row["alt_en"] !== undefined && row["alt_ar"] !== undefined)).toBe(true);
  });

  it("seeds chapters and steps for both languages", () => {
    const sections = workCaseSectionRows();
    const steps = workCaseStepRows();
    expect(sections.some((row) => row["lang"] === "en")).toBe(true);
    expect(sections.some((row) => row["lang"] === "ar")).toBe(true);
    expect(steps.some((row) => row["lang"] === "en")).toBe(true);
    expect(steps.some((row) => row["lang"] === "ar")).toBe(true);
  });
});
