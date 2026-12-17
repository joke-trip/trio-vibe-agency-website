import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const read = (path: string) => readFileSync(path, "utf8");

describe("iPhone acceptance remnants 2026-12-17", () => {
  it("filter strips carry no mask (iOS drops masked scroller paint)", () => {
    const css = read("src/styles.css");
    expect(css).not.toMatch(/\.filter-scroll \{[^}]*mask-image/);
    expect(css).not.toContain('html[dir="rtl"] .filter-scroll {');
  });

  it("sector wall peeks full-bleed, Construction unbroken", () => {
    const css = read("src/styles.css");
    expect(css).toContain(".sector-wall-bleed");
    expect(css).toContain("width: 100vw");
    const sectors = read("src/components/sections/sectors/index.tsx");
    expect(sectors).toContain("w-[9.25rem]");
    expect(sectors).toContain("[overflow-wrap:anywhere] [word-break:normal]");
  });

  it("sector prices carry the second dollar sign like home/pricing", () => {
    const sector = read("src/routes/$lang.work.$sector.tsx");
    for (const range of ["$250–$800", "$400–$1,200", "$1,000–$3,000"]) {
      expect(sector.split(range)).toHaveLength(3);
    }
  });

  it("header has no edge-to-edge veil slab; bar blur samples the page", () => {
    const css = read("src/styles.css");
    expect(css).not.toMatch(/\.site-header::before \{/);
    const bar = css.match(/\.hdr-bar \{([^}]*)\}/)?.[1] ?? "";
    expect(bar).not.toContain("isolation");
    expect(bar).toContain("backdrop-filter: blur(20px)");
  });

  it("work orphan pill is one column wide and centred; intro is filter-neutral", () => {
    for (const file of [
      "src/components/sections/work/case-grid.tsx",
      "src/components/sections/work/work-archive.tsx",
    ]) {
      expect(read(file)).toContain(
        "col-span-2 w-[calc((100%-0.5rem)/2)] justify-self-center sm:col-span-1 sm:w-auto",
      );
    }
    const work = read("src/routes/$lang.work.index.tsx");
    expect(work).not.toContain("ظاهرة كلها");
    expect(work).not.toContain("visible at once");
  });

  it("final CTA tag is visible in flow on phones", () => {
    const home = read("src/components/sections/home-page.tsx");
    expect(home).toContain('className="relative z-10 mb-3 lg:hidden"');
    expect(home).toContain('tag={lang === "en" ? "Your move." : "دورك الآن."}');
  });
});
