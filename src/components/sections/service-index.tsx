import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import type { Lang } from "@/lib/content.types";
import type { Tables } from "@/integrations/supabase/types";
import { contactHref } from "@/lib/contact-prefill";
import { Cta } from "@/components/ui/cta";
import { TrioCube } from "@/components/sections/trio-cube";


// Full services taxonomy transferred from the owner's previous site:
// 4 groups, 37 sub-services (24 primary + 13 nested), Events & parties
// excluded, plus Trio Vibe's own social-media-design and
// creative-strategy kept as differentiators. Every item is a real link
// to its own service page — no dead tags, no contact-door substitutes.
type Item = { slug: string; en: string; ar: string; nested?: boolean };
const GROUPS: { key: string; code: string; detail: string; name_en: string; name_ar: string; intro_en: string; intro_ar: string; image: string; items: Item[] }[] = [
  { key: "strategy", code: "strategy", detail: "strategy", name_en: "Marketing & Strategy", name_ar: "التسويق والاستراتيجية", image: "/brand/detective-magnifier.svg",
    intro_en: "Research, audits, positioning, pricing and launch decisions made before serious spend begins.",
    intro_ar: "بحث وتدقيق وتموضع وتسعير وقرارات إطلاق تُحسم قبل الإنفاق الكبير.",
    items: [
      { slug: "market-research", en: "Market & Competitor Research", ar: "أبحاث السوق والمنافسين" },
      { slug: "customer-research", en: "Customer Research & Segmentation", ar: "أبحاث العملاء والشرائح" },
      { slug: "marketing-audits", en: "Marketing, Brand & CX Audits", ar: "مراجعة التسويق والعلامة وتجربة العميل" },
      { slug: "marketing-strategy", en: "Marketing Strategy & Planning", ar: "الاستراتيجية والخطط التسويقية" },
      { slug: "pricing-strategy", en: "Pricing Strategy", ar: "استراتيجية التسعير", nested: true },
      { slug: "launch-market-entry", en: "Launch & Market Entry Strategy", ar: "استراتيجية الإطلاق ودخول الأسواق" },
      { slug: "outsourced-marketing-team", en: "Outsourced Marketing Team", ar: "فريق تسويق خارجي" },
    ] },
  { key: "brand", code: "brand", detail: "brand", name_en: "Branding & Design", name_ar: "العلامة والتصميم", image: "/brand/detective-lapel.svg",
    intro_en: "From the idea behind the brand to identity, packaging, profiles and print files ready to use.",
    intro_ar: "من فكرة العلامة إلى الهوية والعبوات والبروفايل وملفات الطباعة الجاهزة.",
    items: [
      { slug: "branding-strategy", en: "Brand Strategy & Positioning", ar: "استراتيجية العلامة والتموضع" },
      { slug: "naming-verbal-identity", en: "Naming & Verbal Identity", ar: "التسمية والهوية اللفظية" },
      { slug: "brand-identity", en: "Visual Identity Design", ar: "تصميم الهوية البصرية" },
      { slug: "logo-design", en: "Logo Design", ar: "تصميم اللوجو", nested: true },
      { slug: "interior-space-design", en: "Interior & Brand Space Design", ar: "تصميم المساحات وحضور العلامة في المكان" },
      { slug: "packaging-design", en: "Packaging Design", ar: "تصميم العبوات والتغليف" },
      { slug: "company-profiles-presentations", en: "Company Profiles & Presentations", ar: "بروفايلات الشركات والعروض التقديمية" },
      { slug: "pitch-deck-design", en: "Pitch Deck Design", ar: "تصميم عروض المستثمرين", nested: true },
      { slug: "print-design-production", en: "Print Design & Production", ar: "تصميم وتنفيذ المطبوعات" },
    ] },
  { key: "content", code: "content", detail: "content", name_en: "Content & Digital Marketing", name_ar: "المحتوى والتسويق الرقمي", image: "/brand/detective-notes.svg",
    intro_en: "Content, social, paid media, SEO, retention and analytics connected to one measurable goal.",
    intro_ar: "محتوى وسوشيال ميديا وإعلانات وSEO واحتفاظ وقياس، مربوطة بهدف واحد قابل للقياس.",
    items: [
      { slug: "content-creation", en: "Content & Creative", ar: "المحتوى والأفكار الإبداعية" },
      { slug: "social-media-design", en: "Social Media Design", ar: "تصميم السوشيال ميديا" },
      { slug: "creative-strategy", en: "Creative Strategy", ar: "استراتيجية المحتوى الإعلاني" },
      { slug: "photo-video-production", en: "Photography & Video Production", ar: "التصوير وإنتاج الفيديو" },
      { slug: "motion-graphics", en: "Motion Graphics", ar: "الموشن جرافيك", nested: true },
      { slug: "ugc-content-production", en: "UGC Content Production", ar: "إنتاج محتوى UGC", nested: true },
      { slug: "video-editing", en: "Video Editing", ar: "مونتاج الفيديو", nested: true },
      { slug: "reels-short-form", en: "Reels / Short-form", ar: "ريلز وفيديو قصير", nested: true },
      { slug: "social-media-management", en: "Social Media Management", ar: "إدارة السوشيال ميديا" },
      { slug: "paid-advertising", en: "Advertising Campaigns", ar: "الحملات الإعلانية" },
      { slug: "media-buying", en: "Media Buying", ar: "شراء الميديا" },
      { slug: "google-ads", en: "Google Ads Management", ar: "إدارة إعلانات Google", nested: true },
      { slug: "social-media-ads", en: "Social Media Advertising", ar: "إعلانات السوشيال ميديا", nested: true },
      { slug: "tv-radio-outdoor-advertising", en: "TV, Radio & Outdoor Advertising", ar: "إعلانات التلفزيون والراديو والخارجية", nested: true },
      { slug: "seo", en: "SEO", ar: "السيو (تحسين محركات البحث)" },
      { slug: "local-seo", en: "Local SEO", ar: "السيو المحلي", nested: true },
      { slug: "technical-seo", en: "Technical SEO", ar: "السيو التقني", nested: true },
      { slug: "customer-communications", en: "Customer Communications, Automation & Retention", ar: "تواصل العملاء والأتمتة والاحتفاظ" },
      { slug: "email-marketing", en: "Email Marketing", ar: "التسويق بالبريد الإلكتروني", nested: true },
      { slug: "whatsapp-marketing", en: "WhatsApp Marketing", ar: "التسويق عبر واتساب", nested: true },
      { slug: "analytics-conversion", en: "Marketing Analytics & Conversion Optimisation", ar: "التحليلات وتحسين التحويل" },
    ] },
  { key: "web", code: "web", detail: "websites-apps", name_en: "Websites & Apps", name_ar: "المواقع والتطبيقات", image: "/brand/detective-mobile.svg",
    intro_en: "Websites, landing pages, online stores and apps built around the visitor's next step, then maintained.",
    intro_ar: "مواقع وصفحات هبوط ومتاجر وتطبيقات مبنية حول خطوة الزائر التالية، مع متابعة وصيانة.",
    items: [
      { slug: "website-design-development", en: "Website Design & Development", ar: "تصميم وتطوير المواقع" },
      { slug: "landing-pages", en: "Landing Page Design", ar: "تصميم صفحات الهبوط", nested: true },
      { slug: "ecommerce", en: "E-commerce Development", ar: "تطوير المتاجر الإلكترونية" },
      { slug: "mobile-apps", en: "Mobile App Development", ar: "تطوير تطبيقات الهاتف" },
      { slug: "website-maintenance-hosting", en: "Website Maintenance & Hosting", ar: "صيانة واستضافة المواقع" },
    ] },
];

// Interactive service index: preview follows hover, focus and touch alike
// (never hover-only), deliverables are the real numbered capabilities, and
// each CTA pre-fills the contact form with that service.
export function ServiceIndex({ capabilities, services, lang }: { capabilities: Tables<"capabilities">[]; services: Tables<"services">[]; lang: Lang }) {
  const ar = lang === "ar";
  const reduced = useReducedMotion();
  const [active, setActive] = useState(0);
  const [goal, setGoal] = useState("");
  const [goalError, setGoalError] = useState(false);
  const group = GROUPS[active]!;
  const items = group.items;
  void capabilities;
  const intro = ar ? group.intro_ar : group.intro_en;
  void services;
  const summary = ar ? `أبدأ بخدمة: ${group.name_ar}` : `Starting with: ${group.name_en}`;
  return (
    <>
    <div className="grid gap-4 lg:grid-cols-[0.9fr_1.1fr] lg:gap-8">
      <div role="tablist" aria-label={ar ? "فهرس الخدمات" : "Service index"} className="grid grid-cols-2 gap-2 lg:grid-cols-1 lg:gap-3">
        {GROUPS.map((item, index) => (
          <button
            key={item.key}
            type="button"
            role="tab"
            aria-selected={active === index}
            onClick={() => setActive(index)}
            onMouseEnter={() => setActive(index)}
            onFocus={() => setActive(index)}
            className={`min-h-14 rounded-2xl border px-3 py-3 text-start transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:px-5 lg:min-h-20 ${active === index ? "border-primary bg-primary/10" : "border-border bg-card hover:border-primary/60"}`}
          >
            <span className="bidi-num block text-xs font-semibold text-primary">0{index + 1}</span>
            <span className="mt-1 block font-display text-lg font-bold sm:text-2xl lg:text-3xl">{ar ? item.name_ar : item.name_en}</span>
          </button>
        ))}
      </div>
      <div role="tabpanel" className="spotlight relative overflow-hidden rounded-3xl border border-border bg-card p-5 sm:p-8">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={group.key}
            initial={reduced ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            {...(reduced ? {} : { exit: { opacity: 0, y: -6 } })}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="flex flex-col items-start justify-between gap-4 sm:flex-row">
              <div>
                <h3 className="font-display text-3xl font-bold sm:text-4xl">{ar ? group.name_ar : group.name_en}</h3>
                {intro ? <p className="mt-3 max-w-xl text-base leading-8 text-muted-foreground">{intro}</p> : null}
              </div>
              <div className="flex shrink-0 items-end gap-2"><img src={group.image} alt="" aria-hidden width={300} height={760} loading="lazy" decoding="async" className="hidden h-44 w-auto object-contain drop-shadow-[0_18px_30px_rgba(0,0,0,0.6)] sm:block lg:h-56" /><TrioCube active={Math.min(active, 2)} lang={lang} onSelect={(i) => setActive(i)} /></div>
            </div>
            <p className="mt-6 text-xs font-semibold uppercase ltr:tracking-[0.14em] text-primary">{ar ? "كل خدمات هذا الملف" : "All services in this file"}</p>
            <ol className="mt-3 grid gap-2 sm:grid-cols-2">
              {items.map((item, index) => (
                <li key={item.slug} className={item.nested ? "sm:ps-5" : ""}>
                  <a href={`/${lang}/services/${item.slug}`} className={`group flex min-h-12 items-center gap-3 rounded-xl border px-3 py-2 transition-colors hover:border-primary focus-visible:outline-2 focus-visible:outline-primary ${item.nested ? "border-border/60 bg-background/40" : "border-border"}`}>
                    <span className="bidi-num grid size-7 shrink-0 place-items-center rounded-full bg-primary/15 text-xs font-bold text-primary">{index + 1}</span>
                    <span className={`flex-1 leading-6 ${item.nested ? "text-[13px] text-muted-foreground" : "text-sm font-medium"}`}>{ar ? item.ar : item.en}</span>
                    <ArrowUpRight className="size-4 shrink-0 text-primary opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100 rtl:-scale-x-100" />
                  </a>
                </li>
              ))}
            </ol>
            <div className="mt-7 flex flex-wrap gap-3">
              <Cta href={contactHref(lang, { service: group.code, summary })}>{ar ? `ابدأ بـ${group.name_ar}` : `Start with ${group.name_en}`}</Cta>
              {group.detail ? <Cta href={`/${lang}/services/${group.detail}`} secondary>{ar ? "تفاصيل الخدمة" : "Service details"}</Cta> : <Cta href={contactHref(lang, { service: group.code, summary })} secondary>{ar ? "اطلب نطاقًا مكتوبًا" : "Request a written scope"}</Cta>}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
    {/* Goal-first brief: a real field on the home page; the typed goal
        travels into the contact form summary, not an empty label. */}
    <form
      className="mt-4 rounded-2xl border border-primary/30 bg-card px-5 py-4"
      onSubmit={(e) => {
        e.preventDefault();
        const text = goal.trim();
        if (!text) { setGoalError(true); document.getElementById("goal-brief-input")?.focus(); return; }
        window.location.href = contactHref(lang, { summary: ar ? `هدفي: ${text}` : `My goal: ${text}` });
      }}
    >
      <label htmlFor="goal-brief-input" className="block max-w-xl text-base font-semibold leading-7">
        {ar ? "عندك هدف نمو، لكن خطة القنوات غير واضحة؟ اكتب هدفك، ونقترح أول خطوة قبل أي التزام كامل." : "Have a growth target but no channel plan? Write your goal, and we will recommend the first move before any full commitment."}
      </label>
      <div className="mt-3 flex flex-col gap-3 sm:flex-row">
        <input
          id="goal-brief-input"
          name="goal"
          type="text"
          value={goal}
          maxLength={300}
          autoComplete="off"
          aria-invalid={goalError || undefined}
          aria-describedby={goalError ? "goal-brief-error" : undefined}
          onChange={(e) => { setGoal(e.target.value); setGoalError(false); }}
          placeholder={ar ? "مثال: أزود حجوزات العيادة من واتساب في السعودية" : "Example: More clinic bookings from WhatsApp in Saudi Arabia"}
          className="min-h-12 flex-1 rounded-xl border border-border bg-background px-4 py-3 text-base outline-none transition-colors placeholder:text-muted-foreground focus:border-primary focus-visible:ring-2 focus-visible:ring-primary"
        />
        <button type="submit" className="inline-flex min-h-12 items-center justify-center rounded-full px-6 py-3 font-semibold btn-primary">
          {ar ? "ابدأ من الهدف" : "Start from the goal"}
        </button>
      </div>
      {goalError ? <p id="goal-brief-error" role="alert" className="mt-2 text-sm font-medium text-destructive">{ar ? "اكتب هدفك أولًا، ولو في سطر واحد." : "Write your goal first, even in one line."}</p> : null}
    </form>
    </>
  );
}
