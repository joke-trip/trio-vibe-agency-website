import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const read = (path: string) => readFileSync(new URL(path, import.meta.url), "utf8");

// Regression guard (2026-12-17 iPhone acceptance): a long-lived iPhone
// session kept showing pre-fix HTML/CSS (orange disc, sharp text behind
// the header, duplicate footer CTA) while desktop and live HTML were
// already fixed. The version poll seeded "known" from its first HEAD
// response, so a stale BFCache session adopted the new deploy as its
// own version and never reloaded.
describe("deploy freshness for stale iPhone sessions", () => {
  it("client compares its embedded build id, not the first HEAD response", () => {
    const root = read("../routes/__root.tsx");
    expect(root).toContain("__TV_BUILD_ID__");
    expect(root).not.toContain("let known: string | null = null;");
    expect(root).toContain('res.headers.get("x-tv-version")');
    expect(root).toContain("tv-version-reloaded");
  });

  it("server answers the build commit SHA in x-tv-version", () => {
    const server = read("../server.ts");
    const buildFirst = server.indexOf("__TV_BUILD_ID__");
    const cfFallback = server.indexOf("CF_VERSION_METADATA");
    expect(buildFirst).toBeGreaterThan(-1);
    expect(cfFallback).toBeGreaterThan(buildFirst);
  });

  it("HTML revalidates explicitly; hashed assets stay immutable", () => {
    const edge = read("../lib/edge-cache.ts");
    const server = read("../server.ts");
    expect(edge).toContain("public, no-cache, max-age=0, must-revalidate, stale-if-error=86400");
    expect(server).toContain("public, no-cache, max-age=0, must-revalidate, stale-if-error=86400");
    expect(server).toContain("public, max-age=31536000, immutable");
  });

  it("header/results/partner glass stays dark enough if iOS drops blur", () => {
    const css = read("../styles.css");
    const bar = css.match(/\.hdr-bar \{([^}]*)\}/)?.[1] ?? "";
    expect(bar).toContain("rgb(5 4 3 / 0.62)");
    expect(bar).toContain("-webkit-backdrop-filter: blur(24px)");
    const strip = css.match(/\.results-strip \{([^}]*)\}/)?.[1] ?? "";
    expect(strip).toContain("rgb(5 4 3 / 0.92)");
    const card = css.match(/\.partner-card \{([^}]*)\}/)?.[1] ?? "";
    expect(card).toContain("rgb(5 4 3 / 0.82)");
  });
});
