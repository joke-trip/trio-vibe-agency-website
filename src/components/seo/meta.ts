import type { Lang } from "@/lib/content.types";

export function pageHead({ lang, siteUrl, path, title, description, image, type = "website", alternatePath }: {
  lang: Lang; siteUrl: string; path: string; title: string; description: string; image?: string; type?: string; alternatePath?: string;
}) {
  // Never throw when SITE_URL is unset (that 500'd service/article pages):
  // fall back to root-relative canonicals until the domain is configured.
  const base = /^https?:\/\//.test(siteUrl) ? `${siteUrl.replace(/\/$/, "")}/` : "https://trio-vibe.invalid/";
  const abs = (p: string) => { const u = new URL(p, base); return base.includes(".invalid") ? u.pathname : u.toString(); };
  const canonical = abs(path);
  // No duplicated title segments ("X | X — Trio Vibe") from CMS seo fields.
  let cleanTitle = [...new Set(title.replace(/تريو فايب/g, "Trio Vibe").split(" | ").map((s) => s.trim()).filter(Boolean))].join(" | ");
  // Short meta: search snippets cut ~155 chars; trim on a word boundary
  // instead of shipping a description that truncates mid-word.
  if (lang === "ar" && cleanTitle === "Trio Vibe — وكالة الإبداع والنمو") cleanTitle = "وكالة تسويق وتصميم في مصر والسعودية والإمارات — Trio Vibe";
  if (lang === "en" && /^(Trio Vibe — )?(Creative (&|and) Growth Agency)( — Trio Vibe)?$/.test(cleanTitle)) cleanTitle = "Marketing & Design Agency in Egypt, Saudi Arabia & the UAE — Trio Vibe";
  const shortDescription = description.length > 155 ? description.slice(0, 152).replace(/\s+\S*$/, "") + "…" : description;
  const altPath = alternatePath ?? path.replace(/^\/(en|ar)/, lang === "en" ? "/ar" : "/en");
  const alternate = abs(altPath);
  const homeAr = abs(path.replace(/^\/(en|ar)/, "/ar"));
  return {
    meta: [
      { title: cleanTitle }, { name: "description", content: shortDescription },
      { property: "og:title", content: cleanTitle }, { property: "og:description", content: shortDescription },
      { property: "og:type", content: type }, { property: "og:url", content: canonical },
      { name: "twitter:card", content: "summary_large_image" },
      ...(() => { const usable = image && !/\/object\/(public|sign)\//.test(image) && !/\.svg(\?|$)/i.test(image) ? image : abs("/og-default.jpg"); return [{ property: "og:image", content: usable }, { name: "twitter:image", content: usable }]; })(),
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
  return clean.includes("— Trio Vibe")
    ? clean.replace("— Trio Vibe", `${market} — Trio Vibe`)
    : `${clean} ${market} — Trio Vibe`;
}
