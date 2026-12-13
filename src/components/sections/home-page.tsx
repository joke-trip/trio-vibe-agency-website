import type { HomeContent } from "@/lib/content.types";
import { Hero } from "./hero";
import { Proof } from "./proof";
import { Work } from "./work";
import { CreativeWall } from "./creative";
import { Capabilities } from "./capabilities";
import { Distribution } from "./distribution";
import { Positioning } from "./positioning";
import { Process } from "./process";
import { Team } from "./team";
import { Ecosystem } from "./ecosystem";
import { InsightsPreview } from "./insights";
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

export function HomePage({ content }: { content: HomeContent }) {
  const { lang } = content;
  const section = (key: string) => content.sections.find((item) => item.key === key);
  const hero = section("hero");
  return <main>
    {hero ? <Hero section={hero} media={hero.media_id ? content.media[hero.media_id] : undefined} lang={lang} contact={content.contact} /> : null}
    {section("proof") ? <Proof section={section("proof")!} stats={content.stats} cases={content.cases} media={content.media} lang={lang} /> : null}
    {section("work") ? <Work section={section("work")!} items={content.portfolio} sectors={content.sectors} counts={content.sectorCounts} media={content.media} lang={lang} /> : null}
    {section("creative") ? <CreativeWall section={section("creative")!} items={content.portfolio} media={content.media} lang={lang} /> : null}
    {section("capabilities") && section("downloads") ? <Capabilities section={section("capabilities")!} downloadSection={section("downloads")!} capabilities={content.capabilities} services={content.services} documents={content.documents} documentUrls={content.documentUrls} lang={lang} /> : null}
    {section("distribution") ? <Distribution section={section("distribution")!} channels={content.channels} lang={lang} /> : null}
    {section("positioning") ? <Positioning section={section("positioning")!} pillars={content.pillars} media={section("positioning")?.media_id ? content.media[section("positioning")!.media_id!] : undefined} lang={lang} /> : null}
    {section("process") ? <Process section={section("process")!} steps={content.steps} lang={lang} /> : null}
    <PricingSection lang={lang} plans={defaultPlans} whatsapp={content.contact.whatsapp} />
    {section("team") ? <Team section={section("team")!} founders={content.founders} media={content.media} lang={lang} /> : null}
    {section("ecosystem") ? <Ecosystem section={section("ecosystem")!} groups={content.toolGroups} tools={content.tools} lang={lang} /> : null}
    {section("insights") ? <InsightsPreview section={section("insights")!} articles={content.articles} categories={content.categories} lang={lang} /> : null}
    {section("contact") ? <Contact section={section("contact")!} contact={content.contact} capabilities={content.capabilities} lang={lang} /> : null}
  </main>;
}
