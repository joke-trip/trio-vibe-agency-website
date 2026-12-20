import type { HomeContent } from "@/lib/content.types";
import { Hero } from "./hero";
import { Proof } from "./proof";
import { CaseStudies } from "./work/case-studies";
import { Downloads } from "./downloads";
import { Process } from "./process";
import { Sectors } from "./sectors";
import { Partners } from "./partners";
import { ServiceSlider } from "./service-slider";
import { BuzzMarquee } from "./buzz-marquee";
import { Cta } from "@/components/ui/cta";
import { AnimatedHeading } from "@/components/ui/motion-extras";
import { HomeReveal } from "@/components/ui/home-reveal";
import { PricingSection, type Plan } from "@/components/pricing/pricing-section";
import { AboutTeaser } from "./about/teaser";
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
    name_en: "Launch",
    name_ar: "الانطلاق",
    promise_en: "Identity or a first content system, scoped in writing.",
    promise_ar: "هوية أو أول نظام محتوى، بنطاق مكتوب.",
    who_en: "For new brands and relaunches.",
    who_ar: "لعلامات جديدة أو إعادة إطلاق.",
    features_en: [...LAUNCH_OUTPUTS.en],
    features_ar: [...LAUNCH_OUTPUTS.ar],
    price_from: null,
  },
  {
    slug: "growth",
    name_en: "Growth",
    name_ar: "النمو",
    promise_en: "Monthly content and campaigns, measured by results.",
    promise_ar: "محتوى وحملات شهرية تُقاس بالنتائج.",
    who_en: "For brands already selling.",
    who_ar: "لعلامات تبيع بالفعل.",
    features_en: ["Social media management", "Content creation", "Paid advertising & media buying"],
    features_ar: ["إدارة السوشيال ميديا", "صناعة المحتوى", "الإعلانات المدفوعة وشراء الإعلانات"],
    price_from: null,
  },
  {
    slug: "partner",
    name_en: "Partner",
    name_ar: "الشريك",
    promise_en: "Everything in Growth, plus identity, content and performance with one team.",
    promise_ar: "كل ما في باقة النمو، وفوقه هوية ومحتوى وأداء بفريق واحد.",
    who_en: "For brands that want one accountable partner.",
    who_ar: "لعلامات عايزة شريك واحد مسؤول.",
    // Partner must never read narrower than Growth: it lists Growth's
    // outputs first, then what it adds on top.
    features_en: [
      "Everything in Growth",
      "Social media management",
      "Content creation",
      "Paid advertising & media buying",
      "Branding & marketing strategy",
      "Creative strategy",
      "Video editing & reels",
    ],
    features_ar: [
      "كل ما في باقة النمو",
      "إدارة السوشيال ميديا",
      "صناعة المحتوى",
      "الإعلانات المدفوعة وشراء الإعلانات",
      "استراتيجية العلامة والتسويق",
      "استراتيجية المحتوى الإعلاني",
      "مونتاج الفيديو والريلز",
    ],
    price_from: null,
  },
];

// Home order (customer journey, reviewed 2026-12-14; Buzzing-style
// restructure 2026-12-20 adds only the identity marquee strip after the
// hero and presents services as numbered rows — every section, item and
// number below is unchanged): Welcome card +
// value/CTA (hero), identity/content/growth marquee, early proof as one
// cluster (01 results, brand logos,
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
// scroll. Below the hero, entrance motion is the home section block
// reveal (HomeReveal: whole section fade + rise, cards stagger in,
// transform/opacity only, visible-by-default fallback); the hero and
// the paused sectors section keep their existing motion untouched.
export function HomePage({ content }: { content: HomeContent }) {
  const { lang } = content;
  const section = (key: string) => content.sections.find((item) => item.key === key);
  const hero = section("hero");
  // Sequential home numbering regardless of inner-page numbering in DB.
  const strip = (v: string) => v.replace(/^[\d٠-٩]+\s*[—–-]\s*/, "");
  const numbered = (key: string, n: string) => {
    const s = section(key);
    return s
      ? {
          ...s,
          eyebrow_en: `${n} — ${strip(s.eyebrow_en)}`,
          eyebrow_ar: `${n} — ${strip(s.eyebrow_ar)}`,
        }
      : s;
  };
  const unnumbered = (key: string) => {
    const s = section(key);
    return s ? { ...s, eyebrow_en: strip(s.eyebrow_en), eyebrow_ar: strip(s.eyebrow_ar) } : s;
  };
  return (
    <main className="home-page">
      {hero ? (
        <Hero
          section={hero}
          media={hero.media_id ? content.media[hero.media_id] : undefined}
          lang={lang}
          contact={content.contact}
        />
      ) : null}
      {/* Identity strip: unnumbered, no HomeReveal (it sits in the first
        viewport under the hero and its motion is the CSS marquee). */}
      <BuzzMarquee lang={lang} />
      {/* One proof cluster, not five separate proof blocks: results, brand
        logos, cases, testimonials and sectors keep every item and their
        order, but share one frame and tighter inner spacing so the
        evidence reads once, in sequence, instead of repeating itself. */}
      <section
        aria-label={
          lang === "en"
            ? "Proof: results, brands, cases, testimonials and sectors"
            : "الإثبات: النتائج والعلامات ودراسات الحالة وآراء العملاء والقطاعات"
        }
        className="proof-cluster border-y border-border/60 bg-card/20"
      >
        {section("proof") ? (
          <HomeReveal>
            <Proof
              compact
              section={section("proof")!}
              cases={content.cases}
              media={content.media}
              lang={lang}
            />
          </HomeReveal>
        ) : null}
        <HomeReveal>
          <Partners lang={lang} />
        </HomeReveal>
        <HomeReveal>
          <CaseStudies
            lang={lang}
            eyebrow={lang === "en" ? "02 — Case studies" : "02 — دراسات الحالة"}
          />
        </HomeReveal>
        <HomeReveal>
          <Testimonials lang={lang} />
        </HomeReveal>
        <Sectors
          sectors={content.sectors}
          counts={content.sectorCounts}
          covers={content.sectorCovers}
          wall={content.sectorWall}
          lang={lang}
          eyebrow={lang === "en" ? "03 — Sectors" : "03 — القطاعات"}
        />
      </section>
      <HomeReveal>
        <HomeSituations lang={lang} />
      </HomeReveal>
      <HomeReveal>
        <ServiceSlider lang={lang} />
      </HomeReveal>
      <HomeReveal>
        <PricingSection
          teaser
          lang={lang}
          plans={defaultPlans.map((p) => (p.slug === "growth" ? { ...p, most_chosen: true } : p))}
          whatsapp={content.contact.whatsapp}
        />
      </HomeReveal>
      {section("process") ? (
        <HomeReveal>
          <Process section={numbered("process", "07")!} steps={content.steps} lang={lang} />
        </HomeReveal>
      ) : null}
      <HomeReveal>
        <AboutTeaser lang={lang} />
      </HomeReveal>
      {section("downloads") ? (
        <HomeReveal>
          <section className="container-site section-rhythm">
            <Downloads
              compact
              section={unnumbered("downloads")!}
              documents={content.documents}
              urls={content.documentUrls}
              lang={lang}
            />
          </section>
        </HomeReveal>
      ) : null}
      <HomeReveal>
        <HomeGuidance lang={lang} />
      </HomeReveal>
      <HomeReveal>
        <HomeArticles lang={lang} />
      </HomeReveal>
      <HomeReveal>
        <section id="start" className="container-site section-rhythm">
          <div className="home-final-cta relative overflow-hidden panel-accent px-4 py-5 text-center sm:px-24 sm:py-8 lg:px-36">
            <div aria-hidden className="hero-glow" />
            <BrandCharacter
              src="https://media.triovibe.agency/site/v2/brand/prop-exhibit-tag.webp"
              sizes="(max-width: 640px) 64px, (max-width: 1024px) 96px, 112px"
              className="pointer-events-none absolute end-4 top-5 z-0 w-16 opacity-90 sm:end-6 sm:w-24 lg:w-28"
            />
            <BrandCharacter
              src="https://media.triovibe.agency/site/v2/brand/detective-approaching.webp"
              sizes="(max-width: 1024px) 96px, 112px"
              tag={lang === "en" ? "Your move." : "دورك الآن."}
              className="pointer-events-none absolute bottom-5 start-5 z-0 hidden w-24 lg:block lg:w-28"
            />
            {/* The character carrying this tag is desktop-only, so the
              tag itself shows in flow on phones instead of vanishing. */}
            <p className="relative z-10 mb-3 lg:hidden">
              <span className="tag-outline">{lang === "en" ? "Your move." : "دورك الآن."}</span>
            </p>
            <p className="eyebrow relative z-10">
              {lang === "en" ? "10 — Let's build" : "10 — لنبدأ"}
            </p>
            <AnimatedHeading
              className="type-title relative z-10 mx-auto mt-3 max-w-3xl"
              text={
                lang === "en"
                  ? "Tell us what needs to change. We reply within one business day."
                  : "قول لنا إيه اللي محتاج يتغير، ونرد خلال يوم عمل واحد."
              }
            />
            <p className="type-lead relative z-10 mx-auto mt-3 max-w-2xl text-muted-foreground sm:mt-4">
              {lang === "en"
                ? "No commitment before a written scope."
                : "من غير أي التزام قبل نطاق مكتوب."}
            </p>
            <div className="relative z-10 mt-4 flex flex-wrap justify-center gap-2.5 sm:mt-6 sm:gap-3">
              <Cta href={`/${lang}/contact`}>
                {lang === "en" ? "Start a project" : "ابدأ مشروعك"}
              </Cta>
              <Cta href={`/${lang}/work`} secondary>
                {lang === "en" ? "View our work" : "شوف أعمالنا"}
              </Cta>
            </div>
          </div>
        </section>
      </HomeReveal>
    </main>
  );
}

// Three deep articles on the home page: the library is real proof of
// thinking, and a visitor who is not ready to talk can still leave
// with an answer. Seeds only — bodies stay server-side.
function HomeArticles({ lang }: { lang: "ar" | "en" }) {
  const ar = lang === "ar";
  const picks = homeArticlePicks;
  if (!picks.length) return null;
  return (
    <section
      className="container-site section-rhythm"
      aria-label={ar ? "مقالات من ملف القضية" : "Articles from the case file"}
    >
      <div className="mb-3 flex flex-wrap items-end justify-between gap-2.5">
        <div>
          <p className="eyebrow">{ar ? "من ملف القضية" : "From the case file"}</p>
          <AnimatedHeading
            className="type-title mt-2"
            text={ar ? "اقرأ قبل ما تقرر" : "Read before you decide"}
          />
        </div>
        <Link
          to="/$lang/insights"
          params={{ lang }}
          className="inline-flex min-h-11 items-center rounded-full border border-border px-4 text-sm font-bold text-primary transition-colors hover:border-primary/60"
        >
          {ar ? "كل المقالات" : "All articles"}
        </Link>
      </div>
      <div className="flex snap-x snap-mandatory overflow-x-auto scroll-px-4 pb-2 md:grid md:grid-cols-3 md:overflow-visible md:pb-0 gap-4">
        {picks.map((seed) => (
          <Link
            key={seed.slug}
            to="/$lang/insights/$slug"
            params={{ lang, slug: seed.slug }}
            className="group flex min-w-[82%] snap-start flex-col overflow-hidden card-surface transition-colors hover:border-primary/50 sm:min-w-[55%] md:min-w-0"
          >
            <img
              src={localThumb(seed.brandCover)}
              srcSet={localSrcSet(seed.brandCover)}
              sizes="(max-width: 768px) 82vw, 33vw"
              alt={ar ? `غلاف مقال: ${seed.title_ar}` : `Article cover: ${seed.title_en}`}
              width={960}
              height={540}
              loading="lazy"
              decoding="async"
              fetchPriority="low"
              className="aspect-[16/9] w-full bg-black object-contain"
            />
            <span className="flex flex-1 flex-col p-3.5 sm:p-4">
              <span className="font-display text-base font-bold leading-snug">
                {ar ? seed.title_ar : seed.title_en}
              </span>
              <span className="mt-2 line-clamp-2 text-sm leading-6 text-muted-foreground">
                {ar ? seed.excerpt_ar : seed.excerpt_en}
              </span>
              <span className="mt-3 text-sm font-bold text-primary">
                {ar ? "اقرأ المقال" : "Read the article"}
              </span>
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
