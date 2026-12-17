import { ogArticleSeeds } from "./og-articles";
import { ogServices, ogServiceBySlug, ogServiceIncludes } from "./og-services";
import {
  articleSlugsForSector,
  articleSlugsForService,
  bestServiceForArticle,
  buildRelatedArticles,
  marketForArticle,
  sectorForArticle,
  type LinkableArticle,
} from "./article-links";
import type { Tables } from "@/integrations/supabase/types";

// Code-level fallback so no public link ever breaks when a DB row is
// missing/unpublished (agency/charity sectors, the 12 service pages and
// Insights articles were broken this way). DB rows always win when present.
const now = "2026-12-13T00:00:00.000Z";
const sectorRows: [string, string, string, string, string][] = [
  [
    "construction",
    "Construction",
    "إنشاءات ومقاولات",
    "A construction client is trusting you with a large, risky decision. We turn finished projects into inspectable proof, with location, scope and craft details, so suitable clients can shortlist you and ask for a quote with confidence.",
    "عميل المقاولات يسلّمك قرارًا كبيرًا ومحفوفًا بالمخاطر. نحوّل المشروعات المنفذة إلى دليل يمكن فحصه بالموقع والنطاق وتفاصيل الحرفة، ليضعك العميل المناسب في قائمته ويطلب عرض سعر بثقة.",
  ],
  [
    "beauty-aesthetics",
    "Beauty & Aesthetics",
    "التجميل",
    "Beauty clients book when they trust the result, the practitioner and the place. We show realistic outcomes, explain who each service suits, and make price and booking clear, then keep clients returning with aftercare and timely reminders.",
    "عميلة التجميل تحجز حين تثق في النتيجة والمختص والمكان. نعرض نتائج واقعية، ونوضح لمن تناسب كل خدمة، ونجعل السعر والحجز واضحين، ثم نحافظ على عودتها بالعناية اللاحقة والتذكير في وقته.",
  ],
  [
    "medical-clinics",
    "Medical & Clinics",
    "العيادات والرعاية الصحية",
    "Patients choose a clinic they understand. We explain the doctor, the procedure, the visit and the price logic in plain language, with accuracy checks and no medical promises, so the right patient can book without guessing.",
    "المريض يختار العيادة التي يفهمها. نشرح الطبيب والإجراء والزيارة ومنطق السعر بلغة بسيطة، مع مراجعة للدقة ودون وعود طبية، ليحجز المريض المناسب من غير تخمين.",
  ],
  [
    "products-ecommerce",
    "Products & E-commerce",
    "المنتجات والتجارة الإلكترونية",
    "A product post has seconds to earn the order. We build the offer, proof, price and delivery answers into the creative, test angles against cost per order and margin, and bring back visitors who looked but did not buy.",
    "منشور المنتج أمامه ثوانٍ ليكسب الطلب. نضع العرض والدليل والسعر وإجابات التوصيل داخل المحتوى الإعلاني، ونختبر الزوايا بتكلفة الطلب والهامش، ونعيد من شاهد ولم يشترِ.",
  ],
  [
    "automotive",
    "Automotive",
    "السيارات",
    "Car buyers research, compare, then move fast when the deal feels safe. We present each model with clear specs, price and availability, honest walkarounds and one easy next step: message, visit or test drive.",
    "مشتري السيارة يبحث ويقارن، ثم يتحرك بسرعة حين يشعر أن الصفقة آمنة. نعرض كل موديل بمواصفات وسعر وتوافر واضح، وجولة صادقة حول السيارة، وخطوة تالية سهلة: رسالة أو زيارة أو تجربة قيادة.",
  ],
  [
    "agency-b2b",
    "Agency & B2B",
    "الوكالات وخدمات الأعمال",
    "B2B buyers purchase expertise they can defend internally. We sharpen positioning, present cases and capabilities for decision makers, and qualify enquiries by need and fit, so conversations start with the right companies.",
    "مشتري خدمات الأعمال يشتري خبرة يستطيع الدفاع عنها داخل شركته. نوضح التموضع، ونعرض الحالات والقدرات لصناع القرار، ونؤهل الطلبات حسب الحاجة والملاءمة، لتبدأ المحادثات مع الشركات المناسبة.",
  ],
  [
    "business-management",
    "Business & Management",
    "إدارة الأعمال",
    "Training and management clients pay for a change in how they work. We package the outcome, curriculum, speaker proof, dates and price clearly, then guide interested people from useful content to enrolment or a consultation.",
    "عميل التدريب والإدارة يدفع مقابل تغيير في طريقة عمله. نعرض النتيجة والمحتوى ودليل المتحدث والمواعيد والسعر بوضوح، ثم نقود المهتم من محتوى مفيد إلى التسجيل أو الاستشارة.",
  ],
  [
    "nonprofit-charity",
    "Non-profit & Charity",
    "الجمعيات الخيرية",
    "Donors give when the need is clear and they trust where the money goes. We explain the cause, the use of funds and the next action with dignity and consent, then report impact so one donation can become regular support.",
    "المتبرع يعطي حين تتضح الحاجة ويثق في وجهة ماله. نشرح القضية واستخدام التبرع والخطوة التالية بكرامة وموافقة، ثم نعرض الأثر ليتحول التبرع الواحد إلى دعم منتظم.",
  ],
];
export const fallbackSectors = sectorRows.map(
  ([slug, name_en, name_ar, intro_en, intro_ar], i) => ({
    id: `fallback-sector-${slug}`,
    slug,
    name_en,
    name_ar,
    intro_en,
    intro_ar,
    seo_title_en: `${name_en} Marketing & Design — Trio Vibe`,
    seo_title_ar: `تسويق وتصميم ${name_ar} — Trio Vibe`,
    seo_description_en: intro_en,
    seo_description_ar: intro_ar,
    sort_order: i + 1,
    visible: true,
    created_at: now,
    updated_at: now,
  }),
) as unknown as Tables<"sectors">[];
export { sectorAlias, categoryAlias, articleCategoryOverride } from "./route-aliases";
// Correct Arabic names and sector descriptions regardless of legacy DB
// spellings (ايجنسي/ادارة اعمال) and generic intros, so each sector shows
// its own way of working immediately after publish.
export function fixSectorName<
  T extends { slug?: string; name_ar?: string; intro_en?: string; intro_ar?: string },
>(row: T): T {
  const hit = fallbackSectors.find((s) => s.slug === row.slug);
  return hit
    ? {
        ...row,
        name_ar: row.name_ar || hit.name_ar,
        intro_en: row.intro_en || hit.intro_en,
        intro_ar: row.intro_ar || hit.intro_ar,
      }
    : row;
}

const serviceRows: [string, string, string, string, string, string][] = [
  [
    "brand",
    "Brand",
    "Branding & Design",
    "العلامة والتصميم",
    "How your business looks and sounds, decided before production.",
    "شكل نشاطك وصوته، يُحسمان قبل الإنتاج.",
  ],
  [
    "content",
    "Content",
    "Content",
    "المحتوى",
    "Posts, video and copy in one recognisable style.",
    "منشورات وفيديو وكتابة بأسلوب واحد يمكن تمييزه.",
  ],
  [
    "performance",
    "Performance",
    "Performance",
    "الأداء والنمو",
    "Paid campaigns measured by return, not reach.",
    "حملات مدفوعة تُقاس بالعائد، لا بالوصول.",
  ],
  [
    "logo-design",
    "Brand",
    "Logo Design",
    "تصميم الشعارات",
    "A clear mark, from storefront sign to small avatar.",
    "شعار واضح، من لافتة المحل إلى صورة الحساب الصغيرة.",
  ],
  [
    "brand-identity",
    "Brand",
    "Brand Identity",
    "الهوية البصرية",
    "Type, colour and layout rules for every post, package and sign.",
    "خطوط وألوان وقواعد تخطيط لكل منشور وعبوة ولافتة.",
  ],
  [
    "branding-strategy",
    "Brand",
    "Branding Strategy",
    "استراتيجية العلامة",
    "Audience, positioning and message, decided before design.",
    "الجمهور والتموضع والرسالة، تُحسم قبل التصميم.",
  ],
  [
    "social-media-design",
    "Content",
    "Social Media Design",
    "تصميم السوشيال ميديا",
    "A feed designed as one set, not post by post.",
    "فيد مصمم كمجموعة واحدة، لا منشورًا بعد منشور.",
  ],
  [
    "social-media-management",
    "Content",
    "Social Media Management",
    "إدارة السوشيال ميديا",
    "Planning, publishing and replies, every month.",
    "تخطيط ونشر وردود، كل شهر.",
  ],
  [
    "content-creation",
    "Content",
    "Content Creation",
    "صناعة المحتوى",
    "Copy and visuals built around what your audience stops for.",
    "كتابة وتصميم مبنيان على ما يوقف جمهورك فعلًا.",
  ],
  [
    "video-editing",
    "Content",
    "Video Editing",
    "مونتاج الفيديو",
    "Editing that holds attention past the first seconds.",
    "مونتاج يحافظ على الانتباه بعد أول ثوانٍ.",
  ],
  [
    "reels-short-form",
    "Content",
    "Reels / Short-form",
    "ريلز وفيديو قصير",
    "Short vertical video, written to hold attention.",
    "فيديو رأسي قصير مكتوب ليحافظ على انتباه المشاهد.",
  ],
  [
    "paid-advertising",
    "Performance",
    "Paid Advertising",
    "الإعلانات المدفوعة",
    "Campaigns measured by orders and conversations.",
    "حملات تُقاس بالطلبات والمحادثات.",
  ],
  [
    "media-buying",
    "Performance",
    "Media Buying",
    "شراء الإعلانات",
    "Budgets managed by return across Meta, TikTok, Snapchat and Google.",
    "ميزانيات تُدار بالعائد عبر Meta و TikTok و Snapchat و Google.",
  ],
  [
    "creative-strategy",
    "Performance",
    "Creative Strategy",
    "استراتيجية المحتوى الإعلاني",
    "Offers and hooks built from your numbers.",
    "عروض وبدايات إعلان مبنية على أرقامك.",
  ],
  [
    "marketing-strategy",
    "Performance",
    "Marketing Strategy",
    "استراتيجية التسويق",
    "One plan: audience, channels, and what to fix first.",
    "خطة واحدة: الجمهور والقنوات وما يجب إصلاحه أولًا.",
  ],
  [
    "strategy",
    "Strategy",
    "Marketing & Strategy",
    "التسويق والاستراتيجية",
    "Research, audits, positioning, pricing and launch decisions made before serious spend begins.",
    "بحث وتدقيق وتموضع وتسعير وقرارات إطلاق تُحسم قبل الإنفاق الكبير.",
  ],
  [
    "websites-apps",
    "Web",
    "Websites & Apps",
    "المواقع والتطبيقات",
    "Websites, landing pages, online stores and apps built around the visitor's next step, then maintained.",
    "مواقع وصفحات هبوط ومتاجر وتطبيقات مبنية حول خطوة الزائر التالية، مع متابعة وصيانة.",
  ],
  ...ogServices.map((s): [string, string, string, string, string, string] => [
    s.slug,
    s.discipline,
    s.title_en,
    s.title_ar,
    s.intro_en,
    s.intro_ar,
  ]),
];
// Deliverables for each service itself, not its whole discipline. The
// service template renders these under "What's included"; discipline pages
// (brand/content/performance) keep showing their capabilities instead.
export const serviceIncludes: Record<string, { en: string[]; ar: string[] }> = {
  "logo-design": {
    en: [
      "Primary logo plus a compact version for avatars and stamps",
      "Black, white and colour versions for print and screens",
      "Clear-space and minimum-size rules on one page",
      "Source and export files (SVG, PNG, PDF)",
    ],
    ar: [
      "شعار أساسي ونسخة مختصرة للصور الشخصية والأختام",
      "نسخ بالأبيض والأسود والألوان للطباعة والشاشات",
      "قواعد المساحة الآمنة وأصغر مقاس في صفحة واحدة",
      "ملفات المصدر والتصدير (SVG و PNG و PDF)",
    ],
  },
  "brand-identity": {
    en: [
      "Logo system with colour palette and typography choices",
      "Layout rules for posts, packaging and signage",
      "Photography and icon direction with examples",
      "A short brand guide your team can actually follow",
    ],
    ar: [
      "نظام شعار مع لوحة ألوان واختيارات خطوط",
      "قواعد تخطيط للمنشورات والعبوات واللافتات",
      "اتجاه للتصوير والأيقونات مع أمثلة",
      "دليل هوية قصير يستطيع فريقك اتباعه فعلًا",
    ],
  },
  "branding-strategy": {
    en: [
      "Audience and competitor read before any design",
      "Positioning statement: who you serve and why you win",
      "Message pillars and tone-of-voice examples",
      "A priority list of what to build first",
    ],
    ar: [
      "قراءة للجمهور والمنافسين قبل أي تصميم",
      "بيان تموضع: من تخدم ولماذا تكسب",
      "ركائز رسائل وأمثلة على نبرة الصوت",
      "قائمة أولويات لما يُبنى أولًا",
    ],
  },
  "social-media-design": {
    en: [
      "A feed system: templates for offers, proof and education",
      "Cover and highlight designs that match the feed",
      "Story and reel-cover frames in the same system",
      "Editable source files for your team",
    ],
    ar: [
      "نظام فيد: قوالب للعروض والدليل والتعليم",
      "تصاميم غلاف وهايلايت تناسب الفيد",
      "إطارات قصص وأغلفة ريلز بنفس النظام",
      "ملفات مصدر قابلة للتعديل لفريقك",
    ],
  },
  "social-media-management": {
    en: [
      "Monthly content calendar agreed before publishing",
      "Publishing and story rhythm kept on schedule",
      "Comment and message handling within agreed hours",
      "Monthly summary: reach, saves and conversations",
    ],
    ar: [
      "تقويم محتوى شهري يُتفق عليه قبل النشر",
      "إيقاع نشر وقصص ثابت على المواعيد",
      "التعامل مع التعليقات والرسائل في ساعات متفق عليها",
      "ملخص شهري: الوصول والحفظ والمحادثات",
    ],
  },
  "content-creation": {
    en: [
      "Copy written for your audience, not translated templates",
      "Art direction for photo and video shoots",
      "Hooks and captions matched to each platform",
      "A content bank you can reuse across campaigns",
    ],
    ar: [
      "كتابة لجمهورك، لا قوالب مترجمة",
      "إخراج فني لجلسات التصوير والفيديو",
      "بدايات إعلان ونصوص مرافقة تناسب كل منصة",
      "بنك محتوى تعيد استخدامه عبر الحملات",
    ],
  },
  "video-editing": {
    en: [
      "Cut, pacing and sound design for each video",
      "Subtitles in Arabic or English, burned in or as a file",
      "Colour grade matched to your brand look",
      "Exports sized for reels, TikTok and YouTube",
    ],
    ar: [
      "قص وإيقاع وتصميم صوت لكل فيديو",
      "ترجمة عربية أو إنجليزية مدمجة أو كملف",
      "تلوين يناسب شكل علامتك",
      "تصدير بمقاسات الريلز و TikTok و YouTube",
    ],
  },
  "reels-short-form": {
    en: [
      "Hook-first scripts written before filming",
      "Vertical edit cut for retention, not just length",
      "Captions and on-screen text that carry the point muted",
      "A posting rhythm tested against saves and shares",
    ],
    ar: [
      "سكريبتات تبدأ بالهوك وتُكتب قبل التصوير",
      "مونتاج رأسي مقصوص للاحتفاظ بالمشاهد، لا للطول فقط",
      "كابشن ونص على الشاشة يوصل الفكرة دون صوت",
      "إيقاع نشر يُختبر بالحفظ والمشاركة",
    ],
  },
  "paid-advertising": {
    en: [
      "Campaign structure by objective: messages, leads or sales",
      "Creative testing with clear kill and scale rules",
      "Audience and placement setup per platform",
      "Weekly read on cost per result, in plain language",
    ],
    ar: [
      "بنية حملات حسب الهدف: رسائل أو عملاء محتملون أو مبيعات",
      "اختبار محتوى إعلاني بقواعد واضحة للإيقاف والتوسع",
      "إعداد جمهور ومواضع لكل منصة",
      "قراءة أسبوعية لتكلفة النتيجة بلغة واضحة",
    ],
  },
  "media-buying": {
    en: [
      "Budget split across Meta, TikTok, Snapchat and Google",
      "Bidding and scaling decisions tied to tracked return",
      "Retargeting pools built from your real visitors",
      "A spend report you can reconcile with your orders",
    ],
    ar: [
      "توزيع الميزانية عبر Meta و TikTok و Snapchat و Google",
      "قرارات مزايدة وتوسع مرتبطة بعائد متتبع",
      "جماهير إعادة استهداف من زوارك الحقيقيين",
      "تقرير إنفاق يمكنك مطابقته مع طلباتك",
    ],
  },
  "creative-strategy": {
    en: [
      "Angles and offers derived from your numbers and reviews",
      "Hook bank for video, static and carousel formats",
      "A testing order: what to try first and why",
      "Losing angles documented so they are not repeated",
    ],
    ar: [
      "زوايا وعروض مستمدة من أرقامك وتقييمات عملائك",
      "بنك بدايات إعلان للفيديو والثابت والكاروسيل",
      "ترتيب اختبار: ما تجربه أولًا ولماذا",
      "توثيق الزوايا الخاسرة حتى لا تتكرر",
    ],
  },
  "marketing-strategy": {
    en: [
      "Audience, funnel and channel mix in one document",
      "What to fix first, ranked by impact on revenue",
      "Offer and pricing read against your market",
      "A 90-day execution order your team can follow",
    ],
    ar: [
      "الجمهور والقمع ومزيج القنوات في مستند واحد",
      "ما تصلحه أولًا مرتبًا حسب أثره على الإيراد",
      "قراءة للعرض والسعر مقابل سوقك",
      "ترتيب تنفيذ لتسعين يومًا يستطيع فريقك اتباعه",
    ],
  },
};

for (const s of ogServices) serviceIncludes[s.slug] = ogServiceIncludes(s);
serviceIncludes["strategy"] = {
  en: [
    "Market and competitor research",
    "Customer research and segmentation",
    "Marketing, brand and CX audits",
    "Pricing, launch and market-entry decisions",
  ],
  ar: [
    "أبحاث السوق والمنافسين",
    "أبحاث العملاء والشرائح",
    "مراجعة التسويق والعلامة وتجربة العميل",
    "قرارات التسعير والإطلاق ودخول الأسواق",
  ],
};
serviceIncludes["websites-apps"] = {
  en: [
    "Website design and development",
    "Landing pages for campaigns",
    "E-commerce development",
    "Mobile apps, maintenance and hosting",
  ],
  ar: [
    "تصميم وتطوير المواقع",
    "صفحات هبوط للحملات",
    "تطوير المتاجر الإلكترونية",
    "تطبيقات الهاتف والصيانة والاستضافة",
  ],
};

export const fallbackServices = serviceRows.map(
  ([slug, discipline, title_en, title_ar, intro_en, intro_ar], i) => ({
    id: `fallback-service-${slug}`,
    slug,
    discipline,
    title_en,
    title_ar,
    intro_en,
    intro_ar,
    body_en: `${intro_en}

## What you receive

${(serviceIncludes[slug]?.en ?? []).map((x) => `- ${x}`).join("\n") || "- A written scope with deliverables, quantities and dates fixed before work starts."}

## How it runs

A short call, a written scope and price, then production in reviewable batches.`,
    body_ar: `${intro_ar}

## ما الذي تستلمه؟

${(serviceIncludes[slug]?.ar ?? []).map((x) => `- ${x}`).join("\n") || "- نطاق مكتوب بمخرجات وكميات ومواعيد تثبت قبل بدء العمل."}

## كيف يسير العمل؟

مكالمة قصيرة، ثم نطاق وسعر مكتوبان، وبعدها إنتاج على دفعات قابلة للمراجعة.`,
    seo_title_en: `${title_en} — Trio Vibe`,
    seo_title_ar: `${title_ar} — Trio Vibe`,
    seo_description_en: `${intro_en} Includes: ${(serviceIncludes[slug]?.en ?? []).slice(0, 3).join("; ").toLowerCase() || "a written scope with deliverables, quantities and dates fixed before work starts"}.`,
    seo_description_ar: `${intro_ar} يشمل: ${(serviceIncludes[slug]?.ar ?? []).slice(0, 3).join("؛ ") || "نطاق مكتوب بمخرجات وكميات ومواعيد تثبت قبل بدء العمل"}.`,
    status: "published",
    visible: true,
    sort_order: i + 1,
    created_at: now,
    updated_at: now,
  }),
) as unknown as Tables<"services">[];

// Approved published ranges only (Launch / Growth / Partner). Duration is
// fixed in the written proposal per scope; no invented timelines here.
export function priceRangeFor(discipline: string, lang: "en" | "ar") {
  if (discipline === "Strategy" || discipline === "Web")
    return lang === "ar"
      ? {
          plan: "نطاق مكتوب",
          range: "يُسعّر قبل البدء",
          unit: "",
          note: "النطاق والمدة والسعر تُثبّت كتابةً قبل أي التزام.",
        }
      : {
          plan: "Written scope",
          range: "quoted before start",
          unit: "",
          note: "Scope, timeline and price are fixed in writing before any commitment.",
        };
  if (discipline === "Brand")
    return lang === "ar"
      ? {
          plan: "الانطلاق (Launch)",
          range: "$250–800",
          unit: "للمشروع",
          note: "المدة تُثبّت كتابةً قبل البدء.",
        }
      : {
          plan: "Launch",
          range: "$250–800",
          unit: "per project",
          note: "Timeline is fixed in writing before work starts.",
        };
  if (discipline === "Content")
    return lang === "ar"
      ? {
          plan: "النمو (Growth)",
          range: "$400–1,200",
          unit: "شهريًا",
          note: "الكمية والمواعيد تُثبّت كتابةً قبل البدء.",
        }
      : {
          plan: "Growth",
          range: "$400–1,200",
          unit: "per month",
          note: "Volume and dates are fixed in writing before we start.",
        };
  return lang === "ar"
    ? {
        plan: "النمو أو الشريك (Growth / Partner)",
        range: "$400–3,000",
        unit: "شهريًا",
        note: "ميزانية الإعلانات منفصلة عن أتعابنا.",
      }
    : {
        plan: "Growth or Partner",
        range: "$400–3,000",
        unit: "per month",
        note: "Ad spend is separate from our fee.",
      };
}

// Sector-specific substance for the sector template (not one generic text).
export const sectorDetail: Record<
  string,
  { focus_en: string; focus_ar: string; points_en: string[]; points_ar: string[] }
> = {
  construction: {
    focus_en:
      "We start from the projects you actually want, then build a proof library around them. Each finished job is presented with its location, scope, timeline and the craft details a careful client checks before inviting a quote. Enquiries are qualified by project type, area and timing, so sales time goes to work that fits your crew and margin.",
    focus_ar:
      "نبدأ من نوع المشروعات التي تريدها فعلًا، ثم نبني حولها مكتبة دليل. كل عمل منفذ يُعرض بموقعه ونطاقه ومدته وتفاصيل الحرفة التي يفحصها العميل الحريص قبل طلب عرض السعر. ونؤهل الطلبات حسب نوع المشروع والمنطقة والتوقيت، ليذهب وقت البيع إلى عمل يناسب فريقك وهامشك.",
    points_en: [
      "Project stories with before, during and after photos from matching angles",
      "Capability profile and proposals that match the social feed",
      "Local search and reviews kept accurate where clients check you",
      "Enquiry form that asks type, location, scope and timing first",
    ],
    points_ar: [
      "قصص مشروعات بصور قبل وأثناء وبعد من زوايا متقابلة",
      "ملف قدرات وعروض أسعار تناسب حسابات السوشيال ميديا",
      "بحث محلي وتقييمات دقيقة حيث يتحقق منك العميل",
      "نموذج طلب يسأل أولًا عن النوع والموقع والنطاق والتوقيت",
    ],
  },
  "beauty-aesthetics": {
    focus_en:
      "We treat trust as the booking engine. Content shows the practitioner, the space and realistic results, explains who a service suits and who should wait, and states the price or how it is set. After the visit, aftercare and rebooking reminders turn a good result into a returning client.",
    focus_ar:
      "نتعامل مع الثقة كمحرك الحجز. المحتوى يعرض المختص والمكان ونتائج واقعية، ويوضح لمن تناسب الخدمة ومن الأفضل أن تنتظر، ويذكر السعر أو طريقة تحديده. وبعد الزيارة، تحوّل العناية اللاحقة وتذكير إعادة الحجز النتيجة الجيدة إلى عميلة تعود.",
    points_en: [
      "Before and after shown honestly, with consent and realistic expectations",
      "Service pages that answer suitability, sessions, downtime and price",
      "Offers that protect value instead of training clients to wait for discounts",
      "Aftercare, review requests and rebooking reminders after each visit",
    ],
    points_ar: [
      "قبل وبعد بصورة صادقة وبموافقة وتوقعات واقعية",
      "صفحات خدمات تجيب عن الملاءمة والجلسات وفترة التعافي والسعر",
      "عروض تحمي القيمة بدل تعويد العميلات على انتظار الخصم",
      "عناية لاحقة وطلب تقييم وتذكير بإعادة الحجز بعد كل زيارة",
    ],
  },
  "medical-clinics": {
    focus_en:
      "We build the patient journey before we chase traffic. Each service explains what it treats, who it suits, what happens during the visit, recovery and price logic, with the doctor introduced by name and specialty. Every claim is checked for accuracy, and booking offers a consultation when the patient is unsure.",
    focus_ar:
      "نبني رحلة المريض قبل مطاردة الزيارات. كل خدمة تشرح ما تعالجه ولمن تناسب وماذا يحدث أثناء الزيارة وفترة التعافي ومنطق السعر، مع تعريف بالطبيب واسمه وتخصصه. كل ادعاء يُراجع للدقة، والحجز يعرض استشارة حين يكون المريض غير متأكد.",
    points_en: [
      "Doctor introductions and procedure explainers in plain language",
      "Local profile, reviews and location kept accurate for ready patients",
      "Booking path that works on a phone in a few clear steps",
      "Reminders and follow-up content that reduce missed appointments",
    ],
    points_ar: [
      "تعريف بالأطباء وشرح للإجراءات بلغة بسيطة",
      "ملف محلي وتقييمات وموقع دقيق للمريض الجاهز للحجز",
      "مسار حجز يعمل على الهاتف في خطوات واضحة قليلة",
      "تذكير ومحتوى متابعة يقللان المواعيد الفائتة",
    ],
  },
  "products-ecommerce": {
    focus_en:
      "We work backwards from the order. The creative carries the offer, proof, price and the delivery or returns answer that usually stops the purchase, and the landing step repeats the same promise. Angles are tested small, winners are scaled, and spend is judged by cost per order against your margin.",
    focus_ar:
      "نعمل من الطلب ونرجع للخلف. المحتوى الإعلاني يحمل العرض والدليل والسعر وإجابة التوصيل أو الاسترجاع التي توقف الشراء غالبًا، وخطوة الوصول تكرر الوعد نفسه. الزوايا تُختبر بميزانية صغيرة، والفائز يتوسع، والإنفاق يُقاس بتكلفة الطلب مقابل هامشك.",
    points_en: [
      "Offer-led statics, carousels and short video showing the product in use",
      "Message match from ad to product page to checkout or chat",
      "Retargeting for viewers and cart abandoners with a fresh reason",
      "Weekly read on cost per order, return rate and winning angle",
    ],
    points_ar: [
      "ثوابت وكاروسيل وفيديو قصير يقوده العرض ويعرض المنتج أثناء الاستخدام",
      "تطابق الرسالة من الإعلان إلى صفحة المنتج إلى الدفع أو المحادثة",
      "إعادة استهداف للمشاهدين وتاركي السلة بسبب جديد للعودة",
      "قراءة أسبوعية لتكلفة الطلب ونسبة الاسترجاع والزاوية الفائزة",
    ],
  },
  automotive: {
    focus_en:
      "We match how buyers actually decide: research, shortlist, trust check, then a fast move. Each model gets comparable specs, clear price and availability, and an honest walkaround that answers the questions buyers ask in messages. Campaigns lead to one action, and remarketing brings back shoppers who viewed a specific car.",
    focus_ar:
      "نطابق طريقة قرار المشتري فعلًا: بحث، ثم قائمة مختصرة، ثم تحقق من الثقة، ثم تحرك سريع. كل موديل يحصل على مواصفات قابلة للمقارنة وسعر وتوافر واضح وجولة صادقة تجيب عن أسئلة الرسائل. الحملات تقود لفعل واحد، وإعادة الاستهداف تعيد من شاهد سيارة بعينها.",
    points_en: [
      "Model posts with specs, price and availability buyers can compare",
      "Walkaround video covering exterior, interior and the details that matter",
      "Test drive, visit and message actions kept one tap away",
      "Remarketing by viewed model, judged by qualified leads and bookings",
    ],
    points_ar: [
      "منشورات موديلات بمواصفات وسعر وتوافر يستطيع المشتري مقارنته",
      "فيديو جولة يغطي الخارج والداخل والتفاصيل المهمة",
      "تجربة القيادة والزيارة والرسالة على بعد نقرة واحدة",
      "إعادة استهداف حسب الموديل المشاهد، تُقاس بعملاء مؤهلين وحجوزات",
    ],
  },
  "agency-b2b": {
    focus_en:
      "We position the expertise before we promote it. The offer is named for a specific buyer and problem, cases show the decision and result, and capability content speaks the language of the person who signs. Enquiries are qualified by need, company fit and timing, so the pipeline holds conversations worth having.",
    focus_ar:
      "نضع الخبرة في مكانها قبل الترويج لها. العرض يُسمى لمشترٍ ومشكلة محددين، والحالات تعرض القرار والنتيجة، ومحتوى القدرات يتكلم بلغة من يوقّع. الطلبات تُؤهل حسب الحاجة وملاءمة الشركة والتوقيت، ليحمل خط المبيعات محادثات تستحق الوقت.",
    points_en: [
      "Positioning and identity that hold across decks, site and social",
      "Case stories with challenge, decision and measured result",
      "Content for decision makers, shared where they already read",
      "Qualification questions that filter fit before the first call",
    ],
    points_ar: [
      "تموضع وهوية يصمدان عبر العروض والموقع والسوشيال ميديا",
      "قصص حالات بالتحدي والقرار والنتيجة المقاسة",
      "محتوى لصناع القرار يُنشر حيث يقرأون فعلًا",
      "أسئلة تأهيل تصفي الملاءمة قبل أول مكالمة",
    ],
  },
  "business-management": {
    focus_en:
      "We sell the change, then prove the programme can deliver it. The outcome, who it suits, curriculum, speaker record, dates and price are stated plainly, and free useful content earns the right to ask for enrolment. Follow-up answers the objections that usually delay a decision: time, price and fit.",
    focus_ar:
      "نبيع التغيير، ثم نثبت أن البرنامج قادر على تحقيقه. النتيجة ولمن يناسب والمحتوى وسجل المتحدث والمواعيد والسعر تُذكر بوضوح، والمحتوى المجاني المفيد يكسب حق طلب التسجيل. المتابعة تجيب عن الاعتراضات التي تؤخر القرار غالبًا: الوقت والسعر والملاءمة.",
    points_en: [
      "Programme pages with outcome, curriculum, dates and price logic",
      "Speaker and session creative that shows authority in action",
      "Funnel from free value to application, enrolment or consultation",
      "Follow-up messages that handle time, price and fit objections",
    ],
    points_ar: [
      "صفحات برامج بالنتيجة والمحتوى والمواعيد ومنطق السعر",
      "محتوى إعلاني للمتحدثين وجلسات يظهر المصداقية أثناء العمل",
      "قمع من القيمة المجانية إلى التقديم أو التسجيل أو الاستشارة",
      "رسائل متابعة تعالج اعتراضات الوقت والسعر والملاءمة",
    ],
  },
  "nonprofit-charity": {
    focus_en:
      "We make giving easy to trust. Each appeal states the need, what a donation funds, and one clear action, using stories only with consent and dignity. After the gift, impact reporting shows what changed and invites regular support, so the relationship continues past the campaign.",
    focus_ar:
      "نجعل العطاء سهل الثقة. كل نداء يذكر الحاجة وما يموّله التبرع وفعلًا واحدًا واضحًا، ويستخدم القصص بموافقة وكرامة فقط. وبعد التبرع، يعرض تقرير الأثر ما تغيّر ويدعو إلى دعم منتظم، لتستمر العلاقة بعد الحملة.",
    points_en: [
      "Seasonal and emergency appeals with one clear donation action",
      "Transparent use of funds and impact donors can verify",
      "Stories told with consent, dignity and no shock tactics",
      "Thank-you, impact updates and regular-giving invitations",
    ],
    points_ar: [
      "نداءات موسمية وعاجلة بفعل تبرع واحد واضح",
      "استخدام شفاف للأموال وأثر يستطيع المتبرع التحقق منه",
      "قصص تُروى بموافقة وكرامة ودون أساليب صدمة",
      "شكر وتحديثات أثر ودعوات للدعم المنتظم",
    ],
  },
};

type ArticleSeed = {
  slug: string;
  cat: string;
  date?: string;
  source_name?: string;
  source_url?: string;
  brandCover?: string;
  title_en: string;
  title_ar: string;
  excerpt_en: string;
  excerpt_ar: string;
  body_en: string;
  body_ar: string;
  keyword_en: string;
  keyword_ar: string;
  cover: string;
};
const articleSeeds: ArticleSeed[] = [
  {
    slug: "seo-ai-search-people-first",
    cat: "seo",
    date: "2026-12-13T09:00:00.000Z",
    source_name: "Google Search Central — Optimizing for generative AI features",
    source_url: "https://developers.google.com/search/docs/fundamentals/ai-optimization-guide",
    brandCover: "https://media.triovibe.agency/site/v2/brand/fingerprint-evidence.webp",
    title_en: "SEO in the AI search era: write for people, get found by machines",
    title_ar: "تحسين محركات البحث في زمن بحث الذكاء الاصطناعي: اكتب للناس لتجدك الآلات",
    excerpt_en: "Google says AI search still runs on core SEO. Here is the practical checklist.",
    excerpt_ar:
      "تقول Google إن بحث الذكاء الاصطناعي ما زال يعمل بأساسيات SEO نفسها. هذه قائمة عملية.",
    keyword_en: "SEO AI search",
    keyword_ar: "تحسين محركات البحث والذكاء الاصطناعي",
    cover: "agency-b2b",
    body_en:
      "## The short answer\n\nAI Overviews and AI Mode are built on Google's core ranking and quality systems. Optimizing for AI search is still SEO: helpful, original content on pages Google can crawl and index.\n\n## What actually helps\n\n- Answer one real buyer question per page, in your own words and experience.\n- Organize with clear headings, short paragraphs and useful images.\n- Keep facts, prices and dates accurate and updated.\n- Make sure the page is indexed and eligible to show a snippet.\n\n## What you can skip\n\nGoogle states you do not need special AI text files, extra markup or a separate version of your page for its AI features. Spend that effort on better answers instead.\n\n## A weekly routine\n\n1. Check Search Console for queries where you almost rank.\n2. Improve one page: clearer answer, fresher facts, stronger proof.\n3. Link it from related service and article pages.\n\n## Next step\n\nPick your most visited service page and apply the checklist above before writing anything new.",
    body_ar:
      "## الإجابة المختصرة\n\nملخصات الذكاء الاصطناعي ووضع الذكاء الاصطناعي في Google مبنية على أنظمة الترتيب والجودة الأساسية نفسها. التحسين لبحث الذكاء الاصطناعي ما زال هو SEO: محتوى مفيد وأصلي في صفحات يستطيع Google زحفها وفهرستها.\n\n## ما الذي يساعد فعلًا؟\n\n- أجب عن سؤال حقيقي واحد للمشتري في كل صفحة، بكلماتك وخبرتك.\n- نظم المحتوى بعناوين واضحة وفقرات قصيرة وصور مفيدة.\n- حافظ على دقة الحقائق والأسعار والتواريخ وحدّثها.\n- تأكد أن الصفحة مفهرسة ومؤهلة لعرض مقتطف.\n\n## ما الذي يمكنك تجاوزه؟\n\nتقول Google إنك لا تحتاج ملفات نصية خاصة للذكاء الاصطناعي أو ترميزًا إضافيًا أو نسخة منفصلة من صفحتك لميزاتها. ضع هذا الجهد في إجابات أفضل.\n\n## روتين أسبوعي\n\n1. راجع Search Console عن الاستعلامات التي تقترب فيها من الترتيب.\n2. حسّن صفحة واحدة: إجابة أوضح وحقائق أحدث ودليل أقوى.\n3. اربطها من صفحات الخدمات والمقالات ذات الصلة.\n\n## الخطوة التالية\n\nاختر صفحة الخدمة الأكثر زيارة وطبق القائمة أعلاه قبل كتابة أي شيء جديد.",
  },
  {
    slug: "ai-marketing-keep-your-brand",
    cat: "ai-marketing",
    date: "2026-12-12T09:00:00.000Z",
    source_name: "Google Search Central — Generative AI content guidance",
    source_url: "https://developers.google.com/search/docs/fundamentals/using-gen-ai-content",
    brandCover: "https://media.triovibe.agency/site/v2/brand/evidence-board.webp",
    title_en: "Using AI in marketing without losing your brand voice",
    title_ar: "استخدام الذكاء الاصطناعي في التسويق من غير فقدان صوت علامتك",
    excerpt_en: "AI drafts fast. Your facts, taste and review make it publishable.",
    excerpt_ar: "الذكاء الاصطناعي يكتب بسرعة. حقائقك وذوقك ومراجعتك تجعل الناتج صالحًا للنشر.",
    keyword_en: "AI in marketing",
    keyword_ar: "الذكاء الاصطناعي في التسويق",
    cover: "agency-b2b",
    body_en:
      "## Where AI genuinely helps\n\nResearch structure, first drafts, variations of hooks and captions, summarizing reviews, and turning one idea into formats for each platform.\n\n## Where it hurts\n\nInvented facts, generic claims, and a voice that sounds like every competitor. Google warns that scaled AI content without added value can violate its spam policies, and that outputs must be fact-checked before publishing.\n\n## A safe workflow\n\n1. Start from your own notes, numbers and customer questions.\n2. Let AI draft and vary; never let it invent proof.\n3. A human edits for accuracy, dialect and brand tone.\n4. Publish fewer, stronger pieces instead of daily filler.\n\n## Tell readers how you work\n\nSharing how content was created builds trust. A short note on your process is enough.\n\n## Next step\n\nTake one draft this week and run it through the four steps before it goes live.",
    body_ar:
      "## أين يساعد الذكاء الاصطناعي فعلًا؟\n\nفي هيكلة البحث والمسودات الأولى وتنويعات البدايات والكابشن وتلخيص التقييمات وتحويل فكرة واحدة إلى صيغ لكل منصة.\n\n## أين يضر؟\n\nفي الحقائق المخترعة والادعاءات العامة والصوت الذي يشبه كل المنافسين. تحذر Google من أن المحتوى المولّد على نطاق واسع من غير قيمة مضافة قد يخالف سياسات الرسائل المزعجة، وأن المخرجات يجب التحقق منها قبل النشر.\n\n## طريقة عمل آمنة\n\n1. ابدأ من ملاحظاتك وأرقامك وأسئلة عملائك.\n2. دع الذكاء الاصطناعي يكتب وينوّع، ولا تدعه يخترع دليلًا.\n3. يراجع إنسان الدقة واللهجة ونبرة العلامة.\n4. انشر قطعًا أقل وأقوى بدل حشو يومي.\n\n## أخبر القارئ كيف تعمل\n\nمشاركة طريقة إنشاء المحتوى تبني الثقة. ملاحظة قصيرة عن عمليتك تكفي.\n\n## الخطوة التالية\n\nخذ مسودة واحدة هذا الأسبوع ومررها بالخطوات الأربع قبل النشر.",
  },
  {
    slug: "measure-creative-before-spending",
    cat: "performance-media-buying",
    date: "2026-12-11T09:00:00.000Z",
    source_name: "Think with Google — Creative measurement gap (Google, Kantar, Marketing Week)",
    source_url:
      "https://business.google.com/us/think/measurement/creative-measurement-gap-ai-google-kantar/",
    brandCover: "https://media.triovibe.agency/site/v2/brand/briefcase-growth.webp",
    title_en: "Measure the creative before you scale the budget",
    title_ar: "قِس المحتوى الإعلاني قبل أن تكبّر الميزانية",
    excerpt_en: "Most marketers call creative decisive, fewer measure it. Close that gap first.",
    excerpt_ar:
      "معظم المسوقين يرون المحتوى الإعلاني حاسمًا، وأقل منهم يقيسونه. أغلق هذه الفجوة أولًا.",
    keyword_en: "creative measurement",
    keyword_ar: "قياس المحتوى الإعلاني",
    cover: "products-ecommerce",
    body_en:
      "## The gap\n\nResearch by Google, Kantar and Marketing Week found most marketers see creative quality as a key driver of effectiveness, while fewer than half measure its impact. Production got faster with AI; measurement did not keep up.\n\n## What to measure\n\n- Hook strength: how many stop in the first seconds.\n- Message clarity: can a viewer repeat the offer after one view?\n- Business result: cost per conversation or order, against your margin.\n\n## A simple loop\n\n1. Pre-test two or three hooks before launch.\n2. Launch small, keep the winner, retire the rest.\n3. Record what worked in one shared note so the next campaign starts smarter.\n\n## Next step\n\nBefore raising any budget, name the winning creative and the number that proves it.",
    body_ar:
      "## الفجوة\n\nوجد بحث من Google و Kantar و Marketing Week أن معظم المسوقين يرون جودة المحتوى الإعلاني عاملًا أساسيًا في الفعالية، بينما أقل من النصف يقيسون أثره. الإنتاج أصبح أسرع بالذكاء الاصطناعي، والقياس لم يواكب.\n\n## ما الذي تقيسه؟\n\n- قوة البداية: كم شخصًا يتوقف في أول ثوانٍ؟\n- وضوح الرسالة: هل يستطيع المشاهد تكرار العرض بعد مشاهدة واحدة؟\n- نتيجة العمل: تكلفة المحادثة أو الطلب مقارنة بهامش ربحك.\n\n## حلقة بسيطة\n\n1. اختبر بدايتين أو ثلاثًا قبل الإطلاق.\n2. ابدأ صغيرًا، احتفظ بالفائز، وأوقف الباقي.\n3. سجل ما نجح في ملاحظة مشتركة لتبدأ الحملة التالية أذكى.\n\n## الخطوة التالية\n\nقبل رفع أي ميزانية، سمِّ المحتوى الإعلاني الفائز والرقم الذي يثبته.",
  },
  {
    slug: "content-plan-includes",
    cat: "e-marketing-tips",
    title_en: "What a content plan actually includes before you post anything",
    title_ar: "ما الذي تتضمنه خطة المحتوى قبل النشر؟",
    excerpt_en: "Audience, pillars, formats and a weekly review. That is a content plan.",
    excerpt_ar: "جمهور وركائز وصيغ وقياس أسبوعي. هذه هي خطة المحتوى.",
    keyword_en: "content plan",
    keyword_ar: "خطة محتوى",
    cover: "agency-b2b",
    body_en:
      "## Start with the buyer, not the calendar\n\nMost pages post first and think later. A working content plan names one primary audience, the problem they pay to solve, and the proof they need before they message you.\n\n## The four building blocks\n\nAudience and offer come first. Then content pillars: three to five recurring themes that cover education, proof, offers and behind-the-scenes. Then formats matched to each pillar, and finally a weekly review of saves, shares and conversations, not just likes.\n\n## A simple monthly shape\n\nTwelve short videos, eight designed posts and daily stories is a sustainable starting rhythm for most small brands. Quality of the hook matters more than volume.\n\n## Next step\n\nIf your page posts without a system, download our content plan guide or ask us to build the system with you.",
    body_ar:
      "## ابدأ بالمشتري لا بالتقويم\n\nمعظم الصفحات تنشر أولًا وتفكر لاحقًا. خطة المحتوى التي تعمل تسمي جمهورًا أساسيًا واحدًا، والمشكلة التي يدفع لحلها، والدليل الذي يحتاجه قبل أن يراسلك.\n\n## المكونات الأربعة\n\nالجمهور والعرض أولًا. ثم ركائز المحتوى: ثلاثة إلى خمسة محاور متكررة تغطي التعليم والدليل والعروض وكواليس العمل. ثم صيغ تناسب كل ركيزة، وأخيرًا مراجعة أسبوعية للحفظ والمشاركة والمحادثات، لا للإعجاب فقط.\n\n## شكل شهري بسيط\n\nاثنا عشر فيديو قصيرًا وثمانية منشورات مصممة وقصص يومية إيقاع بداية مستدام لمعظم العلامات الصغيرة. جودة الهوك أهم من الكم.\n\n## الخطوة التالية\n\nإذا كانت صفحتك تنشر بلا نظام، حمّل دليل خطة المحتوى أو اطلب منا بناء النظام معك.",
  },
  {
    slug: "logo-vs-brand-identity",
    cat: "brand-identity",
    title_en: "Logo vs brand identity: what a business actually needs first",
    title_ar: "الشعار أم الهوية البصرية؟ ما الذي تحتاجه أولًا؟",
    excerpt_en: "A logo is one mark. Identity is the system around it.",
    excerpt_ar: "الشعار علامة واحدة. الهوية هي النظام الكامل حولها.",
    keyword_en: "brand identity",
    keyword_ar: "الهوية البصرية",
    cover: "beauty-aesthetics",
    body_en:
      "## The difference in one line\n\nYour logo identifies you. Your identity, type, colour, layout, photography and tone, makes people recognise you before they read the name.\n\n## When a logo alone is enough\n\nIf you are testing an idea with no packaging, signage or ads yet, a clean logo and two colours can carry you for a few months.\n\n## When you need the system\n\nThe moment you print packaging, run ads or open a second branch, inconsistency starts costing trust. That is when identity rules pay for themselves.\n\n## Decision steps\n\nList every place your brand appears this quarter. If it is more than five, build the identity system first and let the logo sit inside it.",
    body_ar:
      "## الفرق في سطر واحد\n\nشعارك يعرّف بك، أما هويتك، الخطوط والألوان والتخطيط والتصوير والنبرة، فتجعل الناس يميزونك قبل قراءة الاسم.\n\n## متى يكفي الشعار وحده؟\n\nإذا كنت تختبر فكرة بلا عبوات أو لافتات أو إعلانات بعد، فقد يكفيك شعار نظيف ولونان لبضعة أشهر.\n\n## متى تحتاج النظام؟\n\nبمجرد طباعة عبوات أو تشغيل إعلانات أو افتتاح فرع ثانٍ، يبدأ عدم الاتساق في تكلفة الثقة. عندها تدفع قواعد الهوية ثمنها بنفسها.\n\n## خطوات القرار\n\nاكتب كل مكان تظهر فيه علامتك هذا الربع. إذا زاد عن خمسة، ابنِ نظام الهوية أولًا ودع الشعار يجلس داخله.",
  },
  {
    slug: "read-meta-ads-results",
    cat: "performance-media-buying",
    title_en: "How to read Meta Ads results: CPA, ROAS, and what to fix first",
    title_ar: "كيف تقرأ نتائج إعلانات Meta: تكلفة النتيجة والعائد وما تصلحه أولًا",
    excerpt_en: "Two numbers decide your next step: scale, fix the ad, or fix the offer.",
    excerpt_ar: "رقمان يحددان خطوتك التالية: التوسع أو إصلاح الإعلان أو العرض.",
    keyword_en: "Meta Ads ROAS CPA",
    keyword_ar: "إعلانات Meta والعائد",
    cover: "products-ecommerce",
    body_en:
      "## CPA first\n\nCost per result tells you what one conversation or order costs. Compare it with your margin, not with a screenshot from another business.\n\n## ROAS second\n\nReturn on ad spend only means something when revenue tracking is honest. A high ROAS on tiny spend is a test result, not a scaling plan.\n\n## Diagnosis order\n\nWeak click rate means the creative or hook. Good clicks with no messages means the landing step or offer. Messages with no sales means qualification and follow-up.\n\n## What to fix first\n\nFix the earliest broken step in that chain, change one variable, and give it enough spend to judge before touching the next.",
    body_ar:
      "## تكلفة النتيجة أولًا\n\nتكلفة النتيجة تخبرك بثمن المحادثة أو الطلب الواحد. قارنها بهامش ربحك، لا بلقطة شاشة من نشاط آخر.\n\n## العائد ثانيًا\n\nالعائد على الإنفاق الإعلاني لا يعني شيئًا إلا إذا كان تتبع الإيراد صادقًا. عائد مرتفع على إنفاق صغير نتيجة اختبار، لا خطة توسع.\n\n## ترتيب التشخيص\n\nنسبة نقر ضعيفة تعني المحتوى الإعلاني أو بداية الإعلان. نقرات جيدة بلا رسائل تعني خطوة الوصول أو العرض. رسائل بلا مبيعات تعني التأهيل والمتابعة.\n\n## ما تصلحه أولًا\n\nأصلح أول خطوة مكسورة في هذه السلسلة، غيّر متغيرًا واحدًا، وامنحه إنفاقًا كافيًا للحكم قبل لمس التالي.",
  },
  {
    slug: "social-media-for-clinics",
    cat: "sector-guides",
    title_en: "Social media for clinics: content that builds trust without medical claims",
    title_ar: "سوشيال ميديا العيادات: محتوى يبني الثقة دون ادعاءات طبية",
    excerpt_en: "Patients choose the clinic they understand and trust.",
    excerpt_ar: "المريض يختار العيادة التي يفهمها ويثق بها.",
    keyword_en: "clinic social media",
    keyword_ar: "سوشيال ميديا العيادات",
    cover: "medical-clinics",
    body_en:
      "## Trust is the product\n\nBefore booking, a patient wants to know who will treat them, what the visit feels like, and what it costs. Content that answers those three questions outperforms discount posts.\n\n## What to publish\n\nDoctor introductions, procedure explainers in plain language, clinic tours, patient journey steps and honest FAQs. Avoid cure promises and exaggerated before-and-after framing.\n\n## Review checklist\n\nEvery post should pass three checks: is it accurate, is it clear to a non-doctor, and does it tell the reader the next step?\n\n## Next step\n\nSee our medical and clinics archive for the kind of work this produces.",
    body_ar:
      "## الثقة هي المنتج\n\nقبل الحجز يريد المريض أن يعرف من سيعالجه، وكيف تبدو الزيارة، وكم تكلف. المحتوى الذي يجيب عن هذه الأسئلة الثلاثة يتفوق على منشورات الخصومات.\n\n## ماذا تنشر؟\n\nتعريف بالأطباء، شرح إجراءات بلغة بسيطة، جولة في العيادة، خطوات رحلة المريض، وأسئلة شائعة صادقة. تجنب وعود الشفاء وإطارات قبل وبعد المبالغ فيها.\n\n## قائمة المراجعة\n\nكل منشور يجب أن يجتاز ثلاثة اختبارات: هل هو دقيق؟ هل هو واضح لغير الطبيب؟ وهل يخبر القارئ بالخطوة التالية؟\n\n## الخطوة التالية\n\nشاهد أرشيف أعمالنا في العيادات والرعاية الصحية لترى نوع العمل الذي ينتجه هذا الأسلوب.",
  },
  {
    slug: "construction-marketing",
    cat: "sector-guides",
    title_en: "Marketing for construction companies: showing work that wins clients",
    title_ar: "تسويق شركات المقاولات: عرض الأعمال التي تكسب العملاء",
    excerpt_en: "Finished projects are your strongest ad, presented as clear proof.",
    excerpt_ar: "أعمالك المنفذة أقوى إعلان، إذا عُرضت كدليل واضح.",
    keyword_en: "construction marketing",
    keyword_ar: "تسويق المقاولات",
    cover: "construction",
    body_en:
      "## Proof over promises\n\nClients award contracts to companies whose finished work they can inspect. Every project post should state location, scope, timeline and one detail that shows craft.\n\n## A project post that works\n\nLead with the strongest finished shot, follow with process and details, close with the result and an invitation to discuss a similar project.\n\n## Consistency wins\n\nA recognisable visual system across site photos, proposals and social posts signals the same care you claim on site.\n\n## Next step\n\nBrowse our construction archive, then tell us about the project you want to win next.",
    body_ar:
      "## الدليل قبل الوعود\n\nالعملاء يمنحون العقود للشركات التي يمكنهم فحص أعمالها المنفذة. كل منشور مشروع يجب أن يذكر الموقع والنطاق والمدة وتفصيلة واحدة تظهر الحرفة.\n\n## منشور مشروع يعمل\n\nابدأ بأقوى لقطة منتهية، تابع بالعملية والتفاصيل، واختم بالنتيجة ودعوة لمناقشة مشروع مشابه.\n\n## الاتساق يكسب\n\nنظام بصري مميز عبر صور الموقع والعروض ومنشورات السوشيال ميديا يرسل نفس العناية التي تدعيها في الموقع.\n\n## الخطوة التالية\n\nتصفح أرشيف أعمالنا في المقاولات، ثم حدثنا عن المشروع الذي تريد كسبه تاليًا.",
  },
  {
    slug: "clicks-no-whatsapp",
    cat: "performance-media-buying",
    title_en: "Why your ads get clicks but no WhatsApp conversations",
    title_ar: "لماذا تأتي النقرات من غير محادثات واتساب؟",
    excerpt_en: "The problem is usually between the click and the first message.",
    excerpt_ar: "المشكلة غالبًا بين النقرة والرسالة الأولى.",
    keyword_en: "WhatsApp ads funnel",
    keyword_ar: "إعلانات واتساب",
    cover: "products-ecommerce",
    body_en:
      "## Check the promise match\n\nIf the ad promises a price or offer the chat opening does not repeat, people leave. The first automated message should restate the offer and ask one easy question.\n\n## Check friction\n\nLong forms, slow replies and asking for ten details up front kill conversations. One tap to chat, one question, fast human reply.\n\n## Check audience quality\n\nBroad targeting buys cheap clicks from people who never buy. Tighten geography and interests around your real buyers.\n\n## What to fix\n\nMeasure click-to-chat rate weekly. Fix the biggest drop first; it is usually the message, not the budget.",
    body_ar:
      "## تحقق من تطابق الوعد\n\nإذا وعد الإعلان بسعر أو عرض لا تكرره بداية المحادثة، يغادر الناس. الرسالة التلقائية الأولى يجب أن تعيد العرض وتطرح سؤالًا واحدًا سهلًا.\n\n## تحقق من الاحتكاك\n\nالنماذج الطويلة والردود البطيئة وطلب عشرة تفاصيل مقدمًا تقتل المحادثات. نقرة واحدة للمحادثة، سؤال واحد، رد بشري سريع.\n\n## تحقق من جودة الجمهور\n\nالاستهداف الواسع يشتري نقرات رخيصة ممن لا يشترون أبدًا. ضيّق الجغرافيا والاهتمامات حول مشتريك الحقيقيين.\n\n## ما تصلحه\n\nقس نسبة النقرة إلى المحادثة أسبوعيًا. أصلح أكبر تسرب أولًا؛ غالبًا الرسالة لا الميزانية.",
  },
  {
    slug: "choose-marketing-agency-egypt-gulf",
    cat: "e-marketing-tips",
    date: "2026-12-13T10:00:00.000Z",
    brandCover: "https://media.triovibe.agency/site/v2/brand/evidence-board.webp",
    title_en: "How to choose a marketing agency in Egypt or the Gulf",
    title_ar: "كيف تختار وكالة تسويق في مصر أو الخليج؟",
    excerpt_en: "Ask for evidence, ownership and a written scope before you ask for a discount.",
    excerpt_ar: "اطلب الدليل والملكية ونطاقًا مكتوبًا قبل أن تطلب خصمًا.",
    keyword_en: "choose marketing agency Egypt Gulf",
    keyword_ar: "اختيار وكالة تسويق مصر الخليج",
    cover: "agency-b2b",
    body_en:
      "## Start from the goal\n\nA good agency asks about your market, audience and target before naming channels. If the first answer is a package with no questions, the package is the product, not your growth.\n\n## Evidence to request\n\n- Cases with a named result and how it was measured.\n- Work in your sector, shown as an archive you can browse.\n- A written scope: deliverables, quantities, dates and what is excluded.\n\n## Ownership and money\n\nAd accounts, pages and the website should stay in your name. Ask what the fee covers, what ad spend covers, and what happens if you stop.\n\n## The first step\n\nSend your goal and current constraint. A serious reply recommends a first move and says what it would prove.",
    body_ar:
      "## ابدأ من الهدف\n\nالوكالة الجيدة تسأل عن سوقك وجمهورك وهدفك قبل تسمية القنوات. إذا كان أول جواب باقة بلا أسئلة، فالباقة هي المنتج لا نموّك.\n\n## الدليل الذي تطلبه\n\n- حالات بنتيجة مسماة وكيف قِيست.\n- أعمال في قطاعك معروضة كأرشيف تستطيع تصفحه.\n- نطاق مكتوب: المخرجات والكميات والمواعيد وما هو غير مشمول.\n\n## الملكية والمال\n\nحسابات الإعلانات والصفحات والموقع يجب أن تبقى باسمك. اسأل عما تغطيه الأتعاب، وما تغطيه ميزانية الإعلانات، وماذا يحدث إذا توقفت.\n\n## الخطوة الأولى\n\nأرسل هدفك وعائقك الحالي. الرد الجاد يقترح خطوة أولى ويوضح ما الذي ستثبته.",
  },
  {
    slug: "clinic-lead-cost-method",
    cat: "sector-guides",
    date: "2026-12-13T11:00:00.000Z",
    brandCover: "https://media.triovibe.agency/site/v2/brand/fingerprint-evidence.webp",
    title_en: "Clinic lead cost: how to calculate it without guessing",
    title_ar: "تكلفة عميل العيادة المحتمل: كيف تحسبها من غير تخمين؟",
    excerpt_en: "No universal number exists. Here is the method that gives you yours.",
    excerpt_ar: "لا يوجد رقم واحد يناسب الجميع. هذه الطريقة التي تعطيك رقمك.",
    keyword_en: "clinic lead cost",
    keyword_ar: "تكلفة عميل العيادة",
    cover: "medical-clinics",
    body_en:
      "## Why quoted averages mislead\n\nLead cost moves with city, specialty, offer and how qualified a lead must be. A number copied from another clinic cannot plan your budget.\n\n## The method\n\n1. Define a qualified lead: right area, right service, reachable, and intending to book.\n2. Track spend, conversations and bookings separately; do not merge them.\n3. Divide spend by qualified leads, then by actual bookings. The second number is the one that pays salaries.\n\n## What lowers it\n\nA clearer offer, faster replies, and content that answers price and visit questions before the chat starts.\n\n## Next step\n\nRun one small test with clean tracking before comparing any agency quote.",
    body_ar:
      "## لماذا تضلل المتوسطات المنقولة؟\n\nتكلفة العميل المحتمل تتحرك حسب المدينة والتخصص والعرض ودرجة التأهيل المطلوبة. رقم منسوخ من عيادة أخرى لا يخطط ميزانيتك.\n\n## الطريقة\n\n1. عرّف العميل المؤهل: منطقة صحيحة، خدمة صحيحة، يمكن الوصول إليه، وينوي الحجز.\n2. تتبع الإنفاق والمحادثات والحجوزات منفصلة، ولا تدمجها.\n3. اقسم الإنفاق على العملاء المؤهلين، ثم على الحجوزات الفعلية. الرقم الثاني هو الذي يدفع الرواتب.\n\n## ما الذي يخفضها؟\n\nعرض أوضح، ردود أسرع، ومحتوى يجيب عن أسئلة السعر والزيارة قبل بدء المحادثة.\n\n## الخطوة التالية\n\nشغّل اختبارًا صغيرًا واحدًا بتتبع نظيف قبل مقارنة أي عرض وكالة.",
  },
  ...ogArticleSeeds,
];
export const fallbackCategories = [
  ["seo", "SEO", "تحسين محركات البحث"],
  ["ai-marketing", "AI in Marketing", "الذكاء الاصطناعي في التسويق"],
  ["e-marketing-tips", "E-Marketing Tips", "نصائح التسويق الإلكتروني"],
  ["brand-identity", "Brand Identity", "الهوية البصرية"],
  ["performance-media-buying", "Performance & Media Buying", "الأداء وشراء الإعلانات"],
  ["sector-guides", "Sector Guides", "أدلة القطاعات"],
].map(([slug, title_en, title_ar], i) => ({
  id: `fallback-cat-${slug}`,
  slug,
  title_en,
  title_ar,
  sort_order: i + 1,
  visible: true,
  created_at: now,
  updated_at: now,
})) as unknown as Tables<"article_categories">[];
export const articleCoverSector: Record<string, string> = Object.fromEntries(
  articleSeeds.map((a) => [a.slug, a.cover]),
);
// Every article cover is a generated brand-identity creative in
// public/articles/generated/ (compressed WebP, 1200x675) — never an old
// sector-archive photo or a placeholder.
// Each article links to ONE relevant service, sector and market page
// (plus two related articles) instead of generic first-three lists.
// The 11 hand-written articles keep their hand-picked service/sector/
// market; the 48 transferred ones are matched topically from their own
// category/role/title/excerpt/keyword against the existing service
// and sector catalogue (src/lib/article-links.ts) — no market rotation
// by index, no first-two-in-category related list, and related links
// are balanced across all 59 articles so none is left orphaned.
const ogRoleBySlug = new Map(ogArticleSeeds.map((a) => [a.slug, a.role]));
// These six seeds exist in code but are NOT published (their DB rows
// are unpublished/hidden, so the article route 404s). They must never
// be linked to: related-article lists and service/sector article
// picks are built from linkableArticles only, and listing surfaces
// (insights/home/sitemap/RSS) already drop them via the DB
// suppression check. Remove a slug here only when it is published.
export const UNPUBLISHED_FALLBACK_SLUGS = new Set([
  "clicks-no-whatsapp",
  "construction-marketing",
  "content-plan-includes",
  "logo-vs-brand-identity",
  "read-meta-ads-results",
  "social-media-for-clinics",
]);
export const linkableArticles: LinkableArticle[] = articleSeeds
  .filter((a) => !UNPUBLISHED_FALLBACK_SLUGS.has(a.slug))
  .map((a) => ({
    slug: a.slug,
    cat: a.cat,
    role: ogRoleBySlug.get(a.slug),
    title_en: a.title_en,
    excerpt_en: a.excerpt_en,
    keyword_en: a.keyword_en,
    cover: a.cover,
  }));
const linkableServices = fallbackServices.map((s) => ({
  slug: s.slug,
  discipline: s.discipline,
  title_en: s.title_en,
  intro_en: s.intro_en,
  role: ogServiceBySlug.get(s.slug)?.role,
}));
const relatedBySlug = buildRelatedArticles(linkableArticles, 2);
export const articleLinks: Record<
  string,
  { service: string; sector: string; market: string; related: string[] }
> = {
  "seo-ai-search-people-first": {
    service: "marketing-strategy",
    sector: "agency-b2b",
    market: "uae",
    related: ["ai-marketing-keep-your-brand", "choose-marketing-agency-egypt-gulf"],
  },
  "ai-marketing-keep-your-brand": {
    service: "content-creation",
    sector: "agency-b2b",
    market: "saudi-arabia",
    related: ["seo-ai-search-people-first", "choose-marketing-agency-egypt-gulf"],
  },
  "measure-creative-before-spending": {
    service: "creative-strategy",
    sector: "products-ecommerce",
    market: "saudi-arabia",
    related: ["seo-ai-search-people-first", "choose-marketing-agency-egypt-gulf"],
  },
  "content-plan-includes": {
    service: "social-media-management",
    sector: "beauty-aesthetics",
    market: "egypt",
    related: ["ai-marketing-keep-your-brand", "clinic-lead-cost-method"],
  },
  "logo-vs-brand-identity": {
    service: "brand-identity",
    sector: "beauty-aesthetics",
    market: "uae",
    related: ["choose-marketing-agency-egypt-gulf", "ai-marketing-keep-your-brand"],
  },
  "read-meta-ads-results": {
    service: "media-buying",
    sector: "products-ecommerce",
    market: "egypt",
    related: ["measure-creative-before-spending", "clinic-lead-cost-method"],
  },
  "social-media-for-clinics": {
    service: "social-media-management",
    sector: "medical-clinics",
    market: "saudi-arabia",
    related: ["clinic-lead-cost-method", "ai-marketing-keep-your-brand"],
  },
  "construction-marketing": {
    service: "branding-strategy",
    sector: "construction",
    market: "saudi-arabia",
    related: ["choose-marketing-agency-egypt-gulf", "ai-marketing-keep-your-brand"],
  },
  "clicks-no-whatsapp": {
    service: "paid-advertising",
    sector: "products-ecommerce",
    market: "egypt",
    related: ["measure-creative-before-spending", "clinic-lead-cost-method"],
  },
  "choose-marketing-agency-egypt-gulf": {
    service: "marketing-strategy",
    sector: "agency-b2b",
    market: "uae",
    related: ["seo-ai-search-people-first", "ai-marketing-keep-your-brand"],
  },
  "clinic-lead-cost-method": {
    service: "media-buying",
    sector: "medical-clinics",
    market: "egypt",
    related: ["measure-creative-before-spending", "choose-marketing-agency-egypt-gulf"],
  },
};
for (const article of linkableArticles) {
  if (articleLinks[article.slug]) continue; // hand-picked above
  articleLinks[article.slug] = {
    service: bestServiceForArticle(article, linkableServices),
    sector: sectorForArticle(article, fallbackSectors, "agency-b2b"),
    // Home market unless the article itself names another one.
    market: marketForArticle(article, "egypt"),
    related: relatedBySlug.get(article.slug) ?? [],
  };
}
// Related links are scored and balanced across the whole catalogue
// (manual articles included) so inbound links spread instead of
// concentrating on the first articles in each category.
for (const article of linkableArticles)
  articleLinks[article.slug]!.related = relatedBySlug.get(article.slug) ?? [];

// Moved to article-brand-cover.ts so route head() functions do not
// pull this catalogue into the entry chunk; re-exported for callers
// that already import the catalogue.
export { articleBrandCover } from "./article-brand-cover";
// Per-article depth: each piece gets its own mistakes, checklist and FAQ,
// written for its topic. (Previously one identical template was appended to
// every article, which read as filler and duplicated across the site.)
const articleExtra: Record<string, { en: string; ar: string }> = {
  "content-plan-includes": {
    en: `\n\n## Mistakes that empty a content plan\n\n- Filling the calendar before naming the audience, so every post speaks to no one in particular.\n- Five pillars that are really one topic repeated, leaving offers and proof unpublished for weeks.\n- Judging the plan by likes while saves, shares and conversations go uncounted.\n\n## A weekly review that takes twenty minutes\n\n1. Which post earned the most saves and conversations, and what was its hook?\n2. Which pillar is missing this week: education, proof, offer or behind-the-scenes?\n3. What is the one offer next week, and which posts lead to it?`,
    ar: `\n\n## أخطاء تفرغ خطة المحتوى\n\n- ملء التقويم قبل تسمية الجمهور، فيخاطب كل منشور لا أحد تحديدًا.\n- خمس ركائز هي في الحقيقة موضوع واحد مكرر، فتغيب العروض والدليل أسابيع.\n- الحكم على الخطة بالإعجاب، مع تجاهل الحفظ والمشاركة والمحادثات.\n\n## مراجعة أسبوعية في عشرين دقيقة\n\n1. أي منشور حقق أعلى حفظ ومحادثات، وما كان هوكه؟\n2. أي ركيزة غائبة هذا الأسبوع: تعليم أم دليل أم عرض أم كواليس؟\n3. ما العرض الواحد للأسبوع التالي، وأي منشورات تقود إليه؟`,
  },
  "logo-vs-brand-identity": {
    en: `\n\n## Signs the logo alone has stopped working\n\n- Every designer you hire invents a new look because there are no rules to follow.\n- Packaging, signage and posts look like three different businesses.\n- Customers recognise competitors faster than you in the same feed.\n\n## What an identity system settles\n\nColour and type choices, layout habits, photography direction and tone of voice. Once those are fixed, each new asset takes hours instead of arguments.`,
    ar: `\n\n## علامات أن الشعار وحده توقف عن العمل\n\n- كل مصمم توظفه يخترع شكلًا جديدًا لأنه لا توجد قواعد يتبعها.\n- العبوات واللافتات والمنشورات تبدو كثلاثة أنشطة مختلفة.\n- العملاء يميزون المنافسين أسرع منك في الفيد نفسه.\n\n## ما الذي يحسمه نظام الهوية؟\n\nاختيارات الألوان والخطوط، وعادات التخطيط، واتجاه التصوير، ونبرة الصوت. بعد تثبيتها يأخذ كل أصل جديد ساعات بدل الجدال.`,
  },
  "read-meta-ads-results": {
    en: `\n\n## Numbers that mislead\n\n- Cheap clicks from broad targeting that never message or buy.\n- ROAS calculated on revenue the platform cannot actually see.\n- Judging a test after a few hours of spend instead of a fair sample.\n\n## A fair test, step by step\n\n1. Set the target cost per result from your margin before launching.\n2. Change one variable at a time: hook, audience or offer.\n3. Give each test enough spend to reach a decision, then kill or scale.`,
    ar: `\n\n## أرقام تضلل\n\n- نقرات رخيصة من استهداف واسع لا تراسل ولا تشتري أبدًا.\n- عائد محسوب على إيراد لا تستطيع المنصة رؤيته فعلًا.\n- الحكم على اختبار بعد ساعات إنفاق بدل عينة عادلة.\n\n## اختبار عادل خطوة بخطوة\n\n1. حدد تكلفة النتيجة المستهدفة من هامش ربحك قبل الإطلاق.\n2. غيّر متغيرًا واحدًا في كل مرة: الهوك أو الجمهور أو العرض.\n3. امنح كل اختبار إنفاقًا يكفي لقرار، ثم أوقف أو وسّع.`,
  },
  "social-media-for-clinics": {
    en: `\n\n## Content that quietly loses patients\n\n- Discount posts with no doctor, no space and no explanation of the visit.\n- Before-and-after framing that promises more than medicine can.\n- Replies that take a day while the patient books elsewhere.\n\n## A month of clinic content\n\nDoctor introductions, two procedure explainers, a clinic tour, patient-journey steps and honest answers to the questions reception hears daily.`,
    ar: `\n\n## محتوى يخسر المرضى بهدوء\n\n- منشورات خصومات بلا طبيب ولا مكان ولا شرح للزيارة.\n- إطارات قبل وبعد تعد بأكثر مما يستطيع الطب.\n- ردود تستغرق يومًا بينما يحجز المريض في مكان آخر.\n\n## شهر من محتوى العيادة\n\nتعريف بالأطباء، شرحان لإجراءين، جولة في العيادة، خطوات رحلة المريض، وإجابات صادقة عن أسئلة يسمعها الاستقبال يوميًا.`,
  },
  "construction-marketing": {
    en: `\n\n## Why project photos underperform\n\n- Finished shots with no location, scope or timeline read as stock images.\n- Process photos dumped without the result they led to.\n- A feed that looks nothing like the proposals clients receive.\n\n## The project post structure\n\n1. Strongest finished shot first.\n2. Scope, location and duration in the caption.\n3. One craft detail, then an invitation to discuss a similar project.`,
    ar: `\n\n## لماذا تضعف صور المشروعات؟\n\n- لقطات منتهية بلا موقع أو نطاق أو مدة تبدو صورًا جاهزة.\n- صور عملية مكدسة دون النتيجة التي قادت إليها.\n- فيد لا يشبه العروض التي يستلمها العملاء.\n\n## بنية منشور المشروع\n\n1. أقوى لقطة منتهية أولًا.\n2. النطاق والموقع والمدة في الكابشن.\n3. تفصيلة حرفة واحدة، ثم دعوة لمناقشة مشروع مشابه.`,
  },
  "clicks-no-whatsapp": {
    en: `\n\n## Where the conversation dies\n\n- The ad promises one price, the chat opens with another.\n- The first reply asks ten questions before answering one.\n- Slow replies outside working hours with no holding message.\n\n## Fix the first sixty seconds\n\n1. Restate the offer in the opening message.\n2. Ask one easy question with tap-to-answer options.\n3. Reply fast, or set an honest expectation of when you will.`,
    ar: `\n\n## أين تموت المحادثة؟\n\n- الإعلان يعد بسعر، والمحادثة تبدأ بسعر آخر.\n- الرد الأول يطرح عشرة أسئلة قبل إجابة سؤال واحد.\n- ردود بطيئة خارج ساعات العمل دون رسالة انتظار صادقة.\n\n## أصلح أول ستين ثانية\n\n1. أعد العرض في رسالة الافتتاح.\n2. اطرح سؤالًا واحدًا سهلًا بخيارات تُنقر للإجابة.\n3. رد بسرعة، أو ضع توقعًا صادقًا لموعد الرد.`,
  },
};

const extraEn = (a: ArticleSeed) => articleExtra[a.slug]?.en ?? "";
const extraAr = (a: ArticleSeed) => articleExtra[a.slug]?.ar ?? "";
export const fallbackArticles = articleSeeds.map((a, i) => ({
  id: `fallback-article-${a.slug}`,
  slug_en: a.slug,
  slug_ar: a.slug,
  title_en: a.title_en,
  title_ar: a.title_ar,
  excerpt_en: a.excerpt_en,
  excerpt_ar: a.excerpt_ar,
  body_en: a.body_en + extraEn(a),
  body_ar: a.body_ar + extraAr(a),
  category_id: `fallback-cat-${a.cat}`,
  author_id: null,
  cover_media_id: null,
  featured: i === 0,
  status: "published",
  visible: true,
  published_at: a.date || null,
  news_date: a.date ? a.date.slice(0, 10) : null,
  primary_keyword_en: a.keyword_en,
  primary_keyword_ar: a.keyword_ar,
  search_intent_en: a.keyword_en,
  search_intent_ar: a.keyword_ar,
  seo_title_en: a.title_en,
  seo_title_ar: a.title_ar,
  seo_description_en: a.excerpt_en,
  seo_description_ar: a.excerpt_ar,
  source_name: a.source_name ?? null,
  source_url: a.source_url ?? null,
  sort_order: i + 1,
  created_at: now,
  updated_at: now,
})) as unknown as Tables<"articles">[];

// Service/sector pages link the articles that actually belong to them
// (related-service link first, then topical match), instead of the
// catalogue's first two articles on every page.
export function fallbackArticlesForService(serviceSlug: string, limit = 2) {
  const service = linkableServices.find((s) => s.slug === serviceSlug);
  if (!service) return fallbackArticles.slice(0, limit);
  const slugs = articleSlugsForService(
    service,
    linkableArticles,
    (slug) => articleLinks[slug]?.service,
    limit,
  );
  return slugs.map((slug) => fallbackArticles.find((a) => a.slug_en === slug)!).filter(Boolean);
}

export function fallbackArticlesForSector(sectorSlug: string, limit = 2) {
  const slugs = articleSlugsForSector(
    sectorSlug,
    linkableArticles,
    (slug) => articleLinks[slug]?.sector,
    limit,
  );
  return slugs.map((slug) => fallbackArticles.find((a) => a.slug_en === slug)!).filter(Boolean);
}
