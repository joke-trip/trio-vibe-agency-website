import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const css = readFileSync("src/styles.css", "utf8");

describe("whole-scroll hologram atmosphere", () => {
  it("keeps a fixed starfield/glow layer present beyond the hero", () => {
    expect(css).toContain(".tv-bg {");
    expect(css).toContain("position: fixed;");
    expect(css).toContain(".tv-bg::before");
    expect(css).toContain("background-size:");
    expect(css).toContain("rgb(5 4 3 / 0.42) 0%");
    expect(css).toContain("rgb(5 4 3 / 0.48) 0%");
  });

  it("softens bright lines in the reading column and pauses safely", () => {
    expect(css).toContain("transparent 0 38%");
    expect(css).toContain("transparent 0 42%");
    expect(css).toContain("@media (prefers-reduced-motion: reduce)");
    expect(css).toContain("html.tab-hidden .tv-bg *");
    expect(css).toContain("html.is-zoomed .tv-bg");
  });
});
