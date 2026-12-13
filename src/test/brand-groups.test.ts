import { describe, expect, it } from "vitest";
import { BRAND_GROUPS, MEDIA_BRAND, brandForMedia } from "@/lib/brand-groups";
import type { Media } from "@/lib/content.types";

describe("brand groups", () => {
  it("covers all 148 sector archive images exactly once across 26 companies", () => {
    const paths = Object.keys(MEDIA_BRAND);
    expect(paths).toHaveLength(148);
    expect(new Set(paths).size).toBe(148);
    expect(BRAND_GROUPS).toHaveLength(26);
    const slugs = new Set(BRAND_GROUPS.map((g) => g.slug));
    expect(Object.values(MEDIA_BRAND).every((slug) => slugs.has(slug))).toBe(true);
    expect(BRAND_GROUPS.every((g) => g.confirmed)).toBe(true);
    expect(BRAND_GROUPS.find((g) => g.slug === "dr-nader-dawoud")?.name_ar).toBe("دكتور نادر داوود");
    expect(slugs.has("rosel") && slugs.has("nove-clinic")).toBe(true);
  });

  it("admin brand fields override the built-in map", () => {
    const item = { storage_path: "originals/x.jpg", brand_slug: "custom", brand_name_en: "Custom Co", brand_name_ar: "شركة مخصصة", brand_logo_crop: "0.1,0.1,0.2,0.1" } as unknown as Media;
    const brand = brandForMedia(item, "construction");
    expect(brand?.name_en).toBe("Custom Co");
    expect(brand?.logoCrop).toEqual([0.1, 0.1, 0.2, 0.1]);
  });
});
