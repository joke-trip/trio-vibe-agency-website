import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const read = (path: string) => readFileSync(path, "utf8");

describe("translucent glass header 2026-12-17", () => {
  it("has no solid black scrim behind or around the floating bar", () => {
    const css = read("src/styles.css");
    // No veil at all: mask+backdrop-filter drops on iOS and the
    // edge-to-edge strip painted a slab behind the RTL logo.
    expect(css).not.toMatch(/\.site-header::before \{/);
  });

  it("keeps the header out of backdrop-root isolation so iOS blur samples the page", () => {
    const css = read("src/styles.css");
    expect(css).not.toMatch(/\.site-header \{[^}]*isolation: isolate/);
    // The bar itself must not be isolated either (its own backdrop root).
    const barRule = css.match(/\.hdr-bar \{([^}]*)\}/)?.[1] ?? "";
    expect(barRule).not.toContain("isolation");
    // Owner pick 2026-12-17 (option 1, clean balanced): no dark glass
    // plate behind the logo — no capsule inside the capsule. Contrast
    // comes from the bar glass blur plus a soft artwork drop shadow.
    const logo = css.match(/\.hdr-logo \{\s*background: transparent;[^}]*\}/)?.[0] ?? "";
    expect(logo).toContain("background: transparent");
    expect(logo).not.toContain("rgb(5 4 3 / 0.62)");
    expect(css).toMatch(/\.hdr-logo img \{[^}]*drop-shadow/);
    const header = read("src/components/layout/site-header.tsx");
    expect(header).toContain("w-[118px]");
    expect(header).toContain("xl:w-[148px]");
  });

  it("renders the pill, language toggle and burger as real glass", () => {
    const css = read("src/styles.css");
    const bar = css.match(/\.hdr-bar \{([^}]*)\}/)?.[1] ?? "";
    expect(bar).toContain("rgb(5 4 3 / 0.62)");
    expect(bar).toContain("backdrop-filter: blur(24px) saturate(1.45)");
    expect(bar).not.toContain("#050403 !important");
    expect(css).toMatch(/\.hdr-burger \{[^}]*rgb\(5 4 3 \/ 0\.42\)/);
    // The compact language switch carries its own glass; the old
    // segmented shell (.hdr-lang) is gone from CSS and markup.
    expect(css).not.toContain(".hdr-lang");

    const header = read("src/components/layout/site-header.tsx");
    expect(header).not.toContain("border-primary/35 bg-[#050403]");
    expect(header).not.toContain("hdr-lang rounded-full border border-border bg-[#050403]");
    expect(header).not.toContain("border-primary/50 bg-[#050403]");
  });
});
