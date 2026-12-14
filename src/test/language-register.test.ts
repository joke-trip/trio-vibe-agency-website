import { describe, expect, it } from "vitest";
import { cleanLegacyArabic, localized } from "@/lib/content.types";

// One Egypt+Gulf register: DB/admin copy must not leak phonetic
// transliteration (الكيس ستاديز / البورتفليو / كريتيف) to visitors.
describe("arabic register normalization", () => {
  it("rewrites transliteration in localized DB fields", () => {
    const row = {
      title_ar: "الكيس ستاديز في البورتفليو — كريتيف الحملة والأوت دور",
      title_en: "Case studies",
    };
    const ar = localized(row, "title", "ar");
    expect(ar).toContain("دراسات الحالة");
    expect(ar).toContain("معرض الأعمال");
    expect(ar).toContain("محتوى إعلاني");
    expect(ar).toContain("الإعلانات الخارجية");
    expect(ar).not.toMatch(/الكيس ستاديز|البورتفليو|كريتيف|الأوت دور/);
  });

  it("rewrites transliteration in alt/caption free text", () => {
    expect(cleanLegacyArabic("صورة من البورتفليو، ليست كريتيف العميل")).toBe(
      "صورة من معرض الأعمال، ليست تصميم العميل نفسه",
    );
  });
});
