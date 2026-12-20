import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
const home = readFileSync("src/components/sections/home-page.tsx", "utf8");
describe("buzzing exact home skeleton", () => {
  it("orders core sections like the reference", () => {
    const order = [
      "<Hero",
      "<BuzzMarquee",
      "<FeaturedProjects",
      "<AboutTeaser",
      "<ServiceSlider",
      "<Proof",
      "<Partners",
      "<HomeArticles",
    ];
    const positions = order.map((token) => home.indexOf(token));
    expect(positions.every((pos) => pos > -1)).toBe(true);
    expect([...positions].sort((a, b) => a - b)).toEqual(positions);
  });
  it("keeps sectors after core and outside reveal", () => {
    expect(home.indexOf("<Sectors")).toBeGreaterThan(home.indexOf("<HomeArticles"));
  });
});
