import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const css = readFileSync("src/styles.css", "utf8");
const gang = readFileSync("src/components/ui/gang-motion.tsx", "utf8");

describe("gang cinematic motion preview", () => {
  it("uses a balanced type scale, not giant headlines", () => {
    expect(css).toContain("--type-display-size: clamp(2rem, 5.2vw, 3.15rem)");
    expect(css).toContain("--type-title-size: clamp(1.55rem, 3.4vw, 2.35rem)");
  });
  it("embers are sharp orange points with reduced-motion guard", () => {
    expect(gang).toContain("220,119,37");
    expect(gang).toContain("prefers-reduced-motion: reduce");
    expect(css).toContain(".gang-embers{display:none}");
  });
  it("manifesto highlights on scroll in both languages", () => {
    expect(gang).toContain("useScroll");
    expect(gang).toContain("كلمة العصابة");
    expect(gang).toContain("The gang's word");
  });
  it("restructure: unified cards, buttons, marquee", () => {
    expect(css).toContain("gang-border-travel");
    expect(css).toContain(".gang-marquee-track");
    expect(css).toContain("min-height:3rem;padding-inline:1.6rem");
    expect(gang).toContain("GangMarquee");
  });
});
