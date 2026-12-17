import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { brandCaptionRepeatsLogo } from "@/lib/brand-groups";

const read = (path: string) => readFileSync(join(process.cwd(), path), "utf8");
const css = read("src/styles.css");
const brandLogo = read("src/components/ui/brand-logo.tsx");
const partners = read("src/components/sections/partners/index.tsx");

describe("partners logo strip ghost names + fill 2026-12-17", () => {
  it("shows only the mark region where the asset bakes in the name", () => {
    // Affected on real devices: Ever Young, AlKhalid, ANGY, Rosel,
    // Dr Marwa, YOUTH (desktop EN) and إيفر يونج/الخالد/مارفي/الهرم/مجاز
    // (iPhone AR). The name is baked into the R2 asset; the caption was
    // the second copy, not the error fallback.
    for (const slug of [
      "ever-young",
      "alkhalid-clinic",
      "angy-clinics",
      "dr-marwa-el-sayed",
      "youth",
      "marvy-clinic",
    ]) {
      expect(brandLogo).toMatch(new RegExp(`"?${slug}"?: \\[`));
    }
    expect(brandLogo).toContain("LOGO_MARK_CROP");
    expect(brandLogo).toContain("viewBox={`${cx} ${cy} ${cw} ${ch}`}");
    // Fallback name only after an actual image error.
    expect(brandLogo).toContain("{failed ? (");
    expect(brandLogo).toContain("onError={() => setFailed(true)}");
  });

  it("suppresses the caption only where the asset already reads as the name", () => {
    expect(brandCaptionRepeatsLogo("rosel", "en")).toBe(true);
    expect(brandCaptionRepeatsLogo("rosel", "ar")).toBe(true);
    expect(brandCaptionRepeatsLogo("majaz", "ar")).toBe(true);
    expect(brandCaptionRepeatsLogo("majaz", "en")).toBe(false);
    expect(brandCaptionRepeatsLogo("ever-young", "ar")).toBe(false);
    expect(brandCaptionRepeatsLogo("elharam", "en")).toBe(false);
    expect(partners).toContain('brandCaptionRepeatsLogo(brand.slug, lang) ? "" : name');
  });

  it("keeps the strip covered at every phase with per-group layers", () => {
    // Three identical groups, each travelling exactly one group width:
    // group width (3872px mobile / 4752px desktop) exceeds every
    // viewport up to 1920, so coverage never lapses, and no animated
    // layer is wider than one group (iOS tile blanking).
    expect(partners).toContain("{[0, 1, 2].map((copy)");
    expect(partners).toContain("marquee-group flex shrink-0");
    expect(css).toContain("transform: translate3d(-100%, 0, 0)");
    expect(css).toContain(".marquee-group {\n  animation: marquee-ltr 70s linear infinite;");
    expect(css).toContain(".marquee-track.is-paused .marquee-group");
    // Narrower mobile edge fades cannot read as side gaps.
    expect(css).toContain("width: 0.75rem");
  });
});
