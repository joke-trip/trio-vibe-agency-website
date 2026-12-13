import { createFileRoute } from "@tanstack/react-router";
import { getHomeContent } from "@/lib/home.functions";
import { PortfolioUnified } from "@/components/sections/work/portfolio-unified";
import { CaseStudies } from "@/components/sections/work/case-studies";
import { pageHead, breadcrumbJsonLd } from "@/components/seo/meta";

export const Route = createFileRoute("/$lang/work/")({
  loader: ({ params }) => getHomeContent({ data: { lang: params.lang as "en" | "ar" } }),
  head: ({ params, loaderData }) => {
    const lang = params.lang as "en" | "ar";
    const head = pageHead({ lang, siteUrl: loaderData?.siteUrl ?? "", path: `/${lang}/work`, title: lang === "en" ? "Portfolio — Sectors, Companies & Documented Cases — Trio Vibe" : "البورتفليو — قطاعات وشركات وحالات موثقة — Trio Vibe", description: lang === "en" ? "Trio Vibe portfolio in one place: pick a sector and see its companies, its documented cases with challenge, strategy, execution and result, and its work images grouped by company." : "بورتفليو Trio Vibe في مكان واحد: اختر القطاع وشاهد شركاته وحالاته الموثقة بالتحدي والاستراتيجية والتنفيذ والنتيجة، وصور أعماله مجمعة بالشركة.", ...(loaderData?.ogUrl ? { image: loaderData.ogUrl } : {}) });
    return { ...head, scripts: [breadcrumbJsonLd(lang, loaderData?.siteUrl ?? "", [["Trio Vibe", `/${lang}`], [lang === "ar" ? "البورتفليو" : "Portfolio", ""]])] };
  },
  component: WorkRoute,
});
function WorkRoute() {
  const content = Route.useLoaderData();
  const ar = content.lang === "ar";
  return <main className="pt-28">
    <section className="container-site pb-16 pt-10 sm:pt-14">
      <p className="eyebrow">{ar ? "البورتفليو" : "Portfolio"}</p>
      <h1 className="mt-3 font-display text-[clamp(1.9rem,5vw,3rem)] font-bold leading-tight">{ar ? "كل قطاع في مكانه: شركاته وحالاته وصوره" : "Every sector in one place: its companies, cases and images"}</h1>
      <p className="mt-4 max-w-3xl text-base leading-8 text-muted-foreground sm:text-lg sm:leading-9">
        {ar
          ? "اختر القطاع من فوق، وتحتَه في نفس المكان: حالاته الموثقة بالاسم والرقم، وشركاته بلوجوهاتها، وصور أعماله مجمعة بكل شركة. افتح أي حالة لتقرأ التحدي والاستراتيجية والتنفيذ والنتيجة كاملة."
          : "Pick a sector above, and below it in the same place: its documented cases by name and number, its companies with their logos, and its work images grouped by company. Open any case for the full challenge, strategy, execution and result."}
      </p>
      <div className="mt-8">
        <PortfolioUnified sectors={content.sectors} counts={content.sectorCounts} cases={content.cases} caseCovers={content.caseCovers} media={content.media} lang={content.lang} />
      </div>
    </section>
    <CaseStudies lang={content.lang} />
  </main>;
}
