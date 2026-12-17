import type { CaseGalleryImage } from "@/lib/case-studies-detail";

// Pair derivation for the before/after slider, kept out of the
// component file so Fast Refresh only sees the component there.

export type BeforeAfterPair = {
  key: string;
  label_en: string;
  label_ar: string;
  before: CaseGalleryImage;
  after: CaseGalleryImage;
};

const pairLabels: Record<string, { en: string; ar: string }> = {
  home: { en: "Homepage", ar: "الصفحة الرئيسية" },
  courses: { en: "Course cards", ar: "كروت الكورسات" },
  "course-page": { en: "Course page", ar: "صفحة الكورس" },
  mobile: { en: "Mobile", ar: "الموبايل" },
};

export function beforeAfterPairs(gallery: CaseGalleryImage[]): BeforeAfterPair[] {
  const pairs: BeforeAfterPair[] = [];
  for (const img of gallery) {
    const match = img.src.match(/before-([a-z-]+)\.webp$/);
    if (!match) continue;
    const key = match[1]!;
    const after = gallery.find((g) => g.src.endsWith(`after-${key}.webp`));
    if (!after) continue;
    const label = pairLabels[key] ?? { en: key, ar: key };
    pairs.push({ key, label_en: label.en, label_ar: label.ar, before: img, after });
  }
  return pairs;
}
