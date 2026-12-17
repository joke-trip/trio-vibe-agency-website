import { describe, expect, it } from "vitest";
import {
  BRAND_GROUPS,
  MEDIA_BRAND,
  REMOVED_BRAND_SLUGS,
  brandForMedia,
  isRemovedMedia,
} from "@/lib/brand-groups";
import type { Media } from "@/lib/content.types";

describe("brand groups", () => {
  it("covers all 142 shown sector archive images exactly once across 22 companies", () => {
    const paths = Object.keys(MEDIA_BRAND);
    expect(paths).toHaveLength(142);
    expect(new Set(paths).size).toBe(142);
    expect(BRAND_GROUPS).toHaveLength(22);
    const slugs = new Set(BRAND_GROUPS.map((g) => g.slug));
    expect(Object.values(MEDIA_BRAND).every((slug) => slugs.has(slug))).toBe(true);
    expect(BRAND_GROUPS.every((g) => g.confirmed)).toBe(true);
    expect(BRAND_GROUPS.find((g) => g.slug === "dr-nader-dawoud")?.name_ar).toBe(
      "دكتور نادر داوود",
    );
    expect(slugs.has("rosel")).toBe(true);
    // Owner removed <3-image companies (2026-12-14), charity exempt.
    for (const removed of REMOVED_BRAND_SLUGS) expect(slugs.has(removed)).toBe(false);
    expect(slugs.has("liver-kidney-association")).toBe(true);
    expect(isRemovedMedia({ storage_path: "originals/automotive/1-0f57466b.jpg" })).toBe(true);
    expect(
      isRemovedMedia({
        storage_path:
          "originals/nonprofit-charity/whatsapp-image-2026-12-07-at-11-07-27-pm-6750ee11.jpg",
      }),
    ).toBe(false);
  });

  it("admin brand fields override the built-in map", () => {
    const item = {
      storage_path: "originals/x.jpg",
      brand_slug: "custom",
      brand_name_en: "Custom Co",
      brand_name_ar: "شركة مخصصة",
      brand_logo_crop: "0.1,0.1,0.2,0.1",
    } as unknown as Media;
    const brand = brandForMedia(item, "construction");
    expect(brand?.name_en).toBe("Custom Co");
    expect(brand?.logoCrop).toEqual([0.1, 0.1, 0.2, 0.1]);
  });
});
