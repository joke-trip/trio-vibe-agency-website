import { createFileRoute } from "@tanstack/react-router";
import { getHomeContent } from "@/lib/home.functions";
import { Work } from "@/components/sections/work";
import { pageHead } from "@/components/seo/meta";

export const Route = createFileRoute("/$lang/work/")({
  loader: ({ params }) => getHomeContent({ data: { lang: params.lang as "en" | "ar" } }),
  head: ({ params, loaderData }) => {
    const lang = params.lang as "en" | "ar";
    return pageHead({ lang, siteUrl: loaderData?.siteUrl ?? "", path: `/${lang}/work`, title: lang === "en" ? "Creative Work & Portfolio — Trio Vibe" : "الأعمال والبورتفوليو — Trio Vibe", description: lang === "en" ? "Explore Trio Vibe identity systems, social media design, campaign creative and real work by sector." : "استكشف الهويات وتصاميم السوشيال وكريتيف الحملات والأعمال الحقيقية حسب القطاع من Trio Vibe.", ...(loaderData?.ogUrl ? { image: loaderData.ogUrl } : {}) });
  },
  component: WorkRoute,
});
function WorkRoute() {
  const content = Route.useLoaderData();
  const section = content.sections.find((item) => item.key === "work");
  if (!section) return <main className="container-site py-40"><h1 className="font-display text-[clamp(1.6rem,3.4vw,2.6rem)] font-bold">Work is temporarily unavailable.</h1></main>;
  return <main className="pt-24"><Work section={section} items={content.portfolio} sectors={content.sectors} counts={content.sectorCounts} media={content.media} lang={content.lang} /></main>;
}
