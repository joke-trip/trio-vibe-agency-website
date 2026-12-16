import { useRef, useState } from "react";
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
import { MafiaChapter } from "@/components/ui/section-shell";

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
    <MafiaChapter icon="ledger" label={lang === "en" ? "Act I · The proof" : "الفصل الأول · الإثبات"} />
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
    <MafiaChapter icon="chess-queen" label={lang === "en" ? "Act II · The offer" : "الفصل الثاني · العرض"} />
    <HomeSituations lang={lang} />
    <ServiceSlider lang={lang} />
    <PricingSection teaser lang={lang} plans={defaultPlans.map((p) => p.slug === "growth" ? { ...p, most_chosen: true } : p)} whatsapp={content.contact.whatsapp} />
    <MafiaChapter icon="agreement" label={lang === "en" ? "Act III · The agreement" : "الفصل الثالث · الاتفاق"} />
    {section("process") ? <Process section={numbered("process","07")!} steps={content.steps} lang={lang} /> : null}
    <AboutTeaser lang={lang} />
    {section("downloads") ? <section className="container-site py-6 sm:py-8"><Downloads compact section={unnumbered("downloads")!} documents={content.documents} urls={content.documentUrls} lang={lang} /></section> : null}
    <HomeGuidance lang={lang} />
    <HomeArticles lang={lang} />
    <section id="start" className="container-site py-6 sm:py-8 lg:py-10">
      <Reveal className="mafia-card relative overflow-hidden px-4 py-5 text-center sm:px-24 sm:py-8 lg:px-36">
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
            className="mafia-card group flex min-w-[82%] snap-start flex-col overflow-hidden sm:min-w-[55%] md:min-w-0">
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

// The family file, opened — reference sheets: stacked folder cards with
// tab tongues, swipeable on mobile (snap + dots + swipe hint), three
// across on desktop. Identity sheet carries swatches/checklist/type
// scale/voice guide; content a calendar; growth a ledger chart with
// owner counters only (+121/+95/+04, never invented metrics).
function FamilyFile({ lang }: { lang: "ar" | "en" }) {
  const ar = lang === "ar";
  const trackRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const onScroll = () => {
    const el = trackRef.current;
    if (!el) return;
    const card = el.querySelector<HTMLElement>(".ref-sheet");
    if (!card) return;
    const step = card.offsetWidth + 16;
    setActive(Math.max(0, Math.min(2, Math.round(Math.abs(el.scrollLeft) / step))));
  };
  const rows = (items: [string, string][], openLast = false) => (
    <ul className="ref-rows">
      {items.map(([label, state], i) => (
        <li key={label}>
          <span aria-hidden className={`box${openLast && i === items.length - 1 ? " open" : ""}`} />
          {label}
          <small>{state}</small>
        </li>
      ))}
    </ul>
  );
  return (
    <section className="container-site py-6 sm:py-8" aria-label={ar ? "افتح ملف العيلة" : "Open the family file"}>
      <div className="ref-sheets-head">
        <p className="eyebrow">{ar ? "الملف · ثلاث تبويبات" : "The file · Three tabs"}</p>
        <h2 className="mt-2 font-display text-[clamp(2rem,8vw,3rem)] font-extrabold leading-[1.15] rtl:leading-[1.35]">
          {ar ? <>افتح <span className="headline-accent">ملف العيلة.</span></> : <>Open <span className="headline-accent">the file.</span></>}
        </h2>
        <p className="mt-2.5 max-w-2xl text-base leading-7 text-muted-foreground">
          {ar ? "اسحب تبويب. كل فولدر شايل الشيتات بتاعته." : "Pull a tab. Each folder holds its own sheets."}
        </p>
      </div>
      <div ref={trackRef} onScroll={onScroll} className="ref-sheets">
        {/* 01 Identity */}
        <article className="ref-sheet">
          <p className="ref-sheet-tab"><span dir="ltr">01</span> · {ar ? "هوية" : "Identity"}</p>
          <div className="ref-sheet-inner">
            <p className="ref-sheet-kicker">{ar ? "شيت 01 — نظام الهوية" : "Sheet 01 — Brand system"}<small dir="ltr">REF 01</small></p>
            <h3>{ar ? "الهوية على الورق." : "Identity, on paper."}</h3>
            <div className="ref-swatches" aria-hidden>
              <i style={{ background: "var(--primary)" }} /><i style={{ background: "#0a0705" }} />
              <i style={{ background: "#f5efe6" }} /><i style={{ background: "#3a2413" }} />
            </div>
            {rows(ar
              ? [["لوجو وأنظمة استخدام", "تم"], ["ألوان وتباين", "تم"], ["مقياس خطوط", "تم"], ["صوت العلامة", "التالي"]]
              : [["Logo & lockups", "Done"], ["Palette & contrast", "Done"], ["Type scale", "Done"], ["Brand voice", "Next"]], true)}
            <div className="ref-type" aria-hidden>
              <p><b>Aa</b><span>Display</span><small dir="ltr">40 / 44</small></p>
              <p><b>Aa</b><span>Heading</span><small dir="ltr">22 / 28</small></p>
              <p><b>Aa</b><span>Body</span><small dir="ltr">13 / 20</small></p>
            </div>
            <div className="ref-voice">
              <span>{ar ? "صوت العلامة" : "Voice guide"}</span>
              <p>{ar ? "جمل قصيرة. الفعل الأول. قول الرقم." : "Short sentences. Verbs first. Say the number."}</p>
            </div>
          </div>
          <p className="ref-sheet-foot"><span><span dir="ltr">01</span> · {ar ? "هوية" : "Identity"}</span><small>{ar ? "4 شيتات" : "4 sheets"}</small></p>
        </article>
        {/* 02 Content */}
        <article className="ref-sheet">
          <p className="ref-sheet-tab"><span dir="ltr">02</span> · {ar ? "محتوى" : "Content"}</p>
          <div className="ref-sheet-inner">
            <p className="ref-sheet-kicker">{ar ? "شيت 02 — محرك المحتوى" : "Sheet 02 — Content engine"}<small dir="ltr">REF 02</small></p>
            <h3>{ar ? "محتوى يتشاف ويتفتكر." : "Content, seen and remembered."}</h3>
            <div className="ref-cal" aria-hidden>
              {Array.from({ length: 28 }, (_, i) => <i key={i} className={[1, 4, 8, 11, 15, 18, 22, 25].includes(i) ? "on" : undefined} />)}
            </div>
            {rows(ar
              ? [["تقويم محتوى شهري", "تم"], ["ريلز وفيديو", "تم"], ["كوبي يبيع", "تم"], ["تصميمات سوشيال", "التالي"]]
              : [["Monthly content calendar", "Done"], ["Reels & video", "Done"], ["Copy that sells", "Done"], ["Social design", "Next"]], true)}
            <div className="ref-voice">
              <span>{ar ? "قاعدة المجلس" : "Table rule"}</span>
              <p>{ar ? "كل قطعة لها مكانها في الملف، وهدفها مكتوب." : "Every piece has its place in the file, and its job written down."}</p>
            </div>
          </div>
          <p className="ref-sheet-foot"><span><span dir="ltr">02</span> · {ar ? "محتوى" : "Content"}</span><small>{ar ? "6 شيتات" : "6 sheets"}</small></p>
        </article>
        {/* 03 Growth */}
        <article className="ref-sheet">
          <p className="ref-sheet-tab"><span dir="ltr">03</span> · {ar ? "نمو" : "Growth"}</p>
          <div className="ref-sheet-inner">
            <p className="ref-sheet-kicker">{ar ? "شيت 03 — دفتر النمو" : "Sheet 03 — Growth ledger"}<small dir="ltr">REF 03</small></p>
            <h3>{ar ? "أرقام بتتحرك." : "Numbers that move."}</h3>
            <svg className="ref-chart" viewBox="0 0 320 84" aria-hidden>
              <polyline points="0,68 45,60 90,64 135,44 180,50 225,30 270,36 320,14" fill="none" stroke="var(--primary)" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />
              <circle cx="320" cy="14" r="5" fill="var(--primary)" />
            </svg>
            <div className="ref-bars" aria-hidden>
              <p>{ar ? "حملات" : "Campaigns"}<i style={{ width: "92%" }} /></p>
              <p>{ar ? "عملاء" : "Clients"}<i style={{ width: "74%" }} /></p>
              <p>{ar ? "خبرة" : "Craft"}<i style={{ width: "56%" }} /></p>
            </div>
            {rows(ar
              ? [["+121 حملة نفّذناها", "تم"], ["+95 عميل عملنا معه", "تم"], ["+04 سنين خبرة", "تم"], ["ميزانية تحت عينك", "التالي"]]
              : [["+121 campaigns run", "Done"], ["+95 clients served", "Done"], ["+04 years of craft", "Done"], ["Budget under your eye", "Next"]], true)}
          </div>
          <p className="ref-sheet-foot"><span><span dir="ltr">03</span> · {ar ? "نمو" : "Growth"}</span><small>{ar ? "5 شيتات" : "5 sheets"}</small></p>
        </article>
      </div>
      <div className="ref-sheets-nav" aria-hidden>
        <span className="ref-dots">{[0, 1, 2].map((i) => <i key={i} className={i === active ? "is-active" : undefined} />)}</span>
        <span className="ref-swipe">{ar ? "اسحب للتبويب اللي بعده" : "Swipe for the next tab"}</span>
      </div>
    </section>
  );
}
