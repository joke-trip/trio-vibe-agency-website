import { localSrcSet, localThumb } from "@/lib/responsive-image";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { SmartLink } from "@/components/ui/internal-link";
import { getShellContent } from "@/lib/shell.functions";
import { fitMetaDescription } from "@/lib/seo-text";
import { pageHead, jsonLd, breadcrumbJsonLd, pickOgImage } from "@/components/seo/meta";
import { contactHref } from "@/lib/contact-prefill";
import { caseCoverImage, caseStudies, caseStudyBySlug } from "@/lib/case-studies";
import { caseDetails } from "@/lib/case-studies-detail";
import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { BeforeAfter } from "@/components/sections/work/before-after";
import { Lightbox } from "@/components/ui/lightbox";
import { beforeAfterPairs } from "@/components/sections/work/before-after-pairs";
import { trackEvent } from "@/lib/analytics";

export const Route = createFileRoute("/$lang/work/case/$slug")({
  loader: async ({ params }) => {
    // Shell only: this page needs siteUrl/ogUrl/lang, not the whole
    // home payload (sections, portfolio, media) it used to serialize.
    const content = await getShellContent({ data: { lang: params.lang as "en" | "ar" } });
    const study = caseStudyBySlug(params.slug);
    if (!study) throw notFound();
    return { content, study };
  },
  head: ({ params, loaderData }) => {
    const lang = params.lang as "en" | "ar";
    const head = pageHead({
      lang,
      siteUrl: loaderData?.content.siteUrl ?? "",
      path: `/${lang}/work/case/${params.slug}`,
      title: loaderData?.study
        ? `${loaderData.study.client} — ${lang === "ar" ? "دراسة حالة" : "Case study"} — Trio Vibe`
        : "Trio Vibe",
      description: loaderData?.study
        ? fitMetaDescription(
            lang === "ar" ? loaderData.study.summary_ar : loaderData.study.summary_en,
            lang,
            lang === "ar"
              ? `${loaderData.study.challenge_ar} ${loaderData.study.strategy_ar}`
              : `${loaderData.study.challenge_en} ${loaderData.study.strategy_en}`,
          )
        : "",
      // The case's own cover (Arabic variant when it carries text),
      // not the generic site OG.
      ...(() => {
        const image = pickOgImage([
          loaderData?.study ? caseCoverImage(loaderData.study, lang === "ar") : undefined,
        ]);
        return image ? { image } : {};
      })(),
    });
    return {
      ...head,
      scripts: [
        jsonLd({
          "@context": "https://schema.org",
          "@type": "CreativeWork",
          name: loaderData?.study
            ? `${loaderData.study.client}: ${lang === "ar" ? loaderData.study.title_ar : loaderData.study.title_en}`
            : "Trio Vibe",
          headline: loaderData?.study?.client ?? "Trio Vibe",
          about: loaderData?.study
            ? { "@type": "Organization", name: loaderData.study.client }
            : undefined,
          description: loaderData?.study
            ? lang === "ar"
              ? loaderData.study.summary_ar
              : loaderData.study.summary_en
            : "",
          inLanguage: lang,
          author: { "@type": "Organization", name: "Trio Vibe" },
          publisher: { "@type": "Organization", name: "Trio Vibe" },
          ...(loaderData?.study
            ? { image: [caseCoverImage(loaderData.study, lang === "ar")] }
            : {}),
        }),
        breadcrumbJsonLd(lang, loaderData?.content.siteUrl ?? "", [
          ["Trio Vibe", `/${lang}`],
          [lang === "ar" ? "معرض الأعمال" : "Portfolio", `/${lang}/work`],
          [loaderData?.study?.client ?? "", ""],
        ]),
      ],
    };
  },
  component: CaseRoute,
});

// Reel streams as a real MP4 from R2 (range requests, seeking).
function CaseReel({
  src,
  poster,
  ar,
  captions,
}: {
  src: string;
  poster?: string | undefined;
  ar: boolean;
  captions?: { ar: string; en: string } | undefined;
}) {
  const [playing, setPlaying] = useState(false);
  const captionUrl = useMemo(
    () =>
      captions
        ? URL.createObjectURL(new Blob([ar ? captions.ar : captions.en], { type: "text/vtt" }))
        : undefined,
    [ar, captions],
  );
  useEffect(
    () => () => {
      if (captionUrl) URL.revokeObjectURL(captionUrl);
    },
    [captionUrl],
  );
  if (!playing)
    return (
      <button
        type="button"
        onClick={() => setPlaying(true)}
        className="relative block aspect-[9/16] max-h-[560px] w-full overflow-hidden bg-black focus-visible:outline-2 focus-visible:outline-primary"
        aria-label={ar ? "تشغيل فيديو المشروع: قبل وبعد" : "Play project reel: before and after"}
      >
        {poster ? (
          <img
            src={poster}
            alt=""
            aria-hidden
            width={1280}
            height={720}
            loading="lazy"
            decoding="async"
            className="absolute inset-0 h-full w-full object-cover opacity-70"
          />
        ) : null}
        <span className="absolute inset-0 grid place-items-center gap-4">
          <span className="grid size-16 place-items-center rounded-full bg-primary text-2xl text-primary-foreground shadow-lg gap-4">
            ▶
          </span>
        </span>
      </button>
    );
  return (
    <video
      controls
      autoPlay
      playsInline
      poster={poster}
      src={src}
      className="mx-auto aspect-[9/16] max-h-[560px] w-full bg-black object-contain"
      aria-label={ar ? "فيديو المشروع: قبل وبعد" : "Project reel: before and after"}
    >
      {captionUrl ? (
        <track
          kind="captions"
          srcLang={ar ? "ar" : "en"}
          label={ar ? "العربية" : "English"}
          src={captionUrl}
          default
        />
      ) : null}
    </video>
  );
}

// Arabic counted nouns via CLDR plural categories (same pattern as
// src/lib/url.ts): 1 صورة، 2 صورة، 3-10 صور، 11-99 صورةً، 100+ صورة.
const arPlural = new Intl.PluralRules("ar");
function imageWord(count: number, ar: boolean) {
  if (!ar) return count === 1 ? "image" : "images";
  switch (arPlural.select(count)) {
    case "one":
      return "صورة";
    case "two":
      return "صورة";
    case "few":
      return "صور";
    case "many":
      return "صورةً";
    default:
      return "صورة";
  }
}

function CaseRoute() {
  const { content, study } = Route.useLoaderData();
  return <TransferredCase study={study} lang={content.lang} />;
}

function TransferredCase({
  study,
  lang,
}: {
  study: NonNullable<ReturnType<typeof caseStudyBySlug>>;
  lang: "en" | "ar";
}) {
  const ar = lang === "ar";
  const detail = caseDetails[study.slug];
  const gallery = detail?.gallery ?? [];
  const pairs = beforeAfterPairs(gallery);
  const index = caseStudies.findIndex((c) => c.slug === study.slug);
  const prev = caseStudies[(index - 1 + caseStudies.length) % caseStudies.length]!;
  const next = caseStudies[(index + 1) % caseStudies.length]!;
  const [open, setOpen] = useState<number | null>(null);
  const [shown, setShown] = useState(24);
  const story = (ar ? detail?.sections_ar : detail?.sections_en) ?? [];
  useEffect(() => {
    trackEvent("case_study_open", { case: study.slug, language: lang });
  }, [study.slug, lang]);
  // One shared accessible lightbox (focus trap, zoom, swipe) for the
  // case gallery too — no second hand-rolled dialog.
  const lightboxItems = gallery.map((img) => ({ ...img, webpSrcSet: localSrcSet(img.src) }));

  // One fixed reading order on every case page, so the client never gets
  // lost: summary, before/after, numbers, challenge, strategy, execution,
  // result, gallery, evidence limits, then previous/next file navigation.
  const sections = [
    { id: "summary", ar: "الملخص", en: "Summary" },
    ...(pairs.length ? [{ id: "before-after", ar: "قبل / بعد", en: "Before / after" }] : []),
    {
      id: "numbers",
      ar: study.metrics.length ? "الأرقام" : "النطاق",
      en: study.metrics.length ? "Numbers" : "Scope",
    },
    { id: "challenge", ar: "التحدي", en: "Challenge" },
    { id: "strategy", ar: "الاستراتيجية", en: "Strategy" },
    { id: "execution", ar: "التنفيذ", en: "Execution" },
    { id: "result", ar: "النتيجة", en: "Result" },
    ...(story.length ? [{ id: "story", ar: "القصة كاملة", en: "Full story" }] : []),
    ...(gallery.length ? [{ id: "gallery", ar: "المعرض", en: "Gallery" }] : []),
    { id: "evidence", ar: "حدود الدليل", en: "Evidence limits" },
  ];
  const num = (id: string) => String(sections.findIndex((s) => s.id === id) + 1).padStart(2, "0");
  const heading = (id: string, title: string) => (
    <h2 className="flex flex-wrap items-baseline gap-x-4 gap-y-1 type-title">
      <span
        aria-hidden
        className="inline-flex items-center rounded-full border border-primary/40 px-3 py-1 text-sm font-black tracking-[0.18em] text-primary"
        dir="ltr"
      >
        {num(id)}
      </span>
      {title}
    </h2>
  );

  return (
    <main className="container-site pb-14 page-top">
      <nav aria-label={ar ? "مسار التنقل" : "Breadcrumb"} className="text-sm text-muted-foreground">
        <Link
          className="inline-flex min-h-11 min-w-11 items-center justify-center hover:text-primary"
          to="/$lang/work"
          params={{ lang }}
        >
          {ar ? "معرض الأعمال" : "Portfolio"}
        </Link>
        <span aria-hidden> / </span>
        <span aria-current="page" className="[unicode-bidi:plaintext]">
          {study.client}
        </span>
      </nav>

      <section id="summary" className="scroll-mt-28 pt-4 sm:pt-8">
        <div className="flex flex-wrap items-center gap-3">
          <p className="tag-outline min-h-9 px-4">
            {ar ? study.sector_ar : study.sector_en} · {ar ? study.market_ar : study.market_en} ·{" "}
            {ar ? study.duration_ar : study.duration_en}
          </p>
          <p
            aria-hidden
            dir="ltr"
            className="text-sm font-black tracking-[0.18em] text-muted-foreground"
          >
            {String(index + 1).padStart(2, "0")} / {String(caseStudies.length).padStart(2, "0")}
          </p>
        </div>
        <h1 className="type-display mt-4 max-w-6xl [unicode-bidi:plaintext]">
          {study.client}: {ar ? study.title_ar : study.title_en}
        </h1>
        <p className="type-lead mt-4 max-w-3xl text-muted-foreground [unicode-bidi:plaintext]">
          {ar ? study.summary_ar : study.summary_en}
        </p>
        <p className="mt-3 text-base font-bold text-primary">
          {ar ? study.services_ar : study.services_en}
        </p>
        {/* Large project imagery first, Buzzing-style: the case cover at
            full container width before the story sections. */}
        <figure className="panel-surface mt-8 overflow-hidden bg-black p-1.5 sm:mt-10">
          <img
            src={caseCoverImage(study, ar)}
            srcSet={localSrcSet(caseCoverImage(study, ar))}
            sizes="(max-width: 640px) 94vw, 1280px"
            alt={ar ? study.alt_ar : study.alt_en}
            width={1440}
            height={900}
            loading="eager"
            decoding="async"
            fetchPriority="high"
            draggable={false}
            className="aspect-[16/10] w-full select-none object-contain object-center"
          />
        </figure>
      </section>

      {pairs.length ? (
        <section id="before-after" className="mt-8 scroll-mt-28">
          {heading(
            "before-after",
            ar ? "قبل / بعد — اسحب وشاهد الفرق" : "Before / after — drag and see the difference",
          )}
          <div className="mt-4">
            <BeforeAfter pairs={pairs} lang={lang} />
          </div>
        </section>
      ) : null}

      <section id="numbers" className="mt-14 scroll-mt-28">
        {heading(
          "numbers",
          study.metrics.length
            ? ar
              ? "الأرقام كما وردت في المصدر"
              : "The numbers, as reported in the source"
            : ar
              ? "النطاق المسلّم"
              : "Delivered scope",
        )}
        {study.metrics.length ? (
          <dl className="grid-cards mt-6 grid grid-cols-2 card-accent p-5 sm:grid-cols-3 sm:p-7">
            {study.metrics.map((metric) => (
              <div key={metric.value + metric.label_en}>
                <dd className="type-title font-black text-primary" dir="ltr">
                  <bdi>{metric.value}</bdi>
                </dd>
                <dt className="mt-1 text-sm leading-6 text-muted-foreground">
                  {ar ? metric.label_ar : metric.label_en}
                </dt>
              </div>
            ))}
          </dl>
        ) : (
          <p className="mt-4 inline-block -rotate-2 rounded border-2 border-primary/80 px-3 py-1 font-display font-black uppercase text-primary">
            {ar ? "نطاق موثق — بلا ادعاء أداء" : "Verified scope — no performance claim"}
          </p>
        )}
      </section>

      <section id="challenge" className="mt-14 scroll-mt-28 card-surface card-pad">
        {heading("challenge", ar ? "التحدي" : "The challenge")}
        <p className="mt-3 max-w-3xl text-[15px] leading-7 text-muted-foreground [unicode-bidi:plaintext]">
          {ar ? study.challenge_ar : study.challenge_en}
        </p>
        {detail ? (
          <>
            <h3 className="type-body-sm mt-5 font-bold text-primary">
              {ar ? "الأهداف" : "Objectives"}
            </h3>
            <ul className="grid-cards mt-2 grid gap-2 sm:grid-cols-3">
              {(ar ? detail.objectives_ar : detail.objectives_en).map((o) => (
                <li
                  key={o}
                  className="rounded-xl bg-muted/60 px-3.5 py-3 text-[15px] font-medium leading-6 [unicode-bidi:plaintext]"
                >
                  {o}
                </li>
              ))}
            </ul>
          </>
        ) : null}
      </section>

      <section id="strategy" className="mt-4 scroll-mt-28 card-surface card-pad">
        {heading("strategy", ar ? "الاستراتيجية" : "Strategy")}
        <p className="mt-3 max-w-3xl text-[15px] leading-7 text-muted-foreground [unicode-bidi:plaintext]">
          {ar ? study.strategy_ar : study.strategy_en}
        </p>
      </section>

      <section id="execution" className="mt-4 scroll-mt-28 card-surface card-pad">
        {heading("execution", ar ? "التنفيذ خطوة بخطوة" : "Execution, step by step")}
        {detail ? (
          <ol className="grid-cards mt-4 grid md:grid-cols-3">
            {(ar ? detail.steps_ar : detail.steps_en).map(([t, b], i) => (
              <li key={t} className="relative rounded-xl bg-muted/60 p-4">
                <span aria-hidden className="type-card-title font-black text-primary" dir="ltr">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <strong className="mt-1 block text-[15px] [unicode-bidi:plaintext]">{t}</strong>
                <span className="mt-1 block text-[15px] leading-6 text-muted-foreground [unicode-bidi:plaintext]">
                  {b}
                </span>
              </li>
            ))}
          </ol>
        ) : null}
      </section>

      <section id="result" className="mt-4 scroll-mt-28 card-accent card-pad">
        {heading("result", ar ? "النتيجة" : "The result")}
        <p className="mt-3 max-w-3xl text-[15px] leading-7 text-muted-foreground [unicode-bidi:plaintext]">
          {ar ? study.result_ar : study.result_en}
        </p>
        {detail ? (
          <p className="mt-3 max-w-3xl border-t border-dashed border-border pt-3 text-[15px] font-medium leading-7 [unicode-bidi:plaintext]">
            {ar ? detail.lesson_ar : detail.lesson_en}
          </p>
        ) : null}
      </section>

      {story.length ? (
        <section id="story" className="mt-14 scroll-mt-28">
          {heading("story", ar ? "القصة كاملة، فصلًا فصلًا" : "The full story, chapter by chapter")}
          <div className="grid-cards mt-4 grid md:grid-cols-2">
            {story.map((s) => (
              <article key={s.title} className="card-surface p-6 sm:p-7">
                <h3 className="type-body-sm font-bold text-primary [unicode-bidi:plaintext]">
                  {s.title}
                </h3>
                {s.paras.map((p) => (
                  <p
                    key={p.slice(0, 40)}
                    className="mt-2 text-[15px] leading-7 text-muted-foreground [unicode-bidi:plaintext]"
                  >
                    {p}
                  </p>
                ))}
              </article>
            ))}
          </div>
        </section>
      ) : null}

      {detail && gallery.length ? (
        <section
          id="gallery"
          aria-label={ar ? "معرض صور الحالة" : "Case gallery"}
          className="mt-14 scroll-mt-28"
        >
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            {heading(
              "gallery",
              ar ? "المعرض — أعمال من المشروع" : "Gallery — work from the project",
            )}
            <p className="text-sm text-muted-foreground">
              <bdi dir="ltr" className="bidi-num">
                {gallery.length}
              </bdi>{" "}
              <span>{imageWord(gallery.length, ar)}</span>
            </p>
          </div>
          <ul className="grid-cards mt-6 grid grid-cols-2 lg:grid-cols-3">
            {gallery.slice(0, shown).map((img, i) => (
              <li key={img.src}>
                <button
                  type="button"
                  onClick={() => setOpen(i)}
                  aria-label={`${ar ? "تكبير" : "Enlarge"}: ${ar ? img.caption_ar : img.caption_en}`}
                  className="group block w-full overflow-hidden row-surface text-start focus-visible:outline-2 focus-visible:outline-primary"
                >
                  <span className="relative block overflow-hidden">
                    <img
                      src={ar && img.src_ar ? img.src_ar : img.src}
                      srcSet={localSrcSet(ar && img.src_ar ? img.src_ar : img.src)}
                      sizes="(max-width: 640px) 50vw, (max-width: 1024px) 46vw, 440px"
                      alt={ar ? img.alt_ar : img.alt_en}
                      width={img.w}
                      height={img.h}
                      loading={i === 0 ? "eager" : "lazy"}
                      fetchPriority={i === 0 ? "auto" : "low"}
                      decoding="async"
                      className="aspect-[4/3] w-full object-cover object-top"
                    />
                    <span
                      aria-hidden
                      className="absolute start-2.5 top-2.5 size-2 rounded-full bg-primary shadow-card"
                    />
                  </span>
                  <span className="block px-4 py-3 text-sm leading-6 text-muted-foreground [unicode-bidi:plaintext]">
                    {ar ? img.caption_ar : img.caption_en}
                  </span>
                </button>
              </li>
            ))}
          </ul>
          {shown < gallery.length ? (
            <button
              type="button"
              onClick={() => setShown(gallery.length)}
              className="mt-5 inline-flex min-h-12 items-center rounded-full px-6 font-semibold btn-secondary"
            >
              {ar ? (
                <>
                  إظهار كل الصور (<bdi dir="ltr">{gallery.length}</bdi>)
                </>
              ) : (
                <>
                  Show all <bdi dir="ltr">{gallery.length}</bdi> images
                </>
              )}
            </button>
          ) : null}
          {detail.video ? (
            <figure className="mt-4 overflow-hidden row-surface">
              <CaseReel
                src={detail.video}
                poster={ar && gallery[0]?.src_ar ? gallery[0].src_ar : gallery[0]?.src}
                ar={ar}
                captions={detail.videoCaptions}
              />
              <figcaption className="px-3 py-2 text-[13px] leading-5 text-muted-foreground">
                {ar
                  ? "فيديو المشروع: قبل وبعد إعادة التصميم"
                  : "Project reel: before and after the redesign"}
              </figcaption>
            </figure>
          ) : null}
          {(ar ? detail.evidence_ar : detail.evidence_en) ? (
            <p className="mt-3 text-sm leading-6 text-muted-foreground [unicode-bidi:plaintext]">
              {ar ? detail.evidence_ar : detail.evidence_en}
            </p>
          ) : null}
        </section>
      ) : null}

      <section id="evidence" className="mt-14 scroll-mt-28 card-accent card-pad">
        {heading("evidence", ar ? "حدود الدليل" : "What this does not claim")}
        <p className="mt-3 max-w-3xl text-[15px] leading-7 text-muted-foreground">
          {study.kind === "performance"
            ? ar
              ? "الأرقام أعلاه كما وردت في مادة المصدر وموسومة بذلك، وليست مدققة بشكل مستقل ولا وعدًا بنتيجة مماثلة. النتائج تختلف حسب السوق والعرض والتوقيت والميزانية."
              : "The figures above are reproduced from the source material and labelled as such. They are not independently audited and are not a promise of a similar result; outcomes vary by market, offer, timing and budget."
            : ar
              ? "هذه الحالة توثق النطاق المسلّم فقط، ولا تنسب للمشروع أرقام أداء أو مبيعات أو استفسارات."
              : "This case documents the delivered scope only. It does not attribute performance, sales or enquiry figures to the project."}
        </p>
      </section>

      <section
        aria-label={ar ? "الخطوة التالية" : "Next step"}
        className="panel-surface-soft mt-12 border-primary/40 p-6 sm:p-8"
      >
        <h2 className="type-display max-w-4xl">
          {ar ? "تواجه مشكلة مشابهة؟" : "Facing a similar problem?"}
        </h2>
        <p className="mt-2 max-w-2xl text-base leading-7 text-muted-foreground">
          {ar
            ? "احجز تشخيص تسويقي: نراجع وضع علامتك الحالي ونقترح أول خطوة وما الذي ستثبته، قبل أي التزام بباقة."
            : "Book a marketing diagnostic: we review where your brand stands and propose a first move and what it would prove, before any package commitment."}
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <SmartLink
            href={contactHref(lang, {
              intent: "diagnostic",
              summary: ar
                ? `أريد تشخيص تسويقي لمشكلة مشابهة لحالة ${study.client}.`
                : `I would like a marketing diagnostic for a problem similar to the ${study.client} case.`,
            })}
            onClick={() =>
              trackEvent("diagnostic_click", { location: "case_study", case: study.slug })
            }
            className="inline-flex min-h-14 items-center rounded-full px-7 text-base font-bold btn-primary"
          >
            {ar ? "احجز تشخيص تسويقي" : "Book a marketing diagnostic"}
          </SmartLink>
          <Link
            to="/$lang/contact"
            params={{ lang }}
            className="inline-flex min-h-14 items-center rounded-full px-7 text-base font-bold btn-secondary"
          >
            {ar ? "ابدأ مشروعك" : "Start a project"}
          </Link>
        </div>
      </section>

      <nav
        aria-label={ar ? "التنقل بين ملفات القضايا" : "Case file navigation"}
        className="grid-cards mt-12 grid sm:grid-cols-2"
      >
        <Link
          to="/$lang/work/case/$slug"
          params={{ lang, slug: prev.slug }}
          className="group flex items-center gap-4 card-surface p-5 transition-colors hover:border-primary sm:p-6"
        >
          <ArrowLeft aria-hidden className="size-5 shrink-0 text-primary rtl:-scale-x-100" />
          <span className="min-w-0">
            <span className="block text-xs font-bold uppercase text-muted-foreground ltr:tracking-[0.14em]">
              {ar ? "الملف السابق" : "Previous file"}
            </span>
            <bdi className="block type-card-title leading-snug [unicode-bidi:plaintext]">
              {prev.client}
            </bdi>
          </span>
          <img
            src={localThumb(caseCoverImage(prev, ar))}
            alt={ar ? prev.alt_ar : prev.alt_en}
            width={96}
            height={54}
            loading="lazy"
            className="ms-auto aspect-[16/9] w-24 shrink-0 rounded-xl object-cover sm:w-28"
          />
        </Link>
        <Link
          to="/$lang/work/case/$slug"
          params={{ lang, slug: next.slug }}
          className="group flex items-center gap-4 card-surface p-5 transition-colors hover:border-primary sm:p-6"
        >
          <img
            src={localThumb(caseCoverImage(next, ar))}
            alt={ar ? next.alt_ar : next.alt_en}
            width={96}
            height={54}
            loading="lazy"
            className="aspect-[16/9] w-24 shrink-0 rounded-xl object-cover sm:w-28"
          />
          <span className="min-w-0">
            <span className="block text-xs font-bold uppercase text-muted-foreground ltr:tracking-[0.14em]">
              {ar ? "الملف التالي" : "Next file"}
            </span>
            <bdi className="block type-card-title leading-snug [unicode-bidi:plaintext]">
              {next.client}
            </bdi>
          </span>
          <ArrowRight
            aria-hidden
            className="ms-auto size-5 shrink-0 text-primary rtl:-scale-x-100"
          />
        </Link>
      </nav>

      <Lightbox
        items={lightboxItems}
        index={open}
        lang={lang}
        onClose={() => setOpen(null)}
        onIndex={setOpen}
      />
    </main>
  );
}
