import type { HomeContent } from "@/lib/content.types";
import { Hero } from "./hero";
import { Proof } from "./proof";
import { CaseStudies } from "./work/case-studies";
import { Downloads } from "./downloads";
import { Process } from "./process";
import { Sectors } from "./sectors";
import { Partners } from "./partners";
import { ServiceSlider } from "./service-slider";
import { Cta } from "@/components/ui/cta";
import { Reveal } from "@/components/ui/reveal";
import { PricingSection, type Plan } from "@/components/pricing/pricing-section";
import { AboutTeaser } from "./about";
import { Testimonials } from "./testimonials";
import { BrandCharacter } from "@/components/ui/brand-character";
import { HomeGuidance, HomeSituations } from "./home-guidance";
import { homeArticlePicks } from "@/lib/home-article-picks";
import { localSrcSet, localThumb } from "@/lib/responsive-image";
import { LAUNCH_OUTPUTS } from "@/lib/plan-details";
import { RouteLink as Link } from "@/components/ui/internal-link";

// Default plans: no prices (price_from stays null -> "Request a quote") and no
// invented metrics. Growth carries the "Recommended" badge only.
// Features mirror the real capability list.
const defaultPlans: Plan[] = [
  {
    slug: "launch",
    name_en: "Launch", name_ar: "الانطلاق",
    promise_en: "Identity or a first content system, scoped in writing.", promise_ar: "هوية أو أول نظام محتوى، بنطاق مكتوب.",
    who_en: "For new brands and relaunches.", who_ar: "لعلامات جديدة أو إعادة إطلاق.",
    features_en: [...LAUNCH_OUTPUTS.en],
    features_ar: [...LAUNCH_OUTPUTS.ar],
    price_from: null,
  },
  {
    slug: "growth",
    name_en: "Growth", name_ar: "النمو",
    promise_en: "Monthly content and campaigns, measured by results.", promise_ar: "محتوى وحملات شهرية تُقاس بالنتائج.",
    who_en: "For brands already selling.", who_ar: "لعلامات تبيع بالفعل.",
    features_en: ["Social media management", "Content creation", "Paid advertising & media buying"],
    features_ar: ["إدارة السوشيال ميديا", "صناعة المحتوى", "الإعلانات المدفوعة وشراء الإعلانات"],
    price_from: null,
  },
  {
    slug: "partner",
    name_en: "Partner", name_ar: "الشريك",
    promise_en: "Everything in Growth, plus identity, content and performance with one team.", promise_ar: "كل ما في باقة النمو، وفوقه هوية ومحتوى وأداء بفريق واحد.",
    who_en: "For brands that want one accountable partner.", who_ar: "لعلامات عايزة شريك واحد مسؤول.",
    // Partner must never read narrower than Growth: it lists Growth's
    // outputs first, then what it adds on top.
    features_en: ["Everything in Growth: social media management, content creation, paid advertising & media buying", "Branding & marketing strategy", "Creative strategy", "Video editing & reels"],
    features_ar: ["كل ما في باقة النمو: إدارة السوشيال ميديا وصناعة المحتوى والإعلانات المدفوعة وشراء الإعلانات", "استراتيجية العلامة والتسويق", "استراتيجية المحتوى الإعلاني", "مونتاج الفيديو والريلز"],
    price_from: null,
  },
];

// Home order (customer journey, reviewed 2026-12-14): Welcome card +
// value/CTA (hero), early proof as one cluster (01 results, brand logos,
// 02 case studies, testimonials, 03 sectors), 04 situations (the visitor
// names their problem), 05 services, 06 pricing (right after the offer,
// where a deciding visitor looks for it), 07 process, 08 about,
// content-plan PDF (low-commitment exit for visitors not ready to buy),
// 09 engagement + questions, three deep articles, 10 final CTA. Services are told once
// (slider); capabilities/articles live on their own pages, not repeated
// here. Proof precedes the service list on purpose: the hero already
// states the offer (identity / content / growth + diagnostic CTA) and
// the case files are grouped by service area, so evidence carries the
// detective identity before the catalogue.
// Numbering: main sections run 01-10 in order (01 results, 02 cases,
// 03 sectors, 04 situations, 05 services, 06 pricing, 07 process,
// 08 about, 09 engagement, 10 final CTA). Several numbers are fixed
// inside their own components (proof, situations, services, about,
// pricing, guidance), so only the unnumbered insets — brand logos,
// testimonials, content-plan download — may move without breaking the
// sequence; they never carry a competing number.
// Every section renders directly in the DOM from first paint (SSR): no
// lazy-mount / content-visibility deferral, so find-in-page, anchors and
// crawlers see sections 01-10 immediately and nothing shifts layout on
// scroll. Entrance motion is the Reveal view-timeline animation inside
// each section (transform/opacity only, visible-by-default fallback).
export function HomePage({ content }: { content: HomeContent }) {
  const { lang } = content;
  const section = (key: string) => content.sections.find((item) => item.key === key);
  const hero = section("hero");
  // Sequential home numbering regardless of inner-page numbering in DB.
  const strip = (v: string) => v.replace(/^[\d٠-٩]+\s*[—–-]\s*/, "");
  const numbered = (key: string, n: string) => { const s = section(key); return s ? { ...s, eyebrow_en: `${n} — ${strip(s.eyebrow_en)}`, eyebrow_ar: `${n} — ${strip(s.eyebrow_ar)}` } : s; };
  const unnumbered = (key: string) => { const s = section(key); return s ? { ...s, eyebrow_en: strip(s.eyebrow_en), eyebrow_ar: strip(s.eyebrow_ar) } : s; };
  return <main className="home-page">
    {hero ? <Hero section={hero} media={hero.media_id ? content.media[hero.media_id] : undefined} lang={lang} contact={content.contact} /> : null}
    <FamilyFile lang={lang} />
    {/* One proof cluster, not five separate proof blocks: results, brand
        logos, cases, testimonials and sectors keep every item and their
        order, but share one frame and tighter inner spacing so the
        evidence reads once, in sequence, instead of repeating itself. */}
    <section aria-label={lang === "en" ? "Proof: results, brands, cases, testimonials and sectors" : "الإثبات: النتائج والعلامات ودراسات الحالة وآراء العملاء والقطاعات"} className="proof-cluster border-y border-border/60 bg-card/20 [&_section]:py-4 sm:[&_section]:py-5">
      {section("proof") ? <Proof compact section={section("proof")!} cases={content.cases} media={content.media} lang={lang} /> : null}
      <Partners lang={lang} />
      <CaseStudies lang={lang} eyebrow={lang === "en" ? "02 — Stories from the Table · Case studies" : "02 — حكايات المجلس · دراسات الحالة"} />
      <Testimonials lang={lang} />
      <Sectors sectors={content.sectors} counts={content.sectorCounts} covers={content.sectorCovers} lang={lang} eyebrow={lang === "en" ? "03 — Our Tables · Sectors" : "03 — مجالسنا · القطاعات"} />
    </section>
    <HomeSituations lang={lang} />
    <ServiceSlider lang={lang} />
    <PricingSection teaser lang={lang} plans={defaultPlans.map((p) => p.slug === "growth" ? { ...p, most_chosen: true } : p)} whatsapp={content.contact.whatsapp} />
    {section("process") ? <Process section={numbered("process","07")!} steps={content.steps} lang={lang} /> : null}
    <AboutTeaser lang={lang} />
    {section("downloads") ? <section className="container-site py-6 sm:py-8"><Downloads compact section={unnumbered("downloads")!} documents={content.documents} urls={content.documentUrls} lang={lang} /></section> : null}
    <HomeGuidance lang={lang} />
    <HomeArticles lang={lang} />
    <section id="start" className="container-site py-6 sm:py-8 lg:py-10">
      <Reveal className="relative overflow-hidden rounded-3xl border border-primary/30 bg-card px-4 py-5 text-center sm:px-24 sm:py-8 lg:px-36">
        <div aria-hidden className="hero-glow" />
        <BrandCharacter src="https://media.triovibe.agency/site/v2/brand/prop-exhibit-tag.webp" className="pointer-events-none absolute end-4 top-5 z-0 w-16 opacity-90 sm:end-6 sm:w-24 lg:w-28" />
        <BrandCharacter src="https://media.triovibe.agency/site/v2/brand/detective-approaching.webp" tag={lang === "en" ? "Your move." : "دورك الآن."} className="pointer-events-none absolute bottom-5 start-5 z-0 hidden w-24 md:block lg:w-28" />
        <p className="eyebrow relative z-10">{lang === "en" ? "10 — Your Seat at the Table · Let's build" : "10 — مكانك على الطاولة · لنبدأ"}</p>
        <h2 className="relative z-10 mx-auto mt-3 max-w-3xl font-display text-[clamp(1.75rem,4.5vw,2.75rem)] font-bold leading-[1.3] rtl:leading-[1.5]">
          {lang === "en" ? "Your seat is ready. Tell us what needs to change — we reply within one business day." : "مكانك جاهز على الطاولة. قول لنا إيه اللي محتاج يتغير، ونرد خلال يوم عمل واحد."}
        </h2>
        <p className="relative z-10 mx-auto mt-3 max-w-2xl text-base leading-7 text-muted-foreground sm:mt-4 sm:text-lg sm:leading-8">
          {lang === "en" ? "No commitment before a written scope." : "من غير أي التزام قبل نطاق مكتوب."}
        </p>
        <div className="relative z-10 mt-4 flex flex-wrap justify-center gap-2.5 sm:mt-6 sm:gap-3">
          <Cta href={`/${lang}/contact`}>{lang === "en" ? "Start a project" : "ابدأ مشروعك"}</Cta>
          <Cta href={`/${lang}/work`} secondary>{lang === "en" ? "View our work" : "شوف أعمالنا"}</Cta>
        </div>
      </Reveal>
    </section>
  </main>;
}

// Three deep articles on the home page: the library is real proof of
// thinking, and a visitor who is not ready to talk can still leave
// with an answer. Seeds only — bodies stay server-side.
function HomeArticles({ lang }: { lang: "ar" | "en" }) {
  const ar = lang === "ar";
  const picks = homeArticlePicks;
  if (!picks.length) return null;
  return (
    <section className="container-site py-6 sm:py-8" aria-label={ar ? "مقالات" : "Articles"}>
      <div className="mb-3 flex flex-wrap items-end justify-between gap-2.5">
        <div>
          <p className="eyebrow">{ar ? "كلام المجلس · مقالات" : "Talk at the table · Articles"}</p>
          <h2 className="mt-2 font-display text-[clamp(1.5rem,3vw,2rem)] font-bold leading-[1.3] rtl:leading-[1.5]">
            {ar ? "اقرأ قبل ما تقرر" : "Read before you decide"}
          </h2>
        </div>
        <Link to="/$lang/insights" params={{ lang }} className="inline-flex min-h-11 items-center rounded-full border border-border px-4 text-sm font-bold text-primary transition-colors hover:border-primary/60">
          {ar ? "كل المقالات" : "All articles"}
        </Link>
      </div>
      <div className="flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-px-4 pb-2 md:grid md:grid-cols-3 md:overflow-visible md:pb-0">
        {picks.map((seed) => (
          <Link key={seed.slug} to="/$lang/insights/$slug" params={{ lang, slug: seed.slug }}
            className="group flex min-w-[82%] snap-start flex-col overflow-hidden rounded-2xl border border-border bg-card transition-colors hover:border-primary/50 sm:min-w-[55%] md:min-w-0">
            <img src={localThumb(seed.brandCover)} srcSet={localSrcSet(seed.brandCover)} sizes="(max-width: 768px) 82vw, 33vw" alt="" aria-hidden width={960} height={540} loading="lazy" decoding="async" fetchPriority="low"
              className="aspect-[16/9] w-full bg-black object-contain" />
            <span className="flex flex-1 flex-col p-3.5 sm:p-4">
              <span className="font-display text-base font-bold leading-snug">{ar ? seed.title_ar : seed.title_en}</span>
              <span className="mt-2 line-clamp-2 text-sm leading-6 text-muted-foreground">{ar ? seed.excerpt_ar : seed.excerpt_en}</span>
              <span className="mt-3 text-sm font-bold text-primary">{ar ? "اقرأ المقال" : "Read the article"}</span>
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}

// The family file, opened: three sheets (identity / content / growth) in the
// folder shape — tab header, checklist rows, owner counters only.
function FamilyFile({ lang }: { lang: "ar" | "en" }) {
  const ar = lang === "ar";
  const sheets = ar
    ? [
        { n: "01", tab: "هوية", title: "الهوية على الورق.", rows: ["لوجو وأنظمة استخدام", "ألوان وتباين", "مقياس خطوط", "صوت العلامة"] },
        { n: "02", tab: "محتوى", title: "المحتوى في الدفتر.", rows: ["تقويم محتوى شهري", "ريلز وفيديو", "كوبي يبيع", "تصميمات سوشيال"] },
        { n: "03", tab: "نمو", title: "النمو بالأرقام.", rows: ["+121 حملة نفّذناها", "+95 عميل عملنا معه", "+04 سنين خبرة", "ميزانية تحت عينك"] },
      ]
    : [
        { n: "01", tab: "Identity", title: "Identity, on paper.", rows: ["Logo & lockups", "Palette & contrast", "Type scale", "Brand voice"] },
        { n: "02", tab: "Content", title: "Content, in the ledger.", rows: ["Monthly content calendar", "Reels & video", "Copy that sells", "Social design"] },
        { n: "03", tab: "Growth", title: "Growth, in numbers.", rows: ["+121 campaigns run", "+95 clients served", "+04 years of craft", "Budget under your eye"] },
      ];
  return (
    <section className="container-site py-6 sm:py-8" aria-label={ar ? "افتح ملف العيلة" : "Open the family file"}>
      <p className="eyebrow">{ar ? "الملف · ثلاث تبويبات" : "The file · Three tabs"}</p>
      <h2 className="mt-2 font-display text-[clamp(1.75rem,4.5vw,2.75rem)] font-bold leading-[1.3] rtl:leading-[1.5]">
        {ar ? <>افتح <span className="headline-accent">ملف العيلة.</span></> : <>Open <span className="headline-accent">the family file.</span></>}
      </h2>
      <p className="mt-2 max-w-2xl text-base leading-7 text-muted-foreground">
        {ar ? "كل تبويب شيت من دفتر العيلة: هوية ومحتوى ونمو، بنظام واحد وكلمة واحدة." : "Each tab is a sheet from the family ledger: identity, content and growth — one system, one word."}
      </p>
      <div className="mt-5 grid gap-4 md:grid-cols-3">
        {sheets.map((sheet) => (
          <Reveal key={sheet.n} className="evidence-board relative overflow-hidden rounded-3xl border border-border p-5 pt-12">
            <p className="absolute start-0 top-0 rounded-ee-2xl border-b border-e border-primary/40 bg-black/70 px-4 py-2 text-xs font-bold uppercase ltr:tracking-[0.18em] text-primary">
              <span dir="ltr">{sheet.n}</span> · {sheet.tab}
            </p>
            <span aria-hidden className="evidence-pin end-5 top-4" />
            <h3 className="font-display text-xl font-bold">{sheet.title}</h3>
            <ul className="mt-4 divide-y divide-border/60">
              {sheet.rows.map((row) => (
                <li key={row} className="flex items-center gap-2.5 py-2.5 text-sm leading-6">
                  <span aria-hidden className="size-2 shrink-0 rounded-[2px] bg-primary" />
                  {row}
                </li>
              ))}
            </ul>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
