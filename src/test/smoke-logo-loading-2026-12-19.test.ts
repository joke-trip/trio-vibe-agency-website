import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const read = (p: string) => readFileSync(p, "utf8");

// Owner 2026-12-19: cigar smoke stayed at its old position instead of
// moving with the trio photo inside the newspaper card, and the logo
// flashed at its old centred position while the page loaded on mobile.
describe("smoke anchoring + loading logo 2026-12-19", () => {
  it("smoke overlays the scene and sizes by percentage, never var() lengths", () => {
    const hero = read("src/components/ui/hero-detective.tsx");
    const css = read("src/styles.css");
    expect(hero).toContain('className="hero-trio-smoke pointer-events-none absolute inset-0"');
    expect(hero).toContain("style={{ left: cigar.left, top: cigar.top }}");
    // The mobile --trio-w percentage collapsed the wisps SVG to 0x0.
    expect(css).not.toContain("--trio-w: min(368px, 100%)");
    expect(css).toContain("aspect-ratio: 60 / 340");
    expect(css).toContain("translate: -50% -98%");
    // Float rides the whole scene so photo and smoke move together.
    expect(css).toMatch(/\.hero-trio-scene \{\s+animation: tvTrioFloat/);
    expect(css).toContain(".hero-trio-figure { animation: none; }");
  });

  it("loading logo sits at the newspaper masthead, preloaded at high priority", () => {
    const root = read("src/routes/__root.tsx");
    expect(root).toContain('rel: "preload", as: "image"');
    expect(root).toContain("href: LOGO_DATA_URI");
    // Mobile masthead geometry (measured 390px: logo y~155, w~124),
    // not the old centred 280px splash position.
    expect(root).toContain("padding-top:calc(env(safe-area-inset-top,0px) + 154px)");
    expect(root).toContain(".loading-screen .loading-logo{width:min(124px,40vw)}");
    expect(root).not.toContain("width:min(280px,76vw)");
    expect(root).toContain('width="3328"');
    expect(root).toContain('fetchPriority="high"');
  });
});
