import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const css = readFileSync("src/styles.css", "utf8");
const gang = readFileSync("src/components/ui/gang-motion.tsx", "utf8");

describe("gang cinematic motion preview", () => {
  it("uses a balanced type scale, not giant headlines", () => {
    expect(css).toContain("--type-display-size: clamp(2rem, 5.2vw, 3.15rem)");
    expect(css).toContain("--type-title-size: clamp(1.5rem, 3.2vw, 2.25rem)");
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
});
