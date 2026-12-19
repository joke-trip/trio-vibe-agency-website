import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const css = readFileSync("src/styles.css", "utf8");
const comp = readFileSync("src/components/layout/background-glow.tsx", "utf8");

describe("city-night background 2026-12-19", () => {
  it("keeps one fixed city-night image layer present beyond the hero", () => {
    expect(css).toContain(".tv-bg {");
    expect(css).toContain("position: fixed;");
    expect(css).toContain(".tv-city-fog {");
    expect(css).toContain("@keyframes tvCityFog");
    expect(comp).toContain("tv-city-fog");
    expect(comp).toContain("tv-city-img");
    expect(comp).toContain("CITY_BG_MOBILE");
    expect(css).toContain("@keyframes tvCityDrift");
    // 3D gradient fade: layered depth, upper half dissolves to black.
    expect(comp).toContain("tv-city-far");
    expect(comp).toContain("tv-city-near");
    expect(comp).toContain("tv-city-glow");
    expect(css).toContain("mask-image: linear-gradient(180deg, transparent 26%");
    expect(css).toContain("@keyframes tvCityGlow");
    expect(comp).toContain("tv-city-shooting-star");
    expect(css).toContain("@keyframes tvCityShootingStar");
    expect(css).toContain("--tv-scroll");
    expect(css).not.toContain("tv-fire");
    expect(css).not.toContain(".tv-ember");
    // Old hologram stack deleted, not hidden.
    expect(css).not.toContain(".tv-holo-");
    expect(comp).not.toContain("tv-holo-");
  });

  it("pauses safely and stays visible while pinch-zooming", () => {
    expect(css).toContain("@media (prefers-reduced-motion: reduce)");
    expect(css).toContain("html.tab-hidden .tv-bg *");
    expect(css).not.toContain("html.is-zoomed .tv-bg");
  });
});
