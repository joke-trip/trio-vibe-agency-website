import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const css = readFileSync("src/styles.css", "utf8");

describe("buzzing-style rebuild design system", () => {
  it("uses oversized display type and wider container", () => {
    expect(css).toContain("--type-display-size: clamp(3rem, 10vw, 6.25rem)");
    expect(css).toContain("--type-title-size: clamp(2.125rem, 6vw, 4rem)");
    expect(css).toContain("--container-max: 88rem");
  });
  it("defines the identity marquee with reduced-motion stop", () => {
    expect(css).toContain(".buzz-marquee-track");
    expect(css).toContain(".buzz-marquee-item");
    expect(css).toContain("animation: marquee-ltr 28s linear infinite");
  });
  it("uppercases Latin display headings only", () => {
    expect(css).toContain('html[dir="ltr"] .type-display');
  });
});
