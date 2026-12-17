import { createFileRoute, notFound, redirect } from "@tanstack/react-router";
import { categoryAlias } from "@/lib/route-aliases";
import { getInsights } from "@/lib/insights.functions";
import { localized } from "@/lib/content.types";
import { InsightsIndex } from "@/components/insights/insights-index";
import { pageHead, breadcrumbJsonLd, pickOgImage } from "@/components/seo/meta";
import { articleBrandCover } from "@/lib/article-brand-cover";
import { fitMetaDescription, parsePageParam } from "@/lib/seo-text";

export const Route = createFileRoute("/$lang/insights/category/$category")({
  validateSearch: (search: Record<string, unknown>): { page?: number } => {
    const page = parsePageParam(search["page"]);
    return page > 1 ? { page } : {};
  },
  loaderDeps: ({ search }) => ({ page: search["page"] ?? 1 }),
  loader: async ({ params, deps }) => {
    const canonical = categoryAlias[params.category];
    if (canonical && canonical !== params.category)
      throw redirect({
        to: "/$lang/insights/category/$category",
        params: { lang: params.lang, category: canonical },
        replace: true,
        code: 301,
      });
    const data = await getInsights({
      data: {
        lang: params.lang as "en" | "ar",
        query: "",
        category: params.category,
        page: deps.page,
      },
    });
    if (!data) throw notFound();
    return data;
  },
  head: ({ params, loaderData }) => {
    const lang = params.lang as "en" | "ar";
    const category = loaderData?.categories.find((item) => item.slug === params.category);
    const name = category ? localized(category, "title", lang) : "Articles";
    const page = loaderData?.page ?? 1;
    const image = pickOgImage([
      loaderData?.articles[0] ? articleBrandCover[loaderData.articles[0].slug_en] : undefined,
    ]);
    const head = pageHead({
      lang,
      siteUrl: loaderData?.siteUrl ?? "",
      ...(image ? { image } : {}),
      path: `/${lang}/insights/category/${params.category}${page > 1 ? `?page=${page}` : ""}`,
      title:
        (lang === "en" ? `${name} Articles — Trio Vibe` : `مقالات ${name} — Trio Vibe`) +
        (page > 1 ? (lang === "en" ? ` — Page ${page}` : ` — صفحة ${page}`) : ""),
      description: fitMetaDescription(
        lang === "en"
          ? `${name} articles for brands in Egypt, Saudi Arabia and the UAE, published by Trio Vibe.`
          : `مقالات ${name} للعلامات في مصر والسعودية والإمارات، منشورة من Trio Vibe.`,
        lang,
        lang === "en"
          ? "Practical guides with checklists, costs and methods you can apply before spending on campaigns."
          : "أدلة عملية بقوائم فحص وتكاليف وطرق تقدر تطبقها قبل ما تصرف على الحملات.",
      ),
    });
    return {
      ...head,
      scripts: [
        breadcrumbJsonLd(lang, loaderData?.siteUrl ?? "", [
          ["Trio Vibe", `/${lang}`],
          [lang === "ar" ? "المقالات" : "Articles", `/${lang}/insights`],
          [name, ""],
        ]),
      ],
    };
  },
  component: CategoryRoute,
});
function CategoryRoute() {
  return <InsightsIndex content={Route.useLoaderData()} categoryPage />;
}
