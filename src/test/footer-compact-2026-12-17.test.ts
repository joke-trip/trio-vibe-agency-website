import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const read = (path: string) => readFileSync(path, "utf8");

describe("compact professional footer 2026-12-17", () => {
  const footer = read("src/components/layout/site-footer.tsx");
  const styles = read("src/styles.css");

  it("keeps every SEO destination while compressing sectors and markets inline", () => {
    for (const slug of ["egypt", "saudi-arabia", "uae"]) {
      expect(footer).toContain(`slug: "${slug}"`);
    }
    expect(footer).toContain("shell.sectors?.map");
    expect(footer).toContain('to="/$lang/work/$sector"');
    expect(footer).toContain('to="/$lang/markets/$market"');
    expect(footer).toContain("stripLinkClass");
  });

  it("has one CTA, labelled contact channels and legal in the bottom bar", () => {
    expect(footer).toContain("ابدأ مشروعك");
    expect(footer).toContain("Start a project");
    expect(footer).toContain("WhatsAppIcon");
    expect(footer).toContain("Instagram");
    expect(footer).toContain('to="/$lang/privacy"');
    expect(footer).toContain('to="/$lang/terms"');
    // No repeated slogan/countries block and no invented address or hours.
    expect(footer).not.toContain("tagline_ar");
    expect(footer).not.toContain("markets_ar");
  });

  it("links the smaller logo home and drops the old 6rem mobile void", () => {
    expect(footer).toContain('aria-label={ar ? "Trio Vibe — الرئيسية"');
    expect(footer).toContain("w-28");
    expect(styles).not.toContain("padding-bottom: 6rem");
  });
});
