import type { Lang } from "@/lib/content.types";
import { isIndexableSiteUrl } from "@/lib/site-url";
import { trimMetaDescription } from "@/lib/seo-text";

export const TITLE_MAX = 60;
const TITLE_DANGLING = /\s+(?:&|and|or|in|on|for|with|of|to|the|a|an|في|و|أو|مع|من|إلى|على|عن)$/i;

function stripTitleTail(value: string): string {
  return value
    .replace(/[\s,،;؛:—–-]+$/, "")
    .replace(TITLE_DANGLING, "")
    .replace(/[\s,،;؛:—–-]+$/, "")
    .trim();
}

/** Fit a search title to <= 60 chars with the least meaning loss:
 * compact the market names first ("Saudi Arabia" -> "Saudi", "the UAE"
 * -> "UAE"), then drop the brand suffix before dropping topic words,
 * then keep a number-bearing segment, and only as a last resort cut
 * on a word boundary. Never an ellipsis, never mid-word, and a cut
 * inside a market enumeration ("Egypt, Saudi & UAE" /
 * "مصر والسعودية والإمارات") backs up instead of implying a shorter
 * market list than the page actually serves. */
export function fitTitle(title: string, max = TITLE_MAX): string {
  const value = title.replace(/\s+/g, " ").trim();
  if (value.length <= max) return value;
  const compact = value
    .replace(/United Arab Emirates/g, "UAE")
    .replace(/Saudi Arabia/g, "Saudi")
    .replace(/\bthe UAE\b/g, "UAE");
  if (compact.length <= max) return compact;
  const core = compact.replace(/\s+— Trio Vibe$/, "");
  if (core.length <= max) return core;
  // A segment carrying owner numbers outranks later plain segments.
  const segments = core
    .split(/\s+—\s+|\s+\|\s+|:\s+/)
    .map((s) => s.trim())
    .filter(Boolean);
  const numeric = segments.slice(1).find((segment) => /\d/.test(segment));
  if (numeric && segments[0] && `${segments[0]} — ${numeric}`.length <= max) {
    return `${segments[0]} — ${numeric}`;
  }
  const cut = core.slice(0, max);
  const boundary = cut.lastIndexOf(" ");
  let trimmed = stripTitleTail(boundary > 24 ? cut.slice(0, boundary) : cut);
  const rest = core.slice(trimmed.length).trim();
  const lastWord = trimmed.split(" ").at(-1) ?? "";
  // Enumeration guard: "...in Egypt, Saudi" + "& UAE" and
  // "...مصر والسعودية" + "والإمارات" both claim a market list the
  // page does not stop at; back up one item instead.
  if (/^(&|and\b)/i.test(rest) && trimmed.includes(",") && trimmed.length > 30) {
    trimmed = stripTitleTail(trimmed.slice(0, trimmed.lastIndexOf(",")));
  } else if (/^و\S+/.test(rest) && /^و\S+$/.test(lastWord) && trimmed.length > 30) {
    trimmed = stripTitleTail(trimmed.slice(0, trimmed.length - lastWord.length));
  }
  return trimmed;
}

/** First usable share image from page-specific candidates (article
 * cover, service prop, case cover, sector work). Social crawlers
 * reject SVG and signed/expiring storage URLs, so those never win
 * over the branded default; returns undefined when nothing specific
 * is usable and the caller should keep the generic OG image. */
export function pickOgImage(candidates: (string | null | undefined)[]): string | undefined {
  return candidates.find(
    (image): image is string =>
      Boolean(image) &&
      /\.(jpe?g|png|webp)(\?|$)/i.test(image!) &&
      !/\/object\/(public|sign)\//.test(image!) &&
      !/^http:\/\//i.test(image!) &&
      !/^data:/i.test(image!),
  );
}

// Page-specific share images for the generic pages that used to all
// ship og-default.jpg (44 duplicated-OG pages, 2026-12-16 review).
// Existing brand props on R2, one per page type/market; home keeps
// the branded default, and any caller-passed image still wins.
const PAGE_OG_IMAGES: Record<string, string> = {
  about: "prop-folder",
  contact: "prop-telephone",
  pricing: "briefcase-growth",
  privacy: "prop-stamp",
  terms: "prop-envelope",
  services: "chess-queen",
  work: "evidence-board",
  "markets/egypt": "prop-map",
  "markets/saudi-arabia": "bullet-target",
  "markets/uae": "prop-camera",
};
function pageOgImage(path: string): string | undefined {
  const key = path.replace(/^\/(en|ar)\//, "").replace(/\?.*$/, "");
  const name = PAGE_OG_IMAGES[key];
  return name ? `https://media.triovibe.agency/site/v2/brand/${name}.webp` : undefined;
}

export function pageHead({
  lang,
  siteUrl,
  path,
  title,
  description,
  image,
  type = "website",
  alternatePath,
}: {
  lang: Lang;
  siteUrl: string;
  path: string;
  title: string;
  description: string;
  image?: string;
  type?: string;
  alternatePath?: string;
}) {
  // Never throw when SITE_URL is unset (that 500'd service/article
  // pages). Until SITE_URL points at the final domain the temporary
  // host stays noindex with root-relative canonicals, so no search
  // signal consolidates on lovable.app.
  const indexable = isIndexableSiteUrl(siteUrl);
  const base = /^https?:\/\//.test(siteUrl)
    ? `${siteUrl.replace(/\/$/, "")}/`
    : "https://trio-vibe.invalid/";
  const abs = (p: string) => {
    const u = new URL(p, base);
    return /^https?:\/\//.test(siteUrl) ? u.toString() : u.pathname;
  };
  const canonical = abs(path);
  // No duplicated title segments ("X | X — Trio Vibe") from CMS seo fields.
  let cleanTitle = [
    ...new Set(
      title
        .replace(/تريو فايب/g, "Trio Vibe")
        .split(" | ")
        .map((s) => s.trim())
        .filter(Boolean),
    ),
  ].join(" | ");
  // Brand once only: a stored home title like "Trio Vibe — وكالة… — Trio
  // Vibe" keeps the trailing brand segment and drops the leading repeat.
  const segments = cleanTitle.split(" — ");
  if (segments.filter((s) => s.trim() === "Trio Vibe").length > 1) {
    cleanTitle = segments
      .filter((s, i) => s.trim() !== "Trio Vibe" || i === segments.length - 1)
      .join(" — ");
  }
  // Short meta: search snippets cut ~155 chars; trim to a finished
  // sentence at <=160 chars instead of shipping a trailing "…".
  if (lang === "ar" && cleanTitle === "Trio Vibe — وكالة الإبداع والنمو")
    cleanTitle = "وكالة تسويق وتصميم في مصر والسعودية والإمارات — Trio Vibe";
  if (
    lang === "en" &&
    /^(Trio Vibe — )?((Creative|Marketing) (&|and) (Growth|Design) Agency)( — Trio Vibe)?$/.test(
      cleanTitle,
    )
  )
    cleanTitle = "Marketing & Design Agency in Egypt, Saudi & UAE — Trio Vibe";
  cleanTitle = fitTitle(cleanTitle);
  const shortDescription = trimMetaDescription(description);
  const altPath = alternatePath ?? path.replace(/^\/(en|ar)/, lang === "en" ? "/ar" : "/en");
  const alternate = abs(altPath);
  // x-default is the Arabic version of THIS page. Deriving it by swapping
  // the language prefix on `path` breaks when the ar/en slugs differ, so
  // reuse the (possibly slug-corrected) alternate instead.
  const homeAr = lang === "ar" ? canonical : alternate;
  return {
    meta: [
      { title: cleanTitle },
      { name: "description", content: shortDescription },
      ...(indexable ? [] : [{ name: "robots", content: "noindex, follow" }]),
      { property: "og:title", content: cleanTitle },
      { property: "og:description", content: shortDescription },
      { property: "og:type", content: type },
      { property: "og:url", content: canonical },
      { property: "og:locale", content: lang === "ar" ? "ar_EG" : "en_US" },
      { property: "og:locale:alternate", content: lang === "ar" ? "en_US" : "ar_EG" },
      { name: "twitter:title", content: cleanTitle },
      { name: "twitter:description", content: shortDescription },
      { name: "twitter:card", content: "summary_large_image" },
      ...(() => {
        // Social crawlers reject SVG og:images and signed storage URLs
        // expire; fall back to the real 1200x630 JPEG route. Root-relative
        // images are absolutized: a relative og:image is ignored.
        const chosen = image ?? pageOgImage(path);
        const usable =
          chosen &&
          !/\/object\/(public|sign)\//.test(chosen) &&
          !/\.svg(\?|$)/i.test(chosen) &&
          !/^http:\/\//i.test(chosen) &&
          !/^data:/i.test(chosen)
            ? chosen.startsWith("/")
              ? abs(chosen)
              : chosen
            : abs("/og-default.jpg?v=3");
        const isDefault = usable.includes("/og-default.jpg");
        const type = /\.png(\?|$)/i.test(usable)
          ? "image/png"
          : /\.webp(\?|$)/i.test(usable)
            ? "image/webp"
            : /\.jpe?g(\?|$)/i.test(usable)
              ? "image/jpeg"
              : undefined;
        return [
          { property: "og:image", content: usable },
          { property: "og:image:alt", content: cleanTitle },
          ...(type ? [{ property: "og:image:type", content: type }] : []),
          ...(isDefault
            ? [
                { property: "og:image:width", content: "1200" },
                { property: "og:image:height", content: "630" },
              ]
            : []),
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
  return jsonLd({
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: trail.map(([name, path], i) => ({
      "@type": "ListItem",
      position: i + 1,
      name,
      ...(path ? { item: `${base}${path}` } : {}),
    })),
  });
}
export function jsonLd(value: object) {
  return { type: "application/ld+json", children: JSON.stringify(value) };
}

/** Search title with keyword + market. DB seo titles are often just
 * "أعمال التجميل — Trio Vibe"; append the market when it is missing and
 * it fits in 60 chars (compact market names first). When appending
 * would force truncating the topic itself, the topic wins: a complete
 * service title beats a market list with the service cut off. */
export function marketTitle(title: string, lang: Lang): string {
  const clean = title.replace(/\s+/g, " ").trim();
  if (!clean)
    return lang === "ar"
      ? "وكالة تسويق وتصميم في مصر والسعودية والإمارات — Trio Vibe"
      : "Marketing & Design Agency in Egypt, Saudi & UAE — Trio Vibe";
  const hasUae = lang === "ar" ? /الإمارات/.test(clean) : /UAE|United Arab Emirates/i.test(clean);
  if (hasUae) return fitTitle(clean);
  // Partial market ("Egypt & Saudi Arabia") gets upgraded, not duplicated.
  const upgraded =
    lang === "ar"
      ? clean.replace(/مصر والسعودية/g, "مصر والسعودية والإمارات")
      : clean
          .replace(/Egypt\s*&\s*Saudi Arabia/gi, "Egypt, Saudi & UAE")
          .replace(/Egypt and Saudi Arabia/gi, "Egypt, Saudi and UAE");
  if (upgraded !== clean) return fitTitle(upgraded);
  const markets =
    lang === "ar"
      ? ["في مصر والسعودية والإمارات"]
      : ["in Egypt, Saudi Arabia & the UAE", "in Egypt, Saudi & UAE"];
  for (const market of markets) {
    const withMarket = clean.includes("— Trio Vibe")
      ? clean.replace("— Trio Vibe", `${market} — Trio Vibe`)
      : `${clean} ${market} — Trio Vibe`;
    if (withMarket.length <= TITLE_MAX) return withMarket;
    const withoutBrand = withMarket.replace(/\s+— Trio Vibe$/, "");
    if (withoutBrand.length <= TITLE_MAX) return withoutBrand;
  }
  return fitTitle(clean);
}

/** Per-article og:image: the article's own raster cover first (DB
 * cover media, else its generated brand cover on R2 — the same image
 * the article page shows), and only when neither exists the branded
 * og-default.jpg route. SVG covers never ship: crawlers refuse them. */
export function articleOgImage({
  siteUrl,
  title,
  lang,
  coverSrc,
}: {
  siteUrl: string;
  title: string;
  lang: Lang;
  coverSrc?: string | null | undefined;
}): string {
  const cover = pickOgImage([coverSrc]);
  if (cover)
    return cover.startsWith("/") && /^https?:\/\//.test(siteUrl)
      ? `${siteUrl.replace(/\/$/, "")}${cover}`
      : cover;
  const base = /^https?:\/\//.test(siteUrl) ? siteUrl.replace(/\/$/, "") : "";
  // The og route serves one branded image and ignores title/lang;
  // per-article query strings only fragmented its immutable cache.
  void title;
  void lang;
  return `${base}/og-default.jpg?v=3`;
}
