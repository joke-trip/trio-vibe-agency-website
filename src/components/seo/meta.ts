import type { Lang } from "@/lib/content.types";

export function pageHead({ lang, siteUrl, path, title, description, image, type = "website", alternatePath }: {
  lang: Lang; siteUrl: string; path: string; title: string; description: string; image?: string; type?: string; alternatePath?: string;
}) {
  // Never throw when SITE_URL is unset (that 500'd service/article pages):
  // fall back to root-relative canonicals until the domain is configured.
  const base = /^https?:\/\//.test(siteUrl) ? `${siteUrl.replace(/\/$/, "")}/` : "https://trio-vibe.invalid/";
  const abs = (p: string) => { const u = new URL(p, base); return base.includes(".invalid") ? u.pathname : u.toString(); };
  const canonical = abs(path);
  const altPath = alternatePath ?? path.replace(/^\/(en|ar)/, lang === "en" ? "/ar" : "/en");
  const alternate = abs(altPath);
  const homeEn = abs(path.replace(/^\/(en|ar)/, "/en"));
  return {
    meta: [
      { title }, { name: "description", content: description },
      { property: "og:title", content: title }, { property: "og:description", content: description },
      { property: "og:type", content: type }, { property: "og:url", content: canonical },
      { name: "twitter:card", content: "summary_large_image" },
      ...(image ? [{ property: "og:image", content: image }, { name: "twitter:image", content: image }] : []),
    ],
    links: [
      { rel: "canonical", href: canonical },
      { rel: "alternate", hrefLang: lang, href: canonical },
      { rel: "alternate", hrefLang: lang === "en" ? "ar" : "en", href: alternate },
      { rel: "alternate", hrefLang: "x-default", href: homeEn },
    ],
  };
}

export function jsonLd(value: object) {
  return { type: "application/ld+json", children: JSON.stringify(value) };
}
