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
  S("market-research", "Strategy", "strategy", false, "Market & Competitor Research", "أبحاث السوق والمنافسين", "Market size, demand, competitors and gaps read before you invest.", "حجم السوق والطلب والمنافسون والفجوات تُقرأ قبل أن تستثمر.", "market-strategist", "/brand/prop-magnifier.svg"),
  S("customer-research", "Strategy", "strategy", false, "Customer Research & Segmentation", "أبحاث العملاء والشرائح", "Who buys, who decides, why they choose you and where you lose them.", "من يشتري ومن يقرر ولماذا يختارك وأين تخسره.", "market-strategist", "/brand/prop-folder.svg"),
  S("marketing-audits", "Strategy", "strategy", false, "Marketing, Brand & CX Audits", "مراجعة التسويق والعلامة وتجربة العميل", "An honest review of your current brand, marketing and customer experience.", "مراجعة صادقة لوضع علامتك وتسويقك وتجربة عميلك الحالي.", "market-strategist", "/brand/detective-inspecting.svg"),
  S("pricing-strategy", "Strategy", "strategy", true, "Pricing Strategy", "استراتيجية التسعير", "Pricing decided from market, value and margin — not from competitors alone.", "تسعير مبني على السوق والقيمة والهامش، لا على المنافسين وحدهم.", "market-strategist", "/brand/prop-stopwatch.svg"),
  S("launch-market-entry", "Strategy", "strategy", false, "Launch & Market Entry Strategy", "استراتيجية الإطلاق ودخول الأسواق", "A launch or new-country entry plan sequenced step by step.", "خطة إطلاق أو دخول بلد جديد مرتبة خطوة بخطوة.", "account-lead", "/brand/prop-map.svg"),
  S("outsourced-marketing-team", "Strategy", "strategy", false, "Outsourced Marketing Team", "فريق تسويق خارجي", "Your monthly marketing run: plan, coordinate, execute and review.", "تشغيل تسويقك الشهري: تخطيط وتنسيق وتنفيذ ومراجعة.", "account-lead", "/brand/prop-briefcase.svg"),
  // 02 Branding & Design
  S("naming-verbal-identity", "Brand", "brand", false, "Naming & Verbal Identity", "التسمية والهوية اللفظية", "Names, messages, voice and taglines in Arabic and English.", "أسماء ورسائل ونبرة وشعارات لفظية بالعربية والإنجليزية.", "brand-architect", "/brand/prop-typewriter.svg"),
  S("interior-space-design", "Brand", "brand", false, "Interior & Brand Space Design", "تصميم المساحات وحضور العلامة في المكان", "Your brand present in the shop, café or office, as build direction.", "حضور علامتك في المحل أو الكافيه أو المكتب كاتجاه تنفيذ واضح.", "experience-designer", "/brand/prop-map.svg"),
  S("packaging-design", "Brand", "brand", false, "Packaging Design", "تصميم العبوات والتغليف", "Packs, labels and variants designed print-ready.", "عبوات وملصقات ونسخ مصممة جاهزة للطباعة.", "brand-architect", "/brand/prop-stamp.svg"),
  S("company-profiles-presentations", "Brand", "brand", false, "Company Profiles & Presentations", "بروفايلات الشركات والعروض التقديمية", "Profiles and sales decks written and designed to persuade.", "بروفايل وعروض بيع مكتوبة ومصممة للإقناع.", "brand-architect", "/brand/prop-folder.svg"),
  S("pitch-deck-design", "Brand", "brand", true, "Pitch Deck Design", "تصميم عروض المستثمرين", "An investor deck that carries your numbers and story clearly.", "عرض مستثمرين يحمل أرقامك وقصتك بوضوح.", "account-lead", "/brand/prop-briefcase.svg"),
  S("print-design-production", "Brand", "brand", false, "Print Design & Production", "تصميم وتنفيذ المطبوعات", "Print designed on-brand and followed through to delivery.", "مطبوعات على الهوية مع متابعة حتى التسليم.", "brand-architect", "/brand/prop-stamp.svg"),
  // 03 Content & Digital Marketing
  S("photo-video-production", "Content", "content", false, "Photography & Video Production", "التصوير وإنتاج الفيديو", "Photography, brand films, ad films and reels produced end to end.", "تصوير وأفلام علامة وإعلانات وريلز بإنتاج كامل.", "content-producer", "/brand/prop-camera.svg"),
  S("motion-graphics", "Content", "content", true, "Motion Graphics", "الموشن جرافيك", "Animated graphics that explain and sell in seconds.", "رسوم متحركة تشرح وتبيع في ثوانٍ.", "content-producer", "/brand/prop-camera.svg"),
  S("ugc-content-production", "Content", "content", true, "UGC Content Production", "إنتاج محتوى UGC", "Creator-shot content directed to your offer and proof.", "محتوى بصنّاع محتوى موجه لعرضك ودليلك.", "content-producer", "/brand/prop-microphone.svg"),
  S("google-ads", "Content", "content", true, "Google Ads Management", "إدارة إعلانات Google", "Search and display campaigns on Google, judged by cost per result.", "حملات بحث وعرض على Google تُقاس بتكلفة النتيجة.", "media-planner", "/brand/prop-magnifier.svg"),
  S("social-media-ads", "Content", "content", true, "Social Media Advertising", "إعلانات السوشيال ميديا", "Paid social campaigns measured by conversations and orders.", "حملات سوشيال مدفوعة تُقاس بالمحادثات والطلبات.", "media-planner", "/brand/prop-telephone.svg"),
  S("tv-radio-outdoor-advertising", "Content", "content", true, "TV, Radio & Outdoor Advertising", "إعلانات التلفزيون والراديو والخارجية", "Broadcast and outdoor buying with a written scope and placement plan.", "شراء بث وإعلانات خارجية بنطاق مكتوب وخطة مواضع.", "media-planner", "/brand/prop-microphone.svg"),
  S("seo", "Content", "content", false, "SEO", "السيو (تحسين محركات البحث)", "Be found for what you offer, in Arabic and English.", "الظهور في البحث لما تقدمه، بالعربية والإنجليزية.", "digital-engineer", "/brand/prop-magnifier.svg"),
  S("local-seo", "Content", "content", true, "Local SEO", "السيو المحلي", "Maps and local presence kept accurate where nearby clients check you.", "حضور محلي وخرائط دقيقة حيث يتحقق منك العميل القريب.", "digital-engineer", "/brand/prop-map.svg"),
  S("technical-seo", "Content", "content", true, "Technical SEO", "السيو التقني", "Crawl, speed and structure fixed so search engines can read you.", "زحف وسرعة وبنية تُصلح لتقرأك محركات البحث.", "digital-engineer", "/brand/prop-folder.svg"),
  S("customer-communications", "Content", "content", false, "Customer Communications, Automation & Retention", "تواصل العملاء والأتمتة والاحتفاظ", "Follow-up, loyalty and automated messages that bring clients back.", "متابعة وولاء ورسائل مؤتمتة تعيد العملاء إليك.", "community-builder", "/brand/prop-envelope.svg"),
  S("email-marketing", "Content", "content", true, "Email Marketing", "التسويق بالبريد الإلكتروني", "Email campaigns and flows written to be opened and acted on.", "حملات وتدفقات بريد مكتوبة لتُفتح ويُتصرف بناءً عليها.", "community-builder", "/brand/prop-envelope.svg"),
  S("whatsapp-marketing", "Content", "content", true, "WhatsApp Marketing", "التسويق عبر واتساب", "WhatsApp campaigns and flows that respect consent and timing.", "حملات وتدفقات واتساب تحترم الموافقة والتوقيت.", "community-builder", "/brand/prop-telephone.svg"),
  S("analytics-conversion", "Content", "content", false, "Marketing Analytics & Conversion Optimisation", "التحليلات وتحسين التحويل", "Tracking, dashboards, channel contribution and conversion tests.", "تتبع ولوحات ومساهمة قنوات واختبارات تحويل.", "digital-engineer", "/brand/prop-stopwatch.svg"),
  // 04 Websites & Apps
  S("website-design-development", "Web", "web", false, "Website Design & Development", "تصميم وتطوير المواقع", "Company websites built around the visitor's next step, ready to update.", "مواقع شركات مبنية حول خطوة الزائر التالية وجاهزة للتحديث.", "experience-designer", "/brand/prop-folder.svg"),
  S("landing-pages", "Web", "web", true, "Landing Page Design", "تصميم صفحات الهبوط", "One campaign, one action: a page built to convert.", "حملة واحدة وإجراء واحد: صفحة مبنية للتحويل.", "experience-designer", "/brand/prop-exhibit-tag.svg"),
  S("ecommerce", "Web", "web", false, "E-commerce Development", "تطوير المتاجر الإلكترونية", "From product page to checkout, on phone and desktop.", "من صفحة المنتج إلى الدفع، على الهاتف وسطح المكتب.", "experience-designer", "/brand/prop-briefcase.svg"),
  S("mobile-apps", "Web", "web", false, "Mobile App Development", "تطوير تطبيقات الهاتف", "iOS and Android: design, build, publish and support, scoped in writing.", "iOS وAndroid: تصميم وبناء ونشر ودعم، بنطاق مكتوب.", "experience-designer", "/brand/detective-mobile.svg"),
  S("website-maintenance-hosting", "Web", "web", false, "Website Maintenance & Hosting", "صيانة واستضافة المواقع", "Hosting, updates, backups, domain, email and edits handled for you.", "استضافة وتحديثات ونسخ احتياطي ونطاق وبريد وتعديلات نتولاها عنك.", "digital-engineer", "/brand/prop-stamp.svg"),
];

export const ogServiceBySlug = new Map(ogServices.map((s) => [s.slug, s]));

/** Deliverables per transferred service, derived from its scope line. */
export function ogServiceIncludes(s: OgService): { en: string[]; ar: string[] } {
  return {
    en: [
      `A written scope for ${s.title_en} fixed before work starts`,
      "Findings and decisions documented, not left in chat threads",
      "Production in reviewable batches with one accountable lead",
      "A closing read: what was delivered and what it should prove",
    ],
    ar: [
      `نطاق مكتوب لخدمة ${s.title_ar} يثبت قبل بدء العمل`,
      "نتائج وقرارات موثقة، لا متروكة في محادثات متفرقة",
      "تنفيذ على دفعات قابلة للمراجعة بمسؤول واحد عن الملف",
      "قراءة ختامية: ما الذي سُلّم وما الذي يجب أن يثبته",
    ],
  };
}
