import { createFileRoute, notFound } from "@tanstack/react-router";
import { getHomeContent } from "@/lib/home.functions";
import { pageHead, jsonLd, breadcrumbJsonLd } from "@/components/seo/meta";
import { localized } from "@/lib/content.types";
import { MediaImage } from "@/components/ui/media-image";
import { caseSections } from "@/lib/master-audit-content";
import { caseProfiles, serviceLabels } from "@/lib/portfolio-content";
import { contactHref } from "@/lib/contact-prefill";
import { caseStudies, caseStudyBySlug } from "@/lib/case-studies";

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
    const study = caseStudyBySlug(params.slug);
    if (!item && !study) throw notFound();
    return { content, item, study };
  },
  head: ({ params, loaderData }) => {
    const lang = params.lang as "en" | "ar";
    const item = loaderData?.item;
    const head = pageHead({
      lang,
      siteUrl: loaderData?.content.siteUrl ?? "",
      path: `/${lang}/work/case/${params.slug}`,
      title: item ? `${localized(item, "title", lang)} — ${lang === "ar" ? "حالة موثقة" : "Documented case"} — Trio Vibe` : loaderData?.study ? `${loaderData.study.client} — ${lang === "ar" ? "كيس ستادي" : "Case study"} — Trio Vibe` : "Trio Vibe",
      description: item ? localized(item, "description", lang) : loaderData?.study ? (lang === "ar" ? loaderData.study.summary_ar : loaderData.study.summary_en) : "",
      ...(loaderData?.content.ogUrl ? { image: loaderData.content.ogUrl } : {}),
    });
    return { ...head, scripts: [
      jsonLd({ "@context": "https://schema.org", "@type": "Article", headline: item ? localized(item, "title", lang) : "Trio Vibe", description: item ? localized(item, "description", lang) : loaderData?.study ? (lang === "ar" ? loaderData.study.summary_ar : loaderData.study.summary_en) : "", inLanguage: lang, author: { "@type": "Organization", name: "Trio Vibe" }, publisher: { "@type": "Organization", name: "Trio Vibe" } }),
      breadcrumbJsonLd(lang, loaderData?.content.siteUrl ?? "", [["Trio Vibe", `/${lang}`], [lang === "ar" ? "البورتفليو" : "Portfolio", `/${lang}/work`], [item ? localized(item, "title", lang) : "", ""]]),
    ] };
  },
  component: CaseRoute,
});

function CaseRoute() {
  const { content, item, study } = Route.useLoaderData();
  if (!item && study) return <TransferredCase study={study} lang={content.lang} />;
  if (!item) return null;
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

function TransferredCase({ study, lang }: { study: NonNullable<ReturnType<typeof caseStudyBySlug>>; lang: "en" | "ar" }) {
  const ar = lang === "ar";
  const others = caseStudies.filter((c) => c.slug !== study.slug).slice(0, 3);
  const blocks = [
    { title: ar ? "التحدي" : "The challenge", body: ar ? study.challenge_ar : study.challenge_en },
    { title: ar ? "الاستراتيجية والتنفيذ" : "Strategy and execution", body: ar ? study.strategy_ar : study.strategy_en },
    { title: ar ? "النتيجة" : "The result", body: ar ? study.result_ar : study.result_en },
  ];
  return (
    <main className="container-site pb-16 pt-28 sm:pt-32">
      <nav aria-label={ar ? "مسار التنقل" : "Breadcrumb"} className="text-sm text-muted-foreground">
        <a className="inline-flex min-h-11 items-center hover:text-primary" href={`/${lang}/work`}>{ar ? "البورتفليو" : "Portfolio"}</a>
        <span aria-hidden> / </span>
        <span aria-current="page" className="[unicode-bidi:plaintext]">{study.client}</span>
      </nav>
      <p className="eyebrow mt-4">{ar ? study.sector_ar : study.sector_en} · {ar ? study.market_ar : study.market_en} · {ar ? study.duration_ar : study.duration_en}</p>
      <h1 className="mt-3 font-display text-[clamp(2rem,6vw,3.4rem)] font-bold leading-tight [unicode-bidi:plaintext]">{study.client}: {ar ? study.title_ar : study.title_en}</h1>
      <p className="mt-5 max-w-3xl text-base leading-8 text-muted-foreground sm:text-lg [unicode-bidi:plaintext]">{ar ? study.summary_ar : study.summary_en}</p>
      <p className="mt-3 text-sm font-semibold text-primary">{ar ? study.services_ar : study.services_en}</p>
      {study.metrics.length ? (
        <dl className="mt-8 grid grid-cols-2 gap-4 rounded-2xl border border-primary/30 bg-card p-5 sm:grid-cols-3 sm:p-6 lg:grid-cols-4">
          {study.metrics.map((metric) => (
            <div key={metric.value + metric.label_en}>
              <dd className="font-display text-3xl font-black text-primary" dir="ltr"><bdi>{metric.value}</bdi></dd>
              <dt className="mt-1 text-sm leading-6 text-muted-foreground">{ar ? metric.label_ar : metric.label_en}</dt>
            </div>
          ))}
        </dl>
      ) : (
        <p className="mt-8 inline-block -rotate-2 rounded border-2 border-primary/80 px-3 py-1 font-display font-black uppercase text-primary">{ar ? "نطاق موثق — بلا ادعاء أداء" : "Verified scope — no performance claim"}</p>
      )}
      <div className="relative mt-8 overflow-hidden rounded-3xl border border-border">
        <img src={study.image} alt={ar ? study.alt_ar : study.alt_en} width={1440} height={1080} className="aspect-[16/9] w-full object-cover" />
        <span aria-hidden className="absolute start-4 top-4 size-3 rounded-full bg-red-600 shadow-[0_0_0_4px_rgba(220,38,38,0.25)]" />
      </div>
      <div className="mt-10 grid gap-6 lg:grid-cols-3">
        {blocks.map((block) => (
          <section key={block.title} className="rounded-2xl border border-border bg-card p-6 sm:p-8">
            <h2 className="font-display text-2xl font-bold">{block.title}</h2>
            <p className="mt-3 text-base leading-8 text-muted-foreground [unicode-bidi:plaintext]">{block.body}</p>
          </section>
        ))}
      </div>
      <section className="mt-6 rounded-2xl border border-primary/30 bg-card p-6 sm:p-8">
        <h2 className="font-display text-2xl font-bold">{ar ? "حدود الدليل" : "What this does not claim"}</h2>
        <p className="mt-3 text-base leading-8 text-muted-foreground">
          {study.kind === "performance"
            ? (ar ? "الأرقام أعلاه كما وردت في مادة المصدر وموسومة بذلك، وليست مدققة بشكل مستقل ولا وعدًا بنتيجة مماثلة. النتائج تختلف حسب السوق والعرض والتوقيت والميزانية." : "The figures above are reproduced from the source material and labelled as such. They are not independently audited and are not a promise of a similar result; outcomes vary by market, offer, timing and budget.")
            : (ar ? "هذه الحالة توثق النطاق المسلّم فقط، ولا تنسب للمشروع أرقام أداء أو مبيعات أو استفسارات." : "This case documents the delivered scope only. It does not attribute performance, sales or enquiry figures to the project.")}
        </p>
      </section>
      <div className="mt-8 flex flex-wrap gap-3">
        <a href={`/${lang}/contact`} className="inline-flex min-h-12 items-center rounded-full bg-primary px-6 font-semibold text-primary-foreground">{ar ? "ابدأ مشروعك" : "Start a project"}</a>
        <a href={contactHref(lang, { summary: ar ? `أريد مناقشة مشروع مشابه لحالة ${study.client}.` : `I would like to discuss a project similar to the ${study.client} case.` })} className="inline-flex min-h-12 items-center rounded-full border border-primary px-6 font-semibold text-primary">{ar ? "احجز مكالمة استكشافية" : "Book a discovery call"}</a>
      </div>
      <section className="mt-14">
        <h2 className="font-display text-2xl font-bold sm:text-3xl">{ar ? "ملفات قضايا أخرى" : "More case files"}</h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-3">
          {others.map((other) => (
            <a key={other.slug} href={`/${lang}/work/case/${other.slug}`} className="rounded-2xl border border-border bg-card p-5 transition-colors hover:border-primary">
              <p className="eyebrow">{ar ? other.sector_ar : other.sector_en}</p>
              <h3 className="mt-2 font-display text-xl font-bold [unicode-bidi:plaintext]">{other.client}</h3>
              <p className="mt-2 text-sm leading-6 text-muted-foreground [unicode-bidi:plaintext]">{ar ? other.title_ar : other.title_en}</p>
            </a>
          ))}
        </div>
      </section>
    </main>
  );
}
