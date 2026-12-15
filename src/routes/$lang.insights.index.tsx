import { createFileRoute, notFound } from "@tanstack/react-router";
import { z } from "zod";
import { getInsights } from "@/lib/insights.functions";
import { InsightsIndex } from "@/components/insights/insights-index";
import { pageHead, breadcrumbJsonLd } from "@/components/seo/meta";
import { parsePageParam } from "@/lib/seo-text";

export const Route = createFileRoute("/$lang/insights/")({
  // page=0 / page=abc must not 500 the route: fall back to page 1.
  validateSearch: z.object({ q: z.string().max(100).optional().catch(undefined), category: z.string().max(80).optional().catch(undefined), page: z.unknown().transform(parsePageParam).optional() }),
  loaderDeps: ({ search }) => ({ q: search.q ?? "", category: search.category ?? "", page: search.page ?? 1 }),
  loader: async ({ params, deps }) => { const data = await getInsights({ data: { lang: params.lang as "en" | "ar", query: deps.q, category: deps.category, page: deps.page } }); if (!data) throw notFound(); return data; },
  head: ({ params, loaderData }) => {
    const lang = params.lang as "en" | "ar";
    const page = loaderData?.page ?? 1;
    const head = pageHead({ lang, siteUrl: loaderData?.siteUrl ?? "", path: page > 1 ? `/${lang}/insights?page=${page}` : `/${lang}/insights`, title: lang === "en" ? "Marketing Articles — Trio Vibe" : "مقالات التسويق — Trio Vibe", description: lang === "en" ? "Original articles on SEO, AI in marketing, content planning, brand identity and Meta Ads for brands in Egypt, Saudi Arabia and the UAE, from Trio Vibe." : "مقالات أصلية عن تحسين محركات البحث والذكاء الاصطناعي في التسويق وخطة المحتوى والهوية البصرية وإعلانات Meta للعلامات في مصر والسعودية والإمارات، من Trio Vibe." });
    // pageHead has no robots option: keep an empty insights index out of search results.
    const empty = !loaderData || loaderData.total === 0 || loaderData.articles.length === 0;
    return { ...head, scripts: [breadcrumbJsonLd(lang, loaderData?.siteUrl ?? "", [["Trio Vibe", `/${lang}`], [lang === "ar" ? "المقالات" : "Articles", ""]])], meta: [...head.meta, ...(empty ? [{ name: "robots", content: "noindex, follow" }] : [])], links: [...head.links, { rel: "alternate", type: "application/rss+xml", title: "Trio Vibe Articles", href: `${loaderData?.siteUrl ?? ""}/rss.xml${lang === "ar" ? "?lang=ar" : ""}` }] };
  },
  component: InsightsRoute,
});
function InsightsRoute() { return <InsightsIndex content={Route.useLoaderData()} />; }
