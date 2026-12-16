import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import type { Lang } from "@/lib/content.types";
import { contactHref } from "@/lib/contact-prefill";
import { ogServiceBySlug } from "@/lib/og-services";
import { RouteLink as Link } from "@/components/ui/internal-link";
import { Cta } from "@/components/ui/cta";

// Services index, simplified: one situation entry, then the four groups
// (Marketing & Strategy, Branding & Design, Content & Digital Marketing,
// Websites & Apps) as quiet sections. All 42 services stay, in the same
// order, as compact rows — name + one benefit line. Sub-services
// (nested) are the same row at a smaller size: no badges, no indent, no
// dashed boxes. Black ground, orange only as the signal (group number,
// row arrow, the single CTA after the groups). No per-card animation;
// the page's one light entrance lives on the hero in the route.
type Item = { slug: string; en: string; ar: string; nested?: boolean };
const GROUPS: { key: string; name_en: string; name_ar: string; intro_en: string; intro_ar: string; items: Item[] }[] = [
  { key: "strategy", name_en: "Marketing & Strategy", name_ar: "التسويق والاستراتيجية",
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
  { key: "brand", name_en: "Branding & Design", name_ar: "العلامة والتصميم",
    intro_en: "From the idea behind the brand to identity, packaging, profiles and print files ready to use.",
    intro_ar: "من فكرة العلامة إلى الهوية والتغليف وملف الشركة وملفات الطباعة الجاهزة للاستخدام.",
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
  { key: "content", name_en: "Content & Digital Marketing", name_ar: "المحتوى والتسويق الرقمي",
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
      { slug: "seo", en: "SEO", ar: "SEO (تحسين محركات البحث)" },
      { slug: "local-seo", en: "Local SEO", ar: "SEO المحلي", nested: true },
      { slug: "technical-seo", en: "Technical SEO", ar: "SEO التقني", nested: true },
      { slug: "customer-communications", en: "Customer Communications, Automation & Retention", ar: "تواصل العملاء والأتمتة والاحتفاظ" },
      { slug: "email-marketing", en: "Email Marketing", ar: "التسويق بالبريد الإلكتروني", nested: true },
      { slug: "whatsapp-marketing", en: "WhatsApp Marketing", ar: "التسويق عبر واتساب", nested: true },
      { slug: "analytics-conversion", en: "Marketing Analytics & Conversion Optimisation", ar: "التحليلات وتحسين التحويل" },
    ] },
  { key: "web", name_en: "Websites & Apps", name_ar: "المواقع والتطبيقات",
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

const arPlural = new Intl.PluralRules("ar");
function serviceWord(count: number, ar: boolean) {
  if (!ar) return count === 1 ? "service" : "services";
  const forms = { one: "خدمة", two: "خدمتان", few: "خدمات", many: "خدمةً", other: "خدمة" };
  return forms[arPlural.select(count) as keyof typeof forms] ?? forms.other;
}

// Short benefit lines for the services that predate the transferred
// taxonomy; transferred services read theirs from og-services.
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

export function ServiceIndex({ lang }: { lang: Lang }) {
  const ar = lang === "ar";
  const [situation, setSituation] = useState("");
  const [situationError, setSituationError] = useState(false);

  return (
    <>
      {/* The one situation entry: the typed situation travels into the
          contact form summary, not an empty label. */}
      <form
        className="mt-10 border-y border-border py-5"
        onSubmit={(e) => {
          e.preventDefault();
          const text = situation.trim();
          if (!text) { setSituationError(true); document.getElementById("situation-input")?.focus(); return; }
          window.location.href = contactHref(lang, { summary: ar ? `موقفي: ${text}` : `My situation: ${text}` });
        }}
      >
        <label htmlFor="situation-input" className="block max-w-2xl font-display text-lg font-bold leading-8">
          {ar ? "عندك موقف ومش عارف تبدأ منين؟ اكتبه في سطر، ونقترح أول خطوة قبل أي التزام." : "Have a situation and do not know where to start? Write it in one line and we will suggest the first step before any commitment."}
        </label>
        <div className="mt-3 flex flex-col gap-3 sm:flex-row">
          <input
            id="situation-input"
            name="situation"
            type="text"
            value={situation}
            maxLength={300}
            autoComplete="off"
            aria-invalid={situationError || undefined}
            aria-describedby={situationError ? "situation-error" : undefined}
            onChange={(e) => { setSituation(e.target.value); setSituationError(false); }}
            placeholder={ar ? "مثال: أصرف على الإعلانات والمبيعات لا تتحرك" : "Example: I spend on ads and sales do not move"}
            className="min-h-12 flex-1 rounded-xl border border-border bg-background px-4 py-3 text-base outline-none transition-colors placeholder:text-muted-foreground focus:border-primary focus-visible:ring-2 focus-visible:ring-primary"
          />
          <button type="submit" className="inline-flex min-h-12 items-center justify-center rounded-full px-6 py-3 font-semibold btn-primary">
            {ar ? "ابدأ من موقفك" : "Start from your situation"}
          </button>
        </div>
        {situationError ? (
          <p id="situation-error" role="alert" className="mt-2 text-sm font-medium text-destructive">
            {ar ? "اكتب موقفك في سطر واحد على الأقل." : "Write your situation first, even in one line."}
          </p>
        ) : null}
      </form>

      <div className="mt-12 space-y-12">
        {GROUPS.map((group, groupIndex) => (
          <section key={group.key} id={`services-${group.key}`} aria-labelledby={`services-${group.key}-title`} className="scroll-mt-28">
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <span aria-hidden className="bidi-num text-sm font-bold text-primary">0{groupIndex + 1}</span>
              <h2 id={`services-${group.key}-title`} className="font-display text-2xl font-bold leading-tight sm:text-3xl">
                {ar ? group.name_ar : group.name_en}
              </h2>
              <span className="text-sm text-muted-foreground">
                {group.items.length} {serviceWord(group.items.length, ar)}
              </span>
            </div>
            <p className="mt-2 max-w-2xl leading-7 text-muted-foreground">{ar ? group.intro_ar : group.intro_en}</p>
            <ol className="mt-4 divide-y divide-border border-y border-border">
              {group.items.map((item) => (
                <li key={item.slug}>
                  <Link
                    to="/$lang/services/$slug"
                    params={{ lang, slug: item.slug }}
                    className="group grid min-h-11 grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-3 py-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:grid-cols-[minmax(0,5fr)_minmax(0,7fr)_auto] sm:gap-x-6"
                  >
                    <span className={item.nested ? "text-sm font-semibold leading-6" : "font-bold leading-6"}>
                      {ar ? item.ar : item.en}
                    </span>
                    <span className={`col-span-2 line-clamp-2 text-muted-foreground sm:col-span-1 sm:line-clamp-1 ${item.nested ? "text-[0.8125rem] leading-5" : "text-sm leading-6"}`}>
                      {itemIntro(item, ar)}
                    </span>
                    <ArrowUpRight aria-hidden className="col-start-2 row-start-1 size-4 shrink-0 self-center text-muted-foreground transition-colors group-hover:text-primary rtl:-scale-x-100 sm:col-start-3" />
                  </Link>
                </li>
              ))}
            </ol>
          </section>
        ))}
      </div>

      <div className="mt-12">
        <Cta href={contactHref(lang, {})}>{ar ? "كلمنا عن مشروعك" : "Talk to us about your project"}</Cta>
      </div>
    </>
  );
}
