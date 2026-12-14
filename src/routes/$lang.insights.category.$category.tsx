import { createFileRoute, notFound, redirect } from "@tanstack/react-router";
import { categoryAlias } from "@/lib/fallback-content";
import { z } from "zod";
import { getInsights } from "@/lib/insights.functions";
import { localized } from "@/lib/content.types";
import { InsightsIndex } from "@/components/insights/insights-index";
import { marketTitle, pageHead, breadcrumbJsonLd } from "@/components/seo/meta";

export const Route = createFileRoute("/$lang/insights/category/$category")({
  validateSearch: z.object({ page: z.coerce.number().int().min(1).optional() }),
  loaderDeps: ({ search }) => ({ page: search.page ?? 1 }),
  loader: async ({ params, deps }) => {
    const canonical = categoryAlias[params.category];
    if (canonical && canonical !== params.category) throw redirect({ to: "/$lang/insights/category/$category", params: { lang: params.lang, category: canonical }, replace: true });
    const data = await getInsights({ data: { lang: params.lang as "en" | "ar", query: "", category: params.category, page: deps.page } }); if (!data) throw notFound(); return data;
  },
  head: ({ params, loaderData }) => {
    const lang = params.lang as "en" | "ar";
    const category = loaderData?.categories.find((item) => item.slug === params.category);
    const name = category ? localized(category, "title", lang) : "Articles";
    const head = pageHead({ lang, siteUrl: loaderData?.siteUrl ?? "", path: `/${lang}/insights/category/${params.category}`, title: marketTitle(lang === "en" ? `${name} Articles — Trio Vibe` : `مقالات ${name} — Trio Vibe`, lang), description: lang === "en" ? `${name} articles for brands in Egypt, Saudi Arabia and the UAE, published by Trio Vibe.` : `مقالات ${name} للعلامات في مصر والسعودية والإمارات، منشورة من Trio Vibe.` });
    return { ...head, scripts: [breadcrumbJsonLd(lang, loaderData?.siteUrl ?? "", [["Trio Vibe", `/${lang}`], [lang === "ar" ? "المقالات" : "Articles", `/${lang}/insights`], [name, ""]])] };
  },
  component: CategoryRoute,
});
function CategoryRoute() { return <InsightsIndex content={Route.useLoaderData()} categoryPage />; }
