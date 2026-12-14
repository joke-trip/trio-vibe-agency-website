import type { Lang, Media } from "@/lib/content.types";
import { cleanLegacyArabic } from "@/lib/content.types";

// One <img> per image (the old blurred-backdrop copy doubled the home
// page's image count). Contain mode letterboxes over a warm gradient
// instead. `textSafe` is for covers/posters that carry words: contain +
// centred position + no hover zoom, so text is never cropped at the
// edges. `altOverride` keeps archive alt text from describing another
// brand under a case title; `focalOverride` pins portraits to the face.
export function MediaImage({ media, lang, className = "", imageClassName = "", eager = false, contain = false, textSafe = false, aspectRatio, sizes = "(max-width: 768px) 100vw, 50vw", altOverride, altFallback, focalOverride }: {
  media?: Media | null | undefined; lang: Lang; className?: string | undefined; imageClassName?: string | undefined; eager?: boolean | undefined; contain?: boolean | undefined; textSafe?: boolean | undefined; aspectRatio?: string | null | undefined; sizes?: string | undefined;
  altOverride?: string | undefined; altFallback?: string | undefined; focalOverride?: string | undefined;
}) {
  if (!media?.src) return <div className={`grid aspect-[4/3] w-full max-w-full place-items-center bg-[radial-gradient(120%_120%_at_50%_0%,oklch(26%_0.02_45),oklch(16%_0.01_45))] ${className}`} role="img" aria-label={altOverride ?? (lang === "en" ? "Image unavailable" : "الصورة غير متاحة")}><span dir="ltr" className="font-display text-sm font-bold tracking-[0.3em] text-primary/70" aria-hidden="true">TRIO VIBE</span></div>;
  // Bulk rows often have empty alt or legacy spellings (ايجنسي/عربيات);
  // never fall back to a camera filename as the accessible name.
  const rawAlt = (lang === "ar" ? media.alt_ar : media.alt_en)?.trim() ?? "";
  const cleanedRaw = lang === "ar" ? cleanLegacyArabic(rawAlt) : rawAlt;
  // Bulk-generated alt ("… design 12 from the Trio Vibe work archive") is
  // not a real description; prefer the contextual fallback when provided.
  const cleaned = /design \d+ from the Trio Vibe work archive|تصميم \d+ في مجال/.test(cleanedRaw) ? "" : cleanedRaw;
  const alt = altOverride ?? cleaned ?? altFallback;
  const finalAlt = alt || altFallback || (lang === "ar" ? "عمل تصميم من أرشيف Trio Vibe" : "Design work from the Trio Vibe archive");
  const ratio = aspectRatio === null ? undefined : (aspectRatio ?? `${media.width} / ${media.height}`);
  const fitContain = contain || textSafe;
  // Focal points come from bulk rows and can be missing/out of range;
  // an invalid object-position silently falls back to a hard crop.
  const clampPct = (value: number | null | undefined) => Math.min(100, Math.max(0, Number.isFinite(value) ? Number(value) : 50));
  const objectPosition = fitContain ? "50% 50%" : (focalOverride ?? `${clampPct(media.focal_x)}% ${clampPct(media.focal_y)}%`);
  return (
    <div className={`skeleton relative isolate w-full max-w-full overflow-hidden ${fitContain ? "bg-[radial-gradient(120%_120%_at_50%_0%,oklch(26%_0.02_45),oklch(16%_0.01_45))]" : ""} ${className}`} style={{ aspectRatio: ratio }}>
      <picture className="block h-full w-full">
        {media.avifSrcSet ? <source type="image/avif" srcSet={media.avifSrcSet} sizes={sizes} /> : null}
        {media.webpSrcSet ? <source type="image/webp" srcSet={media.webpSrcSet} sizes={sizes} /> : null}
        <img
          src={media.src} alt={finalAlt} width={media.width} height={media.height}
          loading={eager ? "eager" : "lazy"} fetchPriority={eager ? "high" : "low"} decoding="async"
          className={`h-full w-full ${fitContain ? "object-contain object-center" : "object-cover transition-transform duration-700 ease-out group-hover:scale-[1.035] motion-reduce:transition-none"} ${imageClassName}`}
          style={{ objectPosition }}
        />
      </picture>
    </div>
  );
}
