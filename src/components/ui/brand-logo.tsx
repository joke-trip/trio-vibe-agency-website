import { useState } from "react";
import type { BrandGroup } from "@/lib/brand-groups";
import type { Media } from "@/lib/content.types";

// Transparent, colour-unified logo extracted from the brand's own archive
// artwork, served as WebP from R2 (media.triovibe.agency/site/v2/
// brand-logos/<slug>.webp): only the mark is visible, in one unified
// Trio Vibe warm white (#FFF7ED), with no rectangular background. The
// brand name renders only if the image fails to load, never behind a
// transparent logo. Admin media overrides keep working for grouping/
// naming; unknown custom slugs fall back to the name.
/** Intrinsic logo aspect sizes for width/height attrs (ratios, ~320px assets). */
const LOGO_DIMS: Record<string, [number, number]> = {
  "alkhalid-clinic": [512, 399],
  "anchor-construction": [512, 469],
  "angy-clinics": [474, 501],
  baqiyat: [512, 470],
  "comfort-serve": [512, 259],
  coterie: [512, 156],
  "dr-ahmed-gamal": [498, 330],
  "dr-marwa-el-sayed": [507, 512],
  "dr-mohamed-hegazy": [512, 273],
  "dr-nader-dawoud": [500, 512],
  elharam: [512, 463],
  "ever-young": [512, 197],
  geely: [512, 291],
  "liver-kidney-association": [462, 456],
  majaz: [378, 309],
  "marvy-clinic": [341, 512],
  "monsef-eye-clinic": [512, 136],
  osg: [338, 512],
  "pure-cosmetics": [512, 414],
  rosel: [512, 258],
  weboost: [512, 93],
  youth: [512, 237],
};

export function BrandLogo({
  brand,
  lang,
  size = "md",
  eager = false,
  priority = false,
}: {
  brand: BrandGroup;
  items?: Media[];
  lang: "ar" | "en";
  size?: "xs" | "sm" | "md";
  eager?: boolean;
  priority?: boolean;
}) {
  const name = lang === "ar" ? brand.name_ar : brand.name_en;
  const [failed, setFailed] = useState(false);
  const box =
    size === "xs"
      ? "h-9 w-20"
      : size === "sm"
        ? "h-14 w-28 sm:h-16 sm:w-32"
        : "h-24 w-36 sm:h-28 sm:w-44";
  // Optical sizing: a 5.5:1 wordmark and a square emblem in the same box
  // read at wildly different sizes. The img fills the plate and
  // object-contain fits it; plate padding per aspect bucket equalises
  // visual weight (wide marks get vertical room taken away, tall marks
  // get horizontal room taken away), centred on one unified plate.
  const [w, h] = LOGO_DIMS[brand.slug] ?? [512, 512];
  const aspect = w / h;
  const bucket = aspect >= 3.5 ? 0 : aspect >= 2.2 ? 1 : aspect >= 1.4 ? 2 : aspect >= 0.9 ? 3 : 4;
  const pad = {
    xs: ["px-1.5 py-2.5", "px-1.5 py-2", "px-2 py-1.5", "px-4 py-1", "px-5 py-1"],
    sm: ["px-2.5 py-5", "px-2.5 py-4", "px-3 py-3", "px-6 py-2", "px-8 py-1.5"],
    md: [
      "px-3 py-4 sm:py-5",
      "px-3 py-4 sm:py-5",
      "px-4 py-3 sm:py-3.5",
      "px-6 py-2 sm:px-8",
      "px-8 py-1.5 sm:px-10",
    ],
  }[size][bucket];
  return (
    <span className={`${box} brand-logo-plate relative block shrink-0 overflow-hidden rounded-2xl`}>
      {failed ? (
        <span
          aria-hidden
          className="absolute inset-0 grid place-items-center px-2 text-center text-[13px] font-bold leading-5 text-muted-foreground"
        >
          {name}
        </span>
      ) : null}
      <img
        src={`https://media.triovibe.agency/site/v2/brand-logos/${brand.slug}.webp`}
        alt={lang === "ar" ? `شعار ${name}` : `${name} logo`}
        width={w}
        height={h}
        loading={eager ? "eager" : "lazy"}
        decoding="async"
        fetchPriority={priority ? "high" : "low"}
        className={`absolute inset-0 h-full w-full object-contain ${pad}`}
        onError={(event) => {
          event.currentTarget.style.display = "none";
          setFailed(true);
        }}
      />
    </span>
  );
}
