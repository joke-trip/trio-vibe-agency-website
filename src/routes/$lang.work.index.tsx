import { createFileRoute } from "@tanstack/react-router";
import { getHomeContent } from "@/lib/home.functions";
import { Work } from "@/components/sections/work";
import { pageHead, breadcrumbJsonLd } from "@/components/seo/meta";
import { localized } from "@/lib/content.types";
import { MediaImage } from "@/components/ui/media-image";

export const Route = createFileRoute("/$lang/work/")({
  loader: ({ params }) => getHomeContent({ data: { lang: params.lang as "en" | "ar" } }),
  head: ({ params, loaderData }) => {
    const lang = params.lang as "en" | "ar";
    const head = pageHead({ lang, siteUrl: loaderData?.siteUrl ?? "", path: `/${lang}/work`, title: lang === "en" ? "Creative Work & Portfolio — Trio Vibe" : "الأعمال والبورتفوليو — Trio Vibe", description: lang === "en" ? "Explore Trio Vibe identity systems, social media design, campaign creative and real work by sector." : "استكشف الهويات وتصاميم السوشيال وكريتيف الحملات والأعمال الحقيقية حسب القطاع من Trio Vibe.", ...(loaderData?.ogUrl ? { image: loaderData.ogUrl } : {}) });
    return { ...head, scripts: [breadcrumbJsonLd(lang, loaderData?.siteUrl ?? "", [["Trio Vibe", `/${lang}`], [lang === "ar" ? "الأعمال" : "Work", ""]])] };
  },
  component: WorkRoute,
});
function WorkRoute() {
  const content = Route.useLoaderData();
  const section = content.sections.find((item) => item.key === "work");
  if (!section) return <main className="container-site py-40"><h1 className="font-display text-[clamp(1.6rem,3.4vw,2.6rem)] font-bold">Work is temporarily unavailable.</h1></main>;
  const ar = content.lang === "ar";
  return <main className="pt-28">
    {content.cases.length ? <section className="container-site pt-10 sm:pt-14">
      <p className="eyebrow">{ar ? "حالات موثقة" : "Documented cases"}</p>
      <h1 className="mt-3 font-display text-[clamp(1.9rem,5vw,3rem)] font-bold leading-tight">{ar ? "نتائج بأسماء وأرقام" : "Results with names and numbers"}</h1>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 sm:gap-6">
        {content.cases.map((item) => { return <a key={item.id} id={`case-${item.slug}`} href={`/${content.lang}/work/case/${item.slug}`} className="spotlight card-lift group block scroll-mt-28 overflow-hidden rounded-2xl border border-border bg-card">
          <div className="relative overflow-hidden border-b border-border">
            <MediaImage media={content.caseCovers[item.slug] ?? (item.media_id ? content.media[item.media_id] : null)} lang={content.lang} altOverride={content.caseCovers[item.slug] ? (content.lang === "ar" ? `صورة أرشيف قطاع، ليست كريتيف العميل — ${localized(item, "title", content.lang)}` : `Sector-archive image, not the client creative — ${localized(item, "title", content.lang)}`) : localized(item, "title", content.lang)} className="aspect-[16/9]!" sizes="(max-width: 640px) 100vw, 50vw" />
            <span aria-hidden className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
            <span className="absolute bottom-3 start-3 max-w-[88%] rounded-2xl bg-black/70 px-3 py-1.5 font-display text-sm font-bold leading-snug text-primary backdrop-blur sm:text-base" dir="auto"><bdi>{localized(item, "metric", content.lang)}</bdi></span>
            <span className="absolute end-3 top-3 rounded-full bg-black/60 px-2.5 py-1 text-xs font-semibold text-white/95 backdrop-blur">{ar ? "أرشيف قطاع — ليست كريتيف العميل" : "Sector archive — not client creative"}</span>
          </div>
          <div className="p-6 sm:p-8">
          <p className="eyebrow">{localized(item, "category", content.lang)}</p>
          <h2 className="mt-2.5 font-display text-2xl font-bold [unicode-bidi:plaintext]">{localized(item, "title", content.lang)}</h2>
          <p className="mt-3 text-base leading-8 text-muted-foreground [unicode-bidi:plaintext]">{localized(item, "description", content.lang)}</p>
          <p className="mt-4 text-sm font-semibold text-primary">{ar ? "اقرأ الحالة كاملة ←" : "Read the full case →"}</p>
          </div>
        </a>; })}
      </div>
    </section> : null}
    <Work headingLevel={content.cases.length ? 2 : 1} section={section} items={content.portfolio} sectors={content.sectors} counts={content.sectorCounts} media={content.media} lang={content.lang} />
  </main>;
}
