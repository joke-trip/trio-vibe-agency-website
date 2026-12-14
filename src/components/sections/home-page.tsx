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

// Default plans: no prices (price_from stays null -> "Request a quote") and no
// invented metrics. Growth carries the "Recommended" badge only.
// Features mirror the real capability list.
const defaultPlans: Plan[] = [
  {
    slug: "launch",
    name_en: "Launch", name_ar: "الانطلاق",
    promise_en: "Identity and a first content system.", promise_ar: "هوية وأول نظام محتوى.",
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
    who_en: "For brands that want one accountable partner.", who_ar: "لعلامات تريد شريكًا واحدًا مسؤولًا.",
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
// names their problem), 05 services, 06 process, 07 about, 08 pricing,
// content-plan PDF (low-commitment exit for visitors not ready to buy),
// 09 engagement + questions, 10 final CTA. Services are told once
// (slider); capabilities/articles live on their own pages, not repeated
// here. Proof precedes the service list on purpose: the hero already
// states the offer (identity / content / growth + diagnostic CTA) and
// the case files are grouped by service area, so evidence carries the
// detective identity before the catalogue.
// Numbering: main sections run 01-10 in order (01 results, 02 cases,
// 03 sectors, 04 situations, 05 services, 06 process, 07 about,
// 08 pricing, 09 engagement, 10 final CTA). Several numbers are fixed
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
    {section("proof") ? <Proof compact section={section("proof")!} cases={content.cases} media={content.media} lang={lang} /> : null}
    <div className="defer-section"><Partners lang={lang} /></div>
    <div className="defer-section"><CaseStudies lang={lang} eyebrow={lang === "en" ? "02 — Case studies" : "02 — دراسات الحالة"} /></div>
    <div className="defer-section"><Testimonials lang={lang} /></div>
    <div className="defer-section"><Sectors sectors={content.sectors} counts={content.sectorCounts} covers={content.sectorCovers} lang={lang} eyebrow={lang === "en" ? "03 — Sectors" : "03 — القطاعات"} /></div>
    <div className="defer-section"><HomeSituations lang={lang} /></div>
    <div className="defer-section"><ServiceSlider lang={lang} /></div>
    {section("process") ? <div className="defer-section"><Process section={numbered("process","06")!} steps={content.steps} lang={lang} /></div> : null}
    <div className="defer-section"><AboutTeaser lang={lang} /></div>
    <div className="defer-section"><PricingSection teaser lang={lang} plans={defaultPlans.map((p) => p.slug === "growth" ? { ...p, most_chosen: true } : p)} whatsapp={content.contact.whatsapp} /></div>
    {section("downloads") ? <section className="container-site py-2 sm:py-3"><Downloads compact section={unnumbered("downloads")!} documents={content.documents} urls={content.documentUrls} lang={lang} /></section> : null}
    <div className="defer-section"><HomeGuidance lang={lang} /></div>
    <section id="start" className="container-site py-3 sm:py-7 lg:py-9">
      <Reveal className="relative overflow-hidden rounded-3xl border border-primary/30 bg-card px-5 py-6 text-center sm:px-10 sm:py-9">
        <div aria-hidden className="hero-glow" />
        <BrandCharacter src="/brand/bullet-target.svg" className="absolute end-4 top-5 w-24 opacity-90 sm:end-10 sm:w-48" />
        <BrandCharacter src="/brand/detective-walking.svg" tag={lang === "en" ? "Your move." : "دورك الآن."} className="absolute -bottom-2 start-2 hidden w-40 md:block lg:w-48" />
        <p className="eyebrow relative">{lang === "en" ? "10 — Let's build" : "10 — لنبدأ"}</p>
        <h2 className="relative mx-auto mt-3 max-w-3xl font-display text-[clamp(1.9rem,5vw,3rem)] font-bold leading-[1.3] rtl:leading-[1.5]">
          {lang === "en" ? "Tell us what needs to change. We reply within one business day." : "قول لنا إيه اللي محتاج يتغير، ونرد خلال يوم عمل واحد."}
        </h2>
        <p className="relative mx-auto mt-3 max-w-2xl text-base leading-7 text-muted-foreground sm:mt-4 sm:text-lg sm:leading-8">
          {lang === "en" ? "No commitment before a written scope." : "من غير أي التزام قبل نطاق مكتوب."}
        </p>
        <div className="relative mt-5 flex flex-wrap justify-center gap-3 sm:mt-7">
          <Cta href={`/${lang}/contact`}>{lang === "en" ? "Start a project" : "ابدأ مشروعك"}</Cta>
          <Cta href={`/${lang}/work`} secondary>{lang === "en" ? "View our work" : "شاهد أعمالنا"}</Cta>
        </div>
      </Reveal>
    </section>
  </main>;
}
