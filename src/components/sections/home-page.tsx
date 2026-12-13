import type { HomeContent } from "@/lib/content.types";
import { Hero } from "./hero";
import { Proof } from "./proof";
import { Work } from "./work";
import { Capabilities } from "./capabilities";
import { Process } from "./process";
import { Sectors } from "./sectors";
import { Partners } from "./partners";
import { ServiceSlider } from "./service-slider";
import { Cta } from "@/components/ui/cta";
import { Reveal } from "@/components/ui/reveal";
import { PricingSection, type Plan } from "@/components/pricing/pricing-section";
import { Team } from "./team";
import { BrandCharacter } from "@/components/ui/brand-character";
import { localized } from "@/lib/content.types";
import { formatDate, slugFor } from "@/lib/url";
import { ArrowUpRight } from "lucide-react";

// Default plans: no prices (price_from stays null -> "Request a quote") and no
// invented metrics/popularity. Features mirror the real capability list.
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
    features_ar: ["إدارة السوشيال ميديا", "صناعة المحتوى", "الإعلانات المدفوعة والميديا باينج"],
    price_from: null,
  },
  {
    slug: "partner",
    name_en: "Partner", name_ar: "الشريك",
    promise_en: "Identity, content and performance with one team.", promise_ar: "هوية ومحتوى وأداء بفريق واحد.",
    who_en: "For brands that want one accountable partner.", who_ar: "لعلامات تريد شريكًا واحدًا مسؤولًا.",
    features_en: ["Branding & marketing strategy", "Creative strategy", "Video editing & reels"],
    features_ar: ["استراتيجية العلامة والتسويق", "استراتيجية الكريتيف", "مونتاج الفيديو والريلز"],
    price_from: null,
  },
];

// Home stays short: hero, proof, service case-files, partners, work, sectors, services,
// process, founders, pricing teaser, final CTA. The creative wall and
// insights live on their own pages instead of repeating here.
export function HomePage({ content }: { content: HomeContent }) {
  const { lang } = content;
  const section = (key: string) => content.sections.find((item) => item.key === key);
  const hero = section("hero");
  // Sequential home numbering (01-07) regardless of inner-page numbering in DB.
  const numbered = (key: string, n: string) => { const s = section(key); const strip = (v: string) => v.replace(/^[\d٠-٩]+\s*[—–-]\s*/, ""); return s ? { ...s, eyebrow_en: `${n} — ${strip(s.eyebrow_en)}`, eyebrow_ar: `${n} — ${strip(s.eyebrow_ar)}` } : s; };
  return <main>
    {hero ? <Hero section={hero} media={hero.media_id ? content.media[hero.media_id] : undefined} lang={lang} contact={content.contact} /> : null}
    {section("proof") ? <Proof compact section={section("proof")!} cases={content.cases} media={content.media} lang={lang} /> : null}
    <ServiceSlider lang={lang} />
    <Partners lang={lang} />
    {section("work") ? <Work compact cases={content.cases} caseCovers={content.caseCovers} section={numbered("work","02")!} items={content.portfolio} sectors={content.sectors} counts={content.sectorCounts} media={content.media} lang={lang} /> : null}
    <Sectors sectors={content.sectors} counts={content.sectorCounts} covers={content.sectorCovers} lang={lang} eyebrow={lang === "en" ? "03 — Sectors" : "03 — القطاعات"} />
    {section("capabilities") && section("downloads") ? <Capabilities section={numbered("capabilities","04")!} downloadSection={section("downloads")!} capabilities={content.capabilities} services={content.services} documents={content.documents} documentUrls={content.documentUrls} lang={lang} /> : null}
    {section("process") ? <Process section={numbered("process","05")!} steps={content.steps} lang={lang} /> : null}
    {content.founders.length ? <Team section={{ eyebrow_en: "06 — The Trio", eyebrow_ar: "06 — الثلاثي", headline_en: "Meet the Trio.", headline_ar: "تعرّف على الثلاثي.", sub_en: "Three founders. You deal with us directly.", sub_ar: "ثلاثة مؤسسين، وتتعامل معنا مباشرة." } as never} founders={content.founders} media={content.media} lang={lang} /> : null}
    {content.articles.length ? <section className="container-site py-3 sm:py-10" aria-label={lang === "en" ? "Latest articles" : "أحدث المقالات"}>
      <Reveal className="relative overflow-hidden rounded-3xl border border-border bg-card/60 px-5 py-6 sm:px-8">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div><p className="eyebrow">{lang === "en" ? "08 — Articles" : "08 — المقالات"}</p>
          <h2 className="mt-2 font-display text-2xl font-bold sm:text-3xl">{lang === "en" ? "Free knowledge, no filler." : "معرفة مجانية، من غير حشو."}</h2></div>
          <a href={`/${lang}/insights`} className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-primary">{lang === "en" ? "All articles" : "كل المقالات"}<ArrowUpRight className="size-4 rtl:-scale-x-100" /></a>
        </div>
        <div className="mt-5 grid gap-2 md:grid-cols-3">
          {content.articles.slice(0, 3).map((a) => <a key={a.id} href={`/${lang}/insights/${slugFor(a, lang)}`} className="group rounded-2xl border border-border bg-background/50 p-4 transition-colors hover:border-primary/60">
            <p className="text-xs text-muted-foreground">{a.published_at ? formatDate(a.published_at, lang) : ""}</p>
            <h3 className="mt-2 font-display text-lg font-bold leading-snug group-hover:text-primary">{localized(a, "title", lang)}</h3>
          </a>)}
        </div>
      </Reveal>
    </section> : null}
    <PricingSection teaser lang={lang} plans={defaultPlans.map((p) => p.slug === "growth" ? { ...p, most_chosen: true } : p)} whatsapp={content.contact.whatsapp} />
    <section id="start" className="container-site py-3 sm:py-12 lg:py-16">
      <Reveal className="relative overflow-hidden rounded-3xl border border-primary/30 bg-card px-6 py-6 text-center sm:px-10 sm:py-16">
        <div aria-hidden className="hero-glow" />
        <BrandCharacter src="/brand/bullet-target.svg" className="absolute end-4 top-5 w-32 opacity-90 sm:end-10 sm:w-48" />
        <BrandCharacter src="/brand/detective-pointing.svg" tag={lang === "en" ? "Your move." : "الخطوة عندك."} className="absolute -bottom-2 start-2 hidden w-40 md:block lg:w-48" />
        <p className="eyebrow relative">{lang === "en" ? "08 — Let's build" : "08 — لنبدأ"}</p>
        <h2 className="relative mx-auto mt-4 max-w-3xl font-display text-[clamp(1.9rem,5vw,3rem)] font-bold leading-[1.3] rtl:leading-[1.5]">
          {lang === "en" ? "Tell us where your brand stands. We reply within one business day." : "أخبرنا أين تقف علامتك، ونرد خلال يوم عمل واحد."}
        </h2>
        <p className="relative mx-auto mt-5 max-w-2xl text-base leading-8 text-muted-foreground sm:text-lg">
          {lang === "en" ? "Three short steps. No commitment." : "ثلاث خطوات قصيرة، من غير أي التزام."}
        </p>
        <div className="relative mt-8 flex flex-wrap justify-center gap-3">
          <Cta href={`/${lang}/contact`}>{lang === "en" ? "Start a project" : "ابدأ مشروعك"}</Cta>
          <Cta href={`/${lang}/work`} secondary>{lang === "en" ? "View our work" : "شاهد أعمالنا"}</Cta>
        </div>
      </Reveal>
    </section>
  </main>;
}
