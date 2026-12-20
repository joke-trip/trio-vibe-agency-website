import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
const home = readFileSync("src/components/sections/home-page.tsx", "utf8");
const css = readFileSync("src/styles.css", "utf8");
describe("buzzing exact home skeleton", () => {
  it("orders core sections like the reference and ends at articles", () => {
    const order = ["<Hero","<BuzzMarquee","<FeaturedProjects","<AboutTeaser","<ServiceSlider","<Proof","<Partners","<HomeArticles"];
    const positions = order.map((t) => home.indexOf(t));
    expect(positions.every((p) => p > -1)).toBe(true);
    expect([...positions].sort((a,b)=>a-b)).toEqual(positions);
    for (const tail of ["<Testimonials","<PricingSection","<Sectors","<CaseStudies","<HomeGuidance"]) expect(home).not.toContain(tail);
  });
  it("uses the small-text system and oversized hero", () => {
    expect(css).toContain("--buzz-eyebrow:.6875rem");
    expect(css).toContain("--buzz-body:.875rem");
    expect(css).toContain("clamp(4.2rem,13.5vw,10rem)");
    expect(css).toContain(".buzz-service-row");
    expect(css).toContain(".mobile-menu .hdr-menu-link");
  });
});
