import { useState } from "react";
import type { Lang, Media } from "@/lib/content.types";
import { cleanLegacyArabic } from "@/lib/content.types";
import { mediumDerivativeSrc } from "@/lib/responsive-image";

// Unified aspect ratios for every image slot on the site. Callers pass
// `ratio="card"` (etc.) instead of inventing a new proportion; an explicit
// `aspectRatio` string still wins, and `aspectRatio={null}` keeps the
// natural/free height behaviour existing callers rely on.
export const MEDIA_RATIOS = {
  cover: "16 / 9",
  card: "16 / 10",
  classic: "4 / 3",
  portrait: "4 / 5",
  square: "1 / 1",
} as const;
export type MediaRatio = keyof typeof MEDIA_RATIOS;

// One <img> per image (the old blurred-backdrop copy doubled the home
// page's image count). Contain mode letterboxes over a warm gradient
// instead. `textSafe` is for any image that carries words (covers,
// posters, screenshots): contain + centred position + inner safe padding
// + no hover zoom, so text is never cropped at the edges. `altOverride`
// keeps archive alt text from describing another brand under a case
// title; `focalOverride` pins portraits to the face.
export function MediaImage({
  media,
  lang,
  className = "",
  imageClassName = "",
  eager = false,
  contain = false,
  textSafe = false,
  aspectRatio,
  ratio,
  sizes = "(max-width: 768px) 100vw, 50vw",
  altOverride,
  altFallback,
  focalOverride,
}: {
  media?: Media | null | undefined;
  lang: Lang;
  className?: string | undefined;
  imageClassName?: string | undefined;
  eager?: boolean | undefined;
  contain?: boolean | undefined;
  textSafe?: boolean | undefined;
  aspectRatio?: string | null | undefined;
  ratio?: MediaRatio | undefined;
  sizes?: string | undefined;
  altOverride?: string | undefined;
  altFallback?: string | undefined;
  focalOverride?: string | undefined;
}) {
  const [failed, setFailed] = useState(false);
  if (!media?.src || failed)
    return (
      <div
        className={`relative grid aspect-[4/3] w-full max-w-full place-items-center overflow-hidden bg-[radial-gradient(120%_120%_at_50%_0%,oklch(26%_0.02_45),oklch(16%_0.01_45))] ${className}`}
        role="img"
        aria-label={altOverride ?? (lang === "en" ? "Image unavailable" : "الصورة غير متاحة")}
      >
        <span
          aria-hidden
          className="absolute start-4 top-4 size-[0.42rem] rounded-full bg-primary shadow-[0_0_0_2px_rgb(0_0_0/0.35),0_0_10px_oklch(72.3%_0.181_48.5/0.9)]"
        />
        <span
          dir="ltr"
          className="font-display text-sm font-bold tracking-[0.3em] text-primary/70"
          aria-hidden="true"
        >
          TRIO VIBE
        </span>
      </div>
    );
  // Bulk rows often have empty alt or legacy spellings (ايجنسي/عربيات);
  // never fall back to a camera filename as the accessible name.
  const rawAlt = (lang === "ar" ? media.alt_ar : media.alt_en)?.trim() ?? "";
  const cleanedRaw = lang === "ar" ? cleanLegacyArabic(rawAlt) : rawAlt;
  // Bulk-generated alt ("… design 12 from the Trio Vibe work archive") is
  // not a real description; prefer the contextual fallback when provided.
  const cleaned = /design \d+ from the Trio Vibe work archive|تصميم \d+ في مجال/.test(cleanedRaw)
    ? ""
    : cleanedRaw;
  const alt = altOverride ?? cleaned ?? altFallback;
  const finalAlt =
    alt ||
    altFallback ||
    (lang === "ar" ? "عمل تصميم من أرشيف Trio Vibe" : "Design work from the Trio Vibe archive");
  // Missing/invalid dimensions must not produce "undefined / undefined"
  // (silently dropped, collapsing the slot); fall back to classic 4/3.
  const naturalRatio =
    media.width > 0 && media.height > 0 ? `${media.width} / ${media.height}` : MEDIA_RATIOS.classic;
  const resolvedRatio =
    aspectRatio === null
      ? undefined
      : (aspectRatio ?? (ratio ? MEDIA_RATIOS[ratio] : naturalRatio));
  const fitContain = contain || textSafe;
  // Focal points come from bulk rows and can be missing/out of range;
  // an invalid object-position silently falls back to a hard crop.
  const clampPct = (value: number | null | undefined) =>
    Math.min(100, Math.max(0, Number.isFinite(value) ? Number(value) : 50));
  const objectPosition = fitContain
    ? "50% 50%"
    : (focalOverride ?? `${clampPct(media.focal_x)}% ${clampPct(media.focal_y)}%`);
  return (
    <div
      className={`skeleton relative isolate w-full max-w-full overflow-hidden ${fitContain ? "bg-[radial-gradient(120%_120%_at_50%_0%,oklch(26%_0.02_45),oklch(16%_0.01_45))]" : ""} ${className}`}
      style={{ aspectRatio: resolvedRatio }}
    >
      <picture className="block h-full w-full">
        {media.avifSrcSet ? (
          <source type="image/avif" srcSet={media.avifSrcSet} sizes={sizes} />
        ) : null}
        {media.webpSrcSet ? (
          <source type="image/webp" srcSet={media.webpSrcSet} sizes={sizes} />
        ) : null}
        {/* Fallback src is the medium derivative, never the >1 MB
            original (that stays for the lightbox): scanners/crawlers
            and no-<picture> browsers fetch src even with a srcSet. */}
        <img
          src={mediumDerivativeSrc(media.webpSrcSet, media.avifSrcSet) ?? media.src}
          alt={finalAlt}
          width={media.width}
          height={media.height}
          loading={eager ? "eager" : "lazy"}
          fetchPriority={eager ? "high" : "low"}
          decoding="async"
          className={`h-full w-full ${fitContain ? `object-contain object-center ${textSafe ? "p-2 sm:p-3" : ""}` : "object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.035] motion-reduce:transition-none"} ${imageClassName}`}
          style={{ objectPosition }}
          ref={(node) => {
            if (node?.complete && node.naturalWidth === 0) setFailed(true);
          }}
          onError={() => setFailed(true)}
        />
      </picture>
    </div>
  );
}
