import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const read = (path: string) => readFileSync(join(process.cwd(), path), "utf8");
const css = read("src/styles.css");
const hero = read("src/components/sections/hero/index.tsx");

describe("home light motion package 2026-12-20", () => {
  it("hero enters staggered once, counters count to real values", () => {
    expect(hero).toContain("hero-enter");
    const proof = read("src/components/sections/proof/index.tsx");
    expect(proof).toContain("value: 121");
    expect(proof).toContain("value: 95");
    expect(css).toContain("@keyframes tvHeroEnter");
    expect(css).toContain("animation: tvHeroFade 0.8s cubic-bezier(0.22, 1, 0.36, 1) both");
  });

  it("results count once, title line and CTA shine are once-only", () => {
    expect(read("src/components/sections/proof/index.tsx")).toContain("duration={1.6}");
    expect(css).toContain('[data-home-reveal="shown"] h2::after');
    expect(css).toContain("transform: scaleX(0)");
    expect(css).toContain("@keyframes tvFinalCtaShine");
    expect(css).not.toContain("tvFinalCtaShine 0.7s cubic-bezier(0.22, 1, 0.36, 1) 0.3s infinite");
  });

  it("cards press on tap and show keyboard focus; partners already drift", () => {
    expect(css).toContain("transform: translateY(1px) scale(0.98)");
    expect(css).toContain("outline: 2px solid var(--primary)");
    const partners = read("src/components/sections/partners/index.tsx");
    expect(partners).toContain("AutoScroll");
    expect(partners).toContain("usePluginPlayback");
  });

  it("trio bottom and sides dissolve with gradient masks, no square, no fog blob", () => {
    const figure = css.match(/\.hero-trio-figure \{[^}]+\}/)?.[0] ?? "";
    expect(figure).toContain("-webkit-mask-image:");
    expect(figure).toContain("mask-image:");
    expect(figure).toContain("#000 56%");
    expect(figure).toContain("transparent 100%");
    // Side fade + intersected masks: artwork bounds never read as a
    // transparent rectangle behind the figures.
    expect(figure).toContain(
      "linear-gradient(90deg, transparent 0%, #000 6%, #000 94%, transparent 100%)",
    );
    expect(figure).toContain("mask-composite: intersect");
    expect(figure).toContain("-webkit-mask-composite: source-in");
    // No drop-shadow on the masked figure: the mask clipped it to the
    // artwork rectangle and its straight sides were the visible square.
    const detective = read("src/components/ui/hero-detective.tsx");
    expect(detective).not.toContain("drop-shadow-[0_24px_44px");
    // Hologram floor grid fades well inside its box, kept under card.
    expect(css).toContain("radial-gradient(ellipse at center, black 14%, transparent 56%)");
  });

  it("reduced motion shows final state, sectors stay unwrapped", () => {
    expect(css).toContain(".home-final-cta::after {\n    animation: none !important;");
    const home = read("src/components/sections/home-page.tsx");
    const sectorsAt = home.indexOf("<Sectors");
    expect(home.lastIndexOf("</HomeReveal>", sectorsAt)).toBeGreaterThan(
      home.lastIndexOf("<HomeReveal>", sectorsAt),
    );
  });
});
