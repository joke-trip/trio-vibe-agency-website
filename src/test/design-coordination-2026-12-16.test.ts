import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

// Design coordination round (2026-12-16): one button family incl. icon
// member, monotonic radius scale, semantic control tokens, base-layer
// touch floor, shared Lightbox on case pages, no decorative red.
// Source assertions compare against whitespace-compacted source so
// Prettier formatting (line wraps, spacing around punctuation) does
// not break them; expectations below are written in the same compact
// form. Content is unchanged — only whitespace is normalized.
const compactSource = (source: string) =>
  source
    .replace(/\s+/g, " ")
    .replace(/ ?([{}();:,]) ?/g, "$1")
    .replace(/ \./g, ".");
const read = (path: string) => compactSource(readFileSync(join(process.cwd(), path), "utf8"));
const css = read("src/styles.css");

describe("design tokens", () => {
  it("radius scale is monotonic: xl 16, 2xl 20, 3xl 28", () => {
    expect(css).toContain("--radius-xl:calc(var(--radius)+ 4px)");
    expect(css).toContain("--radius-2xl:calc(var(--radius)+ 8px)");
    expect(css).toContain("--radius-3xl:calc(var(--radius)+ 16px)");
  });

  it("brand colour utilities and semantic control tokens exist once", () => {
    expect(css).toContain("--color-orange-soft:var(--brand-orange-soft)");
    expect(css).toContain("--gradient-cta:linear-gradient(120deg");
    expect(css).toContain("--focus-offset:2px");
    expect(css).toContain("--dur-press:0.16s");
    expect(css).toContain("--dur-menu:0.24s");
    expect(css).toContain("--radius-input:1rem");
  });

  it("semantic type role utilities exist, old title utilities are gone", () => {
    for (const role of [
      "type-display",
      "type-title",
      "type-card-title",
      "type-lead",
      "type-body",
      "type-body-sm",
      "type-caption",
      "type-button-label",
    ]) {
      expect(css).toContain(`@utility ${role}`);
    }
    expect(css).not.toContain("@utility page-title");
    expect(css).not.toContain("@utility section-title");
    expect(css).not.toContain("@utility article-title");
  });
});

describe("button family", () => {
  it("icon member shares the family treatment", () => {
    expect(css).toContain(".btn-icon{");
    expect(css).toContain(".btn-icon-lg{width:var(--control-h)");
    expect(css).toContain("background:var(--gradient-cta)");
  });

  it("no stacked global min-height overrides remain", () => {
    expect(css).not.toContain("min-height:45px");
    expect(css).not.toContain("label{min-height:44px}");
    expect(css).not.toContain(".btn-primary,.btn-secondary{min-height:3rem}");
    // The 44px floor lives in @layer base so utilities win.
    expect(css).toContain('a,button,summary,[role="button"]{min-height:44px;}');
  });

  it("dead red pins and the misnamed hdr-red token are gone", () => {
    expect(css).not.toContain("--hdr-red");
    expect(css).not.toContain(".cta-pin");
    expect(css).not.toContain("oklch(55%.21 25)");
  });

  it("h4 joins the Arabic heading face", () => {
    expect(css).toContain(
      'html[dir="rtl"] h1,html[dir="rtl"] h2,html[dir="rtl"] h3,html[dir="rtl"] h4',
    );
  });

  it("Arabic letter-spacing reset spares LTR islands", () => {
    expect(css).toContain('html[dir="rtl"] *:not([dir="ltr"]):not([dir="ltr"] *)');
  });

  it("pre-hydration toggle is a real 44px target, not a 1px ghost", () => {
    expect(css).toContain(".prehydration-menu-toggle{position:absolute;inset-inline-end:1rem");
    expect(css).toContain("width:44px;height:44px");
  });
});

describe("component coordination", () => {
  it("case pages use the shared Lightbox, not a local dialog", () => {
    const page = read("src/routes/$lang.work.case.$slug.tsx");
    expect(page).toContain('import{Lightbox}from "@/components/ui/lightbox"');
    expect(page).toContain("<Lightbox items={lightboxItems}");
    expect(page).not.toContain('aria-modal="true"');
  });

  it("Portfolio nav link exposes disclosure state for keyboard users", () => {
    const header = read("src/components/layout/site-header.tsx");
    expect(header).not.toContain("aria-haspopup={hasDrop");
    expect(header).toContain("aria-expanded={hasDrop");
  });

  it("CTA uses the shared gradient with one interactive response", () => {
    const cta = read("src/components/ui/cta.tsx");
    expect(cta).toContain("bg-[image:var(--gradient-cta)]");
    expect(cta).toContain("type-button-label");
    expect(cta).toContain("whileTap");
    expect(cta).not.toContain("group-hover:-rotate-45");
    expect(cta).not.toContain("cta-pin");
  });

  it("BrandSelect accessible name includes the selected value", () => {
    const select = read("src/components/ui/brand-select.tsx");
    expect(select).toContain('aria-labelledby":`${labelId}${listId}-value`');
  });

  it("service slider has no pause button; invisible pause sources remain", () => {
    // Owner (2026-12-19): visible pause/play buttons are useless and
    // removed everywhere; hover/focus/touch-drag/offscreen/reduced
    // motion still pause invisibly and self-resume, arrows/dots stay.
    const slider = read("src/components/sections/service-slider.tsx");
    expect(slider).not.toContain("Pause slider");
    expect(slider).not.toContain("userPaused");
    expect(slider).toContain("onMouseEnter={()=> setInteractionPaused(true)}");
    expect(slider).toContain("onPointerUpCapture");
    expect(slider).toContain("SLIDER_MOTION.slideDuration");
    expect(slider).toContain("SLIDER_MOTION.serviceAutoplayDelayMs");
  });

  it("no decorative red utilities remain in components", () => {
    for (const path of [
      "src/components/sections/about/index.tsx",
      "src/components/sections/process/index.tsx",
      "src/components/ui/media-image.tsx",
      "src/routes/$lang.work.case.$slug.tsx",
    ]) {
      expect(read(path)).not.toMatch(/bg-red-|text-red-500|239,68,68/);
    }
  });
});
