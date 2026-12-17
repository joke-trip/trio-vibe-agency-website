// Full services taxonomy transferred from the owner's previous site
// (ogagencye.com), excluding Events & Exhibitions / parties entirely.
// 37 sub-services in 4 groups: 24 primary + 13 nested under a parent.
// Presentation follows the old site's mechanics (one character per
// speciality, case-file order, choose-by-situation) with Trio Vibe's
// detective identity: every service maps to a detective role and an
// investigation prop from the owner's Drive asset set.
export type OgService = {
  slug: string; discipline: "Strategy" | "Brand" | "Content" | "Web";
  group: "strategy" | "brand" | "content" | "web"; nested?: boolean;
  title_en: string; title_ar: string; intro_en: string; intro_ar: string;
  role: string; prop: string;
};
const S = (slug: string, discipline: OgService["discipline"], group: OgService["group"], nested: boolean, title_en: string, title_ar: string, intro_en: string, intro_ar: string, role: string, prop: string): OgService =>
  ({ slug, discipline, group, nested, title_en, title_ar, intro_en, intro_ar, role, prop });

export const ogServices: OgService[] = [
  // 01 Marketing & Strategy
  S("market-research", "Strategy", "strategy", false, "Market & Competitor Research", "أبحاث السوق والمنافسين", "Market size, demand, competitors and gaps read before you invest.", "بنقرا حجم السوق والطلب والمنافسين والفجوات قبل ما تستثمر.", "market-strategist", "https://media.triovibe.agency/site/v2/brand/prop-magnifier.webp"),
  S("customer-research", "Strategy", "strategy", false, "Customer Research & Segmentation", "أبحاث العملاء والشرائح", "Who buys, who decides, why they choose you and where you lose them.", "مين بيشتري، ومين بيقرر، وليه بيختارك، وفين بتخسره.", "market-strategist", "https://media.triovibe.agency/site/v2/brand/prop-folder.webp"),
  S("marketing-audits", "Strategy", "strategy", false, "Marketing, Brand & CX Audits", "مراجعة التسويق والعلامة وتجربة العميل", "An honest review of your current brand, marketing and customer experience.", "مراجعة صريحة لوضع علامتك وتسويقك وتجربة عميلك دلوقتي.", "market-strategist", "https://media.triovibe.agency/site/v2/brand/detective-inspecting.webp"),
  S("pricing-strategy", "Strategy", "strategy", true, "Pricing Strategy", "استراتيجية التسعير", "Pricing decided from market, value and margin — not from competitors alone.", "تسعير مبني على السوق والقيمة والهامش، مش على أسعار المنافسين بس.", "market-strategist", "https://media.triovibe.agency/site/v2/brand/prop-stopwatch.webp"),
  S("launch-market-entry", "Strategy", "strategy", false, "Launch & Market Entry Strategy", "استراتيجية الإطلاق ودخول الأسواق", "A launch or new-country entry plan sequenced step by step.", "خطة إطلاق أو دخول سوق جديد، مرتبة خطوة بخطوة.", "account-lead", "https://media.triovibe.agency/site/v2/brand/prop-map.webp"),
  S("outsourced-marketing-team", "Strategy", "strategy", false, "Outsourced Marketing Team", "فريق تسويق خارجي", "Your monthly marketing run: plan, coordinate, execute and review.", "بنشغّل تسويقك كل شهر: تخطيط وتنسيق وتنفيذ ومراجعة.", "account-lead", "https://media.triovibe.agency/site/v2/brand/prop-briefcase.webp"),
  // 02 Branding & Design
  S("naming-verbal-identity", "Brand", "brand", false, "Naming & Verbal Identity", "التسمية والهوية اللفظية", "Names, messages, voice and taglines in Arabic and English.", "أسماء ورسائل ونبرة كلام واضحة بالعربي والإنجليزي.", "brand-architect", "https://media.triovibe.agency/site/v2/brand/prop-typewriter.webp"),
  S("interior-space-design", "Brand", "brand", false, "Interior & Brand Space Design", "تصميم المساحات وحضور العلامة في المكان", "Your brand present in the shop, café or office, as build direction.", "علامتك حاضرة في المحل أو الكافيه أو المكتب، باتجاه تنفيذ واضح.", "experience-designer", "https://media.triovibe.agency/site/v2/brand/prop-map.webp"),
  S("packaging-design", "Brand", "brand", false, "Packaging Design", "تصميم العبوات والتغليف", "Packs, labels and variants designed print-ready.", "عبوات وملصقات ونسخ جاهزة للطباعة.", "brand-architect", "https://media.triovibe.agency/site/v2/brand/prop-stamp.webp"),
  S("company-profiles-presentations", "Brand", "brand", false, "Company Profiles & Presentations", "بروفايلات الشركات والعروض التقديمية", "Profiles and sales decks written and designed to persuade.", "بروفايل وعروض بيع مكتوبة ومصممة تقنع العميل.", "brand-architect", "https://media.triovibe.agency/site/v2/brand/prop-folder.webp"),
  S("pitch-deck-design", "Brand", "brand", true, "Pitch Deck Design", "تصميم عروض المستثمرين", "An investor deck that carries your numbers and story clearly.", "عرض مستثمرين بيحكي قصتك وأرقامك بوضوح.", "account-lead", "https://media.triovibe.agency/site/v2/brand/prop-briefcase.webp"),
  S("print-design-production", "Brand", "brand", false, "Print Design & Production", "تصميم وتنفيذ المطبوعات", "Print designed on-brand and followed through to delivery.", "مطبوعات على هويتك، وبنتابعها لحد التسليم.", "brand-architect", "https://media.triovibe.agency/site/v2/brand/prop-stamp.webp"),
  // 03 Content & Digital Marketing
  S("photo-video-production", "Content", "content", false, "Photography & Video Production", "التصوير وإنتاج الفيديو", "Photography, brand films, ad films and reels produced end to end.", "تصوير وأفلام للعلامة وإعلانات وريلز، بإنتاج كامل.", "content-producer", "https://media.triovibe.agency/site/v2/brand/prop-camera.webp"),
  S("motion-graphics", "Content", "content", true, "Motion Graphics", "الموشن جرافيك", "Animated graphics that explain and sell in seconds.", "رسوم متحركة بتشرح وتبيع في ثواني.", "content-producer", "https://media.triovibe.agency/site/v2/brand/prop-camera.webp"),
  S("ugc-content-production", "Content", "content", true, "UGC Content Production", "إنتاج محتوى UGC", "Creator-shot content directed to your offer and proof.", "محتوى من صنّاع محتوى، موجّه لعرضك والدليل اللي عندك.", "content-producer", "https://media.triovibe.agency/site/v2/brand/prop-microphone.webp"),
  S("google-ads", "Content", "content", true, "Google Ads Management", "إدارة إعلانات Google", "Search and display campaigns on Google, judged by cost per result.", "حملات بحث وعرض على Google، وبنقيسها بتكلفة النتيجة.", "media-planner", "https://media.triovibe.agency/site/v2/brand/prop-magnifier.webp"),
  S("social-media-ads", "Content", "content", true, "Social Media Advertising", "إعلانات السوشيال ميديا", "Paid social campaigns measured by conversations and orders.", "حملات سوشيال مدفوعة، وبنقيسها بالمحادثات والطلبات.", "media-planner", "https://media.triovibe.agency/site/v2/brand/prop-telephone.webp"),
  S("tv-radio-outdoor-advertising", "Content", "content", true, "TV, Radio & Outdoor Advertising", "إعلانات التلفزيون والراديو والخارجية", "Broadcast and outdoor buying with a written scope and placement plan.", "شراء إعلانات تلفزيون وراديو وخارجية، بنطاق مكتوب وخطة مواضع واضحة.", "media-planner", "https://media.triovibe.agency/site/v2/brand/prop-microphone.webp"),
  S("seo", "Content", "content", false, "SEO", "السيو (تحسين محركات البحث)", "Be found for what you offer, in Arabic and English.", "تظهر في البحث لما العميل يدور على اللي بتقدمه، بالعربي والإنجليزي.", "digital-engineer", "https://media.triovibe.agency/site/v2/brand/prop-magnifier.webp"),
  S("local-seo", "Content", "content", true, "Local SEO", "السيو المحلي", "Maps and local presence kept accurate where nearby clients check you.", "حضور محلي وخرائط دقيقة، عشان العميل القريب يلاقيك صح.", "digital-engineer", "https://media.triovibe.agency/site/v2/brand/prop-map.webp"),
  S("technical-seo", "Content", "content", true, "Technical SEO", "السيو التقني", "Crawl, speed and structure fixed so search engines can read you.", "بنصلح الزحف والسرعة والبنية عشان محركات البحث تقرا موقعك صح.", "digital-engineer", "https://media.triovibe.agency/site/v2/brand/prop-folder.webp"),
  S("customer-communications", "Content", "content", false, "Customer Communications, Automation & Retention", "تواصل العملاء والأتمتة والاحتفاظ", "Follow-up, loyalty and automated messages that bring clients back.", "متابعة وولاء ورسائل تلقائية ترجّع العملاء ليك.", "community-builder", "https://media.triovibe.agency/site/v2/brand/prop-envelope.webp"),
  S("email-marketing", "Content", "content", true, "Email Marketing", "التسويق بالبريد الإلكتروني", "Email campaigns and flows written to be opened and acted on.", "حملات ورسائل بريد مكتوبة تتفتح وتحرّك العميل.", "community-builder", "https://media.triovibe.agency/site/v2/brand/prop-envelope.webp"),
  S("whatsapp-marketing", "Content", "content", true, "WhatsApp Marketing", "التسويق عبر واتساب", "WhatsApp campaigns and flows that respect consent and timing.", "حملات ورسائل واتساب بتحترم موافقة العميل والتوقيت المناسب.", "community-builder", "https://media.triovibe.agency/site/v2/brand/prop-telephone.webp"),
  S("analytics-conversion", "Content", "content", false, "Marketing Analytics & Conversion Optimisation", "التحليلات وتحسين التحويل", "Tracking, dashboards, channel contribution and conversion tests.", "تتبع ولوحات متابعة وقياس لكل قناة واختبارات تحويل.", "digital-engineer", "https://media.triovibe.agency/site/v2/brand/prop-stopwatch.webp"),
  // 04 Websites & Apps
  S("website-design-development", "Web", "web", false, "Website Design & Development", "تصميم وتطوير المواقع", "Company websites built around the visitor's next step, ready to update.", "مواقع شركات مبنية حوالين خطوة الزائر الجاية، وسهلة التحديث.", "experience-designer", "https://media.triovibe.agency/site/v2/brand/prop-folder.webp"),
  S("landing-pages", "Web", "web", true, "Landing Page Design", "تصميم صفحات الهبوط", "One campaign, one action: a page built to convert.", "حملة واحدة وهدف واحد: صفحة مبنية عشان تحوّل الزائر لعميل.", "experience-designer", "https://media.triovibe.agency/site/v2/brand/prop-exhibit-tag.webp"),
  S("ecommerce", "Web", "web", false, "E-commerce Development", "تطوير المتاجر الإلكترونية", "From product page to checkout, on phone and desktop.", "من صفحة المنتج لحد الدفع، على الموبايل والديسكتوب.", "experience-designer", "https://media.triovibe.agency/site/v2/brand/prop-briefcase.webp"),
  S("mobile-apps", "Web", "web", false, "Mobile App Development", "تطوير تطبيقات الهاتف", "iOS and Android: design, build, publish and support, scoped in writing.", "iOS وAndroid: تصميم وبناء ونشر ودعم، وكل ده بنطاق مكتوب.", "experience-designer", "https://media.triovibe.agency/site/v2/brand/detective-mobile.webp"),
  S("website-maintenance-hosting", "Web", "web", false, "Website Maintenance & Hosting", "صيانة واستضافة المواقع", "Hosting, updates, backups, domain, email and edits handled for you.", "استضافة وتحديثات ونسخ احتياطي ودومين وبريد وتعديلات، بنشيلها عنك.", "digital-engineer", "https://media.triovibe.agency/site/v2/brand/prop-stamp.webp"),
];

export const ogServiceBySlug = new Map(ogServices.map((s) => [s.slug, s]));

/** Deliverables per transferred service, derived from its scope line. */
// SEO services get SEO deliverables, not the generic Content template:
// the Arabic SEO page used to talk about social presence, posting and
// saves/shares because it inherited the discipline copy. Types of work
// only — no ranking promises, no invented counts.
const SEO_INCLUDES: Record<string, { en: string[]; ar: string[] }> = {
  seo: {
    en: [
      "Keyword and search-intent research in Arabic and English, mapped to your service pages",
      "On-page fixes: titles, headings, internal links and page structure search engines can read",
      "Content briefs for the pages that should answer what your customers actually search",
      "Search Console and ranking checks reported against enquiries, not vanity positions",
    ],
    ar: [
      "بحث كلمات مفتاحية ونية بحث بالعربي والإنجليزي، مربوط بصفحات خدماتك",
      "إصلاحات داخل الصفحة: العناوين والعناوين الفرعية والروابط الداخلية وبنية تقراها محركات البحث",
      "موجزات محتوى للصفحات اللي المفروض تجاوب على اللي عميلك بيدور عليه فعلًا",
      "متابعة Search Console والترتيب مقابل الاستفسارات، مش مراكز للعرض",
    ],
  },
  "local-seo": {
    en: [
      "Google Business Profile set up and kept accurate: categories, services, photos and hours",
      "Name, address and phone kept identical everywhere your business is listed",
      "Local landing content for the areas you actually serve",
      "Review replies and local visibility checks reported monthly",
    ],
    ar: [
      "إعداد ملف النشاط على Google والحفاظ على دقته: التصنيفات والخدمات والصور والمواعيد",
      "الاسم والعنوان ورقم الهاتف ثابتين في كل مكان نشاطك مسجل فيه",
      "محتوى محلي للمناطق اللي بتخدمها فعلًا",
      "ردود على التقييمات وفحص للظهور المحلي بتقرير شهري",
    ],
  },
  "technical-seo": {
    en: [
      "Crawl and indexation audit: what search engines can reach, and what they cannot",
      "Speed and Core Web Vitals fixes on the pages that bring enquiries",
      "Sitemap, canonical and structured-data checks so pages are understood correctly",
      "A before/after report measured the same way, so the fix is provable",
    ],
    ar: [
      "مراجعة الزحف والفهرسة: إيه اللي محركات البحث تقدر توصله وإيه اللي لأ",
      "إصلاحات سرعة وCore Web Vitals على الصفحات اللي بتجيب استفسارات",
      "فحص خريطة الموقع والروابط الأساسية والبيانات المنظمة عشان الصفحات تتفهم صح",
      "تقرير قبل وبعد بنفس طريقة القياس، عشان الإصلاح يبقى قابل للإثبات",
    ],
  },
};

export function ogServiceIncludes(s: OgService): { en: string[]; ar: string[] } {
  const seoIncludes = SEO_INCLUDES[s.slug];
  if (seoIncludes) return seoIncludes;
  // Each service's own scope line leads, so the cards differ per service
  // instead of repeating one template; the rest states how the work runs.
  const focus: Record<OgService["discipline"], { en: string; ar: string }> = {
    Strategy: { en: "Findings and decisions documented, not left in chat threads", ar: "نتائج وقرارات موثقة، مش سايبينها في محادثات متفرقة" },
    Brand: { en: "Source files and usage rules your team can apply without us", ar: "ملفات مصدر وقواعد استخدام يقدر فريقك يطبقها من غيرنا" },
    Content: { en: "Production in reviewable batches with one accountable lead", ar: "تنفيذ على دفعات تقدر تراجعها، ومسؤول واحد عن الملف" },
    Web: { en: "Built mobile-first, tested on phone and desktop before handover", ar: "مبني للموبايل أولًا، ومتجرب على الهاتف والديسكتوب قبل التسليم" },
  };
  return {
    en: [
      s.intro_en,
      focus[s.discipline].en,
      `A written scope for ${s.title_en} fixed before work starts`,
      "A closing read: what was delivered and what it should prove",
    ],
    ar: [
      s.intro_ar,
      focus[s.discipline].ar,
      `نطاق مكتوب لخدمة ${s.title_ar} بنثبته قبل ما نبدأ`,
      "قراءة ختامية: إيه اللي اتسلّم، والمفروض يثبت إيه",
    ],
  };
}
