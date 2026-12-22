import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const css = readFileSync("src/styles.css", "utf8");
const loader = readFileSync("src/components/layout/intro-loader.tsx", "utf8");

describe("dark-style presentation preview", () => {
  it("uses reference presentation metrics with Trio identity", () => {
    expect(css).toContain("--container-max:80rem");
    expect(css).toContain("--section-pad:clamp(3.5rem,7.5vw,7rem)");
    expect(css).toContain("--radius-card:1.375rem");
    expect(css).toContain("animation-duration:38s");
    expect(css).toContain("#dc7725");
  });
  it("loading is short, once per session, reduced-motion safe", () => {
    expect(loader).toContain("900");
    expect(loader).toContain("prefers-reduced-motion");
    expect(loader).toContain("you imagine, we creat");
    expect(css).toContain(".intro-cover{display:none}");
  });
});
