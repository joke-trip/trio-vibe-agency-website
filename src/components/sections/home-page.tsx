import type { HomeContent } from "@/lib/content.types";
import { Hero } from "./hero";
import { Proof } from "./proof";
import { Partners } from "./partners";
import { ServiceSlider } from "./service-slider";
import { BuzzMarquee } from "./buzz-marquee";
import { FeaturedProjects } from "./featured-projects";
import { AnimatedHeading } from "@/components/ui/motion-extras";
import { HomeReveal } from "@/components/ui/home-reveal";
import { AboutTeaser } from "./about/teaser";
import { homeArticlePicks } from "@/lib/home-article-picks";
import { localSrcSet, localThumb } from "@/lib/responsive-image";
import { RouteLink as Link } from "@/components/ui/internal-link";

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
      <BuzzMarquee lang={lang} />
      {/* Buzzing-exact skeleton order: featured projects, who, six
          services, counters, partners, insights. Home ends at articles;
          extra Trio content stays on inner pages, not deleted. */}
      <HomeReveal>
        <FeaturedProjects lang={lang} />
      </HomeReveal>
      <HomeReveal>
        <AboutTeaser lang={lang} />
      </HomeReveal>
      <HomeReveal>
        <ServiceSlider lang={lang} />
      </HomeReveal>
      {section("proof") ? (
        <HomeReveal>
          <Proof
            compact
            section={section("proof")!}
            cases={content.cases}
            media={content.media}
            lang={lang}
          />
          <p className="container-site mt-3 text-xs font-medium text-muted-foreground">
            {lang === "ar"
              ? "استراتيجية · إخراج إبداعي · محتوى · فيديو · سوشيال · إعلانات · مواقع"
              : "Strategy · Creative direction · Content · Video · Social · Advertising · Web"}
          </p>
        </HomeReveal>
      ) : null}
      <HomeReveal>
        <Partners lang={lang} />
      </HomeReveal>
      <HomeReveal>
        <HomeArticles lang={lang} />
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
          <p className="eyebrow">{ar ? "06 — من ملف القضية" : "06 — From the case file"}</p>
          <AnimatedHeading
            className="type-title mt-2"
            text={ar ? "اقرأ قبل ما تقرر" : "Read before you decide"}
          />
        </div>
        <Link
          to="/$lang/insights"
          params={{ lang }}
          className="inline-flex min-h-9 items-center rounded-full border border-border px-3.5 text-xs font-bold text-primary transition-colors hover:border-primary/60"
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
              <span className="font-display text-[15px] font-bold leading-snug">
                {ar ? seed.title_ar : seed.title_en}
              </span>
              <span className="mt-1.5 line-clamp-2 text-[13px] leading-5 text-muted-foreground">
                {ar ? seed.excerpt_ar : seed.excerpt_en}
              </span>
              <span className="mt-2.5 text-xs font-bold text-primary">
                {ar ? "اقرأ المقال" : "Read the article"}
              </span>
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
