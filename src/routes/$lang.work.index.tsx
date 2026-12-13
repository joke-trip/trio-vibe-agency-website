import { createFileRoute } from "@tanstack/react-router";
import { getHomeContent } from "@/lib/home.functions";
import { Work } from "@/components/sections/work";
import { PortfolioCases } from "@/components/sections/work/portfolio-cases";
import { pageHead, breadcrumbJsonLd } from "@/components/seo/meta";

export const Route = createFileRoute("/$lang/work/")({
  loader: ({ params }) => getHomeContent({ data: { lang: params.lang as "en" | "ar" } }),
  head: ({ params, loaderData }) => {
    const lang = params.lang as "en" | "ar";
    const head = pageHead({ lang, siteUrl: loaderData?.siteUrl ?? "", path: `/${lang}/work`, title: lang === "en" ? "Portfolio — Documented Cases & Sector Archive — Trio Vibe" : "البورتفليو — حالات موثقة وأرشيف قطاعات — Trio Vibe", description: lang === "en" ? "Trio Vibe portfolio: four documented cases with challenge, strategy, execution and result, plus a 148-piece archive across eight sectors." : "بورتفليو Trio Vibe: أربع حالات موثقة بالتحدي والاستراتيجية والتنفيذ والنتيجة، وأرشيف 148 عملًا في ثمانية قطاعات.", ...(loaderData?.ogUrl ? { image: loaderData.ogUrl } : {}) });
    return { ...head, scripts: [breadcrumbJsonLd(lang, loaderData?.siteUrl ?? "", [["Trio Vibe", `/${lang}`], [lang === "ar" ? "البورتفليو" : "Portfolio", ""]])] };
  },
  component: WorkRoute,
});
function WorkRoute() {
  const content = Route.useLoaderData();
  const section = content.sections.find((item) => item.key === "work");
  if (!section) return <main className="container-site py-40"><h1 className="font-display text-[clamp(1.6rem,3.4vw,2.6rem)] font-bold">Portfolio is temporarily unavailable.</h1></main>;
  const ar = content.lang === "ar";
  return <main className="pt-28">
    <section className="container-site pt-10 sm:pt-14">
      <p className="eyebrow">{ar ? "البورتفليو" : "Portfolio"}</p>
      <h1 className="mt-3 font-display text-[clamp(1.9rem,5vw,3rem)] font-bold leading-tight">{ar ? "حالات بأسماء، وأرقام بسياقها" : "Named cases, numbers with their context"}</h1>
      <p className="mt-4 max-w-3xl text-base leading-8 text-muted-foreground sm:text-lg sm:leading-9">
        {ar
          ? "كل كارت يقول باختصار: العميل، عملنا معاه إيه، وحققنا إيه. افتح أي حالة لتقرأ التحدي والاستراتيجية والتنفيذ والنتيجة كاملة. وتحت الحالات أرشيف أعمالنا بالقطاع والشركة."
          : "Each card says it plainly: the client, what we did, and what it achieved. Open any case for the full challenge, strategy, execution and result. Below the cases sits our archive by sector and company."}
      </p>
      <div className="mt-8">
        <PortfolioCases cases={content.cases} caseCovers={content.caseCovers} media={content.media} lang={content.lang} />
      </div>
    </section>
    <Work headingLevel={2} titleOverride={ar ? "أرشيف الأعمال بالقطاع والشركة" : "Work archive by sector and company"} subOverride={ar ? "148 عملًا حقيقيًا في ثمانية قطاعات. اختر قطاعك أو شركتك وشاهد الأعمال نفسها." : "148 real pieces across eight sectors. Pick your sector or company and see the work itself."} section={section} items={content.portfolio} sectors={content.sectors} counts={content.sectorCounts} media={content.media} lang={content.lang} />
  </main>;
}
