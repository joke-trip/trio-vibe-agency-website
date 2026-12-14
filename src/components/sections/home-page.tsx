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
import { ogArticleSeeds } from "@/lib/og-articles";

// Default plans: no prices (price_from stays null -> "Request a quote") and no
// invented metrics. Growth carries the "Recommended" badge only.
// Features mirror the real capability list.
const defaultPlans: Plan[] = [
  {
    slug: "launch",
    name_en: "Launch", name_ar: "الانطلاق",
    promise_en: "Identity or a first content system, scoped in writing.", promise_ar: "هوية أو أول نظام محتوى، بنطاق مكتوب.",
    who_en: "For new brands and relaunches.", who_ar: "لعلامات جديدة أو إعادة إطلاق.",
    features_en: ["Logo design", "Brand identity", "Social media design"],
    features_ar: ["تصميم الشعارات", "الهوية البصرية", "تصميم السوشيال ميديا"],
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
// 02 case studies, testimonies, 03 sectors), 04 situations (the visitor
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
// testimonies, content-plan download — may move without breaking the
// sequence; they never carry a competing number.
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
    {/* One proof cluster, not five separate proof blocks: results, brand
        logos, cases, testimonies and sectors keep every item and their
        order, but share one frame and tighter inner spacing so the
        evidence reads once, in sequence, instead of repeating itself. */}
    <section aria-label={lang === "en" ? "Proof: results, brands, cases, testimonies and sectors" : "الإثبات: النتائج والعلامات ودراسات الحالة وآراء العملاء والقطاعات"} className="border-y border-border/60 bg-card/20 [&_section]:py-2 sm:[&_section]:py-3">
      {section("proof") ? <Proof compact section={section("proof")!} cases={content.cases} media={content.media} lang={lang} /> : null}
      <div className="defer-section" data-defer="partners"><Partners lang={lang} /></div>
      <div className="defer-section" data-defer="cases"><CaseStudies lang={lang} eyebrow={lang === "en" ? "02 — Case studies" : "02 — دراسات الحالة"} /></div>
      <div className="defer-section" data-defer="testimonials"><Testimonials lang={lang} /></div>
      <div className="defer-section" data-defer="sectors"><Sectors sectors={content.sectors} counts={content.sectorCounts} covers={content.sectorCovers} lang={lang} eyebrow={lang === "en" ? "03 — Sectors" : "03 — القطاعات"} /></div>
    </section>
    <div className="defer-section" data-defer="situations"><HomeSituations lang={lang} /></div>
    <div className="defer-section" data-defer="services"><ServiceSlider lang={lang} /></div>
    <div className="defer-section" data-defer="pricing"><PricingSection teaser lang={lang} plans={defaultPlans.map((p) => p.slug === "growth" ? { ...p, most_chosen: true } : p)} whatsapp={content.contact.whatsapp} /></div>
    {section("process") ? <div className="defer-section" data-defer="process"><Process section={numbered("process","07")!} steps={content.steps} lang={lang} /></div> : null}
    <div className="defer-section" data-defer="about"><AboutTeaser lang={lang} /></div>
    {section("downloads") ? <section className="container-site py-2 sm:py-3"><Downloads compact section={unnumbered("downloads")!} documents={content.documents} urls={content.documentUrls} lang={lang} /></section> : null}
    <div className="defer-section" data-defer="guidance"><HomeGuidance lang={lang} /></div>
    <HomeArticles lang={lang} />
    <section id="start" className="container-site py-2 sm:py-5 lg:py-7">
      <Reveal className="relative overflow-hidden rounded-3xl border border-primary/30 bg-card px-4 py-5 text-center sm:px-10 sm:py-8">
        <div aria-hidden className="hero-glow" />
        <BrandCharacter src="/brand/prop-exhibit-tag.svg" className="absolute end-4 top-5 w-24 opacity-90 sm:end-10 sm:w-48" />
        <BrandCharacter src="/brand/detective-approaching.svg" tag={lang === "en" ? "Your move." : "دورك الآن."} className="absolute -bottom-2 start-2 hidden w-40 md:block lg:w-48" />
        <p className="eyebrow relative">{lang === "en" ? "10 — Let's build" : "10 — لنبدأ"}</p>
        <h2 className="relative mx-auto mt-3 max-w-3xl font-display text-[clamp(1.9rem,5vw,3rem)] font-bold leading-[1.3] rtl:leading-[1.5]">
          {lang === "en" ? "Tell us what needs to change. We reply within one business day." : "قول لنا إيه اللي محتاج يتغير، ونرد خلال يوم عمل واحد."}
        </h2>
        <p className="relative mx-auto mt-3 max-w-2xl text-base leading-7 text-muted-foreground sm:mt-4 sm:text-lg sm:leading-8">
          {lang === "en" ? "No commitment before a written scope." : "من غير أي التزام قبل نطاق مكتوب."}
        </p>
        <div className="relative mt-4 flex flex-wrap justify-center gap-2.5 sm:mt-6 sm:gap-3">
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
  const picks = ["agency-cost", "seven-questions-before-agency", "brand-identity-or-marketing"]
    .map((slug) => ogArticleSeeds.find((seed) => seed.slug === slug))
    .filter((seed): seed is (typeof ogArticleSeeds)[number] => Boolean(seed));
  if (!picks.length) return null;
  return (
    <section className="container-site py-2 sm:py-4" aria-label={ar ? "مقالات من ملف القضية" : "Articles from the case file"}>
      <div className="mb-3 flex flex-wrap items-end justify-between gap-2.5">
        <div>
          <p className="eyebrow">{ar ? "من ملف القضية" : "From the case file"}</p>
          <h2 className="mt-2 font-display text-[clamp(1.5rem,3vw,2.2rem)] font-bold leading-[1.3] rtl:leading-[1.5]">
            {ar ? "اقرأ قبل ما تقرر" : "Read before you decide"}
          </h2>
        </div>
        <a href={`/${lang}/insights`} className="inline-flex min-h-11 items-center rounded-full border border-border px-4 text-sm font-bold text-primary transition-colors hover:border-primary/60">
          {ar ? "كل المقالات" : "All articles"}
        </a>
      </div>
      <div className="flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-px-4 pb-2 md:grid md:grid-cols-3 md:overflow-visible md:pb-0">
        {picks.map((seed) => (
          <a key={seed.slug} href={`/${lang}/insights/${seed.slug}`}
            className="group flex min-w-[82%] snap-start flex-col overflow-hidden rounded-2xl border border-border bg-card transition-colors hover:border-primary/50 sm:min-w-[55%] md:min-w-0">
            <img src={seed.brandCover} alt="" width={960} height={540} loading="lazy" decoding="async"
              className="aspect-[16/9] w-full object-cover" />
            <span className="flex flex-1 flex-col p-3.5 sm:p-4">
              <span className="font-display text-base font-bold leading-snug">{ar ? seed.title_ar : seed.title_en}</span>
              <span className="mt-2 line-clamp-2 text-sm leading-6 text-muted-foreground">{ar ? seed.excerpt_ar : seed.excerpt_en}</span>
              <span className="mt-3 text-sm font-bold text-primary">{ar ? "اقرأ المقال" : "Read the article"}</span>
            </span>
          </a>
        ))}
      </div>
    </section>
  );
}
