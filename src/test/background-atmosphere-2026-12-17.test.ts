import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const css = readFileSync("src/styles.css", "utf8");

describe("whole-scroll hologram atmosphere", () => {
  it("keeps a fixed starfield/glow layer present beyond the hero", () => {
    expect(css).toContain(".tv-bg {");
    expect(css).toContain("position: fixed;");
    expect(css).toContain(".tv-bg::before");
    expect(css).toContain("background-size:");
    expect(css).toContain("rgb(5 4 3 / 0.3) 0%");
    expect(css).toContain("rgb(5 4 3 / 0.34) 0%");
  });

  it("softens bright lines in the reading column and pauses safely", () => {
    // Hologram reading-column mask deleted with holo leftovers 2026-12-19.
    expect(css).not.toContain(".tv-holo-ring");
    expect(css).toContain("@media (prefers-reduced-motion: reduce)");
    expect(css).toContain("html.tab-hidden .tv-bg *");
    expect(css).toContain("html.is-zoomed .tv-bg");
  });
});
