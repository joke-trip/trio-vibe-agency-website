import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { brandCaptionRepeatsLogo } from "@/lib/brand-groups";

const read = (path: string) => readFileSync(join(process.cwd(), path), "utf8");
const css = read("src/styles.css");
const brandLogo = read("src/components/ui/brand-logo.tsx");
const partners = read("src/components/sections/partners/index.tsx");
const emblaCss = read("src/components/ui/embla.css");

describe("partners logo strip ghost names + floating glass cards 2026-12-17", () => {
  it("shows only the mark region where the asset bakes in the name", () => {
    // Affected on real devices: Ever Young, AlKhalid, ANGY, Rosel,
    // Dr Marwa, YOUTH (desktop EN) and إيفر يونج/الخالد/مارفي/الهرم/مجاز
    // (iPhone AR). The name is baked into the R2 asset; the caption was
    // the second copy, not the error fallback.
    for (const slug of ["alkhalid-clinic", "angy-clinics"]) {
      expect(brandLogo).toMatch(new RegExp(`"?${slug}"?: \\[`));
    }
    expect(brandLogo).toContain("LOGO_MARK_CROP");
    // Exact crop edges rechecked enlarged pixel by pixel 2026-12-17:
    // no letter fragment may survive and no mark may be cut.
    expect(brandLogo).toContain('"alkhalid-clinic": [0, 0, 320, 164]');
    expect(brandLogo).toContain('"monsef-eye-clinic": [0, 8, 106, 64]');
    expect(brandLogo).toContain('"pure-cosmetics": [77, 0, 148, 146]');
    // No rectangle separates these marks from the baked name without
    // cutting the mark, so they render full with caption suppressed.
    const cropTable = brandLogo.split("const LOGO_MARK_CROP")[1]!.split("};")[0]!;
    expect(cropTable).not.toContain('"dr-marwa-el-sayed"');
    expect(cropTable).not.toContain('"marvy-clinic"');
    // Ever Young/YOUTH/Geely render full: crop-edge fragments were
    // confirmed on real devices after 9b5200e, and YOUTH's mark and
    // baked Y share the x=139 column, so no rectangle separates them.
    expect(cropTable).not.toContain('"ever-young"');
    expect(cropTable).not.toContain("youth:");
    expect(cropTable).not.toContain("geely:");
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
    expect(brandCaptionRepeatsLogo("ever-young", "ar")).toBe(true);
    expect(brandCaptionRepeatsLogo("ever-young", "en")).toBe(true);
    expect(brandCaptionRepeatsLogo("youth", "ar")).toBe(true);
    expect(brandCaptionRepeatsLogo("youth", "en")).toBe(true);
    expect(brandCaptionRepeatsLogo("geely", "ar")).toBe(true);
    expect(brandCaptionRepeatsLogo("geely", "en")).toBe(true);
    expect(brandCaptionRepeatsLogo("elharam", "en")).toBe(false);
    for (const slug of [
      "dr-marwa-el-sayed",
      "marvy-clinic",
      "baqiyat",
      "liver-kidney-association",
    ]) {
      expect(brandCaptionRepeatsLogo(slug, "ar")).toBe(true);
      expect(brandCaptionRepeatsLogo(slug, "en")).toBe(true);
    }
    // Owner 2026-12-19 superseded suppression: every card shows the
    // same name caption under the logo for a consistent strip.
    expect(partners).toContain("partner-caption");
    expect(partners).not.toContain('brandCaptionRepeatsLogo(brand.slug, lang) ? "" : name');
  });

  it("keeps the strip moving with floating transparent glass cards", () => {
    // Embla AutoScroll loop (replacing the CSS marquee): three copies
    // of the brand set as individual slides, so the loop always has
    // content covering the viewport at every phase (one set is
    // ~3344px mobile / ~4224px desktop incl. gaps), duplicates stay
    // aria-hidden/inert, and the row is drag-free draggable.
    expect(partners).toContain("{[0, 1, 2].map((copy)");
    expect(partners).toContain("embla-container");
    expect(partners).toContain("AutoScroll");
    expect(partners).toContain("loop: true");
    expect(partners).toContain("dragFree: true");
    expect(partners).toContain("inert: true");
    expect(partners).not.toContain("marquee-group");
    expect(emblaCss).toContain(".embla-viewport");
    expect(emblaCss).toContain("overflow: hidden");
    expect(emblaCss).toContain("touch-action: pan-y pinch-zoom");
    // Owner-rejected contiguous dark tiles stay gone: cards float with
    // breathing room, transparent glass, lit rim and depth shadow, and
    // the logo itself sits on no solid plate.
    expect(partners).toContain("partner-card group me-3 flex");
    expect(partners).toContain("sm:me-4");
    expect(partners).toContain("sm:w-44");
    expect(partners).toContain('size="strip"');
    expect(partners).toContain("plate={false}");
    expect(partners).not.toContain("partner-tile");
    expect(css).toContain(".partner-card {");
    expect(css).toContain(".partner-card::before");
    expect(css).toContain(".brand-logo-bare");
    expect(css).not.toContain(".partner-tile");
    // Edge softening is gradient veils, never mask-image (iOS paint).
    expect(css).toContain(".partners-viewport::before");
    expect(css).toContain("linear-gradient(90deg, rgb(5 4 3 / 0.85), transparent)");
    const partnersCss = css.split("/* Partners strip:")[1]!.split("/* Results strip:")[0]!;
    expect(partnersCss).not.toContain("backdrop-filter:");
    expect(partnersCss).not.toContain("mask-image:");
    expect(partnersCss).not.toContain("nth-child(even)");
    // Glass must read transparent over the page: ambient light behind
    // the strip, stronger alpha/highlight/sheen, per-logo optical
    // scale, and MARVY framed as its arch (real desktop acceptance:
    // flat near-opaque black tiles).
    expect(partnersCss).toContain(
      "radial-gradient(60% 120% at 50% 0%, rgb(249 115 22 / 0.06), transparent 100%)",
    );
    expect(partnersCss).toContain(".partner-card::after");
    expect(partnersCss).toContain('[data-logo-slug="marvy-clinic"]');
    expect(brandLogo).toContain("LOGO_OPTICAL_SCALE");
    expect(brandLogo).toContain('"anchor-construction": [68, 0, 214, 196]');
  });
});

describe("partners compact trust strip 2026-12-17", () => {
  it("keeps cards compact and has no pause button", () => {
    // Owner: the section was oversized; cards shrink and the heading
    // drops a role. The pause/play button is gone entirely
    // (2026-12-19) — no visible motion control in the head row.
    expect(partners).toContain("h-44 w-[8.75rem]");
    expect(partners).toContain("sm:h-48 sm:w-44");
    expect(partners).toContain('className="type-card-title mt-1"');
    expect(partners).not.toContain("Pause logo strip");
    expect(partners).not.toContain("userPaused");
    expect(partners).not.toContain("aria-pressed");
    expect(partners).not.toContain("min-h-11 shrink-0 items-center gap-2");
    expect(brandLogo).toContain('"strip"');
    expect(brandLogo).toContain("h-20 w-[7.5rem]");
    // Invisible pause behaviour remains and self-resumes:
    // hover/focus/touch (touch ends -> resumes), shared marquee pace.
    expect(partners).toContain("onMouseEnter={() => setHoverPaused(true)}");
    expect(partners).toContain("onTouchStart={() => setTouchPaused(true)}");
    expect(partners).toContain("onTouchEnd={() => setTouchPaused(false)}");
    expect(partners).toContain("speed: SLIDER_MOTION.autoScrollSpeed");
  });
});
