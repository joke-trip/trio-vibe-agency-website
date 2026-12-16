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
import { MafiaIcon, MafiaSeal, type MafiaIconName } from "@/components/ui/mafia-icons";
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

// Home order — a three-act film, not a catalogue (2026-12-16, Italian
// mafia luxury: overcoats, cigars, opulence; no folder, no case file,
// no family table). Prologue: cinematic hero, ember ticker, manifesto
// with the three codes, brand logos. Act I · The proof: 01 results
// (owner counters unchanged), testimonials, 02 case studies, 03
// sectors. Act II · The offer: 04 situations, 05 services, content-plan
// download as the low-commitment exit, then 06 pricing where a deciding
// visitor looks for it. Act III · The agreement: 07 process, 08 about,
// articles, 09 engagement + questions, 10 final CTA. Numbering 01-10
// stays sequential: several numbers are fixed inside their own
// components, so only unnumbered insets (logos, testimonials, download,
// articles) move. Every section renders directly in the DOM from first
// paint (SSR); entrance motion is transform/opacity only with a
// visible-by-default fallback.
export function HomePage({ content }: { content: HomeContent }) {
  const { lang } = content;
  const section = (key: string) => content.sections.find((item) => item.key === key);
  const hero = section("hero");
  // Sequential home numbering regardless of inner-page numbering in DB.
  const strip = (v: string) => v.replace(/^[\d٠-٩]+\s*[—–-]\s*/, "");
  const numbered = (key: string, n: string) => { const s = section(key); return s ? { ...s, eyebrow_en: `${n} — ${strip(s.eyebrow_en)}`, eyebrow_ar: `${n} — ${strip(s.eyebrow_ar)}` } : s; };
  const unnumbered = (key: string) => { const s = section(key); return s ? { ...s, eyebrow_en: strip(s.eyebrow_en), eyebrow_ar: strip(s.eyebrow_ar) } : s; };
  const ar = lang === "ar";
  return <main className="home-page">
    {hero ? <Hero section={hero} media={hero.media_id ? content.media[hero.media_id] : undefined} lang={lang} contact={content.contact} /> : null}
    <EmberTicker lang={lang} />
    <Manifesto lang={lang} />
    <Partners lang={lang} />
    <MafiaChapter icon="laurel" label={ar ? "الفصل الأول · الدليل" : "Act I · The proof"} />
    {/* One proof cluster: results, testimonials, cases and sectors share
        one frame and tighter inner spacing so the evidence reads once,
        in sequence, instead of repeating itself. */}
    <section aria-label={ar ? "الدليل: النتائج وآراء العملاء ودراسات الحالة والقطاعات" : "Proof: results, testimonials, cases and sectors"} className="proof-cluster border-y border-border/60 bg-card/20 [&_section]:py-4 sm:[&_section]:py-5">
      {section("proof") ? <Proof compact section={section("proof")!} cases={content.cases} media={content.media} lang={lang} /> : null}
      <Testimonials lang={lang} />
      <CaseStudies lang={lang} eyebrow={ar ? "02 — دراسات الحالة" : "02 — Case studies"} />
      <Sectors sectors={content.sectors} counts={content.sectorCounts} covers={content.sectorCovers} lang={lang} eyebrow={ar ? "03 — القطاعات" : "03 — Sectors"} />
    </section>
    <MafiaChapter icon="chess-queen" label={ar ? "الفصل الثاني · العرض" : "Act II · The offer"} />
    <HomeSituations lang={lang} />
    <ServiceSlider lang={lang} />
    {section("downloads") ? <section className="container-site py-6 sm:py-8"><Downloads compact section={unnumbered("downloads")!} documents={content.documents} urls={content.documentUrls} lang={lang} /></section> : null}
    <PricingSection teaser lang={lang} plans={defaultPlans.map((plan) => plan.slug === "growth" ? { ...plan, most_chosen: true } : plan)} whatsapp={content.contact.whatsapp} />
    <MafiaChapter icon="agreement" label={ar ? "الفصل الثالث · الاتفاق" : "Act III · The agreement"} />
    {section("process") ? <Process section={numbered("process","07")!} steps={content.steps} lang={lang} /> : null}
    <AboutTeaser lang={lang} />
    <HomeArticles lang={lang} />
    <HomeGuidance lang={lang} />
    <section id="start" className="cine-finale">
      <div aria-hidden className="cine-finale-backdrop">
        <span className="cine-arch cine-arch-finale"><span className="cine-arch-inner" /></span>
        <span className="cine-monogram cine-monogram-finale" dir="ltr">TV</span>
      </div>
      <div className="container-site cine-finale-inner">
        <Reveal>
          <p className="cine-eyebrow cine-eyebrow-center">
            <MafiaSeal name="rose" size={19} />
            <span>{ar ? "10 — لنبدأ" : "10 — Let's build"}</span>
          </p>
          <h2 className="cine-finale-h2">
            {ar ? <>قول لنا إيه اللي محتاج يتغير، <span className="cine-h1-accent">ونرد خلال يوم عمل واحد.</span></> : <>Tell us what needs to change — <span className="cine-h1-accent">we reply within one business day.</span></>}
          </h2>
          <p className="cine-finale-sub">
            {ar ? "من غير أي التزام قبل نطاق مكتوب." : "No commitment before a written scope."}
          </p>
          <div className="cine-finale-ctas">
            <Cta href={`/${lang}/contact`} className="cine-cta">{ar ? "ابدأ مشروعك" : "Start a project"}</Cta>
            <Cta href={`/${lang}/work`} secondary className="cine-cta">{ar ? "شوف أعمالنا" : "View our work"}</Cta>
          </div>
        </Reveal>
      </div>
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
          <p className="eyebrow">{ar ? "مقالات" : "Articles"}</p>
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

// Ember ticker: a tilted orange band rolling the three codes like a
// cinema marquee. Decorative (aria-hidden, the codes are named in the
// hero and manifesto), transform-only, static under reduced motion.
function EmberTicker({ lang }: { lang: "ar" | "en" }) {
  const ar = lang === "ar";
  const words = ar
    ? ["هوية", "محتوى", "نمو", "حضور ما يتنسيش"]
    : ["Identity", "Content", "Growth", "Unforgettable presence"];
  const row = [...words, ...words, ...words];
  return (
    <div aria-hidden className="cine-ticker">
      <div className="cine-ticker-track">
        {[0, 1].map((half) => (
          <span key={half} className="cine-ticker-half">
            {row.map((word, i) => (
              <span key={`${half}-${i}`} className="cine-ticker-item">
                {word}
                <i className="cine-ticker-diamond" />
              </span>
            ))}
          </span>
        ))}
      </div>
    </div>
  );
}

// Manifesto: the house creed at poster scale, then the three codes as
// full-width roman-numeral rows — overcoat tailoring for identity, the
// slow cigar for content, the chess queen for growth. No counters here
// (they live once, in 01 Results), no sheets, no folder.
function Manifesto({ lang }: { lang: "ar" | "en" }) {
  const ar = lang === "ar";
  const codes: { numeral: string; icon: MafiaIconName; title: string; body: string; note: string }[] = ar
    ? [
        { numeral: "I", icon: "overcoat", title: "هوية تتلبس", body: "لوجو وألوان وخطوط وصوت، متفصّلين على مقاس البراند زي البالطو الإيطالي: ما فيش حتة زيادة، وما فيش حتة ناقصة.", note: "الانطباع الأول ما بيتصلّحش" },
        { numeral: "II", icon: "cigar", title: "محتوى يولّع بهدوء", body: "تقويم وريلز وكوبي وتصميمات، كل قطعة ليها هدف مكتوب. مش دخان كتير وخلاص — أثر يفضل في المكان بعد ما تمشي.", note: "يتشاف ويتفتكر" },
        { numeral: "III", icon: "chess-queen", title: "نمو يتحرك برقم", body: "إعلانات وشراء ميديا وحملات تتحرك زي قطع الشطرنج: كل حركة محسوبة، وميزانيتك تحت عينك من أول يوم.", note: "كل حركة برقم" },
      ]
    : [
        { numeral: "I", icon: "overcoat", title: "Identity, tailored", body: "Logo, palette, type and voice cut to the brand's exact measure, like an Italian overcoat: nothing extra, nothing missing.", note: "First impressions don't get a second fitting" },
        { numeral: "II", icon: "cigar", title: "Content, lit slow", body: "Calendar, reels, copy and design — every piece with a written job. Not smoke for its own sake: a presence that lingers after you leave the room.", note: "Seen, and remembered" },
        { numeral: "III", icon: "chess-queen", title: "Growth, moved by numbers", body: "Ads and media buying moved like chess pieces: every move calculated, your budget under your eye from day one.", note: "Every move carries a number" },
      ];
  return (
    <section className="cine-manifesto" aria-label={ar ? "مانيفستو الدار" : "The house manifesto"}>
      <div aria-hidden className="cine-manifesto-backdrop">
        <span className="cine-colonnade" />
        <span className="cine-glow cine-glow-manifesto" />
      </div>
      <div className="container-site cine-manifesto-inner">
        <Reveal>
          <p className="cine-eyebrow">
            <MafiaSeal name="fedora" size={19} />
            <span>{ar ? "مانيفستو الدار" : "The house manifesto"}</span>
            <span aria-hidden className="cine-eyebrow-rule" />
          </p>
          <h2 className="cine-manifesto-h2">
            {ar ? (
              <>البراندات العادية بتتنسي. <span className="cine-h1-accent">إحنا بنبني اللي ما يتنسيش.</span></>
            ) : (
              <>Ordinary brands get forgotten. <span className="cine-h1-accent">We build the ones nobody forgets.</span></>
            )}
          </h2>
          <p className="cine-manifesto-lead">
            {ar
              ? "مش بنبيع بوستات ولا شعارات. بنبني حضور كامل: هوية ليها هيبة، محتوى ليه أثر، ونمو ليه رقم. ثلاث أكواد، ودار واحدة مسؤولة عنهم."
              : "We don't sell posts or logos. We build a complete presence: identity with authority, content with an aftertaste, growth with a number. Three codes, one house accountable for all of them."}
          </p>
        </Reveal>
        <div className="cine-don-gallery" aria-hidden>
          {[1,2,3,4,5,6].map((n) => (
            <img key={n} src={`/mafia/don-${n}-480.svg`} srcSet={`/mafia/don-${n}-480.svg 480w, /mafia/don-${n}-800.svg 800w`} sizes="(max-width: 640px) 33vw, 16vw" alt="" width={1284} height={856} loading="lazy" decoding="async" fetchPriority="low" />
          ))}
        </div>
        <ol className="cine-code-rows">
          {codes.map((code, i) => (
            <li key={code.numeral}>
              <Reveal className="cine-code-row" >
                <span className="cine-code-row-numeral" dir="ltr" aria-hidden>{code.numeral}</span>
                <span className="cine-code-row-icon"><MafiaIcon name={code.icon} size={34} /></span>
                <span className="cine-code-row-text">
                  <strong>{code.title}</strong>
                  <span>{code.body}</span>
                </span>
                <span className="cine-code-row-note">{code.note}</span>
                <span aria-hidden className="cine-code-row-index" dir="ltr">{`0${i + 1} / 03`}</span>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
