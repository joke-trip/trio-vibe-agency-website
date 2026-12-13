import { createFileRoute, notFound } from "@tanstack/react-router";
import { getHomeContent } from "@/lib/home.functions";
import { pageHead, jsonLd, breadcrumbJsonLd } from "@/components/seo/meta";
import { localized } from "@/lib/content.types";
import { MediaImage } from "@/components/ui/media-image";
import { caseSections } from "@/lib/master-audit-content";
import { caseProfiles, serviceLabels } from "@/lib/portfolio-content";
import { contactHref } from "@/lib/contact-prefill";

const sectorFor: Record<string, string> = {
  "reflection-point": "agency-b2b",
  "beauty-select": "beauty-aesthetics",
  luxury: "products-ecommerce",
  khadija: "products-ecommerce",
};

export const Route = createFileRoute("/$lang/work/case/$slug")({
  loader: async ({ params }) => {
    const content = await getHomeContent({ data: { lang: params.lang as "en" | "ar" } });
    const item = content.cases.find((c) => c.slug === params.slug);
    if (!item) throw notFound();
    return { content, item };
  },
  head: ({ params, loaderData }) => {
    const lang = params.lang as "en" | "ar";
    const item = loaderData?.item;
    const head = pageHead({
      lang,
      siteUrl: loaderData?.content.siteUrl ?? "",
      path: `/${lang}/work/case/${params.slug}`,
      title: item ? `${localized(item, "title", lang)} — ${lang === "ar" ? "حالة موثقة" : "Documented case"} — Trio Vibe` : "Trio Vibe",
      description: item ? localized(item, "description", lang) : "",
      ...(loaderData?.content.ogUrl ? { image: loaderData.content.ogUrl } : {}),
    });
    return { ...head, scripts: [
      jsonLd({ "@context": "https://schema.org", "@type": "Article", headline: item ? localized(item, "title", lang) : "Trio Vibe", description: item ? localized(item, "description", lang) : "", inLanguage: lang, author: { "@type": "Organization", name: "Trio Vibe" }, publisher: { "@type": "Organization", name: "Trio Vibe" } }),
      breadcrumbJsonLd(lang, loaderData?.content.siteUrl ?? "", [["Trio Vibe", `/${lang}`], [lang === "ar" ? "البورتفليو" : "Portfolio", `/${lang}/work`], [item ? localized(item, "title", lang) : "", ""]]),
    ] };
  },
  component: CaseRoute,
});

function CaseRoute() {
  const { content, item } = Route.useLoaderData();
  const lang = content.lang;
  const ar = lang === "ar";
  const sectorSlug = sectorFor[item.slug];
  const others = content.cases.filter((c) => c.slug !== item.slug);
  return (
    <main className="container-site pb-16 pt-28 sm:pt-32">
      <nav aria-label={ar ? "مسار التنقل" : "Breadcrumb"} className="text-sm text-muted-foreground">
        <a className="inline-flex min-h-11 items-center hover:text-primary" href={`/${lang}/work`}>{ar ? "البورتفليو" : "Portfolio"}</a>
        <span aria-hidden> / </span>
        <span aria-current="page" className="[unicode-bidi:plaintext]">{localized(item, "title", lang)}</span>
      </nav>
      <p className="eyebrow mt-4">{localized(item, "category", lang)}</p>
      <h1 className="mt-3 font-display text-[clamp(2rem,6vw,3.4rem)] font-bold leading-tight [unicode-bidi:plaintext]">{localized(item, "title", lang)}</h1>
      <p className="mt-5 font-display text-3xl font-bold text-primary sm:text-4xl" dir="auto"><bdi>{localized(item, "metric", lang)}</bdi></p>
      {caseProfiles[item.slug] ? (() => { const profile = caseProfiles[item.slug]!; return (
        <div className="mt-6 rounded-2xl border border-primary/30 bg-card p-5 sm:p-6">
          <ul className="flex flex-wrap gap-1.5" aria-label={ar ? "القطاع والخدمة" : "Sector and service"}>
            <li className="rounded-full border border-primary/40 px-2.5 py-1 text-xs font-semibold text-primary">{ar ? profile.sector_ar : profile.sector_en}</li>
            {profile.services.map((key) => <li key={key} className="rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground">{ar ? serviceLabels[key]!.ar : serviceLabels[key]!.en}</li>)}
          </ul>
          <dl className="mt-4 grid gap-3 text-base leading-7 sm:grid-cols-2">
            <div><dt className="font-semibold">{ar ? "عملنا إيه" : "What we did"}</dt><dd className="mt-1 text-muted-foreground">{ar ? profile.did_ar : profile.did_en}</dd></div>
            <div><dt className="font-semibold">{ar ? "حققنا إيه" : "What it achieved"}</dt><dd className="mt-1 font-medium text-primary">{ar ? profile.achieved_ar : profile.achieved_en}</dd></div>
          </dl>
        </div> ); })() : null}
      <div className="relative mt-8 overflow-hidden rounded-3xl border border-border">
        <MediaImage media={content.caseCovers[item.slug] ?? (item.media_id ? content.media[item.media_id] : null)} lang={lang} eager altOverride={ar ? `صورة من أرشيف القطاع لحالة ${localized(item, "title", lang)}، ليست كريتيف العميل` : `Sector-archive image for the ${localized(item, "title", lang)} case, not the client creative`} className="aspect-[16/9]!" sizes="(max-width: 768px) 100vw, 80vw" />
        <span className="absolute end-3 top-3 rounded-full bg-black/60 px-2.5 py-1 text-xs font-semibold text-white/95">{ar ? "صورة من أرشيف القطاع، ليست كريتيف العميل" : "Sector-archive image, not the client's creative"}</span>
      </div>
      <div className="mt-10 grid gap-6 lg:grid-cols-2">
        {caseSections(item.slug).map((section) => (
          <section key={section.key} className="rounded-2xl border border-border bg-card p-6 sm:p-8">
            <h2 className="font-display text-2xl font-bold">{ar ? section.title_ar : section.title_en}</h2>
            <p className="mt-3 text-base leading-8 text-muted-foreground [unicode-bidi:plaintext]">{ar ? section.body_ar : section.body_en}</p>
          </section>
        ))}
        <section className="rounded-2xl border border-primary/30 bg-card p-6 sm:p-8">
          <h2 className="font-display text-2xl font-bold">{ar ? "حدود الدليل" : "What this does not claim"}</h2>
          <p className="mt-3 text-base leading-8 text-muted-foreground">
            {ar
              ? "نتيجة موثقة لهذه الحالة، وليست وعدًا بنتيجة مماثلة. الصورة من أرشيف القطاع."
              : "The figure above is this case's documented result. No undocumented period or ad budget is claimed, and it is not a promise of a similar result for a new project; outcomes vary by market, product and budget. The image is sector archive, not the client's creative."}
          </p>
        </section>
      </div>
      <div className="mt-8 flex flex-wrap gap-3">
        <a href={`/${lang}/contact`} className="inline-flex min-h-12 items-center rounded-full bg-primary px-6 font-semibold text-primary-foreground">{ar ? "ابدأ مشروعك" : "Start a project"}</a>
        <a href={contactHref(lang, { summary: ar ? "أريد مكالمة استكشافية قصيرة لمناقشة مشروعي." : "I would like a short discovery call to discuss my project." })} className="inline-flex min-h-12 items-center rounded-full border border-primary px-6 font-semibold text-primary">{ar ? "احجز مكالمة استكشافية" : "Book a discovery call"}</a>
        {sectorSlug ? <a href={`/${lang}/work/${sectorSlug}`} className="inline-flex min-h-12 items-center rounded-full border border-primary px-6 font-semibold text-primary">{ar ? "أعمال هذا القطاع" : "Work in this sector"}</a> : null}
      </div>
      {others.length ? (
        <section className="mt-14">
          <h2 className="font-display text-2xl font-bold sm:text-3xl">{ar ? "حالات أخرى في البورتفليو" : "More cases in the portfolio"}</h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-3">
            {others.map((other) => (
              <a key={other.id} href={`/${lang}/work/case/${other.slug}`} className="rounded-2xl border border-border bg-card p-5 transition-colors hover:border-primary">
                <p className="eyebrow">{localized(other, "category", lang)}</p>
                <h3 className="mt-2 font-display text-xl font-bold [unicode-bidi:plaintext]">{localized(other, "title", lang)}</h3>
                <p className="mt-2 font-semibold text-primary" dir="auto"><bdi>{localized(other, "metric", lang)}</bdi></p>
              </a>
            ))}
          </div>
        </section>
      ) : null}
    </main>
  );
}
