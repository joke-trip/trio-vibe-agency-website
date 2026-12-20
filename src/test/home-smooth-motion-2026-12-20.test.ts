import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { MOTION } from "@/lib/motion";

const read = (path: string) => readFileSync(join(process.cwd(), path), "utf8");
const home = read("src/components/sections/home-page.tsx");
const css = read("src/styles.css");

describe("home smooth motion 2026-12-20", () => {
  it("wraps every below-hero home block, never the hero or sectors", () => {
    // 12 blocks: proof, partners, cases, testimonials, situations,
    // services, pricing, process, about, downloads, guidance,
    // articles, final CTA is the 13th wrap.
    expect(home.match(/<HomeReveal>/g)?.length).toBe(14);
    const heroAt = home.indexOf("<Hero");
    const firstWrap = home.indexOf("<HomeReveal>");
    expect(heroAt).toBeGreaterThan(-1);
    expect(firstWrap).toBeGreaterThan(heroAt);
    // Sectors stays outside any HomeReveal (paused by Abdo).
    const sectorsAt = home.indexOf("<Sectors");
    const wrapBeforeSectors = home.lastIndexOf("<HomeReveal>", sectorsAt);
    const closeBeforeSectors = home.lastIndexOf("</HomeReveal>", sectorsAt);
    expect(closeBeforeSectors).toBeGreaterThan(wrapBeforeSectors);
  });

  it("section block motion is transform/opacity, 28px, 0.7s, portfolio ease", () => {
    expect(MOTION.duration.homeSection).toBe(0.7);
    expect(MOTION.distance.homeSection).toBe(28);
    expect(css).toContain('[data-home-reveal="armed"]');
    expect(css).toContain("transform: translateY(28px)");
    expect(css).toContain("opacity 0.7s cubic-bezier(0.22, 1, 0.36, 1)");
    expect(css).toContain('[data-home-reveal="settled"]');
  });

  it("inner heading/reveal motion is suppressed inside the block", () => {
    expect(read("src/components/ui/reveal.tsx")).toContain("useHomeSmooth");
    expect(read("src/components/ui/motion-extras.tsx")).toContain("homeSmooth");
    const homeReveal = read("src/components/ui/home-reveal.tsx");
    expect(homeReveal).toContain("IntersectionObserver");
    expect(homeReveal).not.toContain("gsap");
    expect(homeReveal).toContain("prefers-reduced-motion: reduce");
  });

  it("below-hero proof/partner images are not eager", () => {
    expect(read("src/components/sections/proof/index.tsx")).not.toContain("eager={index === 0}");
    expect(read("src/components/sections/partners/index.tsx")).not.toContain(
      "priority={index < 8}",
    );
  });
});
