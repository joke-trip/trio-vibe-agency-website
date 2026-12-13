import type { BrandGroup } from "@/lib/brand-groups";
import type { Media } from "@/lib/content.types";

// Transparent, colour-unified logo extracted from the brand's own archive
// artwork (public/brand-logos/<slug>.svg): only the mark is visible, in
// one unified Trio Vibe warm white (#FFF7ED), with no rectangular background. Admin media
// overrides keep working for grouping/naming; unknown custom slugs fall
// back to an initial.
export function BrandLogo({ brand, lang, size = "md" }: { brand: BrandGroup; items?: Media[]; lang: "ar" | "en"; size?: "sm" | "md" }) {
  const name = lang === "ar" ? brand.name_ar : brand.name_en;
  const box = size === "sm" ? "h-12 w-24" : "h-20 w-36";
  return (
    <span className={`${box} flex shrink-0 items-center justify-center`}>
      <img
        src={`/brand-logos/${brand.slug}.svg`}
        alt={lang === "ar" ? `لوجو ${name}` : `${name} logo`}
        loading="lazy"
        decoding="async"
        className="max-h-full max-w-full object-contain drop-shadow-[0_2px_10px_rgba(249,115,22,0.22)]"
        onError={(event) => { event.currentTarget.style.display = "none"; }}
      />
    </span>
  );
}
