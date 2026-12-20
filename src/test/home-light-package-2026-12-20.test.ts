import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const read = (path: string) => readFileSync(join(process.cwd(), path), "utf8");
const css = read("src/styles.css");
const hero = read("src/components/sections/hero/index.tsx");

describe("home light motion package 2026-12-20", () => {
  it("hero enters staggered once, counters count to real values", () => {
    expect(hero).toContain("hero-enter");
    expect(hero).toContain("<Counter value={121}");
    expect(hero).toContain("<Counter value={95}");
    expect(hero).toContain("duration={2}");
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

  it("trio bottom dissolves with a long gradient mask, no fog blob", () => {
    const figure = css.match(/\.hero-trio-figure \{[^}]+\}/)?.[0] ?? "";
    expect(figure).toContain("-webkit-mask-image: linear-gradient(");
    expect(figure).toContain("mask-image: linear-gradient(");
    expect(figure).toContain("#000 56%");
    expect(figure).toContain("transparent 100%");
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
