import type { HomeContent } from "@/lib/content.types";
import { Hero } from "./hero";
import { Proof } from "./proof";
import { Work } from "./work";
import { Capabilities } from "./capabilities";
import { Process } from "./process";
import { CreativeWall } from "./creative";
import { Sectors } from "./sectors";
import { Partners } from "./partners";
import { Cta } from "@/components/ui/cta";
import { Reveal } from "@/components/ui/reveal";
import { PricingSection, type Plan } from "@/components/pricing/pricing-section";
import { Team } from "./team";
import { InsightsPreview } from "./insights";
import { BrandCharacter } from "@/components/ui/brand-character";

// Default plans: no prices (price_from stays null -> "Request a quote") and no
// invented metrics/popularity. Features mirror the real capability list.
const defaultPlans: Plan[] = [
  {
    slug: "launch",
    name_en: "Launch", name_ar: "الانطلاق",
    promise_en: "For a brand that needs its identity and first content system in place.",
    promise_ar: "لعلامة تحتاج هويتها وأول نظام محتوى لها.",
    who_en: "New brands and relaunches.", who_ar: "علامات جديدة أو إعادة إطلاق.",
    features_en: ["Logo design", "Brand identity", "Social media design"],
    features_ar: ["تصميم الشعارات", "الهوية البصرية", "تصميم السوشيال ميديا"],
    price_from: null,
  },
  {
    slug: "growth",
    name_en: "Growth", name_ar: "النمو",
    promise_en: "Content and paid distribution managed together against tracked return.",
    promise_ar: "محتوى وتوزيع مدفوع يُداران معًا وفق عائد متتبع.",
    who_en: "Brands already selling and ready to scale.", who_ar: "علامات تبيع بالفعل وجاهزة للتوسع.",
    features_en: ["Social media management", "Content creation", "Paid advertising & media buying"],
    features_ar: ["إدارة السوشيال ميديا", "صناعة المحتوى", "الإعلانات المدفوعة والميديا باينج"],
    price_from: null,
  },
  {
    slug: "partner",
    name_en: "Partner", name_ar: "الشريك",
    promise_en: "The full system: strategy, identity, content and performance as one team.",
    promise_ar: "النظام الكامل: استراتيجية وهوية ومحتوى وأداء كفريق واحد.",
    who_en: "Brands that want one accountable growth partner.", who_ar: "علامات تريد شريك نمو واحدًا مسؤولًا.",
    features_en: ["Branding & marketing strategy", "Creative strategy", "Video editing & reels"],
    features_ar: ["استراتيجية العلامة والتسويق", "استراتيجية الكريتيف", "مونتاج الفيديو والريلز"],
    price_from: null,
  },
];

// Home = summaries only: hero, proof, 6 selected works, animated creative
// wall, services + content plan, process, pricing teaser, final CTA.
// Full pricing/calculator -> /pricing; full form -> /contact. No Trio here.
export function HomePage({ content }: { content: HomeContent }) {
  const { lang } = content;
  const section = (key: string) => content.sections.find((item) => item.key === key);
  const hero = section("hero");
  // Sequential home numbering (01-07) regardless of inner-page numbering in DB.
  const numbered = (key: string, n: string) => { const s = section(key); const strip = (v: string) => v.replace(/^[\d٠-٩]+\s*[—–-]\s*/, ""); return s ? { ...s, eyebrow_en: `${n} — ${strip(s.eyebrow_en)}`, eyebrow_ar: `${n} — ${strip(s.eyebrow_ar)}` } : s; };
  return <main>
    {hero ? <Hero section={hero} media={hero.media_id ? content.media[hero.media_id] : undefined} lang={lang} contact={content.contact} /> : null}
    {section("proof") ? <Proof compact section={section("proof")!} stats={content.stats} cases={content.cases} media={content.media} lang={lang} /> : null}
    <Partners lang={lang} />
    {section("work") ? <Work compact cases={content.cases} caseCovers={content.caseCovers} section={numbered("work","02")!} items={content.portfolio} sectors={content.sectors} counts={content.sectorCounts} media={content.media} lang={lang} /> : null}
    <Sectors sectors={content.sectors} counts={content.sectorCounts} covers={content.sectorCovers} lang={lang} eyebrow={lang === "en" ? "03 — Sectors" : "03 — القطاعات"} />
    {section("creative") ? <CreativeWall section={numbered("creative","04")!} items={content.portfolio} media={content.media} lang={lang} wall={content.sectorWall} sectors={content.sectors} /> : null}
    {section("capabilities") && section("downloads") ? <Capabilities section={numbered("capabilities","05")!} downloadSection={section("downloads")!} capabilities={content.capabilities} services={content.services} documents={content.documents} documentUrls={content.documentUrls} lang={lang} /> : null}
    {section("process") ? <Process section={numbered("process","06")!} steps={content.steps} lang={lang} /> : null}
    {content.founders.length ? <Team section={{ eyebrow_en: "07 — The Trio", eyebrow_ar: "07 — الثلاثي", headline_en: "Meet the Trio.", headline_ar: "تعرّف على الثلاثي.", sub_en: "Three founders, one accountable team — identity, content and performance under one roof.", sub_ar: "ثلاثة مؤسسين، فريق واحد مسؤول — الهوية والمحتوى والأداء تحت سقف واحد." } as never} founders={content.founders} media={content.media} lang={lang} /> : null}
    <PricingSection teaser lang={lang} plans={defaultPlans.map((p) => p.slug === "growth" ? { ...p, most_chosen: true } : p)} whatsapp={content.contact.whatsapp} />
    <InsightsPreview section={{ eyebrow_en: "09 — Insights", eyebrow_ar: "09 — الرؤى", headline_en: "Useful reading before you spend.", headline_ar: "قراءة مفيدة قبل أن تنفق.", sub_en: "Practical notes on identity, content and performance.", sub_ar: "ملاحظات عملية عن الهوية والمحتوى والأداء." } as never} articles={content.articles} categories={content.categories} lang={lang} />
    <section id="start" className="container-site py-3 sm:py-12 lg:py-16">
      <Reveal className="relative overflow-hidden rounded-3xl border border-primary/30 bg-card px-6 py-6 text-center sm:px-10 sm:py-16">
        <div aria-hidden className="hero-glow" />
        <BrandCharacter src="/brand-characters/bullet-target.svg" className="absolute end-4 top-5 w-32 opacity-90 sm:end-10 sm:w-48" />
        <BrandCharacter src="/brand-characters/desk-detective.svg" tag={lang === "en" ? "No luck. A plan." : "لا صدفة. خطة."} className="absolute -bottom-2 start-2 hidden w-40 md:block lg:w-48" />
        <p className="eyebrow relative">{lang === "en" ? "10 — Let's build" : "10 — لنبدأ"}</p>
        <h2 className="relative mx-auto mt-4 max-w-3xl font-display text-[clamp(1.9rem,5vw,3rem)] font-bold leading-[1.3] rtl:leading-[1.5]">
          {lang === "en" ? "Your next client is scrolling right now. Be the brand they stop for." : "عميلك التالي يتصفح الآن. كن العلامة التي يتوقف عندها."}
        </h2>
        <p className="relative mx-auto mt-5 max-w-2xl text-base leading-8 text-muted-foreground sm:text-lg">
          {lang === "en" ? "Three short steps, country codes included, and your full message prepared for WhatsApp or email." : "ثلاث خطوات قصيرة، ورسالتك كاملة جاهزة للإرسال عبر واتساب أو البريد الإلكتروني."}
        </p>
        <div className="relative mt-8 flex flex-wrap justify-center gap-3">
          <Cta href={`/${lang}/contact`}>{lang === "en" ? "Start a project" : "ابدأ مشروعك"}</Cta>
          <Cta href={`/${lang}/work`} secondary>{lang === "en" ? "View our work" : "شاهد أعمالنا"}</Cta>
        </div>
      </Reveal>
    </section>
  </main>;
}
