import { createFileRoute, notFound } from "@tanstack/react-router";
import { getInsights } from "@/lib/insights.functions";
import { InsightsIndex } from "@/components/insights/insights-index";
import { pageHead, breadcrumbJsonLd, pickOgImage } from "@/components/seo/meta";
import { articleBrandCover } from "@/lib/article-brand-cover";
import { parsePageParam } from "@/lib/seo-text";

export const Route = createFileRoute("/$lang/insights/")({
  // page=0 / page=abc must not 500 the route: fall back to page 1.
  validateSearch: (
    search: Record<string, unknown>,
  ): { q?: string | undefined; category?: string | undefined; page?: number | undefined } => ({
    q: typeof search["q"] === "string" && search["q"].length <= 100 ? search["q"] : undefined,
    category:
      typeof search["category"] === "string" && search["category"].length <= 80
        ? search["category"]
        : undefined,
    page: parsePageParam(search["page"]) > 1 ? parsePageParam(search["page"]) : undefined,
  }),
  loaderDeps: ({ search }) => ({
    q: search["q"] ?? "",
    category: search["category"] ?? "",
    page: search["page"] ?? 1,
  }),
  loader: async ({ params, deps }) => {
    const data = await getInsights({
      data: {
        lang: params.lang as "en" | "ar",
        query: deps.q,
        category: deps.category,
        page: deps.page,
      },
    });
    if (!data) throw notFound();
    return data;
  },
  head: ({ params, loaderData }) => {
    const lang = params.lang as "en" | "ar";
    const page = loaderData?.page ?? 1;
    const searching = Boolean(loaderData?.query || loaderData?.category);
    const pageSuffix = page > 1 ? (lang === "en" ? ` — Page ${page}` : ` — صفحة ${page}`) : "";
    const image = pickOgImage([
      (loaderData?.featured ?? loaderData?.articles[0])
        ? articleBrandCover[(loaderData?.featured ?? loaderData?.articles[0])!.slug_en]
        : undefined,
    ]);
    const head = pageHead({
      lang,
      siteUrl: loaderData?.siteUrl ?? "",
      ...(image ? { image } : {}),
      path: loaderData?.category
        ? `/${lang}/insights/category/${loaderData.category}${page > 1 ? `?page=${page}` : ""}`
        : page > 1
          ? `/${lang}/insights?page=${page}`
          : `/${lang}/insights`,
      title:
        (lang === "en" ? "Marketing Articles — Trio Vibe" : "مقالات التسويق — Trio Vibe") +
        pageSuffix,
      description:
        (lang === "en"
          ? "Original articles on SEO, AI in marketing, content planning, brand identity and Meta Ads for brands in Egypt, Saudi Arabia and the UAE, from Trio Vibe."
          : "مقالات أصلية عن تحسين محركات البحث والذكاء الاصطناعي في التسويق وخطة المحتوى والهوية البصرية وإعلانات Meta للعلامات في مصر والسعودية والإمارات، من Trio Vibe.") +
        (page > 1
          ? lang === "en"
            ? ` Page ${page} of the article archive.`
            : ` صفحة ${page} من أرشيف المقالات.`
          : ""),
    });
    // pageHead has no robots option: keep an empty insights index out of search results.
    const empty = !loaderData || loaderData.total === 0 || loaderData.articles.length === 0;
    return {
      ...head,
      scripts: [
        breadcrumbJsonLd(lang, loaderData?.siteUrl ?? "", [
          ["Trio Vibe", `/${lang}`],
          [lang === "ar" ? "المقالات" : "Articles", ""],
        ]),
      ],
      meta: [
        ...head.meta,
        ...(empty || searching ? [{ name: "robots", content: "noindex, follow" }] : []),
      ],
      links: head.links,
    };
  },
  component: InsightsRoute,
});
function InsightsRoute() {
  return <InsightsIndex content={Route.useLoaderData()} />;
}
