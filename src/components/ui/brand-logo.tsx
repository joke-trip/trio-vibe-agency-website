import type { BrandGroup } from "@/lib/brand-groups";
import type { Media } from "@/lib/content.types";

// Logo chip cropped from the brand's own archive image (no external logo
// files): the representative image is shown through a background window
// positioned on the logo area recorded in brand-groups.ts.
export function BrandLogo({ brand, items, lang, size = "md" }: { brand: BrandGroup; items: Media[]; lang: "ar" | "en"; size?: "sm" | "md" }) {
  const source = items.find((item) => item.storage_path === brand.logoPath) ?? items[0];
  const [x, y, w, h] = brand.logoCrop;
  const name = lang === "ar" ? brand.name_ar : brand.name_en;
  const box = size === "sm" ? "h-9 w-14" : "h-14 w-24";
  if (!source?.src) {
    return <span aria-hidden className={`${box} flex shrink-0 items-center justify-center rounded-lg border border-border bg-card font-display text-sm font-bold text-primary`}>{name.slice(0, 1)}</span>;
  }
  return (
    <span
      role="img"
      aria-label={lang === "ar" ? `لوجو ${name}` : `${name} logo`}
      className={`${box} shrink-0 rounded-lg border border-border bg-card bg-no-repeat`}
      style={{
        backgroundImage: `url("${source.src}")`,
        backgroundSize: `${100 / w}% ${100 / h}%`,
        backgroundPosition: `${w >= 1 ? 0 : (x / (1 - w)) * 100}% ${h >= 1 ? 0 : (y / (1 - h)) * 100}%`,
      }}
    />
  );
}
