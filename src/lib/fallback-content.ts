import type { Tables } from "@/integrations/supabase/types";

// Code-level fallback so no public link ever breaks when a DB row is
// missing/unpublished (agency/charity sectors, the 12 service pages and
// Insights articles were broken this way). DB rows always win when present.
const now = "2026-12-13T00:00:00.000Z";
const sectorRows: [string, string, string, string, string][] = [
  ["construction", "Construction", "إنشاءات ومقاولات", "Design and campaigns for construction brands.", "تصميم وحملات لعلامات المقاولات والإنشاءات."],
  ["beauty-aesthetics", "Beauty & Aesthetics", "التجميل", "Content and campaigns for beauty brands.", "محتوى وحملات لعلامات التجميل."],
  ["medical-clinics", "Medical & Clinics", "العيادات والرعاية الصحية", "Clear, honest content for clinics.", "محتوى واضح وصادق للعيادات."],
  ["products-ecommerce", "Products & E-commerce", "المنتجات والتجارة الإلكترونية", "Product creative and offers that sell.", "تصميم منتجات وعروض تبيع."],
  ["automotive", "Automotive", "السيارات", "Content and campaigns for car brands and showrooms.", "محتوى وحملات لعلامات السيارات والمعارض."],
  ["agency-b2b", "Agency & B2B", "الوكالات وخدمات الأعمال", "Identity and content for agencies and B2B services.", "هوية ومحتوى للوكالات وخدمات الأعمال."],
  ["business-management", "Business & Management", "إدارة الأعمال", "Campaigns and offers for training and business services.", "حملات وعروض لخدمات التدريب والأعمال."],
  ["nonprofit-charity", "Non-profit & Charity", "الجمعيات الخيرية", "Clear campaign design for charities.", "تصميم حملات واضح للجمعيات الخيرية."],
];
export const fallbackSectors = sectorRows.map(([slug, name_en, name_ar, intro_en, intro_ar], i) => ({
  id: `fallback-sector-${slug}`, slug, name_en, name_ar, intro_en, intro_ar,
  seo_title_en: `${name_en} Marketing & Design Work in Egypt & Saudi Arabia — Trio Vibe`, seo_title_ar: `تسويق وتصميم ${name_ar} في مصر والسعودية — Trio Vibe`,
  seo_description_en: intro_en, seo_description_ar: intro_ar,
  sort_order: i + 1, visible: true, created_at: now, updated_at: now,
})) as unknown as Tables<"sectors">[];
export const sectorAlias: Record<string, string> = { agency: "agency-b2b", charity: "nonprofit-charity", nonprofit: "nonprofit-charity", business: "business-management", medical: "medical-clinics", beauty: "beauty-aesthetics", products: "products-ecommerce" };
// Correct Arabic names regardless of legacy DB spellings (ايجنسي/ادارة اعمال).
export function fixSectorName<T extends { slug?: string; name_ar?: string }>(row: T): T {
  const hit = fallbackSectors.find((s) => s.slug === row.slug);
  return hit && row.name_ar !== hit.name_ar ? { ...row, name_ar: hit.name_ar } : row;
}

const serviceRows: [string, string, string, string, string, string][] = [
  ["brand", "Brand", "Brand", "الهوية والعلامة", "How your business looks and sounds, decided before production.", "شكل نشاطك وصوته، يُحسمان قبل الإنتاج."],
  ["content", "Content", "Content", "المحتوى", "Posts, video and copy in one recognisable style.", "منشورات وفيديو وكتابة بأسلوب واحد يمكن تمييزه."],
  ["performance", "Performance", "Performance", "الأداء والنمو", "Paid campaigns measured by return, not reach.", "حملات مدفوعة تُقاس بالعائد، لا بالوصول."],
  ["logo-design", "Brand", "Logo Design", "تصميم الشعارات", "A clear mark, from storefront sign to small avatar.", "شعار واضح، من لافتة المحل إلى صورة الحساب الصغيرة."],
  ["brand-identity", "Brand", "Brand Identity", "الهوية البصرية", "Type, colour and layout rules for every post, package and sign.", "خطوط وألوان وقواعد تخطيط لكل منشور وعبوة ولافتة."],
  ["branding-strategy", "Brand", "Branding Strategy", "استراتيجية العلامة", "Audience, positioning and message, decided before design.", "الجمهور والتموضع والرسالة، تُحسم قبل التصميم."],
  ["social-media-design", "Content", "Social Media Design", "تصميم السوشيال ميديا", "A feed designed as one set, not post by post.", "فيد مصمم كمجموعة واحدة، لا منشورًا بعد منشور."],
  ["social-media-management", "Content", "Social Media Management", "إدارة السوشيال ميديا", "Planning, publishing and replies, every month.", "تخطيط ونشر وردود، كل شهر."],
  ["content-creation", "Content", "Content Creation", "صناعة المحتوى", "Copy and visuals built around what your audience stops for.", "كتابة وتصميم مبنيان على ما يوقف جمهورك فعلًا."],
  ["video-editing", "Content", "Video Editing", "مونتاج الفيديو", "Editing that holds attention past the first seconds.", "مونتاج يحافظ على الانتباه بعد أول ثوانٍ."],
  ["reels-short-form", "Content", "Reels / Short-form", "ريلز وفيديو قصير", "Short vertical video, written to hold attention.", "فيديو رأسي قصير مكتوب ليحافظ على انتباه المشاهد."],
  ["paid-advertising", "Performance", "Paid Advertising", "الإعلانات المدفوعة", "Campaigns measured by orders and conversations.", "حملات تُقاس بالطلبات والمحادثات."],
  ["media-buying", "Performance", "Media Buying", "الميديا باينج", "Budgets managed by return across Meta, TikTok, Snapchat and Google.", "ميزانيات تُدار بالعائد عبر Meta وTikTok وSnapchat وGoogle."],
  ["creative-strategy", "Performance", "Creative Strategy", "استراتيجية الكريتيف", "Offers and hooks built from your numbers.", "عروض وبدايات إعلان مبنية على أرقامك."],
  ["marketing-strategy", "Performance", "Marketing Strategy", "استراتيجية التسويق", "One plan: audience, channels, and what to fix first.", "خطة واحدة: الجمهور والقنوات وما يجب إصلاحه أولًا."],
];
// Deliverables for each service itself, not its whole discipline. The
// service template renders these under "What's included"; discipline pages
// (brand/content/performance) keep showing their capabilities instead.
export const serviceIncludes: Record<string, { en: string[]; ar: string[] }> = {
  "logo-design": { en: ["Primary logo plus a compact version for avatars and stamps", "Black, white and colour versions for print and screens", "Clear-space and minimum-size rules on one page", "Source and export files (SVG, PNG, PDF)"], ar: ["شعار أساسي ونسخة مختصرة للصور الشخصية والأختام", "نسخ بالأبيض والأسود والألوان للطباعة والشاشات", "قواعد المساحة الآمنة وأصغر مقاس في صفحة واحدة", "ملفات المصدر والتصدير (SVG وPNG وPDF)"] },
  "brand-identity": { en: ["Logo system with colour palette and typography choices", "Layout rules for posts, packaging and signage", "Photography and icon direction with examples", "A short brand guide your team can actually follow"], ar: ["نظام شعار مع لوحة ألوان واختيارات خطوط", "قواعد تخطيط للمنشورات والعبوات واللافتات", "اتجاه للتصوير والأيقونات مع أمثلة", "دليل هوية قصير يستطيع فريقك اتباعه فعلًا"] },
  "branding-strategy": { en: ["Audience and competitor read before any design", "Positioning statement: who you serve and why you win", "Message pillars and tone-of-voice examples", "A priority list of what to build first"], ar: ["قراءة للجمهور والمنافسين قبل أي تصميم", "بيان تموضع: من تخدم ولماذا تكسب", "ركائز رسائل وأمثلة على نبرة الصوت", "قائمة أولويات لما يُبنى أولًا"] },
  "social-media-design": { en: ["A feed system: templates for offers, proof and education", "Cover and highlight designs that match the feed", "Story and reel-cover frames in the same system", "Editable source files for your team"], ar: ["نظام فيد: قوالب للعروض والدليل والتعليم", "تصاميم غلاف وهايلايت تناسب الفيد", "إطارات قصص وأغلفة ريلز بنفس النظام", "ملفات مصدر قابلة للتعديل لفريقك"] },
  "social-media-management": { en: ["Monthly content calendar agreed before publishing", "Publishing and story rhythm kept on schedule", "Comment and message handling within agreed hours", "Monthly summary: reach, saves and conversations"], ar: ["تقويم محتوى شهري يُتفق عليه قبل النشر", "إيقاع نشر وقصص ثابت على المواعيد", "التعامل مع التعليقات والرسائل في ساعات متفق عليها", "ملخص شهري: الوصول والحفظ والمحادثات"] },
  "content-creation": { en: ["Copy written for your audience, not translated templates", "Art direction for photo and video shoots", "Hooks and captions matched to each platform", "A content bank you can reuse across campaigns"], ar: ["كتابة لجمهورك، لا قوالب مترجمة", "إخراج فني لجلسات التصوير والفيديو", "هوكات وكابشن تناسب كل منصة", "بنك محتوى تعيد استخدامه عبر الحملات"] },
  "video-editing": { en: ["Cut, pacing and sound design for each video", "Subtitles in Arabic or English, burned in or as a file", "Colour grade matched to your brand look", "Exports sized for reels, TikTok and YouTube"], ar: ["قص وإيقاع وتصميم صوت لكل فيديو", "ترجمة عربية أو إنجليزية مدمجة أو كملف", "تلوين يناسب شكل علامتك", "تصدير بمقاسات الريلز وTikTok وYouTube"] },
  "reels-short-form": { en: ["Hook-first scripts written before filming", "Vertical edit cut for retention, not just length", "Captions and on-screen text that carry the point muted", "A posting rhythm tested against saves and shares"], ar: ["سكريبتات تبدأ بالهوك وتُكتب قبل التصوير", "مونتاج رأسي مقصوص للاحتفاظ بالمشاهد، لا للطول فقط", "كابشن ونص على الشاشة يوصل الفكرة دون صوت", "إيقاع نشر يُختبر بالحفظ والمشاركة"] },
  "paid-advertising": { en: ["Campaign structure by objective: messages, leads or sales", "Creative testing with clear kill and scale rules", "Audience and placement setup per platform", "Weekly read on cost per result, in plain language"], ar: ["بنية حملات حسب الهدف: رسائل أو عملاء محتملون أو مبيعات", "اختبار كريتيف بقواعد واضحة للإيقاف والتوسع", "إعداد جمهور ومواضع لكل منصة", "قراءة أسبوعية لتكلفة النتيجة بلغة واضحة"] },
  "media-buying": { en: ["Budget split across Meta, TikTok, Snapchat and Google", "Bidding and scaling decisions tied to tracked return", "Retargeting pools built from your real visitors", "A spend report you can reconcile with your orders"], ar: ["توزيع الميزانية عبر Meta وTikTok وSnapchat وGoogle", "قرارات مزايدة وتوسع مرتبطة بعائد متتبع", "جماهير إعادة استهداف من زوارك الحقيقيين", "تقرير إنفاق يمكنك مطابقته مع طلباتك"] },
  "creative-strategy": { en: ["Angles and offers derived from your numbers and reviews", "Hook bank for video, static and carousel formats", "A testing order: what to try first and why", "Losing angles documented so they are not repeated"], ar: ["زوايا وعروض مستمدة من أرقامك وتقييمات عملائك", "بنك هوكات للفيديو والثابت والكاروسيل", "ترتيب اختبار: ما تجربه أولًا ولماذا", "توثيق الزوايا الخاسرة حتى لا تتكرر"] },
  "marketing-strategy": { en: ["Audience, funnel and channel mix in one document", "What to fix first, ranked by impact on revenue", "Offer and pricing read against your market", "A 90-day execution order your team can follow"], ar: ["الجمهور والقمع ومزيج القنوات في مستند واحد", "ما تصلحه أولًا مرتبًا حسب أثره على الإيراد", "قراءة للعرض والسعر مقابل سوقك", "ترتيب تنفيذ لتسعين يومًا يستطيع فريقك اتباعه"] },
};

export const fallbackServices = serviceRows.map(([slug, discipline, title_en, title_ar, intro_en, intro_ar], i) => ({
  id: `fallback-service-${slug}`, slug, discipline, title_en, title_ar, intro_en, intro_ar,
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
  seo_title_en: `${title_en} Services in Egypt & Saudi Arabia — Trio Vibe`, seo_title_ar: `خدمات ${title_ar} في مصر والسعودية — Trio Vibe`,
  seo_description_en: intro_en, seo_description_ar: intro_ar,
  status: "published", visible: true, sort_order: i + 1, created_at: now, updated_at: now,
})) as unknown as Tables<"services">[];


// Approved published ranges only (Launch / Growth / Partner). Duration is
// fixed in the written proposal per scope; no invented timelines here.
export function priceRangeFor(discipline: string, lang: "en" | "ar") {
  if (discipline === "Brand") return lang === "ar"
    ? { plan: "الانطلاق (Launch)", range: "250–800 دولار للمشروع", note: "المدة تُثبّت كتابةً قبل البدء." }
    : { plan: "Launch", range: "$250–800 per project", note: "Timeline is fixed in writing before work starts." };
  if (discipline === "Content") return lang === "ar"
    ? { plan: "النمو (Growth)", range: "400–1,200 دولار شهريًا", note: "الكمية والمواعيد تُثبّت كتابةً قبل البدء." }
    : { plan: "Growth", range: "$400–1,200 per month", note: "Volume and dates are fixed in writing before we start." };
  return lang === "ar"
    ? { plan: "النمو أو الشريك (Growth / Partner)", range: "400–3,000 دولار شهريًا", note: "ميزانية الإعلانات منفصلة عن أتعابنا." }
    : { plan: "Growth or Partner", range: "$400–3,000 per month", note: "Ad spend is separate from our fee." };
}

// Sector-specific substance for the sector template (not one generic text).
export const sectorDetail: Record<string, { focus_en: string; focus_ar: string; points_en: string[]; points_ar: string[] }> = {
  "construction": { focus_en: "Finished work is the sales argument. We present projects with location, scope and craft details so the next client can inspect proof, not promises.", focus_ar: "الأعمال المنفذة هي حجة البيع. نعرض المشروعات بالموقع والنطاق وتفاصيل الحرفة، ليفحص العميل التالي الدليل لا الوعود.", points_en: ["Project posts led by the strongest finished shot", "Site photography direction that shows scale and finish", "Proposals and profiles that match the social feed"], points_ar: ["منشورات مشروع تبدأ بأقوى لقطة منتهية", "اتجاه تصوير موقع يظهر الحجم والتشطيب", "عروض وملفات تعريفية تناسب فيد السوشيال"] },
  "beauty-aesthetics": { focus_en: "Beauty buyers book on trust and taste. Content shows results, the space and the people, so a first visit feels like a repeat one.", focus_ar: "عميلة التجميل تحجز بالثقة والذوق. المحتوى يعرض النتائج والمكان والأشخاص، لتبدو الزيارة الأولى كأنها زيارة متكررة.", points_en: ["Before/after framing that stays honest and clear", "Offer design that protects price instead of discounting it away", "Booking-first captions with one clear next step"], points_ar: ["عرض قبل وبعد يبقى صادقًا وواضحًا", "تصميم عروض يحمي السعر بدل تآكله بالخصومات", "كابشن يبدأ بالحجز وبخطوة تالية واحدة واضحة"] },
  "medical-clinics": { focus_en: "Patients choose the clinic they understand. We explain procedures in plain language and show the team and the visit, without medical claims.", focus_ar: "المريض يختار العيادة التي يفهمها. نشرح الإجراءات بلغة بسيطة ونعرض الفريق والزيارة، دون ادعاءات طبية.", points_en: ["Doctor introductions and procedure explainers", "Patient-journey content: booking, visit, follow-up", "Review checks for accuracy before anything publishes"], points_ar: ["تعريف بالأطباء وشرح للإجراءات", "محتوى رحلة المريض: الحجز والزيارة والمتابعة", "مراجعة دقة قبل نشر أي شيء"] },
  "products-ecommerce": { focus_en: "Product creative has one job: turn a scroller into a buyer. Offers, proof and price clarity are designed into every frame.", focus_ar: "كريتيف المنتج له مهمة واحدة: تحويل المتصفح إلى مشترٍ. العرض والدليل ووضوح السعر مصممة داخل كل إطار.", points_en: ["Offer-led statics and carousels with the price visible", "Short video that shows the product in use, fast", "Retargeting creative for visitors who did not buy"], points_ar: ["ثوابت وكاروسيل يقودها العرض والسعر ظاهر", "فيديو قصير يعرض المنتج أثناء الاستخدام بسرعة", "كريتيف إعادة استهداف لمن زار ولم يشترِ"] },
  "automotive": { focus_en: "Cars sell on presence and detail. Showroom creative pairs the wide shot with the details buyers ask about in messages.", focus_ar: "السيارات تبيع بالحضور والتفصيل. كريتيف المعرض يجمع اللقطة الواسعة بالتفاصيل التي يسأل عنها المشتري في الرسائل.", points_en: ["Showroom and on-road photography direction", "Model and offer posts with specs buyers compare", "Message-first campaigns for test drives and visits"], points_ar: ["اتجاه تصوير للمعرض وعلى الطريق", "منشورات موديلات وعروض بمواصفات يقارنها المشتري", "حملات تبدأ بالرسالة لتجارب القيادة والزيارات"] },
  "agency-b2b": { focus_en: "Agencies and B2B services sell expertise. Identity and content have to look like the standard clients are buying.", focus_ar: "الوكالات وخدمات الأعمال تبيع الخبرة. الهوية والمحتوى يجب أن يبدوا بمستوى ما يشتريه العميل.", points_en: ["Identity systems that hold across decks and social", "Case and capability content written for decision makers", "Lead campaigns judged by qualified conversations"], points_ar: ["أنظمة هوية تصمد عبر العروض والسوشيال", "محتوى حالات وقدرات مكتوب لصناع القرار", "حملات عملاء محتملين تُقاس بمحادثات مؤهلة"] },
  "business-management": { focus_en: "Training and management services sell outcomes. We package the offer, the proof and the next step so enrolment is an easy decision.", focus_ar: "خدمات التدريب والإدارة تبيع النتائج. نغلف العرض والدليل والخطوة التالية ليصبح التسجيل قرارًا سهلًا.", points_en: ["Offer and programme pages with clear pricing logic", "Speaker and session creative that builds authority", "Funnel content from free value to paid enrolment"], points_ar: ["صفحات عرض وبرامج بمنطق سعر واضح", "كريتيف متحدثين وجلسات يبني المصداقية", "محتوى قمع من القيمة المجانية إلى التسجيل المدفوع"] },
  "nonprofit-charity": { focus_en: "Charity campaigns move people when the need, the use of funds and the dignity of beneficiaries are all clear in one frame.", focus_ar: "حملات الجمعيات تحرك الناس حين تتضح الحاجة واستخدام التبرع وكرامة المستفيدين في إطار واحد.", points_en: ["Campaign design for seasonal and emergency appeals", "Impact reporting content donors can verify", "Donation-first creative with one clear action"], points_ar: ["تصميم حملات للمواسم والنداءات العاجلة", "محتوى تقارير أثر يمكن للمتبرع التحقق منه", "كريتيف يبدأ بالتبرع وبفعل واحد واضح"] },
};

type ArticleSeed = { slug: string; cat: string; title_en: string; title_ar: string; excerpt_en: string; excerpt_ar: string; body_en: string; body_ar: string; keyword_en: string; keyword_ar: string; cover: string };
const articleSeeds: ArticleSeed[] = [
  { slug: "content-plan-includes", cat: "e-marketing-tips", title_en: "What a content plan actually includes before you post anything", title_ar: "ما الذي تتضمنه خطة المحتوى قبل النشر؟", excerpt_en: "Audience, pillars, formats and a weekly review. That is a content plan.", excerpt_ar: "جمهور وركائز وصيغ وقياس أسبوعي. هذه هي خطة المحتوى.", keyword_en: "content plan", keyword_ar: "خطة محتوى",
    cover: "agency-b2b", body_en: "## Start with the buyer, not the calendar\n\nMost pages post first and think later. A working content plan names one primary audience, the problem they pay to solve, and the proof they need before they message you.\n\n## The four building blocks\n\nAudience and offer come first. Then content pillars: three to five recurring themes that cover education, proof, offers and behind-the-scenes. Then formats matched to each pillar, and finally a weekly review of saves, shares and conversations, not just likes.\n\n## A simple monthly shape\n\nTwelve short videos, eight designed posts and daily stories is a sustainable starting rhythm for most small brands. Quality of the hook matters more than volume.\n\n## Next step\n\nIf your page posts without a system, download our content plan guide or ask us to build the system with you.", body_ar: "## ابدأ بالمشتري لا بالتقويم\n\nمعظم الصفحات تنشر أولًا وتفكر لاحقًا. خطة المحتوى التي تعمل تسمي جمهورًا أساسيًا واحدًا، والمشكلة التي يدفع لحلها، والدليل الذي يحتاجه قبل أن يراسلك.\n\n## المكونات الأربعة\n\nالجمهور والعرض أولًا. ثم ركائز المحتوى: ثلاثة إلى خمسة محاور متكررة تغطي التعليم والدليل والعروض وكواليس العمل. ثم صيغ تناسب كل ركيزة، وأخيرًا مراجعة أسبوعية للحفظ والمشاركة والمحادثات، لا للإعجاب فقط.\n\n## شكل شهري بسيط\n\nاثنا عشر فيديو قصيرًا وثمانية منشورات مصممة وقصص يومية إيقاع بداية مستدام لمعظم العلامات الصغيرة. جودة الهوك أهم من الكم.\n\n## الخطوة التالية\n\nإذا كانت صفحتك تنشر بلا نظام، حمّل دليل خطة المحتوى أو اطلب منا بناء النظام معك." },
  { slug: "logo-vs-brand-identity", cat: "brand-identity", title_en: "Logo vs brand identity: what a business actually needs first", title_ar: "الشعار أم الهوية البصرية؟ ما الذي تحتاجه أولًا؟", excerpt_en: "A logo is one mark. Identity is the system around it.", excerpt_ar: "الشعار علامة واحدة. الهوية هي النظام الكامل حولها.", keyword_en: "brand identity", keyword_ar: "الهوية البصرية",
    cover: "beauty-aesthetics", body_en: "## The difference in one line\n\nYour logo identifies you. Your identity, type, colour, layout, photography and tone, makes people recognise you before they read the name.\n\n## When a logo alone is enough\n\nIf you are testing an idea with no packaging, signage or ads yet, a clean logo and two colours can carry you for a few months.\n\n## When you need the system\n\nThe moment you print packaging, run ads or open a second branch, inconsistency starts costing trust. That is when identity rules pay for themselves.\n\n## Decision steps\n\nList every place your brand appears this quarter. If it is more than five, build the identity system first and let the logo sit inside it.", body_ar: "## الفرق في سطر واحد\n\nشعارك يعرّف بك، أما هويتك، الخطوط والألوان والتخطيط والتصوير والنبرة، فتجعل الناس يميزونك قبل قراءة الاسم.\n\n## متى يكفي الشعار وحده؟\n\nإذا كنت تختبر فكرة بلا عبوات أو لافتات أو إعلانات بعد، فقد يكفيك شعار نظيف ولونان لبضعة أشهر.\n\n## متى تحتاج النظام؟\n\nبمجرد طباعة عبوات أو تشغيل إعلانات أو افتتاح فرع ثانٍ، يبدأ عدم الاتساق في تكلفة الثقة. عندها تدفع قواعد الهوية ثمنها بنفسها.\n\n## خطوات القرار\n\nاكتب كل مكان تظهر فيه علامتك هذا الربع. إذا زاد عن خمسة، ابنِ نظام الهوية أولًا ودع الشعار يجلس داخله." },
  { slug: "read-meta-ads-results", cat: "performance-media-buying", title_en: "How to read Meta Ads results: CPA, ROAS, and what to fix first", title_ar: "كيف تقرأ نتائج إعلانات Meta: تكلفة النتيجة والعائد وما تصلحه أولًا", excerpt_en: "Two numbers decide your next step: scale, fix the ad, or fix the offer.", excerpt_ar: "رقمان يحددان خطوتك التالية: التوسع أو إصلاح الإعلان أو العرض.", keyword_en: "Meta Ads ROAS CPA", keyword_ar: "إعلانات Meta والعائد",
    cover: "products-ecommerce", body_en: "## CPA first\n\nCost per result tells you what one conversation or order costs. Compare it with your margin, not with a screenshot from another business.\n\n## ROAS second\n\nReturn on ad spend only means something when revenue tracking is honest. A high ROAS on tiny spend is a test result, not a scaling plan.\n\n## Diagnosis order\n\nWeak click rate means the creative or hook. Good clicks with no messages means the landing step or offer. Messages with no sales means qualification and follow-up.\n\n## What to fix first\n\nFix the earliest broken step in that chain, change one variable, and give it enough spend to judge before touching the next.", body_ar: "## تكلفة النتيجة أولًا\n\nتكلفة النتيجة تخبرك بثمن المحادثة أو الطلب الواحد. قارنها بهامش ربحك، لا بلقطة شاشة من نشاط آخر.\n\n## العائد ثانيًا\n\nالعائد على الإنفاق الإعلاني لا يعني شيئًا إلا إذا كان تتبع الإيراد صادقًا. عائد مرتفع على إنفاق صغير نتيجة اختبار، لا خطة توسع.\n\n## ترتيب التشخيص\n\nنسبة نقر ضعيفة تعني الكريتيف أو الهوك. نقرات جيدة بلا رسائل تعني خطوة الوصول أو العرض. رسائل بلا مبيعات تعني التأهيل والمتابعة.\n\n## ما تصلحه أولًا\n\nأصلح أول خطوة مكسورة في هذه السلسلة، غيّر متغيرًا واحدًا، وامنحه إنفاقًا كافيًا للحكم قبل لمس التالي." },
  { slug: "social-media-for-clinics", cat: "sector-guides", title_en: "Social media for clinics: content that builds trust without medical claims", title_ar: "سوشيال ميديا العيادات: محتوى يبني الثقة دون ادعاءات طبية", excerpt_en: "Patients choose the clinic they understand and trust.", excerpt_ar: "المريض يختار العيادة التي يفهمها ويثق بها.", keyword_en: "clinic social media", keyword_ar: "سوشيال ميديا العيادات",
    cover: "medical-clinics", body_en: "## Trust is the product\n\nBefore booking, a patient wants to know who will treat them, what the visit feels like, and what it costs. Content that answers those three questions outperforms discount posts.\n\n## What to publish\n\nDoctor introductions, procedure explainers in plain language, clinic tours, patient journey steps and honest FAQs. Avoid cure promises and exaggerated before-and-after framing.\n\n## Review checklist\n\nEvery post should pass three checks: is it accurate, is it clear to a non-doctor, and does it tell the reader the next step?\n\n## Next step\n\nSee our medical and clinics archive for the kind of work this produces.", body_ar: "## الثقة هي المنتج\n\nقبل الحجز يريد المريض أن يعرف من سيعالجه، وكيف تبدو الزيارة، وكم تكلف. المحتوى الذي يجيب عن هذه الأسئلة الثلاثة يتفوق على منشورات الخصومات.\n\n## ماذا تنشر؟\n\nتعريف بالأطباء، شرح إجراءات بلغة بسيطة، جولة في العيادة، خطوات رحلة المريض، وأسئلة شائعة صادقة. تجنب وعود الشفاء وإطارات قبل وبعد المبالغ فيها.\n\n## قائمة المراجعة\n\nكل منشور يجب أن يجتاز ثلاثة اختبارات: هل هو دقيق؟ هل هو واضح لغير الطبيب؟ وهل يخبر القارئ بالخطوة التالية؟\n\n## الخطوة التالية\n\nشاهد أرشيف أعمالنا في العيادات والرعاية الصحية لترى نوع العمل الذي ينتجه هذا الأسلوب." },
  { slug: "construction-marketing", cat: "sector-guides", title_en: "Marketing for construction companies: showing work that wins clients", title_ar: "تسويق شركات المقاولات: عرض الأعمال التي تكسب العملاء", excerpt_en: "Finished projects are your strongest ad, presented as clear proof.", excerpt_ar: "أعمالك المنفذة أقوى إعلان، إذا عُرضت كدليل واضح.", keyword_en: "construction marketing", keyword_ar: "تسويق المقاولات",
    cover: "construction", body_en: "## Proof over promises\n\nClients award contracts to companies whose finished work they can inspect. Every project post should state location, scope, timeline and one detail that shows craft.\n\n## A project post that works\n\nLead with the strongest finished shot, follow with process and details, close with the result and an invitation to discuss a similar project.\n\n## Consistency wins\n\nA recognisable visual system across site photos, proposals and social posts signals the same care you claim on site.\n\n## Next step\n\nBrowse our construction archive, then tell us about the project you want to win next.", body_ar: "## الدليل قبل الوعود\n\nالعملاء يمنحون العقود للشركات التي يمكنهم فحص أعمالها المنفذة. كل منشور مشروع يجب أن يذكر الموقع والنطاق والمدة وتفصيلة واحدة تظهر الحرفة.\n\n## منشور مشروع يعمل\n\nابدأ بأقوى لقطة منتهية، تابع بالعملية والتفاصيل، واختم بالنتيجة ودعوة لمناقشة مشروع مشابه.\n\n## الاتساق يكسب\n\nنظام بصري مميز عبر صور الموقع والعروض ومنشورات السوشيال يرسل نفس العناية التي تدعيها في الموقع.\n\n## الخطوة التالية\n\nتصفح أرشيف أعمالنا في المقاولات، ثم حدثنا عن المشروع الذي تريد كسبه تاليًا." },
  { slug: "clicks-no-whatsapp", cat: "performance-media-buying", title_en: "Why your ads get clicks but no WhatsApp conversations", title_ar: "لماذا تأتي النقرات من غير محادثات واتساب؟", excerpt_en: "The problem is usually between the click and the first message.", excerpt_ar: "المشكلة غالبًا بين النقرة والرسالة الأولى.", keyword_en: "WhatsApp ads funnel", keyword_ar: "إعلانات واتساب",
    cover: "products-ecommerce", body_en: "## Check the promise match\n\nIf the ad promises a price or offer the chat opening does not repeat, people leave. The first automated message should restate the offer and ask one easy question.\n\n## Check friction\n\nLong forms, slow replies and asking for ten details up front kill conversations. One tap to chat, one question, fast human reply.\n\n## Check audience quality\n\nBroad targeting buys cheap clicks from people who never buy. Tighten geography and interests around your real buyers.\n\n## What to fix\n\nMeasure click-to-chat rate weekly. Fix the biggest drop first; it is usually the message, not the budget.", body_ar: "## تحقق من تطابق الوعد\n\nإذا وعد الإعلان بسعر أو عرض لا تكرره بداية المحادثة، يغادر الناس. الرسالة التلقائية الأولى يجب أن تعيد العرض وتطرح سؤالًا واحدًا سهلًا.\n\n## تحقق من الاحتكاك\n\nالنماذج الطويلة والردود البطيئة وطلب عشرة تفاصيل مقدمًا تقتل المحادثات. نقرة واحدة للمحادثة، سؤال واحد، رد بشري سريع.\n\n## تحقق من جودة الجمهور\n\nالاستهداف الواسع يشتري نقرات رخيصة ممن لا يشترون أبدًا. ضيّق الجغرافيا والاهتمامات حول مشتريك الحقيقيين.\n\n## ما تصلحه\n\nقس نسبة النقرة إلى المحادثة أسبوعيًا. أصلح أكبر تسرب أولًا؛ غالبًا الرسالة لا الميزانية." },
];
export const fallbackCategories = [
  ["e-marketing-tips", "E-Marketing Tips", "نصائح التسويق الإلكتروني"],
  ["brand-identity", "Brand Identity", "الهوية البصرية"],
  ["performance-media-buying", "Performance & Media Buying", "الأداء والميديا باينج"],
  ["sector-guides", "Sector Guides", "أدلة القطاعات"],
].map(([slug, title_en, title_ar], i) => ({ id: `fallback-cat-${slug}`, slug, title_en, title_ar, sort_order: i + 1, visible: true, created_at: now, updated_at: now })) as unknown as Tables<"article_categories">[];
// Legacy DB category slugs (brand12 / performance2026 style) map to the
// canonical category; old URLs redirect instead of duplicating categories.
export const categoryAlias: Record<string, string> = {
  brand12: "brand-identity", "brand-12": "brand-identity", brand: "brand-identity",
  performance2026: "performance-media-buying", "performance-2026": "performance-media-buying", performance: "performance-media-buying",
  tips: "e-marketing-tips", sectors: "sector-guides",
};
export const articleCoverSector: Record<string, string> = Object.fromEntries(articleSeeds.map((a) => [a.slug, a.cover]));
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
  id: `fallback-article-${a.slug}`, slug_en: a.slug, slug_ar: a.slug,
  title_en: a.title_en, title_ar: a.title_ar, excerpt_en: a.excerpt_en, excerpt_ar: a.excerpt_ar,
  body_en: a.body_en + extraEn(a), body_ar: a.body_ar + extraAr(a), category_id: `fallback-cat-${a.cat}`,
  author_id: null, cover_media_id: null, featured: i === 0, status: "published", visible: true,
  published_at: now, news_date: null, primary_keyword_en: a.keyword_en, primary_keyword_ar: a.keyword_ar,
  search_intent_en: a.keyword_en, search_intent_ar: a.keyword_ar,
  seo_title_en: `${a.keyword_en} in Egypt & Saudi Arabia | ${a.title_en} — Trio Vibe`, seo_title_ar: `${a.keyword_ar} في مصر والسعودية | ${a.title_ar} — Trio Vibe`,
  seo_description_en: a.excerpt_en, seo_description_ar: a.excerpt_ar,
  source_name: null, source_url: null, sort_order: i + 1, created_at: now, updated_at: now,
})) as unknown as Tables<"articles">[];
