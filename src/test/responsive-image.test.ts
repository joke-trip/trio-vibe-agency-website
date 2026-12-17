import { describe, expect, it } from "vitest";
import { localSrcSet, localThumb, mediumDerivativeSrc } from "@/lib/responsive-image";

const webp =
  "https://media.triovibe.agency/optimized/x-480.webp 480w, https://media.triovibe.agency/optimized/x-800.webp 800w, https://media.triovibe.agency/optimized/x-1200.webp 1200w";
const avif =
  "https://media.triovibe.agency/optimized/x-480.avif 480w, https://media.triovibe.agency/optimized/x-800.avif 800w";

describe("mediumDerivativeSrc (img src fallback, never the >1 MB original)", () => {
  it("picks the 800w WebP derivative as the medium fallback", () => {
    expect(mediumDerivativeSrc(webp, avif)).toBe(
      "https://media.triovibe.agency/optimized/x-800.webp",
    );
  });
  it("picks the smallest width >= 800 when 800 itself is missing", () => {
    expect(mediumDerivativeSrc("https://m/x-480.webp 480w, https://m/x-1200.webp 1200w")).toBe(
      "https://m/x-1200.webp",
    );
  });
  it("falls back to the largest available below 800", () => {
    expect(mediumDerivativeSrc("https://m/x-480.webp 480w")).toBe("https://m/x-480.webp");
  });
  it("uses AVIF only when no WebP derivative exists", () => {
    expect(mediumDerivativeSrc("", avif)).toBe(
      "https://media.triovibe.agency/optimized/x-800.avif",
    );
    expect(mediumDerivativeSrc(undefined, undefined)).toBeUndefined();
    expect(mediumDerivativeSrc("", "")).toBeUndefined();
  });
  it("ignores malformed srcSet entries", () => {
    expect(mediumDerivativeSrc("garbage, https://m/x-800.webp 800w")).toBe("https://m/x-800.webp");
  });
});

describe("localThumb/localSrcSet", () => {
  it("maps a cover to its 480 variant and is idempotent", () => {
    const cover = "https://media.triovibe.agency/site/v2/articles/generated/agency-cost.webp";
    expect(localThumb(cover)).toBe(
      "https://media.triovibe.agency/site/v2/articles/generated/agency-cost-480.webp",
    );
    expect(localThumb(localThumb(cover))).toBe(localThumb(cover));
    expect(localSrcSet(cover)).toContain("agency-cost-480.webp 480w");
  });
  it("leaves non-local sources untouched", () => {
    expect(localThumb("https://media.triovibe.agency/originals/x.jpg")).toBe(
      "https://media.triovibe.agency/originals/x.jpg",
    );
  });
});
