import { useState } from "react";
import type { BrandGroup } from "@/lib/brand-groups";
import type { Media } from "@/lib/content.types";

// Transparent, colour-unified logo extracted from the brand's own archive
// artwork, served as WebP from R2 (media.triovibe.agency/site/v2/
// brand-logos/<slug>.webp), in one unified Trio Vibe warm white (#FFF7ED)
// with no rectangular background.
//
// Most extracted assets bake the brand name into the artwork itself, so
// rendering the whole asset next to a localised caption printed the name
// twice ("ghost" duplicate names in the partners strip, real-device
// acceptance 2026-12-17). Where the mark separates cleanly from the baked
// name, LOGO_MARK_CROP shows only the mark region of the same asset via
// an SVG viewBox (no redrawn or invented logo) and the localised caption
// beside it is the single visible name. Every remaining crop was
// rechecked enlarged, pixel by pixel, on 2026-12-17 so no letter
// fragment survives at a crop edge and no mark is cut.
// Wordmark/calligraphy assets and marks that cannot be separated from
// the baked name by any rectangle (Dr Marwa, MARVY, Baqiyat, the liver
// & kidney association) keep the full asset. Ever Young, YOUTH and
// Geely also render full: enlarged pixel inspection plus real-device
// acceptance (2026-12-17) showed crop-edge fragments on device even
// where alpha gaps looked clean (YOUTH's mark and baked Y share the
// x=139 column, so any rectangle either cuts the mark or keeps a
// letter fragment), so no crop is trusted for them; partners/index.tsx
// suppresses the caption there instead of repeating the name. The name
// fallback renders only if the image
// actually fails to load, never behind a transparent logo. Admin media
// overrides keep working for grouping/naming; unknown custom slugs fall
// back to the name.
/** Intrinsic asset sizes in px (verified against the R2 files). */
const LOGO_DIMS: Record<string, [number, number]> = {
  "alkhalid-clinic": [320, 249],
  "anchor-construction": [320, 293],
  "angy-clinics": [333, 352],
  baqiyat: [320, 294],
  "comfort-serve": [320, 162],
  coterie: [320, 98],
  "dr-ahmed-gamal": [320, 212],
  "dr-marwa-el-sayed": [320, 323],
  "dr-mohamed-hegazy": [320, 171],
  "dr-nader-dawoud": [320, 328],
  elharam: [320, 289],
  "ever-young": [320, 123],
  geely: [320, 182],
  "liver-kidney-association": [320, 316],
  majaz: [378, 309],
  "marvy-clinic": [234, 352],
  "monsef-eye-clinic": [320, 85],
  osg: [232, 352],
  "pure-cosmetics": [320, 259],
  rosel: [320, 161],
  weboost: [320, 58],
  youth: [320, 148],
};

/**
 * Mark-only crop rectangles [x, y, width, height] in asset pixels, taken
 * from the alpha-channel separation between mark and baked name in each
 * asset (row/column occupancy gaps). Slugs absent here have no separable
 * mark: their asset is a wordmark or calligraphy that is the name.
 */
const LOGO_MARK_CROP: Record<string, [number, number, number, number]> = {
  "alkhalid-clinic": [0, 0, 320, 164],
  "anchor-construction": [68, 0, 214, 196],
  "angy-clinics": [86, 0, 134, 266],
  "comfort-serve": [105, 0, 110, 121],
  "dr-ahmed-gamal": [62, 0, 186, 176],
  "dr-mohamed-hegazy": [106, 0, 106, 118],
  "monsef-eye-clinic": [0, 8, 106, 64],
  osg: [0, 0, 232, 290],
  "pure-cosmetics": [77, 0, 148, 146],
};

/**
 * Per-logo optical scale inside the shared box. Full-asset wordmarks
 * and tall emblems otherwise dwarf mark-only logos; MARVY's opaque
 * cream arch and the Majaz calligraphy read largest, AlKhalid's
 * fine-line lotus reads smallest. Scaling the rendered mark (never
 * re-cropping) keeps every baked name/fragment state unchanged.
 */
const LOGO_OPTICAL_SCALE: Record<string, number> = {
  majaz: 0.88,
  osg: 0.86,
  elharam: 0.88,
  "marvy-clinic": 0.68,
  "ever-young": 0.97,
  "alkhalid-clinic": 0.93,
  "angy-clinics": 0.97,
  rosel: 1.05,
  "dr-marwa-el-sayed": 0.92,
  "dr-ahmed-gamal": 0.82,
  "monsef-eye-clinic": 0.82,
  "dr-nader-dawoud": 0.93,
  "dr-mohamed-hegazy": 0.92,
  youth: 0.94,
  "pure-cosmetics": 0.8,
  coterie: 0.99,
  geely: 0.68,
  weboost: 0.99,
  "comfort-serve": 0.94,
  "liver-kidney-association": 0.91,
  baqiyat: 0.91,
};

export function BrandLogo({
  brand,
  lang,
  size = "md",
  plate = true,
  eager = false,
  priority = false,
}: {
  brand: BrandGroup;
  items?: Media[];
  lang: "ar" | "en";
  size?: "xs" | "sm" | "md" | "lg" | "strip";
  plate?: boolean;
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
        : size === "lg"
          ? "h-[6.75rem] w-40 max-[380px]:h-[6.25rem] max-[380px]:w-[9.25rem] sm:h-32 sm:w-48"
          : size === "strip"
            ? // Compact trust-strip box: readable marks without the old
              // oversized 176/216px cards eating a full screen band.
              "h-20 w-[7.5rem] max-[380px]:h-[4.75rem] max-[380px]:w-28 sm:h-24 sm:w-36"
            : "h-24 w-36 sm:h-28 sm:w-44";
  // Optical sizing: a 5.5:1 wordmark and a square emblem in the same box
  // read at wildly different sizes. The mark fills the plate and
  // preserveAspectRatio="meet" fits it; plate padding per aspect bucket
  // equalises visual weight (wide marks get vertical room taken away,
  // tall marks get horizontal room taken away), centred on one plate.
  const [w, h] = LOGO_DIMS[brand.slug] ?? [320, 320];
  const crop = LOGO_MARK_CROP[brand.slug];
  const [cx, cy, cw, ch] = crop ?? [0, 0, w, h];
  const aspect = cw / ch;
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
    lg: [
      "px-1 py-3 sm:py-4",
      "px-1 py-3 sm:py-4",
      "px-2 py-2 sm:py-2.5",
      "px-4 py-1 sm:px-5",
      "px-6 py-0.5 sm:px-7",
    ],
    strip: [
      "px-1 py-2.5 sm:py-3",
      "px-1 py-2.5 sm:py-3",
      "px-1.5 py-1.5 sm:py-2",
      "px-3 py-1 sm:px-4",
      "px-5 py-0.5 sm:px-6",
    ],
  }[size][bucket];
  return (
    <span
      data-logo-slug={brand.slug}
      className={`${box} ${plate ? "brand-logo-plate" : "brand-logo-bare"} relative block shrink-0 overflow-hidden rounded-2xl`}
    >
      {failed ? (
        <span
          aria-hidden
          className="absolute inset-0 grid place-items-center px-2 text-center text-[13px] font-bold leading-5 text-muted-foreground"
        >
          {name}
        </span>
      ) : (
        <span aria-hidden className={`absolute inset-0 block ${pad}`}>
          <svg
            viewBox={`${cx} ${cy} ${cw} ${ch}`}
            preserveAspectRatio="xMidYMid meet"
            className="brand-logo-mark block h-full w-full"
            style={
              LOGO_OPTICAL_SCALE[brand.slug]
                ? { transform: `scale(${LOGO_OPTICAL_SCALE[brand.slug]})` }
                : undefined
            }
            focusable="false"
          >
            <image
              href={`https://media.triovibe.agency/site/v2/brand-logos/${brand.slug}.webp`}
              width={w}
              height={h}
              // SVG <image> has no loading/fetchPriority attributes; the
              // partners strip is below the fold and every logo is a
              // small WebP, so eager/priority only gate the error
              // fallback timing, not the request.
              data-eager={eager || undefined}
              data-priority={priority || undefined}
              onError={() => setFailed(true)}
            />
          </svg>
        </span>
      )}
    </span>
  );
}
