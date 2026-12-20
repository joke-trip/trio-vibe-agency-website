import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const read = (path: string) => readFileSync(join(process.cwd(), path), "utf8");
const sectors = read("src/components/sections/sectors/index.tsx");
const home = read("src/lib/home.functions.ts");
const css = read("src/styles.css");
const emblaCss = read("src/components/ui/embla.css");

describe("sectors portrait wall 2026-12-17", () => {
  it("loads a bounded company-grouped wall instead of one cover", () => {
    expect(home).toContain("loadSectorWall");
    expect(home).toContain("loadSectorIndex");
    expect(home).toContain("pickedIds.slice(0, 48)");
    expect(home).toContain("MEDIA_BRAND[row.storage_path]");
    expect(home).toContain("BRAND_GROUPS.map((group) => group.slug)");
    expect(home).not.toContain("const sectorWall: never[] = []");
  });

  it("renders two opposite full-bleed portrait rows with no pause button", () => {
    expect(sectors).toContain('sector-wall-row-${rowIndex === 0 ? "forward" : "reverse"}');
    expect(sectors).toContain('aspectRatio="3 / 4"');
    expect(sectors).toContain("eager");
    expect(sectors).not.toContain("textSafe");
    expect(sectors).not.toContain("card-surface");
    // No visible pause/play button (owner, 2026-12-19); invisible
    // hover/focus/touch pause remains and touch resumes on release.
    expect(sectors).not.toContain("Pause sectors");
    expect(sectors).not.toContain("userPaused");
    expect(sectors).not.toContain("aria-pressed");
    expect(sectors).toContain("onTouchEnd={() => setTouchPaused(false)}");
    expect(sectors).toContain("speed: SLIDER_MOTION.autoScrollSpeed");
    expect(sectors).toContain("inert: true");
    // Embla AutoScroll loops replace the CSS keyframe rows: row 0
    // forward, row 1 backward, drag-free, duplicates inert.
    expect(sectors).toContain("AutoScroll");
    expect(sectors).toContain('rowIndex === 0 ? ("forward" as const) : ("backward" as const)');
    expect(sectors).toContain("loop: true");
    expect(sectors).toContain("dragFree: true");
    expect(sectors).not.toContain("sector-wall-group");
    const wallCss = css.split("/* Sectors wall:")[1]!.split("/* --- 2. Section rhythm:")[0]!;
    // No live backdrop blur in the wall (explicit `none` resets from the
    // below-hero redesign are fine and keep iOS paint cheap).
    expect(wallCss).not.toMatch(/backdrop-filter:\s*blur/);
    expect(wallCss).not.toContain("mask-image:");
    // Reduced motion: no autoscroll (JS) and the viewport stays
    // overflow-hidden instead of the legacy manual-scroll fallback.
    expect(emblaCss).toContain(".sector-wall-row.embla-viewport");
    expect(emblaCss).toContain("prefers-reduced-motion: reduce");
  });

  it("pins the LTR track inside the RTL page so rows wrap forever", () => {
    // Real desktop acceptance: Arabic row one slid out and emptied in
    // ~15s and row two never appeared, because the w-max rows anchored
    // to the RTL inline-start edge. The bleed must force LTR + a
    // physical left margin in both languages.
    const wallCss = css.split("/* Sectors wall:")[1]!.split("/* --- 2. Section rhythm:")[0]!;
    expect(wallCss).toContain("direction: ltr;");
    expect(wallCss).toContain("margin-inline: calc(50% - 50vw);");
    expect(wallCss).not.toContain("margin-left: calc(50% - 50vw);");
    expect(sectors).toContain('dir="ltr"');
    // Overlay text wraps instead of truncating long company names.
    expect(sectors).not.toContain("block truncate");
    expect(sectors).toContain("line-clamp-2");
  });
});
