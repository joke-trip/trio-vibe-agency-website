import type { Lang, Media } from "@/lib/content.types";

export function MediaImage({ media, lang, className = "", imageClassName = "", eager = false, contain = false, sizes = "(max-width: 768px) 100vw, 50vw" }: {
  media?: Media | null | undefined; lang: Lang; className?: string | undefined; imageClassName?: string | undefined; eager?: boolean | undefined; contain?: boolean | undefined; sizes?: string | undefined;
}) {
  if (!media?.src) return <div className={`aspect-[4/3] w-full max-w-full bg-card ${className}`} role="img" aria-label={lang === "en" ? "Image unavailable" : "الصورة غير متاحة"} />;
  const fileLabel = media.storage_path?.split("/").pop()?.replace(/\.[a-z0-9]+$/i, "").replace(/[-_]+/g, " ").trim();
  const alt = (lang === "ar" ? media.alt_ar : media.alt_en)?.trim() || (lang === "ar" ? `عمل من أرشيف Trio Vibe — ${fileLabel ?? ""}` : `Trio Vibe work — ${fileLabel ?? ""}`);
  const ratio = `${media.width} / ${media.height}`;
  return (
    <div className={`skeleton relative isolate w-full max-w-full overflow-hidden ${className}`} style={{ aspectRatio: ratio }}>
      {contain ? <img src={media.src} alt="" aria-hidden className="absolute inset-0 -z-10 h-full w-full scale-110 object-cover opacity-30 blur-2xl" /> : null}
      <picture className="block h-full w-full">
        {media.avifSrcSet ? <source type="image/avif" srcSet={media.avifSrcSet} sizes={sizes} /> : null}
        {media.webpSrcSet ? <source type="image/webp" srcSet={media.webpSrcSet} sizes={sizes} /> : null}
        <img
          src={media.src} alt={alt} width={media.width} height={media.height}
          loading={eager ? "eager" : "lazy"} fetchPriority={eager ? "high" : "auto"} decoding="async"
          className={`h-full w-full transition-transform duration-700 ease-out group-hover:scale-[1.035] ${contain ? "object-contain" : "object-cover"} ${imageClassName}`}
          style={{ objectPosition: `${media.focal_x}% ${media.focal_y}%` }}
        />
      </picture>
    </div>
  );
}
