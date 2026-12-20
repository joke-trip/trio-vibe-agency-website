import { createFileRoute, notFound, redirect } from "@tanstack/react-router";
import { SmartLink } from "@/components/ui/internal-link";
import { useEffect } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { getArticle } from "@/lib/insights.functions";
import { localized } from "@/lib/content.types";
import { formatDate, headingId, headings, readingTimeLabel, slugFor } from "@/lib/url";
import { normalizeArticleBody, readingMinutes } from "@/lib/article-body";
import { articleOgImage, pageHead, jsonLd, pickOgImage } from "@/components/seo/meta";
import { MediaImage } from "@/components/ui/media-image";
import { Cta } from "@/components/ui/cta";
import { Downloads } from "@/components/sections/downloads";
import { articleBrandCover } from "@/lib/article-brand-cover";
import {
  articleLinks,
  articleCategoryOverride,
  categoryAlias,
  fallbackArticles,
  fallbackCategories,
} from "@/lib/fallback-content";
import { localSrcSet } from "@/lib/responsive-image";
import { contactHref } from "@/lib/contact-prefill";
import { SHORT_REDIRECTS } from "@/lib/short-redirects";
import { articleSeoTitle, fitMetaDescription } from "@/lib/seo-text";
import { trackEvent } from "@/lib/analytics";
import { ogArticleSeeds } from "@/lib/og-articles";
import { detectiveRoleById, detectiveRoleForCategory } from "@/lib/detective-system";
import { DetectiveRoleCard } from "@/components/ui/detective-role";
import { scrollToElement } from "@/lib/smooth-scroll";

export const Route = createFileRoute("/$lang/insights/$slug")({
  loader: async ({ params }) => {
    const lang = params.lang as "en" | "ar";
    // Legacy category-shaped URLs (e.g. /en/insights/marketing-strategy)
    // match this article route, so the splat redirect handler never sees
    // them and they 404'd. Honour the static redirect map first.
    const legacy = SHORT_REDIRECTS[`/${lang}/insights/${params.slug}`];
    if (legacy) throw redirect({ href: legacy, code: 301 });
    const content = await getArticle({ data: { lang, slug: params.slug } });
    if (!content) throw notFound();
    // The language switcher only swaps the /en|/ar prefix. When this
    // language's slug differs, getArticle still finds the article by the
    // other language's slug; land on the canonical slug for this
    // language instead of 404ing or serving a duplicate URL.
    const canonicalSlug = slugFor(content.article, lang);
    if (canonicalSlug && canonicalSlug !== params.slug) {
      throw redirect({
        to: "/$lang/insights/$slug",
        params: { lang, slug: canonicalSlug },
        replace: true,
        code: 301,
      });
    }
    return content;
  },
  head: ({ params, loaderData }) => {
    const lang = params.lang as "en" | "ar";
    const article = loaderData?.article;
    // No market suffix on articles: appending "in Egypt, Saudi Arabia &
    // the UAE" to an already long stored seo_title produced ~190-char
    // titles that truncated mid-word. articleSeoTitle caps at 65 chars.
    const title = article
      ? articleSeoTitle({
          seoTitle: localized(article, "seo_title", lang),
          title: localized(article, "title", lang),
        })
      : "Articles — Trio Vibe";
    // Extra = excerpt + opening body text, so a short stored excerpt
    // still composes a full snippet from the article's own words.
    const description = article
      ? fitMetaDescription(
          localized(article, "seo_description", lang) || localized(article, "excerpt", lang),
          lang,
          `${localized(article, "excerpt", lang)} ${localized(article, "body", lang).slice(0, 600)}`,
        )
      : "Trio Vibe Articles";
    // Canonical/hreflang use each language's own slug (slug_ar may differ
    // from slug_en on DB articles) instead of blindly swapping the prefix
    // on the visited URL. og:image is a real JPEG, never the SVG cover.
    // Raster cover when the article has one; otherwise the stable
    // branded JPEG.
    // The article's own cover: DB cover media when raster, else the
    // generated brand cover the page itself shows. Generic OG only
    // when the article truly has neither.
    const coverSrc = pickOgImage([
      loaderData?.cover?.webpSrcSet?.split(" ")[0],
      loaderData?.cover?.src,
      article ? articleBrandCover[article.slug_en] : undefined,
    ]);
    const ogImage = article
      ? articleOgImage({
          siteUrl: loaderData?.siteUrl ?? "",
          title: localized(article, "title", lang),
          lang,
          coverSrc,
        })
      : undefined;
    const head = pageHead({
      lang,
      siteUrl: loaderData?.siteUrl ?? "",
      path: article
        ? `/${lang}/insights/${slugFor(article, lang)}`
        : `/${lang}/insights/${params.slug}`,
      ...(article
        ? {
            alternatePath: `/${lang === "ar" ? "en" : "ar"}/insights/${slugFor(article, lang === "ar" ? "en" : "ar")}`,
          }
        : {}),
      title,
      description,
      ...(ogImage ? { image: ogImage } : {}),
      type: "article",
    });
    return {
      ...head,
      scripts: [
        jsonLd({
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "Article",
              headline: article ? localized(article, "title", lang) : title,
              description,
              image: ogImage ? [ogImage] : undefined,
              datePublished: article?.published_at,
              dateModified: article?.updated_at,
              inLanguage: lang,
              author: { "@type": "Organization", name: "Trio Vibe" },
              publisher: { "@type": "Organization", name: "Trio Vibe" },
            },
            {
              "@type": "BreadcrumbList",
              itemListElement: [
                {
                  "@type": "ListItem",
                  position: 1,
                  name: "Trio Vibe",
                  item: `${loaderData?.siteUrl ?? ""}/${lang}`,
                },
                {
                  "@type": "ListItem",
                  position: 2,
                  name: lang === "ar" ? "المقالات" : "Articles",
                  item: `${loaderData?.siteUrl ?? ""}/${lang}/insights`,
                },
                {
                  "@type": "ListItem",
                  position: 3,
                  name: article ? localized(article, "title", lang) : title,
                },
              ],
            },
          ],
        }),
      ],
    };
  },
  component: ArticleRoute,
});
function nodeText(children: React.ReactNode): string {
  if (typeof children === "string" || typeof children === "number") return String(children);
  if (Array.isArray(children)) return children.map(nodeText).join("");
  if (children && typeof children === "object" && "props" in children)
    return nodeText((children as { props: { children?: React.ReactNode } }).props.children);
  return "";
}
function ArticleRoute() {
  const {
    lang,
    article,
    category,
    cover,
    services,
    sectors,
    related,
    relatedMedia,
    documents,
    documentUrls,
    downloadSection,
  } = Route.useLoaderData();
  // Repair the flattened transferred body (glued headings, collapsed
  // tables, "*1***" lists) into real markdown; see lib/article-body.ts.
  const body = normalizeArticleBody(localized(article, "body", lang), lang);
  // Reading time from the actual body with the declared formula in
  // article-body.ts — the same computation the list cards receive.
  const minutes = readingMinutes(body, lang);
  const localArticle = fallbackArticles.find((item) => item.slug_en === article.slug_en);
  const otherLang = lang === "ar" ? "en" : "ar";
  const canonicalCategory = articleCategoryOverride[article.slug_en]
    ? fallbackCategories.find((item) => item.slug === articleCategoryOverride[article.slug_en])
    : category
      ? fallbackCategories.find(
          (item) => item.slug === (categoryAlias[category.slug] ?? category.slug),
        )
      : localArticle
        ? fallbackCategories.find((item) => item.id === localArticle.category_id)
        : undefined;
  const categoryLabel = canonicalCategory
    ? localized(canonicalCategory, "title", lang)
    : category
      ? localized(category, "title", lang)
      : lang === "ar"
        ? "المقالات"
        : "Articles";
  const ogSeed = ogArticleSeeds.find((item) => item.slug === article.slug_en);
  const detectiveRole = ogSeed
    ? detectiveRoleById(ogSeed.role)
    : detectiveRoleForCategory(category?.slug ?? "");
  const toc = headings(body);
  // Deterministic heading ids keyed by source line. A render-time counter
  // increments again when React re-renders the markdown subtree during
  // hydration, so the client id gained a "-2" suffix the server never
  // emitted. The line number is identical on server and client.
  const headingIdByLine = new Map<number, string>();
  {
    let tocIndex = 0;
    body.split("\n").forEach((line, index) => {
      if (/^(##|###)\s+\S/.test(line.trim()) && toc[tocIndex]) {
        headingIdByLine.set(index + 1, toc[tocIndex]!.id);
        tocIndex += 1;
      }
    });
  }
  const idForHeading = (node: unknown, text: string) => {
    const line = (node as { position?: { start?: { line?: number } } } | undefined)?.position?.start
      ?.line;
    return (line ? headingIdByLine.get(line) : undefined) ?? headingId(text.trim());
  };
  useEffect(() => {
    trackEvent("article_read", { language: lang });
  }, [lang, article.id]);
  // TOC anchors: scroll through Lenis when it is active — a native
  // smooth jump started during a Lenis wheel animation is overridden
  // by it, so the first click changed the hash without moving. Keep
  // the href so the link still works without JavaScript.
  const jumpToHeading = (event: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    const target = document.getElementById(id);
    if (!target) return;
    event.preventDefault();
    // Write the hash through the native History prototype, bypassing
    // the router's patched replaceState: the router reacts to hash
    // changes with its own scrollIntoView (landing 240px short from
    // stacked scroll-padding + scroll-margin), cancelling this jump.
    History.prototype.replaceState.call(window.history, window.history.state, "", `#${id}`);
    scrollToElement(target);
  };
  return (
    <main className="container-site pb-20 page-top">
      <nav
        aria-label={lang === "ar" ? "مسار التنقل" : "Breadcrumb"}
        className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground"
      >
        <SmartLink
          className="inline-flex min-h-11 min-w-11 items-center justify-center"
          href={`/${lang}`}
        >
          Trio Vibe
        </SmartLink>
        <span aria-hidden>/</span>
        <SmartLink
          className="inline-flex min-h-11 min-w-11 items-center justify-center"
          href={`/${lang}/insights`}
        >
          {lang === "ar" ? "المقالات" : "Articles"}
        </SmartLink>
        {category ? (
          <>
            <span aria-hidden>/</span>
            <SmartLink
              className="inline-flex min-h-11 min-w-11 items-center justify-center"
              href={`/${lang}/insights/category/${category.slug}`}
            >
              {localized(category, "title", lang)}
            </SmartLink>
          </>
        ) : null}
      </nav>
      <article>
        <header className="mt-10 max-w-6xl sm:mt-14">
          <p className="tag-outline min-h-9 px-4">{categoryLabel}</p>
          <h1 className="type-display mt-5 max-w-6xl">{localized(article, "title", lang)}</h1>
          <p className="type-lead mt-6 max-w-3xl text-muted-foreground">
            {localized(article, "excerpt", lang)}
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted-foreground">
            <span>
              {lang === "ar" ? "بقلم" : "By"}{" "}
              <SmartLink
                href={`/${lang}/about`}
                className="inline-flex min-h-11 min-w-11 items-center justify-center text-primary"
              >
                Trio Vibe
              </SmartLink>
            </span>
            {article.published_at ? (
              <span>
                {lang === "ar" ? "نُشر" : "Published"}{" "}
                <time dateTime={article.published_at}>
                  <bdi>{formatDate(article.published_at, lang)}</bdi>
                </time>
              </span>
            ) : null}
            <span>
              <bdi>{readingTimeLabel(minutes, lang)}</bdi>
            </span>
            {article.published_at && article.updated_at > article.published_at ? (
              <span>
                {lang === "en" ? "Updated" : "تحديث"}{" "}
                <time dateTime={article.updated_at}>
                  <bdi>{formatDate(article.updated_at, lang)}</bdi>
                </time>
              </span>
            ) : null}
            <SmartLink
              href={`/${otherLang}/insights/${slugFor(article, otherLang)}`}
              hrefLang={otherLang}
              lang={otherLang}
              className="inline-flex min-h-11 min-w-11 items-center justify-center text-primary"
            >
              {otherLang === "en" ? "Read in English" : "اقرأ بالعربية"}
            </SmartLink>
          </div>
        </header>
        <div className="mt-10 max-w-4xl">
          <DetectiveRoleCard role={detectiveRole} lang={lang} compact />
        </div>
        <div className="mt-12 sm:mt-14">
          {articleBrandCover[article.slug_en] ? (
            <div className="panel-surface aspect-video overflow-hidden bg-black p-1.5">
              <img
                src={articleBrandCover[article.slug_en]}
                srcSet={localSrcSet(articleBrandCover[article.slug_en]!)}
                sizes="(max-width: 768px) 100vw, 1280px"
                fetchPriority="high"
                alt={
                  lang === "ar"
                    ? `غلاف مقال: ${article.title_ar}`
                    : `Article cover: ${article.title_en}`
                }
                width={1200}
                height={675}
                loading="eager"
                decoding="async"
                className="h-full w-full bg-black object-contain"
              />
            </div>
          ) : cover ? (
            <MediaImage
              media={cover}
              lang={lang}
              eager
              textSafe
              className="panel-surface aspect-[16/9]! overflow-hidden"
            />
          ) : (
            <div className="panel-surface grid aspect-video place-items-center bg-[radial-gradient(circle,oklch(72.3%_0.181_48.5/0.2),transparent_60%)] gap-4">
              <span className="type-display text-primary">Trio Vibe</span>
            </div>
          )}
        </div>
        {minutes >= 6 && localized(article, "excerpt", lang) ? (
          <section
            aria-label={lang === "ar" ? "الخلاصة التنفيذية" : "Executive summary"}
            className="panel-surface-soft mt-12 p-6 md:grid md:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] md:gap-10 md:p-9"
          >
            <div>
              <h2 className="eyebrow">
                {lang === "ar" ? "الخلاصة التنفيذية" : "Executive summary"}
              </h2>
              <p className="mt-3 leading-8 text-muted-foreground">
                {localized(article, "excerpt", lang)}
              </p>
            </div>
            {toc.some((item) => item.level === 2) ? (
              <div>
                <p className="mt-5 text-sm font-semibold md:mt-0">
                  {lang === "ar" ? "يغطي المقال:" : "In this article:"}
                </p>
                <ul className="mt-2 grid gap-1 text-sm leading-7 text-muted-foreground">
                  {toc
                    .filter((item) => item.level === 2)
                    .slice(0, 5)
                    .map((item) => (
                      <li key={item.id}>
                        <a
                          href={`#${item.id}`}
                          onClick={(event) => jumpToHeading(event, item.id)}
                          className="inline-flex min-h-11 min-w-11 items-center justify-center hover:text-primary"
                        >
                          {item.title}
                        </a>
                      </li>
                    ))}
                </ul>
              </div>
            ) : null}
          </section>
        ) : null}
        {toc.length > 2 ? (
          <details className="mt-10 card-surface p-6 lg:hidden">
            <summary className="flex min-h-11 cursor-pointer items-center font-semibold">
              {lang === "en" ? "On this page" : "في هذه الصفحة"}
            </summary>
            <ol className="mt-3 grid gap-1 text-sm text-muted-foreground">
              {toc.map((item) => (
                <li key={item.id} style={{ paddingInlineStart: item.level === 3 ? "1rem" : 0 }}>
                  <a
                    href={`#${item.id}`}
                    onClick={(event) => jumpToHeading(event, item.id)}
                    className="inline-flex min-h-11 min-w-11 items-center hover:text-primary"
                  >
                    {item.title}
                  </a>
                </li>
              ))}
            </ol>
          </details>
        ) : null}
        <div className="mt-16 grid gap-12 lg:grid-cols-[0.28fr_0.72fr] lg:gap-16">
          {toc.length > 2 ? (
            <nav
              aria-label={lang === "en" ? "On this page" : "في هذه الصفحة"}
              className="panel-surface-soft hidden h-fit p-5 lg:sticky lg:top-28 lg:block"
            >
              <p className="eyebrow">{lang === "en" ? "On this page" : "في هذه الصفحة"}</p>
              <ol className="mt-5 grid max-h-[calc(100vh-12rem)] gap-1 overflow-y-auto pe-2 text-sm text-muted-foreground">
                {toc.map((item) => (
                  <li key={item.id} style={{ paddingInlineStart: item.level === 3 ? "1rem" : 0 }}>
                    <a
                      href={`#${item.id}`}
                      onClick={(event) => jumpToHeading(event, item.id)}
                      className="inline-flex min-h-11 min-w-11 items-center justify-center hover:text-primary"
                    >
                      {item.title}
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
          ) : (
            <div />
          )}
          <div className="prose-article max-w-[70ch]">
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              components={{
                h2: ({ node, children }) => (
                  <h2
                    id={idForHeading(node, nodeText(children))}
                    className="type-title scroll-mt-28"
                  >
                    {children}
                  </h2>
                ),
                h3: ({ node, children }) => (
                  <h3
                    id={idForHeading(node, nodeText(children))}
                    className="type-card-title scroll-mt-28"
                  >
                    {children}
                  </h3>
                ),
                th: ({ children }) => <th scope="col">{children}</th>,
                a: ({ href, children }) =>
                  href ? (
                    <SmartLink
                      href={href}
                      {...(href.startsWith("http")
                        ? { target: "_blank", rel: "noopener noreferrer" }
                        : {})}
                    >
                      {children}
                    </SmartLink>
                  ) : (
                    <a>{children}</a>
                  ),
              }}
            >
              {body}
            </ReactMarkdown>
            {article.source_name && article.source_url ? (
              <div className="mt-12 rounded-xl border border-border p-5 text-sm">
                <p className="font-semibold text-foreground">
                  {lang === "en" ? "Original source" : "المصدر الأصلي"}
                </p>
                <a
                  href={article.source_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 inline-block text-primary"
                >
                  {article.source_name}
                </a>
                {article.news_date ? (
                  <time className="ms-3 text-muted-foreground" dir="ltr">
                    {article.news_date}
                  </time>
                ) : null}
              </div>
            ) : null}
          </div>
        </div>
      </article>
      {services.length || sectors.length || related.length ? (
        <aside className="mt-16 border-t border-primary/25 pt-12">
          <h2 className="type-display max-w-4xl">
            {lang === "en" ? "Keep exploring" : "تابع الاستكشاف"}
          </h2>
          <div className="grid-cards mt-7 grid md:grid-cols-2">
            {services.map((service) => (
              <SmartLink
                key={service.id}
                href={`/${lang}/services/${service.slug}`}
                aria-label={`${lang === "ar" ? "خدمة" : "Service"}: ${localized(service, "title", lang)}`}
                className="type-card-title flex min-h-14 items-center card-surface p-6 transition-colors hover:border-primary"
              >
                {localized(service, "title", lang)}
              </SmartLink>
            ))}
            {sectors.map((sector) => (
              <SmartLink
                key={sector.id}
                href={`/${lang}/work/${sector.slug}`}
                aria-label={`${lang === "ar" ? "قطاع أعمال" : "Work sector"}: ${localized(sector, "name", lang)}`}
                className="type-card-title flex min-h-14 items-center card-surface p-6 transition-colors hover:border-primary"
              >
                {localized(sector, "name", lang)}
              </SmartLink>
            ))}
            {articleLinks[article.slug_en] ? (
              <SmartLink
                href={`/${lang}/markets/${articleLinks[article.slug_en]!.market}`}
                className="type-card-title flex min-h-14 items-center card-surface p-6 transition-colors hover:border-primary"
              >
                {lang === "ar"
                  ? (
                      {
                        egypt: "وكالة تسويق في مصر",
                        "saudi-arabia": "وكالة تسويق في السعودية",
                        uae: "وكالة تسويق في الإمارات",
                      } as Record<string, string>
                    )[articleLinks[article.slug_en]!.market]
                  : (
                      {
                        egypt: "Marketing agency in Egypt",
                        "saudi-arabia": "Marketing agency in Saudi Arabia",
                        uae: "Marketing agency in the UAE",
                      } as Record<string, string>
                    )[articleLinks[article.slug_en]!.market]}
              </SmartLink>
            ) : null}
            {related.map((item) => (
              <SmartLink
                key={item.id}
                href={`/${lang}/insights/${slugFor(item, lang)}`}
                aria-label={`${lang === "ar" ? "مقال مرتبط" : "Related article"}: ${localized(item, "title", lang)}`}
                className="flex min-h-14 items-center gap-5 overflow-hidden card-surface p-4 transition-colors hover:border-primary"
              >
                {item.cover_media_id && relatedMedia?.[item.cover_media_id] ? (
                  <span className="w-32 shrink-0 overflow-hidden rounded-xl">
                    <MediaImage
                      media={relatedMedia[item.cover_media_id]}
                      lang={lang}
                      textSafe
                      className="aspect-[16/9]!"
                    />
                  </span>
                ) : null}
                <span className="font-medium leading-7">{localized(item, "title", lang)}</span>
              </SmartLink>
            ))}
          </div>
        </aside>
      ) : null}
      {downloadSection ? (
        <Downloads
          section={downloadSection}
          documents={documents}
          urls={documentUrls}
          lang={lang}
        />
      ) : null}
      <div className="panel-surface-soft mt-16 flex flex-wrap items-center justify-between gap-6 border-primary/40 p-6 sm:p-9">
        <div>
          <h2 className="max-w-3xl type-display">
            {lang === "en" ? "Want this checked on your own brand?" : "عايز نفحص ده على علامتك؟"}
          </h2>
          <p className="mt-2 max-w-xl leading-7 text-muted-foreground">
            {lang === "en"
              ? "Book a marketing diagnostic: we review your current position and name the first fix, before any package commitment."
              : "احجز تشخيص تسويقي: نراجع وضعك الحالي ونسمي أول إصلاح، قبل أي التزام بباقة."}
          </p>
        </div>
        <span
          onClick={() =>
            trackEvent("diagnostic_click", { location: "article", article: article.slug_en })
          }
        >
          <Cta
            href={contactHref(lang, {
              intent: "diagnostic",
              summary:
                lang === "ar"
                  ? `أريد تشخيص تسويقي بعد قراءة مقال: ${article.title_ar}`
                  : `I would like a marketing diagnostic after reading: ${article.title_en}`,
            })}
          >
            {lang === "en" ? "Book a marketing diagnostic" : "احجز تشخيص تسويقي"}
          </Cta>
        </span>
      </div>
    </main>
  );
}
