import { createFileRoute, notFound } from "@tanstack/react-router";
import { useEffect } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { getArticle } from "@/lib/insights.functions";
import { localized } from "@/lib/content.types";
import { formatDate, headingId, headings, readingTime, readingTimeLabel, slugFor } from "@/lib/url";
import { articleOgImage, marketTitle, pageHead, jsonLd } from "@/components/seo/meta";
import { MediaImage } from "@/components/ui/media-image";
import { Cta } from "@/components/ui/cta";
import { Downloads } from "@/components/sections/downloads";
import { articleBrandCover, articleLinks, categoryAlias, fallbackArticles, fallbackCategories } from "@/lib/fallback-content";
import { localSrcSet } from "@/lib/responsive-image";
import { contactHref } from "@/lib/contact-prefill";
import { trackEvent } from "@/lib/analytics";
import { ogArticleSeeds } from "@/lib/og-articles";
import { detectiveRoleById, detectiveRoleForCategory } from "@/lib/detective-system";
import { DetectiveRoleCard } from "@/components/ui/detective-role";

export const Route = createFileRoute("/$lang/insights/$slug")({
  loader: async ({ params }) => {
    const content = await getArticle({ data: { lang: params.lang as "en" | "ar", slug: params.slug } });
    if (!content) throw notFound();
    return content;
  },
  head: ({ params, loaderData }) => {
    const lang = params.lang as "en" | "ar";
    const article = loaderData?.article;
    const title = article ? marketTitle(localized(article, "seo_title", lang) || localized(article, "title", lang), lang) : "Articles — Trio Vibe";
    const description = article ? localized(article, "seo_description", lang) || localized(article, "excerpt", lang) : "Trio Vibe Articles";
    // Canonical/hreflang use each language's own slug (slug_ar may differ
    // from slug_en on DB articles) instead of blindly swapping the prefix
    // on the visited URL. og:image is a real JPEG, never the SVG cover.
    const ogImage = article
      ? articleOgImage({ siteUrl: loaderData?.siteUrl ?? "", title: localized(article, "title", lang), lang, coverSrc: loaderData?.cover?.src })
      : loaderData?.ogUrl;
    const head = pageHead({ lang, siteUrl: loaderData?.siteUrl ?? "", path: article ? `/${lang}/insights/${slugFor(article, lang)}` : `/${lang}/insights/${params.slug}`, ...(article ? { alternatePath: `/${lang === "ar" ? "en" : "ar"}/insights/${slugFor(article, lang === "ar" ? "en" : "ar")}` } : {}), title, description, ...(ogImage ? { image: ogImage } : {}), type: "article" });
    return { ...head, scripts: [jsonLd({ "@context": "https://schema.org", "@graph": [
      { "@type": "Article", headline: article ? localized(article, "title", lang) : title, description, image: ogImage ? [ogImage] : undefined, datePublished: article?.published_at, dateModified: article?.updated_at, inLanguage: lang, author: { "@type": "Organization", name: "Trio Vibe" }, publisher: { "@type": "Organization", name: "Trio Vibe" } },
      { "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "Trio Vibe", item: `${loaderData?.siteUrl ?? ""}/${lang}` }, { "@type": "ListItem", position: 2, name: lang === "ar" ? "المقالات" : "Articles", item: `${loaderData?.siteUrl ?? ""}/${lang}/insights` }, { "@type": "ListItem", position: 3, name: title }] },
    ] })] };
  },
  component: ArticleRoute,
});
function normalizeMarkdown(value: string) {
  return value
    .replace(/\\n/g, "\n")
    // Escaped or spaced markdown links from the CMS rendered literally as
    // [خدماتنا](/ar/services); unescape so they become real links.
    .replace(/\\([\[\]()#*_`])/g, "$1")
    .replace(/\[([^\]]+)\]\s+\(([^)\s]+)\)/g, "[$1]($2)")
    // Headings glued to the previous sentence (legacy collapsed bodies).
    .replace(/([^\n#])\s*(#{2,3})\s+/g, "$1\n\n$2 ")
    .replace(/^\s*(#{2,3})\s*/gm, "$1 ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}
function nodeText(children: React.ReactNode): string {
  if (typeof children === "string" || typeof children === "number") return String(children);
  if (Array.isArray(children)) return children.map(nodeText).join("");
  if (children && typeof children === "object" && "props" in children) return nodeText((children as { props: { children?: React.ReactNode } }).props.children);
  return "";
}
function ArticleRoute() {
  const { lang, article, category, cover, services, sectors, related, relatedMedia, documents, documentUrls, downloadSection } = Route.useLoaderData();
  const body = normalizeMarkdown(localized(article, "body", lang));
  // Reading time from the actual text length; for known articles the
  // canonical local body is the published text, so prefer the longer of
  // the two rather than ever showing a placeholder one minute.
  const localArticle = fallbackArticles.find((item) => item.slug_en === article.slug_en);
  const readingText = localArticle && localized(localArticle, "body", lang).length > body.length
    ? localized(localArticle, "body", lang) : body;
  const canonicalCategory = category
    ? fallbackCategories.find((item) => item.slug === (categoryAlias[category.slug] ?? category.slug))
    : (localArticle ? fallbackCategories.find((item) => item.id === localArticle.category_id) : undefined);
  const categoryLabel = canonicalCategory ? localized(canonicalCategory, "title", lang)
    : category ? localized(category, "title", lang) : (lang === "ar" ? "المقالات" : "Articles");
  const ogSeed = ogArticleSeeds.find((item) => item.slug === article.slug_en);
  const detectiveRole = ogSeed ? detectiveRoleById(ogSeed.role) : detectiveRoleForCategory(category?.slug ?? "");
  const toc = headings(body);
  const headingCounts = new Map<string, number>();
  const nextHeadingId = (text: string) => { const base = headingId(text.trim()); const count = (headingCounts.get(base) ?? 0) + 1; headingCounts.set(base, count); return count > 1 ? `${base}-${count}` : base; };
  useEffect(() => { trackEvent("article_read", { language: lang }); }, [lang, article.id]);
  return <main className="container-site pb-16 pt-28 md:pt-32">
    <nav aria-label={lang === "ar" ? "مسار التنقل" : "Breadcrumb"} className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground"><a className="inline-flex min-h-11 items-center" href={`/${lang}`}>Trio Vibe</a><span aria-hidden>/</span><a className="inline-flex min-h-11 items-center" href={`/${lang}/insights`}>{lang === "ar" ? "المقالات" : "Articles"}</a>{category ? <><span aria-hidden>/</span><a className="inline-flex min-h-11 items-center" href={`/${lang}/insights/category/${category.slug}`}>{localized(category, "title", lang)}</a></> : null}</nav>
    <article><header className="mt-12 max-w-5xl"><p className="eyebrow">{categoryLabel}</p><h1 className="mt-5 font-display text-[clamp(1.9rem,4.2vw,3rem)] leading-[1.02]">{localized(article, "title", lang)}</h1><p className="mt-7 max-w-3xl text-lg leading-8 text-muted-foreground">{localized(article, "excerpt", lang)}</p><div className="mt-7 flex flex-wrap gap-x-5 gap-y-2 text-xs text-muted-foreground"><a href={`/${lang}/about`} className="inline-flex min-h-11 items-center text-primary">Trio Vibe</a>{article.published_at ? <time dateTime={article.published_at}><bdi>{formatDate(article.published_at, lang)}</bdi></time> : null}<span>{readingTimeLabel(readingTime(readingText), lang)}</span>{article.published_at && article.updated_at > article.published_at ? <span>{lang === "en" ? "Updated" : "تحديث"} <time dateTime={article.updated_at}><bdi>{formatDate(article.updated_at, lang)}</bdi></time></span> : null}</div></header>
      <div className="mt-10 max-w-3xl"><DetectiveRoleCard role={detectiveRole} lang={lang} compact /></div>
      <div className="mt-12">{articleBrandCover[article.slug_en] ? <div className="aspect-video overflow-hidden rounded-2xl border border-border"><img src={articleBrandCover[article.slug_en]} srcSet={localSrcSet(articleBrandCover[article.slug_en]!)} sizes="(max-width: 768px) 100vw, 960px" fetchPriority="high" alt={lang === "ar" ? `غلاف مقال: ${article.title_ar}` : `Article cover: ${article.title_en}`} width={1200} height={675} loading="eager" decoding="async" className="h-full w-full object-cover" /></div> : cover ? <MediaImage media={cover} lang={lang} eager className="aspect-[16/9]! rounded-2xl border border-border" /> : <div className="grid aspect-video place-items-center rounded-2xl border border-border bg-[radial-gradient(circle,oklch(72.3%_0.181_48.5/0.2),transparent_60%)]"><span className="font-display text-6xl text-primary">Trio Vibe</span></div>}</div>
      {readingTime(readingText) >= 6 && localized(article, "excerpt", lang) ? <section aria-label={lang === "ar" ? "الخلاصة التنفيذية" : "Executive summary"} className="mt-10 max-w-3xl rounded-2xl border border-border bg-card p-6 md:p-8"><h2 className="eyebrow">{lang === "ar" ? "الخلاصة التنفيذية" : "Executive summary"}</h2><p className="mt-3 leading-8 text-muted-foreground">{localized(article, "excerpt", lang)}</p>{toc.some((item) => item.level === 2) ? <><p className="mt-5 text-sm font-semibold">{lang === "ar" ? "يغطي المقال:" : "In this article:"}</p><ul className="mt-2 grid gap-1 text-sm leading-7 text-muted-foreground">{toc.filter((item) => item.level === 2).slice(0, 5).map((item) => <li key={item.id}><a href={`#${item.id}`} className="inline-flex min-h-11 items-center hover:text-primary">{item.title}</a></li>)}</ul></> : null}</section> : null}
      <div className="mt-14 grid gap-12 lg:grid-cols-[0.28fr_0.72fr]">{toc.length > 2 ? <aside className="h-fit lg:sticky lg:top-28"><p className="eyebrow">{lang === "en" ? "On this page" : "في هذه الصفحة"}</p><ol className="mt-5 grid gap-3 text-sm text-muted-foreground">{toc.map((item) => <li key={item.id} style={{ paddingInlineStart: item.level === 3 ? "1rem" : 0 }}><a href={`#${item.id}`} className="inline-flex min-h-11 items-center hover:text-primary">{item.title}</a></li>)}</ol></aside> : <div />}<div className="prose-article max-w-3xl"><ReactMarkdown remarkPlugins={[remarkGfm]} components={{ h2: ({ children }) => <h2 id={nextHeadingId(nodeText(children))}>{children}</h2>, h3: ({ children }) => <h3 id={nextHeadingId(nodeText(children))}>{children}</h3>, a: ({ href, children }) => <a href={href} {...(href?.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {})}>{children}</a> }}>{body}</ReactMarkdown>{article.source_name && article.source_url ? <div className="mt-12 rounded-xl border border-border p-5 text-sm"><p className="font-semibold text-foreground">{lang === "en" ? "Original source" : "المصدر الأصلي"}</p><a href={article.source_url} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block text-primary">{article.source_name}</a>{article.news_date ? <time className="ms-3 text-muted-foreground" dir="ltr">{article.news_date}</time> : null}</div> : null}</div></div>
    </article>
    {(services.length || sectors.length || related.length) ? <aside className="mt-14 border-t border-border pt-10"><h2 className="font-display text-[clamp(1.4rem,2.8vw,2.1rem)] font-bold">{lang === "en" ? "Keep exploring" : "تابع الاستكشاف"}</h2><div className="mt-7 grid gap-4 md:grid-cols-2">{services.map((service) => <a key={service.id} href={`/${lang}/services/${service.slug}`} aria-label={`${lang === "ar" ? "خدمة" : "Service"}: ${localized(service, "title", lang)}`} className="flex min-h-11 items-center rounded-xl border border-border p-5 hover:border-primary">{localized(service, "title", lang)}</a>)}{sectors.map((sector) => <a key={sector.id} href={`/${lang}/work/${sector.slug}`} aria-label={`${lang === "ar" ? "قطاع أعمال" : "Work sector"}: ${localized(sector, "name", lang)}`} className="flex min-h-11 items-center rounded-xl border border-border p-5 hover:border-primary">{localized(sector, "name", lang)}</a>)}{articleLinks[article.slug_en] ? <a href={`/${lang}/markets/${articleLinks[article.slug_en]!.market}`} className="flex min-h-11 items-center rounded-xl border border-border p-5 hover:border-primary">{lang === "ar" ? ({ egypt: "وكالة تسويق في مصر", "saudi-arabia": "وكالة تسويق في السعودية", uae: "وكالة هوية وتسويق في الإمارات" } as Record<string, string>)[articleLinks[article.slug_en]!.market] : ({ egypt: "Marketing agency in Egypt", "saudi-arabia": "Marketing agency in Saudi Arabia", uae: "Branding agency for UAE brands" } as Record<string, string>)[articleLinks[article.slug_en]!.market]}</a> : null}{related.map((item) => <a key={item.id} href={`/${lang}/insights/${slugFor(item, lang)}`} aria-label={`${lang === "ar" ? "مقال مرتبط" : "Related article"}: ${localized(item, "title", lang)}`} className="flex min-h-11 items-center gap-4 overflow-hidden rounded-xl border border-border p-3 hover:border-primary">{item.cover_media_id && relatedMedia?.[item.cover_media_id] ? <span className="w-24 shrink-0 overflow-hidden rounded-lg"><MediaImage media={relatedMedia[item.cover_media_id]} lang={lang} className="aspect-[16/9]!" /></span> : null}<span className="font-medium leading-7">{localized(item, "title", lang)}</span></a>)}</div></aside> : null}
    {downloadSection ? <Downloads section={downloadSection} documents={documents} urls={documentUrls} lang={lang} /> : null}
    <div className="mt-14 flex flex-wrap items-center justify-between gap-6 rounded-2xl border border-primary/30 p-8"><div><h2 className="max-w-2xl font-display text-[clamp(1.4rem,2.8vw,2.1rem)] font-bold">{lang === "en" ? "Want this checked on your own brand?" : "تريد فحص هذا على علامتك؟"}</h2><p className="mt-2 max-w-xl leading-7 text-muted-foreground">{lang === "en" ? "Book a marketing diagnostic: we review your current position and name the first fix, before any package commitment." : "احجز تشخيصًا تسويقيًا: نراجع وضعك الحالي ونسمي أول إصلاح، قبل أي التزام بباقة."}</p></div><span onClick={() => trackEvent("diagnostic_click", { location: "article", article: article.slug_en })}><Cta href={contactHref(lang, { intent: "diagnostic", summary: lang === "ar" ? `أريد تشخيصًا تسويقيًا بعد قراءة مقال: ${article.title_ar}` : `I would like a marketing diagnostic after reading: ${article.title_en}` })}>{lang === "en" ? "Book a marketing diagnostic" : "احجز تشخيصًا تسويقيًا"}</Cta></span></div>
  </main>;
}
