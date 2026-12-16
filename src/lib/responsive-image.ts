// Local WebP-in-SVG assets ship in two display sizes: a 480w variant for
// cards/thumbs and the 960w original for large slots. Browsers pick by
// `sizes`, so phones stop downloading desktop-weight images.
export function localSrcSet(src: string): string | undefined {
  if (!/\/site\/v1\/(case-studies|articles)\/.+\.svg$/.test(src)) return undefined;
  if (src.includes("-480.")) return `${src} 480w, ${src.replace("-480.", "-960.")} 960w`;
  return `${src.replace(/\.svg$/, "-480.svg")} 480w, ${src} 960w`;
}
export function localThumb(src: string): string {
  return /\/site\/v1\/(case-studies|articles)\/.+\.svg$/.test(src) ? src.replace(/\.svg$/, "-480.svg") : src;
}
