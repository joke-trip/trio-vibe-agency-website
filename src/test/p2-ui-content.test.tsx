import { render } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { fitTitle, pageHead } from "@/components/seo/meta";
import { cleanLegacyArabic, localized } from "@/lib/content.types";
import { LAUNCH_OUTPUTS, planDetails } from "@/lib/master-audit-content";
import { PricingSection, type Plan } from "@/components/pricing/pricing-section";

// P2 UI/content round (2026-12-16): single-sourced Launch outputs, clean
// titles, Arabic sector grammar, Poppins-first Arabic stacks.
describe("P2 titles", () => {
  it("never truncates the English services title onto a comma", () => {
    const fitted = fitTitle(
      "Marketing, Branding, Content & Website Services in Egypt, Saudi Arabia & the UAE — Trio Vibe",
    );
    expect(fitted).not.toMatch(/[,،]$/);
    expect(fitted).toBe("Marketing, Branding, Content & Website Services in Egypt");
  });

  it("keeps the brand once in a stored Arabic home title", () => {
    const head = pageHead({
      lang: "ar",
      siteUrl: "https://triovibe.agency",
      path: "/ar",
      title: "Trio Vibe — وكالة تسويق وتصميم في مصر والسعودية والإمارات — Trio Vibe",
      description: "وصف",
    });
    const title = head.meta.find((m) => "title" in m) as { title: string };
    expect(title.title.match(/Trio Vibe/g)).toHaveLength(1);
    expect(title.title).toContain("وكالة تسويق وتصميم");
  });
});

describe("P2 Arabic terminology", () => {
  it("fixes «القطاع العيادات» in localized fields and free text", () => {
    expect(localized({ name_ar: "القطاع الطبي والعيادات" }, "name", "ar")).toBe(
      "العيادات والرعاية الصحية",
    );
    expect(cleanLegacyArabic("أعمالنا في القطاع العيادات")).toBe(
      "أعمالنا في العيادات والرعاية الصحية",
    );
  });
});

describe("P2 Launch outputs single source", () => {
  const divergent: Plan[] = [
    {
      slug: "launch",
      name_en: "Launch",
      name_ar: "الانطلاق",
      features_en: ["Divergent saved feature"],
      features_ar: ["ميزة مختلفة محفوظة"],
    },
  ];

  it("planDetails reads the same list, with no invented quantities", () => {
    expect(planDetails["launch"]!.deliverables_en).toEqual([...LAUNCH_OUTPUTS.en]);
    expect(planDetails["launch"]!.deliverables_ar).toEqual([...LAUNCH_OUTPUTS.ar]);
    expect([...LAUNCH_OUTPUTS.en, ...LAUNCH_OUTPUTS.ar].join(" ")).not.toMatch(/\d/);
  });

  it("home teaser and pricing page show identical Launch outputs", () => {
    const teaser = render(<PricingSection teaser lang="en" plans={divergent} />);
    for (const output of LAUNCH_OUTPUTS.en) expect(teaser.container.textContent).toContain(output);
    expect(teaser.container.textContent).not.toContain("Divergent saved feature");
    teaser.unmount();

    const full = render(<PricingSection lang="ar" plans={divergent} />);
    for (const output of LAUNCH_OUTPUTS.ar) expect(full.container.textContent).toContain(output);
    expect(full.container.textContent).not.toContain("ميزة مختلفة محفوظة");
  });
});

describe("P2 font stacks", () => {
  it("puts Poppins first in every Arabic stack so Latin keeps Poppins", () => {
    // Source assertions compare against whitespace-compacted source so
    // Prettier formatting (line wraps, spacing around punctuation) does
    // not break them; expectations below are written in the same compact
    // form. Content is unchanged — only whitespace is normalized.
    const compactSource = (source: string) =>
      source
        .replace(/\s+/g, " ")
        .replace(/ ?([{}();:,]) ?/g, "$1")
        .replace(/ \./g, ".");
    const css = compactSource(readFileSync(join(process.cwd(), "src/styles.css"), "utf8"));
    expect(css).toContain('--font-heading:"Poppins","Alexandria","IBM Plex Sans Arabic"');
    expect(css).toContain('--font-body:"Poppins","IBM Plex Sans Arabic"');
    expect(css).toContain("--type-ar-display:var(--font-heading)");
    expect(css).toContain("--type-ar-body:var(--font-body)");
    // Pre-hydration menu is CSS-only and desktop-hidden.
    expect(css).toContain(".prehydration-menu-toggle:checked ~.prehydration-menu{display:flex;}");
  });
});
