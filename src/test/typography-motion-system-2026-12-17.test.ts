import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const read = (path: string) => readFileSync(join(process.cwd(), path), "utf8");
const css = read("src/styles.css");

describe("unified typography system 2026-12-17", () => {
  it("one heading stack (Alexandria Arabic) and one body stack (IBM Arabic)", () => {
    expect(css).toContain('--font-heading: "Poppins", "Alexandria", "IBM Plex Sans Arabic"');
    expect(css).toContain('--font-body: "Poppins", "IBM Plex Sans Arabic"');
    expect(css).not.toContain('font-family: "STV"');
  });

  it("semantic roles exist and Arabic heading leading is 1.32-1.45", () => {
    for (const role of [
      "type-display",
      "type-title",
      "type-card-title",
      "type-lead",
      "type-body",
      "type-body-sm",
      "type-caption",
      "type-button-label",
    ]) {
      expect(css).toContain(`@utility ${role}`);
    }
    expect(css).toMatch(/html\[dir="rtl"\] \.type-title \{[^}]*line-height: 1\.42;/);
    expect(css).toMatch(/html\[dir="rtl"\] \.type-card-title \{[^}]*line-height: 1\.45;/);
    expect(css).not.toContain("--type-leading-5: max(");
  });

  it("readable text floor: text-xs is 13px, text-sm is 15px", () => {
    expect(css).toContain("--text-xs: 0.8125rem");
    expect(css).toContain("--text-sm: 0.9375rem");
  });

  it("button family carries the button-label role, no sheen layer", () => {
    expect(css).toContain("font-size: var(--type-button-size)");
    expect(css).not.toContain(".btn-primary::after");
  });
});

describe("unified text-motion system 2026-12-17", () => {
  it("five categories, one easing, content reveal 16px/0.55s/60ms", () => {
    const motion = read("src/lib/motion.ts");
    for (const key of ["pageIntro", "sectionHeading", "contentReveal", "interactive", "ambient"]) {
      expect(motion).toContain(key);
    }
    expect(motion).toContain("contentReveal: 0.55");
    expect(motion).toContain("distance: { contentReveal: 16, homeSection: 28 }");
    expect(motion).toContain("stagger: 0.06");
  });

  it("Reveal is once-only JS, never scroll-scrub", () => {
    const reveal = read("src/components/ui/reveal.tsx");
    expect(reveal).toContain("IntersectionObserver");
    expect(reveal).toContain('dataset["tvMotion"] = "armed"');
    expect(css).not.toContain("animation-timeline: view()");
    expect(css).not.toContain("tvRevealUp");
  });

  it("section headings arm only below the viewport, never hidden in view", () => {
    const heading = read("src/components/ui/motion-extras.tsx");
    expect(heading).toContain("initial={false}");
    expect(heading).toContain("rect.top < window.innerHeight * 0.92");
    const shell = read("src/components/ui/section-shell.tsx");
    expect(shell).not.toContain("<Reveal");
  });

  it("Work, Pricing and Insights use content reveal by role", () => {
    expect(read("src/components/sections/work/case-grid.tsx")).toMatch(/<Reveal\s+as="li"/);
    expect(read("src/components/pricing/pricing-section.tsx")).toMatch(/<Reveal\s+as="article"/);
    expect(read("src/components/insights/insights-index.tsx")).toContain("<Reveal");
  });

  it("marquee has one direction and reading text does not move continuously", () => {
    expect(css).not.toContain("marquee-rtl");
    expect(css).not.toContain("hdrTape");
    const brand = read("src/components/ui/brand-character.tsx");
    expect(brand).not.toContain("repeat: Infinity");
    expect(brand).not.toContain("useScroll");
  });

  it("confirmed bidi fixes stay fixed", () => {
    expect(read("src/lib/og-services.ts")).toContain("لتطبيقات iOS و Android");
    const pricing = read("src/components/pricing/pricing-section.tsx");
    expect(pricing).toContain("شهريًا");
    expect(pricing).not.toContain("/ شهري");
    const contact = read("src/components/sections/contact/contact-form.tsx");
    expect(contact).toContain("مثال:");
    expect(contact).toContain('<bdi dir="ltr" className="whitespace-nowrap">');
    expect(contact).toContain('"one is enough"');
  });

  it("owner-directed creat and +04 are untouched", () => {
    expect(read("src/components/ui/welcome-3d.tsx")).toContain("you imagine, we creat");
    expect(read("src/components/ui/counter.tsx")).toContain("+04");
  });
});
