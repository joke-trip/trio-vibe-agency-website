// Local WebP assets ship in two display sizes: a 480w variant for
// cards/thumbs and the 960w original for large slots. Browsers pick by
// `sizes`, so phones stop downloading desktop-weight images.
export function localSrcSet(src: string): string | undefined {
  if (!/\/site\/v2\/(case-studies|articles)\/.+\.webp$/.test(src)) return undefined;
  if (src.includes("-480.")) return `${src} 480w, ${src.replace("-480.", "-960.")} 960w`;
  return `${src.replace(/\.webp$/, "-480.webp")} 480w, ${src} 960w`;
}
export function localThumb(src: string): string {
  if (!/\/site\/v2\/(case-studies|articles)\/.+\.webp$/.test(src) || src.includes("-480."))
    return src;
  return src.replace(/\.webp$/, "-480.webp");
}

// The <img src> fallback for library media must never be the original:
// originals run past 1 MB (largest ~5.4 MB) while the medium derivative
// is ~100 KB, and preload scanners / crawlers / browsers without
// <picture> support fetch `src` even when a srcSet is present. Pick the
// derivative closest to the 800w medium step (smallest width >= 800,
// else the largest available), preferring WebP for fallback
// compatibility and using AVIF only when no WebP derivative exists.
// The original stays available untouched for the lightbox.
export function mediumDerivativeSrc(
  webpSrcSet: string | null | undefined,
  avifSrcSet?: string | null | undefined,
): string | undefined {
  for (const srcSet of [webpSrcSet, avifSrcSet]) {
    if (!srcSet) continue;
    const candidates: { url: string; width: number }[] = [];
    for (const entry of srcSet.split(",")) {
      const match = entry.trim().match(/^(\S+)\s+(\d+)w$/);
      if (match) candidates.push({ url: match[1]!, width: Number(match[2]) });
    }
    if (!candidates.length) continue;
    candidates.sort((a, b) => a.width - b.width);
    return (candidates.find((c) => c.width >= 800) ?? candidates[candidates.length - 1]!).url;
  }
  return undefined;
}
