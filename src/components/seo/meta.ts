import type { Lang } from "@/lib/content.types";
import { isIndexableSiteUrl } from "@/lib/site-url";

export function fitTitle(title: string): string {
  let value = title.trim();
  if (value.length <= 75) return value;
  value = value.replace(/\s+— Trio Vibe$/, "");
  if (value.length <= 75) return value;
  const cut = value.slice(0, 61);
  const boundary = Math.max(cut.lastIndexOf(" "), cut.lastIndexOf("،"), cut.lastIndexOf(","));
  // Never end on the separator itself ("...Services in Egypt,") or on a
  // dangling conjunction/preposition the cut stranded.
  return (boundary > 24 ? cut.slice(0, boundary) : value.slice(0, 60))
    .replace(/[\s,،;؛:—–-]+$/, "")
    .replace(/\s+(?:&|and|in|on|for|with|في|و|مع|من)$/i, "")
    .trim();
}

export function pageHead({ lang, siteUrl, path, title, description, image, type = "website", alternatePath }: {
  lang: Lang; siteUrl: string; path: string; title: string; description: string; image?: string; type?: string; alternatePath?: string;
}) {
  // Never throw when SITE_URL is unset (that 500'd service/article
  // pages). Until SITE_URL points at the final domain the temporary
  // host stays noindex with root-relative canonicals, so no search
  // signal consolidates on lovable.app.
  const indexable = isIndexableSiteUrl(siteUrl);
  const base = /^https?:\/\//.test(siteUrl) ? `${siteUrl.replace(/\/$/, "")}/` : "https://trio-vibe.invalid/";
  const abs = (p: string) => { const u = new URL(p, base); return /^https?:\/\//.test(siteUrl) ? u.toString() : u.pathname; };
  const canonical = abs(path);
  // No duplicated title segments ("X | X — Trio Vibe") from CMS seo fields.
  let cleanTitle = [...new Set(title.replace(/تريو فايب/g, "Trio Vibe").split(" | ").map((s) => s.trim()).filter(Boolean))].join(" | ");
  // Brand once only: a stored home title like "Trio Vibe — وكالة… — Trio
  // Vibe" keeps the trailing brand segment and drops the leading repeat.
  const segments = cleanTitle.split(" — ");
  if (segments.filter((s) => s.trim() === "Trio Vibe").length > 1) {
    cleanTitle = segments.filter((s, i) => s.trim() !== "Trio Vibe" || i === segments.length - 1).join(" — ");
  }
  // Short meta: search snippets cut ~155 chars; trim on a word boundary
  // instead of shipping a description that truncates mid-word.
  if (lang === "ar" && cleanTitle === "Trio Vibe — وكالة الإبداع والنمو") cleanTitle = "وكالة تسويق وتصميم في مصر والسعودية والإمارات — Trio Vibe";
  if (lang === "en" && /^(Trio Vibe — )?((Creative|Marketing) (&|and) (Growth|Design) Agency)( — Trio Vibe)?$/.test(cleanTitle)) cleanTitle = "Marketing & Design Agency in Egypt, Saudi Arabia & the UAE — Trio Vibe";
  cleanTitle = fitTitle(cleanTitle);
  const shortDescription = description.length > 155 ? description.slice(0, 152).replace(/\s+\S*$/, "") + "…" : description;
  const altPath = alternatePath ?? path.replace(/^\/(en|ar)/, lang === "en" ? "/ar" : "/en");
  const alternate = abs(altPath);
  // x-default is the Arabic version of THIS page. Deriving it by swapping
  // the language prefix on `path` breaks when the ar/en slugs differ, so
  // reuse the (possibly slug-corrected) alternate instead.
  const homeAr = lang === "ar" ? canonical : alternate;
  return {
    meta: [
      { title: cleanTitle }, { name: "description", content: shortDescription },
      ...(indexable ? [] : [{ name: "robots", content: "noindex, follow" }]),
      { property: "og:title", content: cleanTitle }, { property: "og:description", content: shortDescription },
      { property: "og:type", content: type }, { property: "og:url", content: canonical },
      { property: "og:locale", content: lang === "ar" ? "ar_EG" : "en_US" },
      { property: "og:locale:alternate", content: lang === "ar" ? "en_US" : "ar_EG" },
      { name: "twitter:title", content: cleanTitle }, { name: "twitter:description", content: shortDescription },
      { name: "twitter:card", content: "summary_large_image" },
      ...(() => {
        // Social crawlers reject SVG og:images and signed storage URLs
        // expire; fall back to the real 1200x630 JPEG route. Root-relative
        // images are absolutized: a relative og:image is ignored.
        const usable = image && !/\/object\/(public|sign)\//.test(image) && !/\.svg(\?|$)/i.test(image) && !/^http:\/\//i.test(image) && !/^data:/i.test(image)
          ? (image.startsWith("/") ? abs(image) : image)
          : abs("/og-default.jpg");
        const isDefault = usable.includes("/og-default.jpg");
        const type = /\.png(\?|$)/i.test(usable) ? "image/png" : /\.webp(\?|$)/i.test(usable) ? "image/webp" : /\.jpe?g(\?|$)/i.test(usable) ? "image/jpeg" : undefined;
        return [
          { property: "og:image", content: usable },
          { property: "og:image:alt", content: cleanTitle },
          ...(type ? [{ property: "og:image:type", content: type }] : []),
          ...(isDefault ? [{ property: "og:image:width", content: "1200" }, { property: "og:image:height", content: "630" }] : []),
          { name: "twitter:image", content: usable },
          { name: "twitter:image:alt", content: cleanTitle },
        ];
      })(),
    ],
    links: [
      { rel: "canonical", href: canonical },
      { rel: "alternate", hrefLang: lang, href: canonical },
      { rel: "alternate", hrefLang: lang === "en" ? "ar" : "en", href: alternate },
      { rel: "alternate", hrefLang: "x-default", href: homeAr },
    ],
  };
}

export function breadcrumbJsonLd(lang: Lang, siteUrl: string, trail: [string, string][]) {
  const base = /^https?:\/\//.test(siteUrl) ? siteUrl.replace(/\/$/, "") : "";
  return jsonLd({ "@context": "https://schema.org", "@type": "BreadcrumbList",
    itemListElement: trail.map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, ...(path ? { item: `${base}${path}` } : {}) })) });
}
export function jsonLd(value: object) {
  return { type: "application/ld+json", children: JSON.stringify(value) };
}

/** Search title with keyword + market. DB seo titles are often just
 * "أعمال التجميل — Trio Vibe"; append the market when it is missing instead
 * of shipping a title no one searches for. */
export function marketTitle(title: string, lang: Lang): string {
  const clean = title.trim();
  if (!clean) return lang === "ar" ? "وكالة تسويق وتصميم في مصر والسعودية والإمارات — Trio Vibe" : "Marketing & Design Agency in Egypt, Saudi Arabia & the UAE — Trio Vibe";
  const hasUae = lang === "ar" ? /الإمارات/.test(clean) : /UAE|United Arab Emirates/i.test(clean);
  if (hasUae) return clean;
  // Partial market ("Egypt & Saudi Arabia") gets upgraded, not duplicated.
  const upgraded = lang === "ar"
    ? clean.replace(/مصر والسعودية/g, "مصر والسعودية والإمارات")
    : clean.replace(/Egypt\s*&\s*Saudi Arabia/gi, "Egypt, Saudi Arabia & the UAE").replace(/Egypt and Saudi Arabia/gi, "Egypt, Saudi Arabia and the UAE");
  if (upgraded !== clean) return upgraded;
  const market = lang === "ar" ? "في مصر والسعودية والإمارات" : "in Egypt, Saudi Arabia & the UAE";
  const withMarket = clean.includes("— Trio Vibe")
    ? clean.replace("— Trio Vibe", `${market} — Trio Vibe`)
    : `${clean} ${market} — Trio Vibe`;
  if (withMarket.length <= 75) return withMarket;
  const withoutBrand = withMarket.replace(/\s+— Trio Vibe$/, "");
  return withoutBrand.length <= 75 ? withoutBrand : fitTitle(withoutBrand);
}

/** Per-article og:image. Article covers on disk are SVG, which social
 * crawlers refuse, so never ship one: use a real raster cover when the
 * article has one (DB media), otherwise the og-default.jpg route keyed
 * by the article title so each article still gets its own share image
 * URL (the route serves the branded 1200x630 JPEG). */
export function articleOgImage({ siteUrl, title, lang, coverSrc }: {
  siteUrl: string; title: string; lang: Lang; coverSrc?: string | null | undefined;
}): string {
  if (coverSrc && /\.(jpe?g|png|webp)(\?|$)/i.test(coverSrc) && !/\/object\/(public|sign)\//.test(coverSrc)) return coverSrc.startsWith("/") && /^https?:\/\//.test(siteUrl) ? `${siteUrl.replace(/\/$/, "")}${coverSrc}` : coverSrc;
  const base = /^https?:\/\//.test(siteUrl) ? siteUrl.replace(/\/$/, "") : "";
  // The og route serves one branded image and ignores title/lang;
  // per-article query strings only fragmented its immutable cache.
  void title; void lang;
  return `${base}/og-default.jpg`;
}
