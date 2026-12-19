import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// Source assertions compare against whitespace-compacted source so
// Prettier formatting (line wraps, spacing around punctuation) does
// not break them; expectations below are written in the same compact
// form. Content is unchanged — only whitespace is normalized.
const compactSource = (source: string) =>
  source
    .replace(/\s+/g, " ")
    .replace(/ ?([{}();:,]) ?/g, "$1")
    .replace(/ \./g, ".");
const read = (p: string) => compactSource(readFileSync(p, "utf8"));

describe("frontend fix round 2026-12-15", () => {
  it("reel stays lazy until the visitor presses play", () => {
    // MP4 conversion is prepared locally, but the GitHub connector cannot
    // push binary files; keep the text reel until it can move to R2.
    expect(compactSource(readFileSync("src/lib/case-studies-detail.ts", "utf8"))).toContain(
      "site/v1/case-studies/proenglish-uae/reel.mp4",
    );
    const slug = read("src/routes/$lang.work.case.$slug.tsx");
    expect(slug).toContain("setPlaying(true)");
  });
  it("partner logos render mark crops via SVG image, with name fallback", () => {
    const logo = read("src/components/ui/brand-logo.tsx");
    // SVG <image> has no lazy loading; every strip logo is a small WebP
    // and loading them all prevents blank plates mid-marquee.
    expect(logo).toContain("<image");
    expect(logo).toContain("onError={()=> setFailed(true)}");
    expect(read("src/components/sections/partners/index.tsx")).toContain(
      "eager priority={index < 8}",
    );
  });
  it("offscreen observers defer past hydration", () => {
    // Both observers arm via armAfterHydration (load + DOM-mutation
    // quiet period): fixed timers/idle fired while the lazy home
    // route was still hydrating, toggling data-anim-offscreen on
    // not-yet-hydrated nodes (hydration mismatch, measured in local
    // Chromium emulation 2026-12-17).
    expect(read("src/routes/__root.tsx")).toContain("armAfterHydration(start)");
    expect(read("src/components/layout/background-glow.tsx")).toContain("armAfterHydration(arm)");
  });
  it("hero entrance delays stay under half a second", () => {
    const hero = read("src/components/sections/hero/index.tsx");
    for (const m of hero.matchAll(/animationDelay: "([\d.]+)s"/g)) {
      expect(Number(m[1])).toBeLessThan(0.5);
    }
  });
  it("auth touch targets and input size meet the floor", () => {
    const auth = read("src/routes/auth.tsx");
    expect(auth).toContain("size-11");
    expect(auth).toContain("min-h-12");
    expect(auth).toContain("text-base");
  });
  it("mobile backdrop budget and tab-hidden pause exist", () => {
    const css = read("src/styles.css");
    expect(css).toContain("@media(max-width:768px)");
    expect(css).toContain("html.tab-hidden *");
  });
});

describe("frontend follow-up: fonts, home presentation", () => {
  it("dev fs allow-list covers symlinked node_modules fonts", () => {
    expect(read("vite.config.ts")).toContain('fs:{allow:[".."]}');
  });
  it("home has no jump nav above results", () => {
    const home = read("src/components/sections/home-page.tsx");
    expect(home).not.toContain("home-jump-nav");
    expect(home).not.toContain('aria-label={lang === "en" ? "On this page"');
    expect(read("src/styles.css")).toContain("scroll-margin-top:var(--header-clearance)");
  });

  it("no duplicate name-chip or jump indexes anywhere", () => {
    const files = [
      "src/components/sections/work/case-studies.tsx",
      "src/components/sections/testimonials/index.tsx",
      "src/components/sections/service-index.tsx",
      "src/routes/$lang.work.case.$slug.tsx",
      "src/routes/$lang.work.index.tsx",
    ]
      .map(read)
      .join("\n");
    for (const gone of [
      "فهرس شهادات العملاء",
      "Testimonial index",
      "كل دراسات الحالة",
      "All case studies",
      "مجموعات الخدمات",
      "Service groups",
      "أقسام الحالة",
      "Case sections",
      "أقسام معرض الأعمال",
      "Portfolio sections",
      "WorkJumpNav",
      "chip-link",
    ])
      expect(files).not.toContain(gone);
    expect(read("src/styles.css")).not.toContain(".chip-link");
  });
});

describe("pinch-zoom guard 2026-12-16", () => {
  it("flags zoom from visualViewport and calms layers while zoomed", () => {
    const root = read("src/routes/__root.tsx");
    expect(root).toContain("visualViewport");
    expect(root).toContain('classList.toggle("is-zoomed"');
    const css = read("src/styles.css");
    expect(css).toContain("html.is-zoomed.tv-bg");
    expect(css).toContain("animation-play-state:paused !important");
    // Zoom must never be disabled for accessibility.
    expect(root).not.toContain("user-scalable=no");
    expect(root).not.toContain("maximum-scale");
  });
});

describe("living hologram background 2026-12-16", () => {
  it("is pure CSS transform/opacity with reduced-motion and tab-hidden pause", () => {
    const comp = read("src/components/layout/background-glow.tsx");
    expect(comp).not.toContain("motion/react");
    // Hologram leftovers deleted 2026-12-19 (Proposal 2 hero merge).
    expect(comp).not.toContain("tv-holo-ring");
    expect(comp).not.toContain("tv-holo-orbit");
    expect(comp).not.toContain("tv-holo-floor");
    const css = read("src/styles.css");
    expect(css).not.toContain("@keyframes tvHoloSheen");
    expect(css).not.toContain(".tv-evidence-ring");
    expect(css).not.toContain(".tv-bg-glow");
    expect(css).toContain(".tv-bg *{animation:none !important;}");
    expect(css).toContain("html.tab-hidden.tv-bg *");
  });
});
