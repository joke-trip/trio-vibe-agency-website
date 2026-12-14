import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import {
  ArrowUpRight, Building2, CalendarRange, Camera, ChartColumnIncreasing,
  CircleDollarSign, Clapperboard, ClipboardCheck, Compass, FileText, Film,
  LayoutGrid, Lightbulb, Mail, MapPin, Megaphone, MessageCircle,
  MessagesSquare, MonitorSmartphone, MousePointerClick, Package, Palette,
  PenTool, Presentation, Printer, Radio, Rocket, Scissors, Search,
  SearchCheck, ServerCog, Settings, Share2, ShoppingCart, Smartphone,
  Sparkles, Tag, Target, Type, Users, UsersRound, type LucideIcon,
} from "lucide-react";
import type { Lang } from "@/lib/content.types";
import type { Tables } from "@/integrations/supabase/types";
import { contactHref } from "@/lib/contact-prefill";
import { ogServiceBySlug } from "@/lib/og-services";
import { Cta } from "@/components/ui/cta";

// Full services taxonomy transferred from the owner's previous site
// (ogagencye.com: five areas incl. Events & Exhibitions; events/parties
// excluded here, leaving four groups in the old site's order), plus Trio
// Vibe's own social-media-design and creative-strategy kept as
// differentiators. All four groups render open, in sequence — no tabs
// hiding services, no hover-only reveal, no 3-face cube standing in for
// a fourth group. Every item is a real link to its own service page with
// a Lucide icon and a short description in both languages.
type Item = { slug: string; en: string; ar: string; nested?: boolean };
const GROUPS: { key: string; code: string; detail: string; name_en: string; name_ar: string; intro_en: string; intro_ar: string; image: string; items: Item[] }[] = [
  { key: "strategy", code: "strategy", detail: "strategy", name_en: "Marketing & Strategy", name_ar: "التسويق والاستراتيجية", image: "/brand/detective-magnifier.svg",
    intro_en: "Research, audits, positioning, pricing and launch decisions made before serious spend begins.",
    intro_ar: "بحث ومراجعة وتحديد مكانك في السوق والتسعير وقرارات الإطلاق، قبل ما تصرف مبلغ كبير.",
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
    intro_ar: "من فكرة البراند للهوية والتغليف والبروفايل وملفات الطباعة الجاهزة للاستخدام.",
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
    intro_ar: "محتوى وسوشيال ميديا وإعلانات وسيو ومتابعة للعملاء وقياس، كلها مربوطة بهدف واحد نقدر نقيسه.",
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
    intro_ar: "مواقع وصفحات هبوط ومتاجر وتطبيقات مبنية على خطوة الزائر اللي بعدها، مع متابعة وصيانة.",
    items: [
      { slug: "website-design-development", en: "Website Design & Development", ar: "تصميم وتطوير المواقع" },
      { slug: "landing-pages", en: "Landing Page Design", ar: "تصميم صفحات الهبوط", nested: true },
      { slug: "ecommerce", en: "E-commerce Development", ar: "تطوير المتاجر الإلكترونية" },
      { slug: "mobile-apps", en: "Mobile App Development", ar: "تطوير تطبيقات الهاتف" },
      { slug: "website-maintenance-hosting", en: "Website Maintenance & Hosting", ar: "صيانة واستضافة المواقع" },
    ] },
];

// One semantically matched Lucide icon per service (decorative beside
// visible text, so aria-hidden at render).
const ICONS: Record<string, LucideIcon> = {
  "market-research": Search,
  "customer-research": Users,
  "marketing-audits": ClipboardCheck,
  "marketing-strategy": Compass,
  "pricing-strategy": Tag,
  "launch-market-entry": Rocket,
  "outsourced-marketing-team": UsersRound,
  "branding-strategy": Target,
  "naming-verbal-identity": Type,
  "brand-identity": Palette,
  "logo-design": PenTool,
  "interior-space-design": Building2,
  "packaging-design": Package,
  "company-profiles-presentations": FileText,
  "pitch-deck-design": Presentation,
  "print-design-production": Printer,
  "content-creation": Sparkles,
  "social-media-design": LayoutGrid,
  "creative-strategy": Lightbulb,
  "photo-video-production": Camera,
  "motion-graphics": Clapperboard,
  "ugc-content-production": Smartphone,
  "video-editing": Scissors,
  "reels-short-form": Film,
  "social-media-management": CalendarRange,
  "paid-advertising": Megaphone,
  "media-buying": CircleDollarSign,
  "google-ads": MousePointerClick,
  "social-media-ads": Share2,
  "tv-radio-outdoor-advertising": Radio,
  "seo": SearchCheck,
  "local-seo": MapPin,
  "technical-seo": Settings,
  "customer-communications": MessagesSquare,
  "email-marketing": Mail,
  "whatsapp-marketing": MessageCircle,
  "analytics-conversion": ChartColumnIncreasing,
  "website-design-development": MonitorSmartphone,
  "landing-pages": MousePointerClick,
  "ecommerce": ShoppingCart,
  "mobile-apps": Smartphone,
  "website-maintenance-hosting": ServerCog,
};

// Short descriptions for the services that predate the transferred
// taxonomy; wording mirrors their existing service-page intros in
// fallback-content. Transferred services read theirs from og-services.
const EXTRA_INTROS: Record<string, { en: string; ar: string }> = {
  "marketing-strategy": { en: "One plan: audience, channels, and what to fix first.", ar: "خطة واحدة: الجمهور والقنوات وما يجب إصلاحه أولًا." },
  "branding-strategy": { en: "Audience, positioning and message, decided before design.", ar: "الجمهور والتموضع والرسالة، تُحسم قبل التصميم." },
  "brand-identity": { en: "Type, colour and layout rules for every post, package and sign.", ar: "خطوط وألوان وقواعد تخطيط لكل منشور وعبوة ولافتة." },
  "logo-design": { en: "A clear mark, from storefront sign to small avatar.", ar: "شعار واضح، من لافتة المحل إلى صورة الحساب الصغيرة." },
  "content-creation": { en: "Copy and visuals built around what your audience stops for.", ar: "كتابة وتصميم مبنيان على ما يوقف جمهورك فعلًا." },
  "social-media-design": { en: "A feed designed as one set, not post by post.", ar: "فيد مصمم كمجموعة واحدة، لا منشورًا بعد منشور." },
  "creative-strategy": { en: "Offers and hooks built from your numbers.", ar: "عروض وبدايات إعلان مبنية على أرقامك." },
  "video-editing": { en: "Editing that holds attention past the first seconds.", ar: "مونتاج يحافظ على الانتباه بعد أول ثوانٍ." },
  "reels-short-form": { en: "Short vertical video, written to hold attention.", ar: "فيديو رأسي قصير مكتوب ليحافظ على انتباه المشاهد." },
  "social-media-management": { en: "Planning, publishing and replies, every month.", ar: "تخطيط ونشر وردود، كل شهر." },
  "paid-advertising": { en: "Campaigns measured by orders and conversations.", ar: "حملات تُقاس بالطلبات والمحادثات." },
  "media-buying": { en: "Budgets managed by return across Meta, TikTok, Snapchat and Google.", ar: "ميزانيات تُدار بالعائد عبر Meta وTikTok وSnapchat وGoogle." },
};

function itemIntro(item: Item, ar: boolean): string {
  const transferred = ogServiceBySlug.get(item.slug);
  if (transferred) return ar ? transferred.intro_ar : transferred.intro_en;
  const extra = EXTRA_INTROS[item.slug];
  return extra ? (ar ? extra.ar : extra.en) : "";
}


export function ServiceIndex({ capabilities, services, lang, variant = "full" }: { capabilities: Tables<"capabilities">[]; services: Tables<"services">[]; lang: Lang; variant?: "full" | "compact" }) {
  const ar = lang === "ar";
  const reduced = useReducedMotion();
  const [goal, setGoal] = useState("");
  const [goalError, setGoalError] = useState(false);
  void capabilities;
  void services;

  // Homepage door map: the full 42-service catalogue lives on the services
  // page in old-site sequence. Home shows the four doors only, so the
  // homepage does not become a second services page.
  if (variant === "compact") {
    return (
      <>
        <div className="grid gap-3 sm:grid-cols-2">
          {GROUPS.map((group, groupIndex) => (
            <motion.article
              key={group.key}
              initial={reduced ? false : { opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.55, delay: groupIndex * 0.06, ease: [0.16, 1, 0.3, 1] }}
              className="spotlight relative overflow-hidden rounded-3xl border border-border bg-card p-4 sm:p-6"
            >
              <div className="flex items-start gap-4">
                <div className="min-w-[min(13rem,100%)] flex-1">
                  <p className="bidi-num text-xs font-bold text-primary">0{groupIndex + 1} <span className="text-muted-foreground">/ 04</span></p>
                  <h3 className="mt-2 font-display text-2xl font-bold leading-tight">{ar ? group.name_ar : group.name_en}</h3>
                  <p className="mt-2 text-sm leading-7 text-muted-foreground">{ar ? group.intro_ar : group.intro_en}</p>
                </div>
                <img src={group.image} alt="" aria-hidden width={300} height={760} loading="lazy" decoding="async" className="h-20 w-auto shrink-0 object-contain drop-shadow-[0_18px_30px_rgba(0,0,0,0.6)] sm:h-36" />
              </div>
              <ul className="mt-3 flex flex-wrap gap-2">
                {group.items.filter((item) => !item.nested).slice(0, 4).map((item) => (
                  <li key={item.slug}>
                    <a href={`/${lang}/services/${item.slug}`} className="inline-flex min-h-11 items-center rounded-full border border-border px-3 py-2 text-sm font-medium transition-colors hover:border-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
                      {ar ? item.ar : item.en}
                    </a>
                  </li>
                ))}
              </ul>
              <a href={`/${lang}/services#services-${group.key}`} className="mt-3 inline-flex min-h-11 items-center gap-2 font-semibold text-primary hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
                {ar ? `شوف كل خدمات الملف (${group.items.length})` : `See all ${group.items.length} services in this file`}
                <ArrowUpRight aria-hidden className="size-4 rtl:-scale-x-100" />
              </a>
            </motion.article>
          ))}
        </div>
        <form
          className="mt-3 rounded-2xl border border-primary/30 bg-card px-4 py-4 sm:px-5"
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
            <input id="goal-brief-input" name="goal" type="text" value={goal} maxLength={300} autoComplete="off" aria-invalid={goalError || undefined} aria-describedby={goalError ? "goal-brief-error" : undefined} onChange={(e) => { setGoal(e.target.value); setGoalError(false); }} placeholder={ar ? "مثال: أزود حجوزات العيادة من واتساب في السعودية" : "Example: More clinic bookings from WhatsApp in Saudi Arabia"} className="min-h-12 flex-1 rounded-xl border border-border bg-background px-4 py-3 text-base outline-none transition-colors placeholder:text-muted-foreground focus:border-primary focus-visible:ring-2 focus-visible:ring-primary" />
            <button type="submit" className="inline-flex min-h-12 items-center justify-center rounded-full px-6 py-3 font-semibold btn-primary">{ar ? "ابدأ من الهدف" : "Start from the goal"}</button>
          </div>
          <p id="goal-brief-error" role={goalError ? "alert" : undefined} aria-hidden={!goalError} className="mt-2 min-h-5 text-sm font-medium text-destructive">{goalError ? (ar ? "اكتب هدفك في سطر واحد على الأقل." : "Write your goal first, even in one line.") : "\u00a0"}</p>
        </form>
      </>
    );
  }

  return (
    <>
      {/* Anchor jump-nav: all four groups stay visible below; these links
          only scroll, they never hide or swap content. */}
      <nav aria-label={ar ? "مجموعات الخدمات" : "Service groups"} className="flex flex-wrap gap-2">
        {GROUPS.map((group, index) => (
          <a
            key={group.key}
            href={`#services-${group.key}`}
            className="inline-flex min-h-11 items-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-sm font-semibold transition-colors hover:border-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            <span className="bidi-num text-xs font-bold text-primary">0{index + 1}</span>
            {ar ? group.name_ar : group.name_en}
            <span className="bidi-num rounded-full bg-primary/15 px-2 py-0.5 text-xs font-bold text-primary">{group.items.length}</span>
          </a>
        ))}
      </nav>

      <div className="mt-4 space-y-4 lg:space-y-6">
        {GROUPS.map((group, groupIndex) => {
          const summary = ar ? `أبدأ بخدمة: ${group.name_ar}` : `Starting with: ${group.name_en}`;
          return (
            <motion.section
              key={group.key}
              id={`services-${group.key}`}
              aria-labelledby={`services-${group.key}-title`}
              initial={reduced ? false : { opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.55, delay: groupIndex * 0.06, ease: [0.16, 1, 0.3, 1] }}
              className="spotlight scroll-mt-28 overflow-hidden rounded-3xl border border-border bg-card p-4 sm:p-7"
            >
              <div className="flex flex-col-reverse items-start gap-3 sm:flex-row sm:gap-6">
                <div className="min-w-[min(15rem,100%)] flex-1">
                  <p className="bidi-num text-xs font-bold text-primary">
                    0{groupIndex + 1} <span className="text-muted-foreground">/ 04</span>
                  </p>
                  <h3 id={`services-${group.key}-title`} className="mt-1.5 font-display text-[1.65rem] font-bold leading-tight sm:text-4xl">
                    {ar ? group.name_ar : group.name_en}
                  </h3>
                  <p className="mt-2 max-w-xl text-base leading-7 text-muted-foreground">{ar ? group.intro_ar : group.intro_en}</p>
                  <p className="mt-2 text-sm font-semibold text-primary">
                    {ar ? `${group.items.length} خدمة في هذا الملف` : `${group.items.length} services in this file`}
                  </p>
                </div>
                {/* Detective stays visible on mobile too — smaller and above
                    the text (flex-col-reverse), never squeezing it. */}
                <img
                  src={group.image}
                  alt=""
                  aria-hidden
                  width={300}
                  height={760}
                  loading="lazy"
                  decoding="async"
                  className="h-20 w-auto shrink-0 self-start object-contain drop-shadow-[0_18px_30px_rgba(0,0,0,0.6)] sm:h-44 lg:h-52"
                />
              </div>

              <ol className="mt-4 grid gap-2.5 sm:mt-5 sm:grid-cols-2 sm:gap-3 xl:grid-cols-3">
                {group.items.map((item) => {
                  const Icon = ICONS[item.slug] ?? Sparkles;
                  return (
                    <li key={item.slug} className={item.nested ? "ps-4 sm:ps-5" : ""}>
                      <a
                        href={`/${lang}/services/${item.slug}`}
                        className={`group flex h-full min-h-11 items-start gap-3 rounded-2xl border transition-colors hover:border-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
                          item.nested
                            ? "relative border-dashed border-primary/35 bg-primary/[0.05] p-3.5 ps-4 before:absolute before:inset-y-3 before:start-0 before:w-1 before:rounded-full before:bg-primary/80"
                            : "border-border bg-background/20 p-4"
                        }`}
                      >
                        <span className={`grid shrink-0 place-items-center rounded-xl bg-primary/15 text-primary ${item.nested ? "size-9" : "size-11"}`}>
                          <Icon aria-hidden className={item.nested ? "size-4" : "size-5"} />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className={`flex flex-wrap items-center gap-x-2 gap-y-1 leading-6 ${item.nested ? "text-sm font-semibold" : "text-base font-bold"}`}>
                            {ar ? item.ar : item.en}
                            {item.nested ? (
                              <span className="shrink-0 rounded-full border border-primary/50 bg-primary/15 px-2 py-0.5 text-xs font-bold leading-4 text-primary">
                                {ar ? "خدمة فرعية" : "Sub-service"}
                              </span>
                            ) : null}
                          </span>
                          <span className="mt-1 block text-sm leading-6 text-muted-foreground">{itemIntro(item, ar)}</span>
                        </span>
                        <ArrowUpRight aria-hidden className="mt-1 size-4 shrink-0 text-primary rtl:-scale-x-100" />
                      </a>
                    </li>
                  );
                })}
              </ol>

              <div className="mt-4 flex flex-wrap gap-2.5 sm:mt-5 sm:gap-3">
                <Cta href={contactHref(lang, { service: group.code, summary })}>{ar ? `ابدأ بـ${group.name_ar}` : `Start with ${group.name_en}`}</Cta>
                <Cta href={`/${lang}/services/${group.detail}`} secondary>{ar ? "تفاصيل الخدمة" : "Service details"}</Cta>
              </div>
            </motion.section>
          );
        })}
      </div>

      {/* Goal-first brief: a real field; the typed goal travels into the
          contact form summary, not an empty label. */}
      <form
        className="mt-4 rounded-2xl border border-primary/30 bg-card px-4 py-4 sm:px-5"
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
        <p id="goal-brief-error" role={goalError ? "alert" : undefined} aria-hidden={!goalError} className="mt-2 min-h-5 text-sm font-medium text-destructive">{goalError ? (ar ? "اكتب هدفك في سطر واحد على الأقل." : "Write your goal first, even in one line.") : "\u00a0"}</p>
      </form>
    </>
  );
}
