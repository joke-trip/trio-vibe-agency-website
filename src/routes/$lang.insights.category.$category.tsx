import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { getInsights } from "@/lib/insights.functions";
import { localized } from "@/lib/content.types";
import { InsightsIndex } from "@/components/insights/insights-index";
import { marketTitle, pageHead } from "@/components/seo/meta";

export const Route = createFileRoute("/$lang/insights/category/$category")({
  validateSearch: z.object({ page: z.coerce.number().int().min(1).optional() }),
  loaderDeps: ({ search }) => ({ page: search.page ?? 1 }),
  loader: ({ params, deps }) => getInsights({ data: { lang: params.lang as "en" | "ar", query: "", category: params.category, page: deps.page } }),
  head: ({ params, loaderData }) => {
    const lang = params.lang as "en" | "ar";
    const category = loaderData?.categories.find((item) => item.slug === params.category);
    const name = category ? localized(category, "title", lang) : "Insights";
    return pageHead({ lang, siteUrl: loaderData?.siteUrl ?? "", path: `/${lang}/insights/category/${params.category}`, title: marketTitle(lang === "en" ? `${name} Articles — Trio Vibe` : `مقالات ${name} — Trio Vibe`, lang), description: lang === "en" ? `${name} articles for brands in Egypt and Saudi Arabia, published by Trio Vibe.` : `مقالات ${name} للعلامات في مصر والسعودية، منشورة من Trio Vibe.` });
  },
  component: CategoryRoute,
});
function CategoryRoute() { return <InsightsIndex content={Route.useLoaderData()} categoryPage />; }
