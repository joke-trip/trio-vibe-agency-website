import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const read = (path: string) => readFileSync(path, "utf8");

// Buzzing-style rebuild supersedes the 2026-12-17 compact footer: the
// footer now opens with an oversized CTA block (the frequent-CTA
// pattern), while every SEO destination, labelled contact channel and
// legal link from the compact version stays.
describe("oversized-CTA footer (Buzzing-style rebuild)", () => {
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

  it("opens with the oversized CTA, reply promise, contact channels and legal bar", () => {
    // Oversized start CTA + WhatsApp pill, with the reply-within-one-
    // business-day promise already claimed on contact/about.
    expect(footer).toContain("ابدأ مشروعك");
    expect(footer).toContain("Start a project");
    expect(footer).toContain("btn-primary");
    expect(footer).toContain("يوم عمل واحد");
    expect(footer).toContain("one business day");
    expect(footer).toContain("SocialLinks");
    expect(footer).toContain("WhatsAppIcon");
    expect(footer).toContain("Instagram");
    expect(footer).toContain('to="/$lang/privacy"');
    expect(footer).toContain('to="/$lang/terms"');
    // No repeated slogan/countries block and no invented address or hours.
    expect(footer).not.toContain("tagline_ar");
    expect(footer).not.toContain("markets_ar");
  });

  it("links the larger logo home and drops the old 6rem mobile void", () => {
    expect(footer).toContain('aria-label={ar ? "Trio Vibe — الرئيسية"');
    expect(footer).toContain("w-32");
    expect(footer).toContain("sm:w-40");
    expect(styles).not.toContain("padding-bottom: 6rem");
  });

  it("balances the brand column with logo, description and socials only", () => {
    // Mobile: logo and social icons share the top row, description below.
    // Desktop: logo -> description -> socials pinned to the column base,
    // so the column leaves no void against the taller nav columns.
    expect(footer).toContain("grid-cols-[auto_auto]");
    expect(footer).toContain("md:grid-rows-[auto_auto_1fr]");
    expect(footer).toContain("md:self-end");
  });
});
