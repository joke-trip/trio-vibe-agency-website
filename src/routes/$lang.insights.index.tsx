import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { getInsights } from "@/lib/insights.functions";
import { InsightsIndex } from "@/components/insights/insights-index";
import { pageHead } from "@/components/seo/meta";

export const Route = createFileRoute("/$lang/insights/")({
  validateSearch: z.object({ q: z.string().max(100).optional(), category: z.string().max(80).optional(), page: z.coerce.number().int().min(1).optional() }),
  loaderDeps: ({ search }) => ({ q: search.q ?? "", category: search.category ?? "", page: search.page ?? 1 }),
  loader: ({ params, deps }) => getInsights({ data: { lang: params.lang as "en" | "ar", query: deps.q, category: deps.category, page: deps.page } }),
  head: ({ params, loaderData }) => {
    const lang = params.lang as "en" | "ar";
    const head = pageHead({ lang, siteUrl: loaderData?.siteUrl ?? "", path: `/${lang}/insights`, title: lang === "en" ? "Marketing Insights — Trio Vibe" : "رؤى التسويق — Trio Vibe", description: lang === "en" ? "Marketing news, new tools and practical e-marketing guidance from Trio Vibe." : "أخبار التسويق والأدوات الجديدة ونصائح التسويق الإلكتروني من Trio Vibe." });
    // pageHead has no robots option: keep an empty insights index out of search results.
    const empty = !loaderData || loaderData.total === 0 || loaderData.articles.length === 0;
    return { ...head, meta: [...head.meta, ...(empty ? [{ name: "robots", content: "noindex, follow" }] : [])], links: [...head.links, { rel: "alternate", type: "application/rss+xml", title: "Trio Vibe Insights", href: `${loaderData?.siteUrl ?? ""}/rss.xml` }] };
  },
  component: InsightsRoute,
});
function InsightsRoute() { return <InsightsIndex content={Route.useLoaderData()} />; }
