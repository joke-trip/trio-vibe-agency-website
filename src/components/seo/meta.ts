import type { Lang } from "@/lib/content.types";

export function pageHead({ lang, siteUrl, path, title, description, image, type = "website", alternatePath }: {
  lang: Lang; siteUrl: string; path: string; title: string; description: string; image?: string; type?: string; alternatePath?: string;
}) {
  const canonical = new URL(path, `${siteUrl}/`).toString();
  const altPath = alternatePath ?? path.replace(/^\/(en|ar)/, lang === "en" ? "/ar" : "/en");
  const alternate = new URL(altPath, `${siteUrl}/`).toString();
  const homeEn = new URL(path.replace(/^\/(en|ar)/, "/en"), `${siteUrl}/`).toString();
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
