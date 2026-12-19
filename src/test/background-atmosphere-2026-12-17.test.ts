import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const css = readFileSync("src/styles.css", "utf8");
const comp = readFileSync("src/components/layout/background-glow.tsx", "utf8");

describe("real-fire background 2026-12-19", () => {
  it("keeps one fixed real-fire image layer present beyond the hero", () => {
    expect(css).toContain(".tv-bg {");
    expect(css).toContain("position: fixed;");
    expect(css).toContain(".tv-ember {");
    expect(css).toContain("@keyframes tvEmberRise");
    expect(comp).toContain("tv-ember-haze");
    expect(comp).toContain("tv-fire-img");
    expect(comp).toContain("FIRE_BG_MOBILE");
    expect(css).toContain("@keyframes tvFireDrift");
    expect(css).toContain("@keyframes tvFireFlicker");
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
