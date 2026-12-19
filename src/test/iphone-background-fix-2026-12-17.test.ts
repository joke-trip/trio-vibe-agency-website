import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const css = readFileSync("src/styles.css", "utf8");
const root = readFileSync("src/routes/__root.tsx", "utf8");
const home = readFileSync("src/lib/home.functions.ts", "utf8");

describe("iPhone background/header/partners fix 2026-12-17", () => {
  it("fixed atmosphere is a real-fire image on black, never a solid disc", () => {
    const bg = css.match(/\.tv-bg \{([^}]*)\}/)?.[1] ?? "";
    expect(bg).toContain("#050403;");
    // Restrained round: fire masked to bottom edge, heavily darkened.
    expect(css).toContain("mask-image: linear-gradient(180deg, transparent 46%");
    expect(css).toContain("opacity: 0.34;");
    expect(css).toContain(".tv-fire-img {");
    expect(css).toContain("object-position: 50% 100%;");
    expect(bg).not.toContain("contain: strict");
    expect(bg).not.toContain("100lvh");
    expect(bg).not.toContain("100vw");
    // Critical first-paint copy matches, so no disc before main CSS.
    expect(root).toContain(".tv-fire-img{position:absolute");
    expect(root).not.toContain("contain:strict");
    // Dead body pseudos under the opaque layer stay deleted.
    expect(css).not.toMatch(/^body::before \{/m);
    expect(css).not.toMatch(/^body::after \{/m);
  });

  it("embers rise across the viewport; scrim darkens reading only", () => {
    expect(css).toContain("@keyframes tvEmberRise");
    expect(css).not.toContain(".tv-bg::before");
    const scrim = css.match(/\.tv-bg::after \{([^}]*)\}/)?.[1] ?? "";
    expect(scrim).toContain("rgb(5 4 3 / 0.62) 0%");
    expect(scrim).toContain("rgb(5 4 3 / 0.42) 100%");
  });

  it("header blur samples the page and no slab sits behind the logo", () => {
    const bar = css.match(/\.hdr-bar \{([^}]*)\}/)?.[1] ?? "";
    expect(bar).not.toContain("isolation");
    expect(bar).toContain("-webkit-backdrop-filter: blur(24px) saturate(1.45)");
    expect(bar).toContain("rgb(5 4 3 / 0.62) 62%");
    expect(css).not.toMatch(/\.site-header::before \{/);
    const logo = css.match(/\.hdr-logo \{\s*background: transparent;[^}]*\}/)?.[0] ?? "";
    expect(logo).toContain("background: transparent");
    expect(logo).toContain("box-shadow: none");
    expect(css).not.toContain("drop-shadow(0 0 10px rgb(5 4 3/0.45))");
  });

  it("partners section is dark glass, logos readable, no orange band", () => {
    const viewport = css.split("/* Partners strip:")[1] ?? "";
    expect(viewport).toContain("linear-gradient(180deg, rgb(5 4 3 / 0.55), rgb(5 4 3 / 0.72))");
    expect(viewport.split(".partner-card {")[0]).not.toContain("perspective");
    expect(viewport.split(".partner-card {")[0]).not.toContain("isolation: isolate");
    const card = css.match(/\.partner-card \{([^}]*)\}/)?.[1] ?? "";
    expect(card).toContain("rgb(5 4 3 / 0.82)");
    const sheen = css.match(/\.partner-card::after \{([^}]*)\}/)?.[1] ?? "";
    expect(sheen).toContain("background: none");
    expect(card).not.toContain("rotateX");
    expect(css).not.toContain(".hero-glow");
  });

  it("long-lived iPhone sessions pick up new deploys without manual cache clear", () => {
    expect(root).toContain('res.headers.get("x-tv-version")');
    expect(root).toContain("tv-version-reloaded");
    expect(root).toContain("event.persisted");
    expect(root).toContain("visibilitychange");
  });

  it("results panel stays near-black so numerals keep contrast on iPhone", () => {
    const strip = css.match(/\.results-strip \{([^}]*)\}/)?.[1] ?? "";
    expect(strip).toContain("rgb(5 4 3 / 0.92)");
    expect(strip).not.toContain("0.96");
  });

  it("home loader has a deadline with code fallback, never a long splash", () => {
    expect(home).toContain("HOME_LOAD_DEADLINE_MS = 3_500");
    expect(home).toContain("fallbackHomeContent");
    expect(root).toContain("setTimeout(hide,700)");
  });
});
