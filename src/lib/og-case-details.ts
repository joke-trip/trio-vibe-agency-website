import type { CaseDetail } from "./case-studies-detail";
import { ogCaseGallery } from "./og-case-gallery";
import { ogCaseSections } from "./og-case-sections";

const img = (src: string, en: string, ar: string) => ({
  src,
  alt_en: en,
  alt_ar: ar,
  caption_en: en,
  caption_ar: ar,
  w: 800,
  h: 600,
});
const detail = (
  gallery: ReturnType<typeof img>[],
  objectives_en: string[],
  objectives_ar: string[],
  steps_en: [string, string][],
  steps_ar: [string, string][],
  lesson_en: string,
  lesson_ar: string,
): CaseDetail => ({
  gallery,
  objectives_en,
  objectives_ar,
  steps_en,
  steps_ar,
  lesson_en,
  lesson_ar,
});

export const ogCaseDetails: Record<string, CaseDetail> = {
  "mcc-security": detail(
    [
      img(
        "https://media.triovibe.agency/site/v2/case-studies/mcc/mcc-hero.webp",
        "MCC owl-eye identity",
        "هوية MCC بعين البومة",
      ),
      img(
        "https://media.triovibe.agency/site/v2/case-studies/mcc/mcc-mcc-company-profile-mockup.webp",
        "MCC company profile",
        "بروفايل شركة MCC",
      ),
      img(
        "https://media.triovibe.agency/site/v2/case-studies/mcc/mcc-mcc-website-clean.webp",
        "MCC website direction",
        "اتجاه موقع MCC",
      ),
      img(
        "https://media.triovibe.agency/site/v2/case-studies/mcc/mcc-mcc-social-posts.webp",
        "MCC social templates",
        "قوالب سوشيال MCC",
      ),
    ],
    [
      "Move MCC from installer language to trusted-partner positioning",
      "Make vigilance ownable in one visual idea",
      "Carry the system into sales, field and digital touchpoints",
    ],
    [
      "نقل MCC من لغة المنفّذ إلى تموضع الشريك الموثوق",
      "جعل اليقظة فكرة بصرية خاصة",
      "نقل النظام إلى نقاط البيع والميدان والرقمي",
    ],
    [
      [
        "Research the gap",
        "Competitor language, customer needs, pricing logic and marketing plan.",
      ],
      ["Set the position", "A watchful integrator, not a reseller."],
      ["Build the system", "Identity, profile, social direction and website journey."],
    ],
    [
      ["بحث الفجوة", "لغة المنافسين واحتياجات العملاء ومنطق التسعير وخطة التسويق."],
      ["تثبيت التموضع", "مكامل يقظ، لا موزّع."],
      ["بناء النظام", "هوية وبروفايل واتجاه سوشيال ورحلة موقع."],
    ],
    "In security, the brand must prove vigilance before the first camera is installed.",
    "في الأمن، يجب أن تثبت العلامة اليقظة قبل تركيب أول كاميرا.",
  ),
  "monme-cafe": detail(
    [
      img(
        "https://media.triovibe.agency/site/v2/case-studies/mon-me/mon-me-hero.webp",
        "MOnME café counter and packaging",
        "كاونتر وعبوات MOnME",
      ),
      img(
        "https://media.triovibe.agency/site/v2/case-studies/mon-me/mon-me-09-guidelines-book.webp",
        "MOnME brand guidelines",
        "دليل هوية MOnME",
      ),
      img(
        "https://media.triovibe.agency/site/v2/case-studies/mon-me/mon-me-10-packaging-family.webp",
        "MOnME packaging family",
        "عائلة عبوات MOnME",
      ),
      img(
        "https://media.triovibe.agency/site/v2/case-studies/mon-me/mon-me-15-storefront.webp",
        "MOnME storefront",
        "واجهة MOnME",
      ),
    ],
    [
      "Escape the one-product name",
      "Price the range from cost and value",
      "Make café, packaging and social feel like one brand",
    ],
    [
      "الخروج من اسم المنتج الواحد",
      "تسعير النطاق من التكلفة والقيمة",
      "جعل الكافيه والعبوات والسوشيال علامة واحدة",
    ],
    [
      ["Reposition", "Dessert-first café, not a molten-cake shop."],
      ["Name and price", "MOnME, with each line priced deliberately."],
      ["Build and launch", "Identity, packaging, café applications and digital launch."],
    ],
    [
      ["إعادة التموضع", "كافيه الحلويات أولًا، لا محل كيكة مولتن."],
      ["التسمية والتسعير", "MOnME مع تسعير مدروس لكل خط."],
      ["البناء والإطلاق", "هوية وعبوات وتطبيقات كافيه وإطلاق رقمي."],
    ],
    "A name should leave room for the business the owners actually want to build.",
    "الاسم يجب أن يترك مساحة للبيزنس الذي يريد الملاك بناءه فعلًا.",
  ),
  "intext-contracting": detail(
    [
      img(
        "https://media.triovibe.agency/site/v2/case-studies/intext/intext-hero.webp",
        "INTEXT engineers reviewing plans",
        "مهندسو INTEXT يراجعون مخططات",
      ),
      img(
        "https://media.triovibe.agency/site/v2/case-studies/intext/intext-in-02-separate-trades.webp",
        "Six specialist trades shown apart",
        "ست حرف متخصصة منفصلة",
      ),
      img(
        "https://media.triovibe.agency/site/v2/case-studies/intext/intext-01-cover.webp",
        "INTEXT company profile cover",
        "غلاف بروفايل INTEXT",
      ),
    ],
    [
      "Stop trade-by-trade comparison",
      "Sell one accountable outdoor system",
      "Prove capability before the first meeting ends",
    ],
    [
      "إيقاف المقارنة حرفة بحرفة",
      "بيع نظام خارجي واحد بمسؤولية واضحة",
      "إثبات القدرة قبل انتهاء أول اجتماع",
    ],
    [
      ["Name the problem", "Strong capability was invisible to buyers."],
      ["Set one promise", "Many disciplines, one point of accountability."],
      ["Prove it on paper", "A 66-page profile built around buyer questions."],
    ],
    [
      ["تسمية المشكلة", "قدرة قوية غير ظاهرة للمشترين."],
      ["وعد واحد", "تخصصات كثيرة ومسؤولية واحدة."],
      ["الإثبات على الورق", "بروفايل 66 صفحة حول أسئلة المشتري."],
    ],
    "B2B proof works when it answers the buyer's risk, not only lists capability.",
    "دليل الشركات ينجح حين يجيب عن مخاطرة المشتري، لا حين يسرد القدرات فقط.",
  ),
  "mambo-juices": detail(
    [
      img(
        "https://media.triovibe.agency/site/v2/case-studies/mambo/mambo-hero.webp",
        "Mambo juice cup",
        "كوب عصير Mambo",
      ),
      img(
        "https://media.triovibe.agency/site/v2/case-studies/mambo/mambo-mb-10-drinks-lineup.webp",
        "Mambo drinks range",
        "نطاق مشروبات Mambo",
      ),
      img(
        "https://media.triovibe.agency/site/v2/case-studies/mambo/mambo-mb-17-menu-board.webp",
        "Mambo menu board",
        "لوحة منيو Mambo",
      ),
      img(
        "https://media.triovibe.agency/site/v2/case-studies/mambo/mambo-mb-18-printed-menu.webp",
        "Mambo printed menu",
        "منيو Mambo المطبوع",
      ),
    ],
    [
      "Make the cup recognisable in hand",
      "Organise the drinks range clearly",
      "Design menu and pricing together",
    ],
    ["جعل الكوب معروفًا في اليد", "تنظيم نطاق المشروبات بوضوح", "تصميم المنيو والتسعير معًا"],
    [
      ["Build the identity", "Summer colour, friendly type and tropical pattern."],
      ["Shape the range", "Each drink keeps its colour inside one cup system."],
      ["Price the menu", "Choice speed and business logic in the same board."],
    ],
    [
      ["بناء الهوية", "لون صيفي وخط ودود ونقش استوائي."],
      ["تشكيل النطاق", "كل مشروب بلونه داخل نظام كوب واحد."],
      ["تسعير المنيو", "سرعة الاختيار ومنطق البيزنس في لوحة واحدة."],
    ],
    "For a juice brand, packaging, menu and price are one buying moment.",
    "لعلامة عصير، العبوة والمنيو والسعر لحظة شراء واحدة.",
  ),
  "go-egypt-app": detail(
    [
      img(
        "https://media.triovibe.agency/site/v2/case-studies/go-egypt/go-egypt-hero.webp",
        "Go Egypt rider and car",
        "راكب وسيارة Go Egypt",
      ),
      img(
        "https://media.triovibe.agency/site/v2/case-studies/go-egypt/go-egypt-ge-case-15.webp",
        "Go Egypt strategy wall",
        "جدار استراتيجية Go Egypt",
      ),
      img(
        "https://media.triovibe.agency/site/v2/case-studies/go-egypt/go-egypt-ge-case-23.webp",
        "Go Egypt identity spread",
        "صفحات هوية Go Egypt",
      ),
      img(
        "https://media.triovibe.agency/site/v2/case-studies/go-egypt/go-egypt-ge-case-24.webp",
        "Go Egypt brand book",
        "كتاب علامة Go Egypt",
      ),
    ],
    [
      "Understand rider and driver together",
      "Name a service people can say and find",
      "Connect app, campaign and operations",
    ],
    ["فهم الراكب والسائق معًا", "تسمية خدمة سهلة النطق والبحث", "ربط التطبيق والحملة والتشغيل"],
    [
      ["Research and model", "Movement, riders, drivers and the business model."],
      ["Name and identify", "Go Egypt carried into app, cars and team."],
      ["Launch and operate", "Campaign, social, production and follow-through."],
    ],
    [
      ["البحث والنموذج", "الحركة والركاب والسائقون ونموذج العمل."],
      ["التسمية والهوية", "Go Egypt في التطبيق والسيارات والفريق."],
      ["الإطلاق والتشغيل", "حملة وسوشيال وإنتاج ومتابعة."],
    ],
    "A service brand is judged in operations, not only in the launch campaign.",
    "علامة الخدمة تُحاكم في التشغيل، لا في حملة الإطلاق فقط.",
  ),
  "rokaya-jaheen": detail(
    [
      img(
        "https://media.triovibe.agency/site/v2/case-studies/rokaya-jaheen/rokaya-jaheen-hero.webp",
        "Rokaya Jaheen atelier",
        "أتيليه Rokaya Jaheen",
      ),
      img(
        "https://media.triovibe.agency/site/v2/case-studies/rokaya-jaheen/rokaya-jaheen-03-logo-gold.webp",
        "Rokaya Jaheen gold needle logo",
        "شعار إبرة Rokaya Jaheen الذهبي",
      ),
      img(
        "https://media.triovibe.agency/site/v2/case-studies/rokaya-jaheen/rokaya-jaheen-17-canvas-tote.webp",
        "Rokaya Jaheen canvas tote",
        "حقيبة قماش Rokaya Jaheen",
      ),
      img(
        "https://media.triovibe.agency/site/v2/case-studies/rokaya-jaheen/rokaya-jaheen-19-boutique-facade.webp",
        "Rokaya Jaheen storefront",
        "واجهة Rokaya Jaheen",
      ),
    ],
    [
      "Make craft visible in the mark",
      "Carry calm refinement into packaging",
      "Keep photography and social in one voice",
    ],
    [
      "إظهار الحرفة في العلامة",
      "نقل الرقي الهادئ إلى العبوات",
      "إبقاء التصوير والسوشيال بصوت واحد",
    ],
    [
      ["Define the look", "Natural fabrics, pleats and calm tones."],
      ["Stitch the name", "Arabic calligraphy with a gold needle."],
      ["Extend the system", "Labels, packaging, photography, social and campaigns."],
    ],
    [
      ["تعريف الشكل", "أقمشة طبيعية وطيات ودرجات هادئة."],
      ["خياطة الاسم", "خط عربي بإبرة ذهبية."],
      ["تمديد النظام", "ملصقات وعبوات وتصوير وسوشيال وحملات."],
    ],
    "Luxury detail only works when every touchpoint repeats it calmly.",
    "تفاصيل الفخامة تنجح حين تكررها كل نقطة تواصل بهدوء.",
  ),
  "al-dhafrah-rental": detail(
    [
      img(
        "https://media.triovibe.agency/site/v2/case-studies/al-dhafrah/al-dhafrah-hero.webp",
        "Al Dhafrah storefront and fleet",
        "واجهة وأسطول Al Dhafrah",
      ),
      img(
        "https://media.triovibe.agency/site/v2/case-studies/al-dhafrah/al-dhafrah-05-identity-board.webp",
        "Al Dhafrah identity board",
        "لوحة هوية Al Dhafrah",
      ),
      img(
        "https://media.triovibe.agency/site/v2/case-studies/al-dhafrah/al-dhafrah-07-profile-book.webp",
        "Al Dhafrah company profile",
        "بروفايل Al Dhafrah",
      ),
      img(
        "https://media.triovibe.agency/site/v2/case-studies/al-dhafrah/al-dhafrah-09-website.webp",
        "Al Dhafrah booking website",
        "موقع حجز Al Dhafrah",
      ),
    ],
    [
      "Find a distinct place in Dubai rental",
      "Redraw the mark with motion",
      "Connect profile, booking site and street presence",
    ],
    [
      "إيجاد مكان مميز في تأجير دبي",
      "إعادة رسم العلامة بالحركة",
      "ربط البروفايل وموقع الحجز وحضور الشارع",
    ],
    [
      ["Research", "Market, customers and competitors first."],
      ["Rebrand", "Red curve, charcoal and clear type."],
      ["Apply everywhere", "Profile, website, SEO, signage and uniforms."],
    ],
    [
      ["البحث", "السوق والعملاء والمنافسون أولًا."],
      ["إعادة العلامة", "منحنى أحمر وفحمي وخط واضح."],
      ["التطبيق في كل مكان", "بروفايل وموقع و SEO ولافتات وزي."],
    ],
    "In a crowded rental market, recognition must survive from key fob to highway.",
    "في سوق تأجير مزدحم، يجب أن يصمد التمييز من ميدالية المفتاح إلى الطريق السريع.",
  ),
  "cainira-natural": detail(
    [
      img(
        "https://media.triovibe.agency/site/v2/case-studies/kanera/kanera-hero.webp",
        "Cainira products in an orchard",
        "منتجات Cainira في بستان",
      ),
      img(
        "https://media.triovibe.agency/site/v2/case-studies/kanera/kanera-06-product-family.webp",
        "Cainira product family",
        "عائلة منتجات Cainira",
      ),
      img(
        "https://media.triovibe.agency/site/v2/case-studies/kanera/kanera-18-campaign-key-visual.webp",
        "Cainira campaign visual",
        "صورة حملة Cainira",
      ),
      img(
        "https://media.triovibe.agency/site/v2/case-studies/kanera/kanera-22-store-exterior.webp",
        "Cainira storefront",
        "واجهة متجر Cainira",
      ),
    ],
    [
      "Build trust at the shelf",
      "Organise range and pricing steps",
      "Carry one origin into social and ads",
    ],
    ["بناء الثقة على الرف", "تنظيم النطاق وخطوات التسعير", "نقل أصل واحد إلى السوشيال والإعلانات"],
    [
      ["Research entry", "Buying places, comparisons and shelf review."],
      ["Name the orchard", "Many plants, one origin."],
      ["Build demand", "Packaging, photography, social, ads and store."],
    ],
    [
      ["بحث الدخول", "أماكن الشراء والمقارنات ومراجعة الرف."],
      ["تسمية البستان", "نباتات كثيرة وأصل واحد."],
      ["بناء الطلب", "عبوات وتصوير وسوشيال وإعلانات ومتجر."],
    ],
    "Natural products need a system of trust, not only a natural-looking label.",
    "المنتجات الطبيعية تحتاج نظام ثقة، لا ملصقًا يبدو طبيعيًا فقط.",
  ),
  "savoury-hospitality": detail(
    [
      img(
        "https://media.triovibe.agency/site/v2/case-studies/savoury/savoury-hero.webp",
        "Savoury dining room",
        "قاعة طعام Savoury",
      ),
      img(
        "https://media.triovibe.agency/site/v2/case-studies/savoury/savoury-04-naming-desk.webp",
        "Savoury naming work",
        "عمل تسمية Savoury",
      ),
      img(
        "https://media.triovibe.agency/site/v2/case-studies/savoury/savoury-09-table-applications.webp",
        "Savoury table applications",
        "تطبيقات مائدة Savoury",
      ),
      img(
        "https://media.triovibe.agency/site/v2/case-studies/savoury/savoury-20-story.webp",
        "Savoury social story",
        "قصة سوشيال Savoury",
      ),
    ],
    [
      "Turn an idea into a named company",
      "Signal hospitality in the identity",
      "Plan marketing, website and social together",
    ],
    [
      "تحويل فكرة إلى شركة مسماة",
      "إظهار الضيافة في الهوية",
      "تخطيط التسويق والموقع والسوشيال معًا",
    ],
    [
      ["Research", "UAE F&B market, customers and competitors."],
      ["Name and identify", "Savoury, with the O as a plate."],
      ["Plan and publish", "Marketing plan, website and social management."],
    ],
    [
      ["البحث", "سوق مطاعم الإمارات والعملاء والمنافسون."],
      ["التسمية والهوية", "Savoury وحرف O كطبق."],
      ["التخطيط والنشر", "خطة تسويق وموقع وإدارة سوشيال."],
    ],
    "Hospitality brands should feel like the experience before the guest sits down.",
    "علامات الضيافة يجب أن تشبه التجربة قبل أن يجلس الضيف.",
  ),
  "kgy-pastry": detail(
    [
      img(
        "https://media.triovibe.agency/site/v2/case-studies/kgy/kgy-hero.webp",
        "KGY pastry box and range",
        "علبة ونطاق حلويات KGY",
      ),
      img(
        "https://media.triovibe.agency/site/v2/case-studies/kgy/kgy-kg-24-brand-guidelines.webp",
        "KGY brand guidelines",
        "دليل هوية KGY",
      ),
      img(
        "https://media.triovibe.agency/site/v2/case-studies/kgy/kgy-kg-25-company-profile.webp",
        "KGY company profile",
        "بروفايل KGY",
      ),
      img(
        "https://media.triovibe.agency/site/v2/case-studies/kgy/kgy-kg-40-closing.webp",
        "KGY full range",
        "نطاق KGY الكامل",
      ),
    ],
    [
      "Speak to venues and families in one identity",
      "Build a route to the second order",
      "Connect pricing, packaging and content",
    ],
    [
      "مخاطبة الأماكن والعائلات بهوية واحدة",
      "بناء طريق إلى الطلب الثاني",
      "ربط التسعير والعبوات والمحتوى",
    ],
    [
      ["Segment buyers", "Trade venues and home buyers separately."],
      ["Plan go-to-market", "Reach, taste, fulfil, earn the repeat."],
      ["Build the brand", "Identity, packaging, profile, photography and social."],
    ],
    [
      ["تقسيم المشترين", "أماكن التجارة والمشتري المنزلي منفصلين."],
      ["خطة دخول السوق", "الوصول والتذوق والتنفيذ وكسب التكرار."],
      ["بناء العلامة", "هوية وعبوات وبروفايل وتصوير وسوشيال."],
    ],
    "Trade marketing is won at the reorder, not the first tasting.",
    "تسويق التجارة يُكسب عند إعادة الطلب، لا عند أول تذوق.",
  ),
};

// Full galleries and chapter content replace the earlier 4-image summary
// galleries: every image and section from the source case pages.
for (const [slug, detail] of Object.entries(ogCaseDetails)) {
  if (ogCaseGallery[slug]) detail.gallery = ogCaseGallery[slug];
  if (ogCaseSections[slug]) {
    detail.sections_en = ogCaseSections[slug].en;
    detail.sections_ar = ogCaseSections[slug].ar;
  }
}
