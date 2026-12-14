import { describe, expect, it } from "vitest";
import { caseStudies } from "@/lib/case-studies";
import { caseDetails } from "@/lib/case-studies-detail";
import { workCaseGalleryRows, workCaseMetricRows, workCaseRows, workCaseSectionRows, workCaseStepRows } from "@/lib/content-seed";
import { toCaseDetail, toCaseStudy } from "@/lib/work-content";

// Every one of the twenty case pages, through the database path and back, must
// equal the built-in copy field for field: text, gallery order, alt text,
// chapters, steps, results. If a mapping ever drifts, the page would change and
// this fails first.
const cases = workCaseRows();
const gallery = workCaseGalleryRows();
const sections = workCaseSectionRows();
const steps = workCaseStepRows();
const metrics = workCaseMetricRows();
const by = <T extends Record<string, unknown>>(rows: T[], slug: string) => rows.filter((row) => row["case_slug"] === slug);

describe("case pages round-trip", () => {
  it("covers all twenty cases", () => {
    expect(cases).toHaveLength(20);
    expect(caseStudies).toHaveLength(20);
  });

  for (const study of caseStudies) {
    it(`${study.slug} renders identically from the database`, () => {
      const row = cases.find((item) => item["slug"] === study.slug);
      expect(row).toBeTruthy();
      expect(toCaseStudy(row!, by(metrics, study.slug))).toEqual(study);
      expect(toCaseDetail(row!, by(gallery, study.slug), by(sections, study.slug), by(steps, study.slug))).toEqual(caseDetails[study.slug]);
    });
  }

  it("keeps every gallery image in order with its alt text", () => {
    for (const study of caseStudies) {
      const expected = caseDetails[study.slug]?.gallery ?? [];
      const actual = by(gallery, study.slug).map((image) => image["src"]);
      expect(actual).toEqual(expected.map((image) => image.src));
    }
  });
});
