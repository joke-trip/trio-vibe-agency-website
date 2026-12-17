import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { presentedArabic } from "@/lib/presented-lang";

const read = (path: string) => readFileSync(join(process.cwd(), path), "utf8");
const css = read("src/styles.css");

describe("iPhone acceptance blockers 2026-12-17", () => {
  it("logo marquee: no masked viewport, three explicit groups, 3d loop", () => {
    expect(css).not.toContain("mask-image: linear-gradient(to right, transparent, black 2%");
    expect(css).toContain("transform: translate3d(-100%, 0, 0)");
    const partners = read("src/components/sections/partners/index.tsx");
    expect(partners).toContain("{[0, 1, 2].map((copy)");
    expect(partners).toContain("eager");
    expect(partners).toContain("priority={index < 8}");
    // Failed logos reveal the fallback name instead of a dark placeholder.
    expect(read("src/routes/__root.tsx")).toContain('includes("/brand-logos/")');
  });

  it("stats rest on near-black, not the orange circle", () => {
    expect(css).toContain(".results-strip");
    expect(css).toContain("rgb(5 4 3/0.94)");
    const proof = read("src/components/sections/proof/index.tsx");
    expect(proof).toContain("results-strip grid");
    expect(proof).toContain("eyebrow proof-eyebrow");
  });

  it("results strip: no grid dividers, no underline under any number", () => {
    const proof = read("src/components/sections/proof/index.tsx");
    const about = read("src/components/sections/about/index.tsx");
    const counter = read("src/components/ui/counter.tsx");
    for (const source of [proof, about]) {
      expect(source).toContain("results-strip grid grid-cols-2");
      expect(source).not.toContain("border-y border-border lg:grid-cols-4");
      expect(source).not.toContain("border-e");
      expect(source).not.toContain("border-b lg:border-b-0");
    }
    expect(counter).not.toContain("stat-bar");
    expect(css).not.toContain(".stat-bar");
  });

  it("service hierarchy: display > title > list-title, one list role", () => {
    expect(css).toContain("--type-display-size: clamp(2.35rem, 7vw, 3.4rem)");
    expect(css).toContain("--type-list-title-size: 1.125rem");
    expect(css).toContain("@utility type-list-title");
    expect(read("src/components/sections/service-index.tsx")).toContain(
      "type-list-title col-start-2",
    );
  });

  it("dir follows presented matches, not the pending URL", () => {
    const en = [{ routeId: "/$lang", params: { lang: "en" } }];
    const ar = [{ routeId: "/$lang", params: { lang: "ar" } }];
    // Back /en -> /ar while loaders pending: content still English.
    expect(presentedArabic({ location: { pathname: "/ar" }, matches: en })).toBe(false);
    expect(presentedArabic({ location: { pathname: "/ar" }, matches: ar })).toBe(true);
    expect(presentedArabic({ location: { pathname: "/ar/missing" }, matches: [] })).toBe(true);
    expect(presentedArabic({ location: { pathname: "/admin" }, matches: [] })).toBe(false);
    expect(read("src/routes/__root.tsx")).toContain("select: presentedArabic");
  });
});
