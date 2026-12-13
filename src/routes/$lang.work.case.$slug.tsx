import { createFileRoute, notFound } from "@tanstack/react-router";
import { getHomeContent } from "@/lib/home.functions";
import { pageHead, jsonLd, breadcrumbJsonLd } from "@/components/seo/meta";
import { localized } from "@/lib/content.types";
import { MediaImage } from "@/components/ui/media-image";
import { caseSections } from "@/lib/master-audit-content";
import { caseProfiles, serviceLabels } from "@/lib/portfolio-content";
import { contactHref } from "@/lib/contact-prefill";
import { caseStudies, caseStudyBySlug } from "@/lib/case-studies";
import { caseDetails } from "@/lib/case-studies-detail";
import { useCallback, useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, ChevronLeft, ChevronRight, X } from "lucide-react";
import { BeforeAfter, beforeAfterPairs } from "@/components/sections/work/before-after";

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
      breadcrumbJsonLd(lang, loaderData?.content.siteUrl ?? "", [["Trio Vibe", `/${lang}`], [lang === "ar" ? "Portfolio" : "Portfolio", `/${lang}/work`], [item ? localized(item, "title", lang) : "", ""]]),
    ] };
  },
  component: CaseRoute,
});

// Reel is stored base64 (text-only push path); decode to a blob on first play.
function CaseReel({ src, poster, ar }: { src: string; poster?: string | undefined; ar: boolean }) {
  const [url, setUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const load = useCallback(async () => {
    if (url || loading) return;
    setLoading(true);
    try {
      const text = await (await fetch(src)).text();
      const bin = atob(text.trim());
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      setUrl(URL.createObjectURL(new Blob([bytes], { type: "video/mp4" })));
    } finally { setLoading(false); }
  }, [src, url, loading]);
  useEffect(() => () => { if (url) URL.revokeObjectURL(url); }, [url]);
  if (!url) return (
    <button type="button" onClick={load} className="relative block aspect-[9/16] max-h-[560px] w-full overflow-hidden bg-black focus-visible:outline-2 focus-visible:outline-primary" aria-label={ar ? "تشغيل فيديو المشروع: قبل وبعد" : "Play project reel: before and after"}>
      {poster ? <img src={poster} alt="" aria-hidden width={1280} height={720} loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover opacity-70" /> : null}
      <span className="absolute inset-0 grid place-items-center"><span className="grid size-16 place-items-center rounded-full bg-primary text-2xl text-primary-foreground shadow-lg">{loading ? "…" : "▶"}</span></span>
    </button>
  );
  return <video controls autoPlay playsInline poster={poster} src={url} className="mx-auto aspect-[9/16] max-h-[560px] w-full bg-black object-contain" aria-label={ar ? "فيديو المشروع: قبل وبعد" : "Project reel: before and after"} />;
}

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
        <a className="inline-flex min-h-11 items-center hover:text-primary" href={`/${lang}/work`}>{ar ? "Portfolio" : "Portfolio"}</a>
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
        <MediaImage media={content.caseCovers[item.slug] ?? (item.media_id ? content.media[item.media_id] : null)} lang={lang} eager altOverride={ar ? `صورة من أرشيف القطاع لحالة ${localized(item, "title", lang)}، ليست تصميم العميل نفسه` : `Sector-archive image for the ${localized(item, "title", lang)} case, not the client creative`} className="aspect-[16/9]!" sizes="(max-width: 768px) 100vw, 80vw" />
        <span className="absolute end-3 top-3 rounded-full bg-black/60 px-2.5 py-1 text-xs font-semibold text-white/95">{ar ? "صورة من أرشيف القطاع، ليست تصميم العميل نفسه" : "Sector-archive image, not the client's creative"}</span>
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
          <h2 className="font-display text-2xl font-bold sm:text-3xl">{ar ? "حالات أخرى في Portfolio" : "More cases in the portfolio"}</h2>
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
  const detail = caseDetails[study.slug];
  const gallery = detail?.gallery ?? [];
  const pairs = beforeAfterPairs(gallery);
  const index = caseStudies.findIndex((c) => c.slug === study.slug);
  const prev = caseStudies[(index - 1 + caseStudies.length) % caseStudies.length]!;
  const next = caseStudies[(index + 1) % caseStudies.length]!;
  const [open, setOpen] = useState<number | null>(null);
  const close = useCallback(() => setOpen(null), []);
  const step = useCallback((d: number) => setOpen((v) => (v === null ? v : (v + d + gallery.length) % gallery.length)), [gallery.length]);
  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") close(); if (e.key === "ArrowRight") step(ar ? -1 : 1); if (e.key === "ArrowLeft") step(ar ? 1 : -1); };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  }, [open, close, step, ar]);
  const current = open !== null ? gallery[open] : null;

  // One fixed reading order on every case page, so the client never gets
  // lost: summary, before/after, numbers, challenge, strategy, execution,
  // result, gallery, evidence limits, then previous/next file navigation.
  const sections = [
    { id: "summary", ar: "الملخص", en: "Summary" },
    ...(pairs.length ? [{ id: "before-after", ar: "قبل / بعد", en: "Before / after" }] : []),
    { id: "numbers", ar: study.metrics.length ? "الأرقام" : "النطاق", en: study.metrics.length ? "Numbers" : "Scope" },
    { id: "challenge", ar: "التحدي", en: "Challenge" },
    { id: "strategy", ar: "الاستراتيجية", en: "Strategy" },
    { id: "execution", ar: "التنفيذ", en: "Execution" },
    { id: "result", ar: "النتيجة", en: "Result" },
    ...(gallery.length ? [{ id: "gallery", ar: "المعرض", en: "Gallery" }] : []),
    { id: "evidence", ar: "حدود الدليل", en: "Evidence limits" },
  ];
  const num = (id: string) => String(sections.findIndex((s) => s.id === id) + 1).padStart(2, "0");
  const heading = (id: string, title: string) => (
    <h2 className="flex items-baseline gap-3 font-display text-xl font-bold sm:text-2xl">
      <span aria-hidden className="text-sm font-black text-primary" dir="ltr">{num(id)}</span>
      {title}
    </h2>
  );

  return (
    <main className="container-site pb-14 pt-24 sm:pt-28">
      <nav aria-label={ar ? "مسار التنقل" : "Breadcrumb"} className="text-sm text-muted-foreground">
        <a className="inline-flex min-h-11 items-center hover:text-primary" href={`/${lang}/work`}>{ar ? "Portfolio" : "Portfolio"}</a>
        <span aria-hidden> / </span>
        <span aria-current="page" className="[unicode-bidi:plaintext]">{study.client}</span>
      </nav>

      <section id="summary" className="scroll-mt-32">
        <p className="eyebrow mt-2">{ar ? study.sector_ar : study.sector_en} · {ar ? study.market_ar : study.market_en} · {ar ? study.duration_ar : study.duration_en}</p>
        <h1 className="mt-2 font-display text-[clamp(1.7rem,5vw,2.8rem)] font-bold leading-tight [unicode-bidi:plaintext]">{study.client}: {ar ? study.title_ar : study.title_en}</h1>
        <p className="mt-3 max-w-3xl text-base leading-7 text-muted-foreground [unicode-bidi:plaintext]">{ar ? study.summary_ar : study.summary_en}</p>
        <p className="mt-2 text-sm font-semibold text-primary">{ar ? study.services_ar : study.services_en}</p>
      </section>

      <nav aria-label={ar ? "أقسام الحالة" : "Case sections"} className="no-scrollbar sticky top-[4.5rem] z-30 -mx-1 mt-6 flex gap-1.5 overflow-x-auto bg-background/85 px-1 py-2 backdrop-blur">
        {sections.map((s, i) => (
          <a key={s.id} href={`#${s.id}`} className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full border border-border px-3.5 text-sm font-semibold text-muted-foreground transition-colors hover:border-primary hover:text-primary">
            <span aria-hidden className="text-[11px] font-black text-primary" dir="ltr">{String(i + 1).padStart(2, "0")}</span>
            {ar ? s.ar : s.en}
          </a>
        ))}
      </nav>

      {pairs.length ? (
        <section id="before-after" className="mt-8 scroll-mt-40">
          {heading("before-after", ar ? "قبل / بعد — اسحب وشوف الفرق" : "Before / after — drag and see the difference")}
          <div className="mt-4">
            <BeforeAfter pairs={pairs} lang={lang} />
          </div>
        </section>
      ) : null}

      <section id="numbers" className="mt-10 scroll-mt-40">
        {heading("numbers", study.metrics.length ? (ar ? "الأرقام كما وردت في المصدر" : "The numbers, as reported in the source") : (ar ? "النطاق المسلّم" : "Delivered scope"))}
        {study.metrics.length ? (
          <dl className="mt-4 grid grid-cols-2 gap-3 rounded-2xl border border-primary/30 bg-card p-4 sm:grid-cols-3 lg:grid-cols-6">
            {study.metrics.map((metric) => (
              <div key={metric.value + metric.label_en}>
                <dd className="font-display text-2xl font-black text-primary" dir="ltr"><bdi>{metric.value}</bdi></dd>
                <dt className="mt-0.5 text-xs leading-5 text-muted-foreground">{ar ? metric.label_ar : metric.label_en}</dt>
              </div>
            ))}
          </dl>
        ) : (
          <p className="mt-4 inline-block -rotate-2 rounded border-2 border-primary/80 px-3 py-1 font-display font-black uppercase text-primary">{ar ? "نطاق موثق — بلا ادعاء أداء" : "Verified scope — no performance claim"}</p>
        )}
      </section>

      <section id="challenge" className="mt-10 scroll-mt-40 rounded-2xl border border-border bg-card p-5 sm:p-6">
        {heading("challenge", ar ? "التحدي" : "The challenge")}
        <p className="mt-3 max-w-3xl text-[15px] leading-7 text-muted-foreground [unicode-bidi:plaintext]">{ar ? study.challenge_ar : study.challenge_en}</p>
        {detail ? (
          <>
            <h3 className="mt-5 font-display text-base font-bold text-primary">{ar ? "الأهداف" : "Objectives"}</h3>
            <ul className="mt-2 grid gap-2 sm:grid-cols-3">
              {(ar ? detail.objectives_ar : detail.objectives_en).map((o) => (
                <li key={o} className="rounded-xl bg-muted/60 px-3.5 py-3 text-[15px] font-medium leading-6 [unicode-bidi:plaintext]">{o}</li>
              ))}
            </ul>
          </>
        ) : null}
      </section>

      <section id="strategy" className="mt-4 scroll-mt-40 rounded-2xl border border-border bg-card p-5 sm:p-6">
        {heading("strategy", ar ? "الاستراتيجية" : "Strategy")}
        <p className="mt-3 max-w-3xl text-[15px] leading-7 text-muted-foreground [unicode-bidi:plaintext]">{ar ? study.strategy_ar : study.strategy_en}</p>
      </section>

      <section id="execution" className="mt-4 scroll-mt-40 rounded-2xl border border-border bg-card p-5 sm:p-6">
        {heading("execution", ar ? "التنفيذ خطوة بخطوة" : "Execution, step by step")}
        {detail ? (
          <ol className="mt-4 grid gap-4 md:grid-cols-3">
            {(ar ? detail.steps_ar : detail.steps_en).map(([t, b], i) => (
              <li key={t} className="relative rounded-xl bg-muted/60 p-4">
                <span aria-hidden className="font-display text-2xl font-black text-primary" dir="ltr">{String(i + 1).padStart(2, "0")}</span>
                <strong className="mt-1 block text-[15px] [unicode-bidi:plaintext]">{t}</strong>
                <span className="mt-1 block text-[15px] leading-6 text-muted-foreground [unicode-bidi:plaintext]">{b}</span>
              </li>
            ))}
          </ol>
        ) : null}
      </section>

      <section id="result" className="mt-4 scroll-mt-40 rounded-2xl border border-primary/30 bg-card p-5 sm:p-6">
        {heading("result", ar ? "النتيجة" : "The result")}
        <p className="mt-3 max-w-3xl text-[15px] leading-7 text-muted-foreground [unicode-bidi:plaintext]">{ar ? study.result_ar : study.result_en}</p>
        {detail ? <p className="mt-3 max-w-3xl border-t border-dashed border-border pt-3 text-[15px] font-medium leading-7 [unicode-bidi:plaintext]">{ar ? detail.lesson_ar : detail.lesson_en}</p> : null}
      </section>

      {detail && gallery.length ? (
        <section id="gallery" aria-label={ar ? "معرض صور الحالة" : "Case gallery"} className="mt-10 scroll-mt-40">
          <div className="flex items-baseline justify-between gap-3">
            {heading("gallery", ar ? "المعرض — الأدلة بالصور" : "Gallery — evidence in pictures")}
            <p className="text-sm text-muted-foreground">{gallery.length} {ar ? "صورة" : "images"}</p>
          </div>
          <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {gallery.map((img, i) => (
              <li key={img.src}>
                <button type="button" onClick={() => setOpen(i)} aria-label={`${ar ? "تكبير" : "Enlarge"}: ${ar ? img.caption_ar : img.caption_en}`} className="group block w-full overflow-hidden rounded-xl border border-border bg-card text-start focus-visible:outline-2 focus-visible:outline-primary">
                  <span className="relative block overflow-hidden">
                    <img src={img.src} alt={ar ? img.alt_ar : img.alt_en} width={img.w} height={img.h} loading={i < 4 ? "eager" : "lazy"} className="aspect-[4/3] w-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.03] motion-reduce:transition-none" />
                    <span aria-hidden className="absolute start-2.5 top-2.5 size-2 rounded-full bg-red-600 shadow-[0_0_0_3px_rgba(220,38,38,0.25)]" />
                  </span>
                  <span className="block px-3 py-2 text-xs leading-5 text-muted-foreground [unicode-bidi:plaintext]">{ar ? img.caption_ar : img.caption_en}</span>
                </button>
              </li>
            ))}
          </ul>
          {detail.video ? (
            <figure className="mt-4 overflow-hidden rounded-xl border border-border bg-card">
              <CaseReel src={detail.video} poster={gallery[0]?.src} ar={ar} />
              <figcaption className="px-3 py-2 text-xs leading-5 text-muted-foreground">{ar ? "فيديو المشروع: قبل وبعد إعادة التصميم" : "Project reel: before and after the redesign"}</figcaption>
            </figure>
          ) : null}
          <p className="mt-3 text-sm leading-6 text-muted-foreground [unicode-bidi:plaintext]">{ar ? detail.evidence_ar : detail.evidence_en}</p>
        </section>
      ) : null}

      <section id="evidence" className="mt-10 scroll-mt-40 rounded-2xl border border-primary/30 bg-card p-5 sm:p-6">
        {heading("evidence", ar ? "حدود الدليل" : "What this does not claim")}
        <p className="mt-3 max-w-3xl text-[15px] leading-7 text-muted-foreground">
          {study.kind === "performance"
            ? (ar ? "الأرقام أعلاه كما وردت في مادة المصدر وموسومة بذلك، وليست مدققة بشكل مستقل ولا وعدًا بنتيجة مماثلة. النتائج تختلف حسب السوق والعرض والتوقيت والميزانية." : "The figures above are reproduced from the source material and labelled as such. They are not independently audited and are not a promise of a similar result; outcomes vary by market, offer, timing and budget.")
            : (ar ? "هذه الحالة توثق النطاق المسلّم فقط، ولا تنسب للمشروع أرقام أداء أو مبيعات أو استفسارات." : "This case documents the delivered scope only. It does not attribute performance, sales or enquiry figures to the project.")}
        </p>
      </section>

      <div className="mt-8 flex flex-wrap gap-3">
        <a href={`/${lang}/contact`} className="inline-flex min-h-12 items-center rounded-full bg-primary px-6 font-semibold text-primary-foreground">{ar ? "ابدأ مشروعك" : "Start a project"}</a>
        <a href={contactHref(lang, { summary: ar ? `أريد مناقشة مشروع مشابه لحالة ${study.client}.` : `I would like to discuss a project similar to the ${study.client} case.` })} className="inline-flex min-h-12 items-center rounded-full border border-primary px-6 font-semibold text-primary">{ar ? "احجز مكالمة استكشافية" : "Book a discovery call"}</a>
      </div>

      <nav aria-label={ar ? "التنقل بين ملفات القضايا" : "Case file navigation"} className="mt-10 grid gap-3 sm:grid-cols-2">
        <a href={`/${lang}/work/case/${prev.slug}`} className="group flex items-center gap-3 rounded-2xl border border-border bg-card p-4 transition-colors hover:border-primary">
          <ArrowLeft aria-hidden className="size-5 shrink-0 text-primary rtl:-scale-x-100" />
          <span className="min-w-0">
            <span className="block text-xs font-bold uppercase text-muted-foreground ltr:tracking-[0.14em]">{ar ? "الملف السابق" : "Previous file"}</span>
            <span className="block truncate font-display text-lg font-bold [unicode-bidi:plaintext]">{prev.client}</span>
          </span>
          <img src={prev.image} alt="" width={96} height={54} loading="lazy" className="ms-auto aspect-[16/9] w-20 shrink-0 rounded-lg object-cover" />
        </a>
        <a href={`/${lang}/work/case/${next.slug}`} className="group flex items-center gap-3 rounded-2xl border border-border bg-card p-4 transition-colors hover:border-primary">
          <img src={next.image} alt="" width={96} height={54} loading="lazy" className="aspect-[16/9] w-20 shrink-0 rounded-lg object-cover" />
          <span className="min-w-0">
            <span className="block text-xs font-bold uppercase text-muted-foreground ltr:tracking-[0.14em]">{ar ? "الملف التالي" : "Next file"}</span>
            <span className="block truncate font-display text-lg font-bold [unicode-bidi:plaintext]">{next.client}</span>
          </span>
          <ArrowRight aria-hidden className="ms-auto size-5 shrink-0 text-primary rtl:-scale-x-100" />
        </a>
      </nav>

      {current ? (
        <div role="dialog" aria-modal="true" aria-label={ar ? current.caption_ar : current.caption_en} className="fixed inset-0 z-[90] flex flex-col bg-black/92 p-4" onClick={close}>
          <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-3 text-white">
            <p className="text-sm" dir="ltr">{(open ?? 0) + 1} / {gallery.length}</p>
            <button type="button" onClick={close} aria-label={ar ? "إغلاق" : "Close"} className="inline-flex size-11 items-center justify-center rounded-full border border-white/30 hover:border-primary"><X className="size-5" /></button>
          </div>
          <figure className="mx-auto flex min-h-0 w-full max-w-5xl flex-1 flex-col items-center justify-center" onClick={(e) => e.stopPropagation()}>
            <img src={current.src} alt={ar ? current.alt_ar : current.alt_en} width={current.w} height={current.h} className="max-h-[78vh] w-auto max-w-full rounded-xl object-contain" />
            <figcaption className="mt-3 max-w-3xl text-center text-sm leading-6 text-white/85 [unicode-bidi:plaintext]">{ar ? current.caption_ar : current.caption_en}</figcaption>
          </figure>
          <div className="mx-auto flex w-full max-w-5xl justify-between" onClick={(e) => e.stopPropagation()}>
            <button type="button" onClick={() => step(-1)} aria-label={ar ? "السابق" : "Previous"} className="inline-flex size-11 items-center justify-center rounded-full border border-white/30 text-white hover:border-primary"><ChevronLeft className="size-5 rtl:rotate-180" /></button>
            <button type="button" onClick={() => step(1)} aria-label={ar ? "التالي" : "Next"} className="inline-flex size-11 items-center justify-center rounded-full border border-white/30 text-white hover:border-primary"><ChevronRight className="size-5 rtl:rotate-180" /></button>
          </div>
        </div>
      ) : null}
    </main>
  );
}
