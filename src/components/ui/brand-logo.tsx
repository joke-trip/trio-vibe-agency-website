import type { BrandGroup } from "@/lib/brand-groups";
import type { Media } from "@/lib/content.types";

// Transparent, colour-unified logo extracted from the brand's own archive
// artwork (public/brand-logos/<slug>.svg): only the mark is visible, in
// one unified Trio Vibe warm white (#FFF7ED), with no rectangular background. Admin media
// overrides keep working for grouping/naming; unknown custom slugs fall
// back to an initial.
/** Intrinsic logo sizes (public/brand-logos) for width/height attrs. */
const LOGO_DIMS: Record<string, [number, number]> = {
  "alghadeer": [489, 512],
  "alkhalid-clinic": [512, 399],
  "anchor-construction": [512, 469],
  "angy-clinics": [474, 501],
  "baqiyat": [512, 470],
  "comfort-serve": [512, 259],
  "coterie": [512, 156],
  "dr-ahmed-gamal": [498, 330],
  "dr-marwa-el-sayed": [507, 512],
  "dr-mohamed-hegazy": [512, 273],
  "dr-nader-dawoud": [500, 512],
  "elharam": [512, 463],
  "ever-young": [512, 197],
  "geely": [512, 291],
  "liver-kidney-association": [462, 456],
  "majaz": [378, 309],
  "marvy-clinic": [341, 512],
  "monsef-eye-clinic": [512, 136],
  "nove-clinic": [512, 260],
  "osg": [338, 512],
  "petro-group": [512, 58],
  "pure-cosmetics": [512, 414],
  "rosel": [512, 258],
  "top-car-dubai": [512, 348],
  "weboost": [512, 93],
  "youth": [512, 237],
};

export function BrandLogo({ brand, lang, size = "md" }: { brand: BrandGroup; items?: Media[]; lang: "ar" | "en"; size?: "xs" | "sm" | "md" }) {
  const name = lang === "ar" ? brand.name_ar : brand.name_en;
  const box =
    size === "xs"
      ? "h-8 w-16"
      : size === "sm"
        ? "h-11 w-20 sm:h-12 sm:w-24"
        : "h-16 w-28 sm:h-20 sm:w-36";
  return (
    <span className={`${box} flex shrink-0 items-center justify-center`}>
      <img
        src={`/brand-logos/${brand.slug}.svg`}
        alt={lang === "ar" ? `شعار ${name}` : `${name} logo`}
        width={LOGO_DIMS[brand.slug]?.[0] ?? 512} height={LOGO_DIMS[brand.slug]?.[1] ?? 512}
        loading="lazy"
        decoding="async"
        className="max-h-full max-w-full object-contain drop-shadow-[0_2px_10px_rgba(249,115,22,0.22)]"
        onError={(event) => { event.currentTarget.style.display = "none"; }}
      />
    </span>
  );
}
