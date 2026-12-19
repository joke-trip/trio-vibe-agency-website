import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const css = readFileSync("src/styles.css", "utf8");
const brandLogo = readFileSync("src/components/ui/brand-logo.tsx", "utf8");
const partners = readFileSync("src/components/sections/partners/index.tsx", "utf8");

describe("cleanup round 2026-12-17", () => {
  it("has no numbered legacy type/motion tokens", () => {
    expect(css).not.toMatch(/--(?:type-(?:size|leading|tracking|weight)|motion-time)-\d+/);
  });

  it("keeps only the budgeted infinite animations", () => {
    const infinite = [...css.matchAll(/animation:\s*([a-zA-Z-]+)[^;]*infinite/g)].map((m) => m[1]);
    expect(new Set(infinite)).toEqual(
      new Set([
        "pending-slide",
        "tvPendingPulse",
        "tvWelcomeFloat",
        "marquee-ltr",
        // Owner-chosen city-night background (2026-12-19, option 2):
        // image drift + fog movement.
        "tvCityDrift",
        "tvCityFog",
        // Owner-requested 3D gradient fade (2026-12-19): near-layer
        // drift + horizon glow breathing for layered depth.
        "tvCityDriftNear",
        "tvCityGlow",
        // Creative polish (2026-12-19): moon breathing, window
        // twinkle, wet-street reflection — opacity/transform only.
        "tvCityMoon",
        "tvCityTwinkle",
        "tvCityReflection",
        // One more touch (2026-12-19): rare slow shooting star.
        "tvCityShootingStar",
        "sector-wall-forward",
        // Owner-requested hero gang scene (2026-12-19): trio float and
        // cigar smoke replace the detective shot. Ember overlay removed
        // 2026-12-19 (read as an unprofessional dot).
        "tvTrioFloat",
        "tvCigarSmoke",
        // Hero declutter (2026-12-19): sector wire ticker replaces
        // the repeated identity/content/growth stage cards.
        "heroTicker",
      ]),
    );
  });

  it("renders the logo name fallback only after an image error", () => {
    expect(brandLogo).toContain("const [failed, setFailed] = useState(false)");
    expect(brandLogo).toContain("{failed ? (");
    expect(brandLogo).toContain("setFailed(true)");
  });

  it("never clamps partner names", () => {
    expect(partners).not.toContain("line-clamp");
    expect(partners).toContain("min-h-[8.5rem]");
  });
});
