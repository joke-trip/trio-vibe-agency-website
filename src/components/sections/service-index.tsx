import { useState } from "react";
import {
  ArrowUpRight,
  Compass,
  Fingerprint,
  Megaphone,
  MonitorSmartphone,
  type LucideIcon,
} from "lucide-react";
import type { Lang } from "@/lib/content.types";
import { contactHref } from "@/lib/contact-prefill";
import { ogServiceBySlug } from "@/lib/og-services";
import { RouteLink as Link } from "@/components/ui/internal-link";
import { brandSrcSet } from "@/components/ui/brand-image-dims";
import { AnimatedHeading } from "@/components/ui/motion-extras";
import { Reveal } from "@/components/ui/reveal";

// Services index in the old ogagencye spirit: simple, clear rows —
// every group numbered 01-04 with its icon and detective image, every
// service a row with its investigation-prop image, name, one benefit
// line and an orange arrow. Black ground, orange the only accent;
// descriptions sit at foreground/80 so they stay readable on black.
// The situation form lives quietly below the list (secondary button),
// so it never competes with the hero's primary CTA.
type Item = { slug: string; en: string; ar: string; nested?: boolean };
const GROUPS: {
  key: string;
  name_en: string;
  name_ar: string;
  intro_en: string;
  intro_ar: string;
  items: Item[];
}[] = [
  {
    key: "strategy",
    name_en: "Marketing & Strategy",
    name_ar: "التسويق والاستراتيجية",
    intro_en:
      "Research, audits, positioning, pricing and launch decisions made before serious spend begins.",
    intro_ar: "بحث ومراجعة وتحديد مكانك في السوق والتسعير وقرارات الإطلاق، قبل ما تصرف مبلغ كبير.",
    items: [
      { slug: "market-research", en: "Market & Competitor Research", ar: "أبحاث السوق والمنافسين" },
      {
        slug: "customer-research",
        en: "Customer Research & Segmentation",
        ar: "أبحاث العملاء والشرائح",
      },
      {
        slug: "marketing-audits",
        en: "Marketing, Brand & CX Audits",
        ar: "مراجعة التسويق والعلامة وتجربة العميل",
      },
      {
        slug: "marketing-strategy",
        en: "Marketing Strategy & Planning",
        ar: "الاستراتيجية والخطط التسويقية",
      },
      { slug: "pricing-strategy", en: "Pricing Strategy", ar: "استراتيجية التسعير", nested: true },
      {
        slug: "launch-market-entry",
        en: "Launch & Market Entry Strategy",
        ar: "استراتيجية الإطلاق ودخول الأسواق",
      },
      {
        slug: "outsourced-marketing-team",
        en: "Outsourced Marketing Team",
        ar: "فريق تسويق خارجي",
      },
    ],
  },
  {
    key: "brand",
    name_en: "Branding & Design",
    name_ar: "العلامة والتصميم",
    intro_en:
      "From the idea behind the brand to identity, packaging, profiles and print files ready to use.",
    intro_ar: "من فكرة العلامة إلى الهوية والتغليف وملف الشركة وملفات الطباعة الجاهزة للاستخدام.",
    items: [
      {
        slug: "branding-strategy",
        en: "Brand Strategy & Positioning",
        ar: "استراتيجية العلامة والتموضع",
      },
      {
        slug: "naming-verbal-identity",
        en: "Naming & Verbal Identity",
        ar: "التسمية والهوية اللفظية",
      },
      { slug: "brand-identity", en: "Visual Identity Design", ar: "تصميم الهوية البصرية" },
      { slug: "logo-design", en: "Logo Design", ar: "تصميم اللوجو", nested: true },
      {
        slug: "interior-space-design",
        en: "Interior & Brand Space Design",
        ar: "تصميم المساحات وحضور العلامة في المكان",
      },
      { slug: "packaging-design", en: "Packaging Design", ar: "تصميم العبوات والتغليف" },
      {
        slug: "company-profiles-presentations",
        en: "Company Profiles & Presentations",
        ar: "بروفايلات الشركات والعروض التقديمية",
      },
      {
        slug: "pitch-deck-design",
        en: "Pitch Deck Design",
        ar: "تصميم عروض المستثمرين",
        nested: true,
      },
      {
        slug: "print-design-production",
        en: "Print Design & Production",
        ar: "تصميم وتنفيذ المطبوعات",
      },
    ],
  },
  {
    key: "content",
    name_en: "Content & Digital Marketing",
    name_ar: "المحتوى والتسويق الرقمي",
    intro_en:
      "Content, social, paid media, SEO, retention and analytics connected to one measurable goal.",
    intro_ar:
      "محتوى وسوشيال ميديا وإعلانات وسيو ومتابعة للعملاء وقياس، كلها مربوطة بهدف واحد نقدر نقيسه.",
    items: [
      { slug: "content-creation", en: "Content & Creative", ar: "المحتوى والأفكار الإبداعية" },
      { slug: "social-media-design", en: "Social Media Design", ar: "تصميم السوشيال ميديا" },
      { slug: "creative-strategy", en: "Creative Strategy", ar: "استراتيجية المحتوى الإعلاني" },
      {
        slug: "photo-video-production",
        en: "Photography & Video Production",
        ar: "التصوير وإنتاج الفيديو",
      },
      { slug: "motion-graphics", en: "Motion Graphics", ar: "الموشن جرافيك", nested: true },
      {
        slug: "ugc-content-production",
        en: "UGC Content Production",
        ar: "إنتاج محتوى UGC",
        nested: true,
      },
      { slug: "video-editing", en: "Video Editing", ar: "مونتاج الفيديو", nested: true },
      { slug: "reels-short-form", en: "Reels / Short-form", ar: "ريلز وفيديو قصير", nested: true },
      {
        slug: "social-media-management",
        en: "Social Media Management",
        ar: "إدارة السوشيال ميديا",
      },
      { slug: "paid-advertising", en: "Advertising Campaigns", ar: "الحملات الإعلانية" },
      { slug: "media-buying", en: "Media Buying", ar: "شراء الميديا" },
      { slug: "google-ads", en: "Google Ads Management", ar: "إدارة إعلانات Google", nested: true },
      {
        slug: "social-media-ads",
        en: "Social Media Advertising",
        ar: "إعلانات السوشيال ميديا",
        nested: true,
      },
      {
        slug: "tv-radio-outdoor-advertising",
        en: "TV, Radio & Outdoor Advertising",
        ar: "إعلانات التلفزيون والراديو والخارجية",
        nested: true,
      },
      { slug: "seo", en: "SEO", ar: "SEO (تحسين محركات البحث)" },
      { slug: "local-seo", en: "Local SEO", ar: "SEO المحلي", nested: true },
      { slug: "technical-seo", en: "Technical SEO", ar: "SEO التقني", nested: true },
      {
        slug: "customer-communications",
        en: "Customer Communications, Automation & Retention",
        ar: "تواصل العملاء والأتمتة والاحتفاظ",
      },
      {
        slug: "email-marketing",
        en: "Email Marketing",
        ar: "التسويق بالبريد الإلكتروني",
        nested: true,
      },
      {
        slug: "whatsapp-marketing",
        en: "WhatsApp Marketing",
        ar: "التسويق عبر واتساب",
        nested: true,
      },
      {
        slug: "analytics-conversion",
        en: "Marketing Analytics & Conversion Optimisation",
        ar: "التحليلات وتحسين التحويل",
      },
    ],
  },
  {
    key: "web",
    name_en: "Websites & Apps",
    name_ar: "المواقع والتطبيقات",
    intro_en:
      "Websites, landing pages, online stores and apps built around the visitor's next step, then maintained.",
    intro_ar:
      "مواقع وصفحات هبوط ومتاجر وتطبيقات مبنية على خطوة الزائر اللي بعدها، مع متابعة وصيانة.",
    items: [
      {
        slug: "website-design-development",
        en: "Website Design & Development",
        ar: "تصميم وتطوير المواقع",
      },
      { slug: "landing-pages", en: "Landing Page Design", ar: "تصميم صفحات الهبوط", nested: true },
      { slug: "ecommerce", en: "E-commerce Development", ar: "تطوير المتاجر الإلكترونية" },
      { slug: "mobile-apps", en: "Mobile App Development", ar: "تطوير تطبيقات الهاتف" },
      {
        slug: "website-maintenance-hosting",
        en: "Website Maintenance & Hosting",
        ar: "صيانة واستضافة المواقع",
      },
    ],
  },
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
  "marketing-strategy": {
    en: "One plan: audience, channels, and what to fix first.",
    ar: "خطة واحدة: الجمهور والقنوات وما يجب إصلاحه أولًا.",
  },
  "branding-strategy": {
    en: "Audience, positioning and message, decided before design.",
    ar: "الجمهور والتموضع والرسالة، تُحسم قبل التصميم.",
  },
  "brand-identity": {
    en: "Type, colour and layout rules for every post, package and sign.",
    ar: "خطوط وألوان وقواعد تخطيط لكل منشور وعبوة ولافتة.",
  },
  "logo-design": {
    en: "A clear mark, from storefront sign to small avatar.",
    ar: "شعار واضح، من لافتة المحل إلى صورة الحساب الصغيرة.",
  },
  "content-creation": {
    en: "Copy and visuals built around what your audience stops for.",
    ar: "كتابة وتصميم مبنيان على ما يوقف جمهورك فعلًا.",
  },
  "social-media-design": {
    en: "A feed designed as one set, not post by post.",
    ar: "فيد مصمم كمجموعة واحدة، لا منشورًا بعد منشور.",
  },
  "creative-strategy": {
    en: "Offers and hooks built from your numbers.",
    ar: "عروض وبدايات إعلان مبنية على أرقامك.",
  },
  "video-editing": {
    en: "Editing that holds attention past the first seconds.",
    ar: "مونتاج يحافظ على الانتباه بعد أول ثوانٍ.",
  },
  "reels-short-form": {
    en: "Short vertical video, written to hold attention.",
    ar: "فيديو رأسي قصير مكتوب ليحافظ على انتباه المشاهد.",
  },
  "social-media-management": {
    en: "Planning, publishing and replies, every month.",
    ar: "تخطيط ونشر وردود، كل شهر.",
  },
  "paid-advertising": {
    en: "Campaigns measured by orders and conversations.",
    ar: "حملات تُقاس بالطلبات والمحادثات.",
  },
  "media-buying": {
    en: "Budgets managed by return across Meta, TikTok, Snapchat and Google.",
    ar: "ميزانيات تُدار بالعائد عبر Meta و TikTok و Snapchat و Google.",
  },
};

function itemIntro(item: Item, ar: boolean): string {
  const transferred = ogServiceBySlug.get(item.slug);
  if (transferred) return ar ? transferred.intro_ar : transferred.intro_en;
  const extra = EXTRA_INTROS[item.slug];
  return extra ? (ar ? extra.ar : extra.en) : "";
}

// One icon + detective image per group (same assets the home slider
// uses), so each of the four groups reads at a glance.
const GROUP_VISUALS: Record<string, { icon: LucideIcon; image: string }> = {
  strategy: {
    icon: Compass,
    image: "https://media.triovibe.agency/site/v2/brand/detective-magnifier.webp",
  },
  brand: {
    icon: Fingerprint,
    image: "https://media.triovibe.agency/site/v2/brand/detective-lapel.webp",
  },
  content: {
    icon: Megaphone,
    image: "https://media.triovibe.agency/site/v2/brand/detective-notes.webp",
  },
  web: {
    icon: MonitorSmartphone,
    image: "https://media.triovibe.agency/site/v2/brand/detective-mobile.webp",
  },
};

// Prop images for the services that predate the transferred taxonomy;
// transferred services read theirs from og-services, so every one of
// the 42 rows carries an image.
const PROP_BASE = "https://media.triovibe.agency/site/v2/brand/";
const EXTRA_PROPS: Record<string, string> = {
  "marketing-strategy": `${PROP_BASE}prop-map.webp`,
  "branding-strategy": `${PROP_BASE}prop-fedora.webp`,
  "brand-identity": `${PROP_BASE}fingerprint-evidence.webp`,
  "logo-design": `${PROP_BASE}prop-stamp.webp`,
  "content-creation": `${PROP_BASE}prop-typewriter.webp`,
  "social-media-design": `${PROP_BASE}prop-exhibit-tag.webp`,
  "creative-strategy": `${PROP_BASE}prop-magnifier.webp`,
  "video-editing": `${PROP_BASE}prop-camera.webp`,
  "reels-short-form": `${PROP_BASE}prop-microphone.webp`,
  "social-media-management": `${PROP_BASE}prop-telephone.webp`,
  "paid-advertising": `${PROP_BASE}prop-exhibit-tag.webp`,
  "media-buying": `${PROP_BASE}prop-stopwatch.webp`,
};

function itemProp(item: Item): string {
  return (
    ogServiceBySlug.get(item.slug)?.prop ?? EXTRA_PROPS[item.slug] ?? `${PROP_BASE}prop-folder.webp`
  );
}

export function ServiceIndex({ lang }: { lang: Lang }) {
  const ar = lang === "ar";
  const [situation, setSituation] = useState("");
  const [situationError, setSituationError] = useState(false);

  return (
    <>
      <div className="mt-8 space-y-12">
        {GROUPS.map((group, groupIndex) => {
          const visual = GROUP_VISUALS[group.key]!;
          const GroupIcon = visual.icon;
          return (
            <section
              key={group.key}
              id={`services-${group.key}`}
              aria-labelledby={`services-${group.key}-title`}
              className="scroll-mt-28"
            >
              <div className="flex items-start gap-3 sm:me-auto sm:max-w-5xl sm:gap-5 sm:rounded-[var(--radius-panel-lg)] sm:border sm:border-[var(--card-border-accent)] sm:bg-[var(--card-bg-soft)] sm:p-5 sm:shadow-[var(--shadow-board)]">
                <span
                  dir="ltr"
                  className="grid size-12 shrink-0 place-items-center self-start rounded-2xl border border-primary/60 bg-black type-card-title tabular-nums text-primary sm:size-16 sm:text-xl gap-4"
                >
                  {String(groupIndex + 1).padStart(2, "0")}
                </span>
                <div className="order-2 min-w-0 flex-1">
                  <div className="flex items-start gap-x-3 gap-y-1">
                    <span className="mt-1 grid size-9 shrink-0 place-items-center rounded-full border border-primary/30 bg-black/40">
                      <GroupIcon aria-hidden className="size-5 text-primary" />
                    </span>
                    <AnimatedHeading
                      id={`services-${group.key}-title`}
                      text={ar ? group.name_ar : group.name_en}
                      className="type-title min-w-0 flex-1 basis-48 [text-wrap:pretty]"
                    />
                  </div>
                  <p className="type-body mt-1.5 max-w-4xl text-foreground/80">
                    {ar ? group.intro_ar : group.intro_en}{" "}
                    <span className="whitespace-nowrap font-semibold text-primary">
                      · {group.items.length} {serviceWord(group.items.length, ar)}
                    </span>
                  </p>
                </div>
                <img
                  src={visual.image}
                  srcSet={brandSrcSet(visual.image)}
                  sizes="96px"
                  alt=""
                  aria-hidden
                  width={192}
                  height={256}
                  loading="lazy"
                  decoding="async"
                  className="order-1 hidden h-32 w-24 shrink-0 object-contain sm:block"
                />
              </div>
              <ol className="mt-5 grid gap-2">
                {group.items.map((item, itemIndex) => (
                  <Reveal as="li" key={item.slug} delay={Math.min(itemIndex % 4, 3) * 0.06}>
                    <Link
                      to="/$lang/services/$slug"
                      params={{ lang, slug: item.slug }}
                      className="group row-surface-soft grid min-h-11 grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-3 gap-y-0.5 px-3 py-3 transition-colors hover:border-primary/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:grid-cols-[auto_minmax(0,4fr)_minmax(0,6fr)_auto] sm:gap-x-5"
                    >
                      <span
                        aria-hidden
                        className={`row-span-2 grid shrink-0 place-items-center overflow-hidden rounded-xl border border-primary/30 bg-black transition-colors group-hover:border-primary sm:row-span-1 ${item.nested ? "size-9 sm:size-10" : "size-10 sm:size-12"}`}
                      >
                        <img
                          src={itemProp(item)}
                          srcSet={brandSrcSet(itemProp(item))}
                          sizes={item.nested ? "40px" : "48px"}
                          alt=""
                          width={96}
                          height={96}
                          loading="lazy"
                          decoding="async"
                          className="h-full w-full object-contain p-1.5"
                        />
                      </span>
                      <span
                        className={`type-list-title col-start-2 group-hover:text-primary ${item.nested ? "ps-2" : ""}`}
                      >
                        {ar ? item.ar : item.en}
                      </span>
                      <span className="col-start-2 line-clamp-3 text-sm leading-6 text-foreground/80 sm:col-start-3 sm:line-clamp-2">
                        {itemIntro(item, ar)}
                      </span>
                      <ArrowUpRight
                        aria-hidden
                        className="col-start-3 row-span-2 size-5 shrink-0 text-primary opacity-70 transition-opacity group-hover:opacity-100 rtl:-scale-x-100 sm:col-start-4 sm:row-span-1"
                      />
                    </Link>
                  </Reveal>
                ))}
              </ol>
            </section>
          );
        })}
      </div>

      {/* The situation entry sits quietly below the list: the typed
          situation travels into the contact form summary, and the
          secondary button keeps the hero CTA the page's one primary. */}
      <form
        className="mt-14 rounded-3xl border border-primary/30 bg-black/60 p-5 sm:p-7"
        onSubmit={(e) => {
          e.preventDefault();
          const text = situation.trim();
          if (!text) {
            setSituationError(true);
            document.getElementById("situation-input")?.focus();
            return;
          }
          window.location.href = contactHref(lang, {
            summary: ar ? `موقفي: ${text}` : `My situation: ${text}`,
          });
        }}
      >
        <label htmlFor="situation-input" className="type-card-title block max-w-2xl">
          {ar ? "مش لاقي خدمتك في القائمة؟" : "Do not see your service in the list?"}
        </label>
        <p className="mt-1 max-w-2xl leading-7 text-foreground/80">
          {ar
            ? "اكتب موقفك في سطر واحد، ونقترح أول خطوة قبل أي التزام."
            : "Write your situation in one line and we will suggest the first step before any commitment."}
        </p>
        <div className="mt-4 flex flex-col gap-3 sm:flex-row">
          <input
            id="situation-input"
            name="situation"
            type="text"
            value={situation}
            maxLength={300}
            autoComplete="off"
            aria-invalid={situationError || undefined}
            aria-describedby={situationError ? "situation-error" : undefined}
            onChange={(e) => {
              setSituation(e.target.value);
              setSituationError(false);
            }}
            placeholder={
              ar
                ? "مثال: بصرف على الإعلانات والمبيعات ثابتة…"
                : "Example: ad spend is up, sales are flat…"
            }
            className="min-h-12 w-full min-w-0 flex-1 rounded-xl border border-primary/35 bg-black px-4 py-3 text-base text-foreground outline-none transition-colors placeholder:text-foreground/55 focus:border-primary focus-visible:ring-2 focus-visible:ring-primary"
          />
          <button
            type="submit"
            className="btn-secondary inline-flex min-h-12 shrink-0 items-center justify-center rounded-full px-6 py-3 font-semibold"
          >
            {ar ? "ابدأ من موقفك" : "Start from your situation"}
          </button>
        </div>
        {situationError ? (
          <p id="situation-error" role="alert" className="mt-2 text-sm font-semibold text-primary">
            {ar
              ? "اكتب موقفك في سطر واحد على الأقل."
              : "Write your situation first, even in one line."}
          </p>
        ) : null}
      </form>
    </>
  );
}
