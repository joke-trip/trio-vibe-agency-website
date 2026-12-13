import type { HomeContent } from "@/lib/content.types";
import { Hero } from "./hero";
import { Proof } from "./proof";
import { Work } from "./work";
import { Capabilities } from "./capabilities";
import { Process } from "./process";
import { Team } from "./team";
import { Contact } from "./contact";
import { PricingSection, type Plan } from "@/components/pricing/pricing-section";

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

// Home is seven sections only: hero, proof strip, selected work, services,
// how we work, pricing/budget, trio + qualification form. Creative wall,
// distribution, positioning, tools and insights live on their inner pages.
export function HomePage({ content }: { content: HomeContent }) {
  const { lang } = content;
  const section = (key: string) => content.sections.find((item) => item.key === key);
  const hero = section("hero");
  // Sequential home numbering (01-07) regardless of inner-page numbering in DB.
  const numbered = (key: string, n: string) => { const s = section(key); return s ? { ...s, eyebrow_en: s.eyebrow_en.replace(/^\d+\s*—\s*/, `${n} — `), eyebrow_ar: s.eyebrow_ar.replace(/^\d+\s*—\s*/, `${n} — `) } : s; };
  return <main>
    {hero ? <Hero section={hero} media={hero.media_id ? content.media[hero.media_id] : undefined} lang={lang} contact={content.contact} /> : null}
    {section("proof") ? <Proof compact section={section("proof")!} stats={content.stats} cases={content.cases} media={content.media} lang={lang} /> : null}
    {section("work") ? <Work compact cases={content.cases} section={numbered("work","02")!} items={content.portfolio} sectors={content.sectors} counts={content.sectorCounts} media={content.media} lang={lang} /> : null}
    {section("capabilities") && section("downloads") ? <Capabilities section={numbered("capabilities","03")!} downloadSection={section("downloads")!} capabilities={content.capabilities} services={content.services} documents={content.documents} documentUrls={content.documentUrls} lang={lang} /> : null}
    {section("process") ? <Process section={numbered("process","04")!} steps={content.steps} lang={lang} /> : null}
    <PricingSection lang={lang} plans={defaultPlans} whatsapp={content.contact.whatsapp} />
    {section("team") ? <Team section={numbered("team","06")!} founders={content.founders} media={content.media} lang={lang} /> : null}
    {section("contact") ? <Contact section={{ ...section("contact")!, eyebrow_en: "07 — Let's build", eyebrow_ar: "07 — لنبدأ" }} contact={content.contact} capabilities={content.capabilities} lang={lang} /> : null}
  </main>;
}
