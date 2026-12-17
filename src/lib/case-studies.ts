import { ogCaseStudies } from "./og-case-studies";
// Case studies transferred 2026-12-13 from the owner's previous site
// (owner old site work) at the owner's instruction: same clients, same
// images, same data and numbers, presented in Trio Vibe's mafia /
// investigation identity. First five are verified website/design scope
// with NO performance figures claimed. Last five carry performance
// numbers exactly as reported in the source material, labelled
// source-reported wherever they appear.

export type ServiceAreaId =
  "marketing-strategy" | "branding-design" | "content-digital" | "websites-apps";

export const serviceAreas: {
  id: ServiceAreaId;
  title_en: string;
  title_ar: string;
  body_en: string;
  body_ar: string;
}[] = [
  {
    id: "marketing-strategy",
    title_en: "Marketing & Strategy",
    title_ar: "التسويق والاستراتيجية",
    body_en: "Research, positioning, pricing and launch decisions before serious spend.",
    body_ar: "بحث وتموضع وتسعير وقرارات إطلاق قبل الإنفاق الكبير.",
  },
  {
    id: "branding-design",
    title_en: "Branding & Design",
    title_ar: "العلامة والتصميم",
    body_en: "Naming, identity, packaging, profiles and print systems.",
    body_ar: "تسمية وهوية وعبوات وبروفايل وأنظمة مطبوعات.",
  },
  {
    id: "content-digital",
    title_en: "Content & Digital Marketing",
    title_ar: "المحتوى والتسويق الرقمي",
    body_en: "Content, social, paid media, SEO and measurement connected to demand.",
    body_ar: "محتوى وسوشيال وإعلانات و SEO وقياس مربوط بالطلب.",
  },
  {
    id: "websites-apps",
    title_en: "Websites & Apps",
    title_ar: "المواقع والتطبيقات",
    body_en: "Websites, stores and apps built around the visitor's next step.",
    body_ar: "مواقع ومتاجر وتطبيقات مبنية حول خطوة الزائر التالية.",
  },
];

export type CaseMetric = { value: string; label_en: string; label_ar: string };

export type CaseStudy = {
  slug: string;
  client: string;
  kind: "scope" | "performance";
  primaryServiceArea: ServiceAreaId;
  serviceAreas: ServiceAreaId[];
  sector_en: string;
  sector_ar: string;
  market_en: string;
  market_ar: string;
  duration_en: string;
  duration_ar: string;
  services_en: string;
  services_ar: string;
  title_en: string;
  title_ar: string;
  summary_en: string;
  summary_ar: string;
  challenge_en: string;
  challenge_ar: string;
  strategy_en: string;
  strategy_ar: string;
  result_en: string;
  result_ar: string;
  metrics: CaseMetric[];
  image: string;
  /** Localized cover variant (Arabic layout/text) when the cover carries text. */
  image_ar?: string;
  alt_en: string;
  alt_ar: string;
};

const reach = (value: string): CaseMetric => ({
  value,
  label_en: "reported social reach",
  label_ar: "وصول سوشيال مُبلَّغ في المصدر",
});
const messages = (value: string): CaseMetric => ({
  value,
  label_en: "reported messages",
  label_ar: "رسالة مُبلَّغة في المصدر",
});

const transferredCaseStudies: Omit<CaseStudy, "primaryServiceArea" | "serviceAreas">[] = [
  {
    slug: "zoser-tech-egypt",
    client: "Zoser Tech",
    kind: "scope",
    sector_en: "B2B office equipment",
    sector_ar: "معدات مكتبية للشركات",
    market_en: "Cairo, Egypt",
    market_ar: "القاهرة، مصر",
    duration_en: "New website + social creative, 2026",
    duration_ar: "موقع جديد ومحتوى إعلاني للسوشيال ميديا، 2026",
    services_en: "Website design & development + social creative",
    services_ar: "تصميم وتطوير موقع + محتوى إعلاني للسوشيال ميديا",
    title_en: "A copier website that turns browsing into quote requests",
    title_ar: "موقع ماكينات تصوير يحوّل التصفح إلى طلبات أسعار",
    summary_en:
      "Zoser Tech sells Kyocera and Triumph-Adler copiers and printers to companies, institutions and government bodies, with scheduled maintenance in Cairo and Giza. We designed and built its Arabic website and produced its social and advertising designs.",
    summary_ar:
      "Zoser Tech تبيع ماكينات تصوير وطابعات Kyocera و Triumph-Adler للشركات والمؤسسات والجهات الحكومية، مع صيانة دورية في القاهرة والجيزة. صممنا وبنينا موقعها العربي وأنتجنا تصميمات السوشيال ميديا والإعلانات.",
    challenge_en:
      "Buying a copier is a considered decision: monthly volume, colour, paper size and maintenance all change the right model. The site had to help companies narrow the choice, show the full range, sell maintenance as its own service and get a clear request to sales quickly.",
    challenge_ar:
      "شراء ماكينة تصوير قرار مدروس: حجم الطباعة الشهري واللون ومقاس الورق والصيانة كلها تغيّر الموديل الصحيح. الموقع احتاج يساعد الشركات تضيّق الاختيار، ويعرض النطاق كاملًا، ويبيع الصيانة كخدمة مستقلة، ويوصل طلبًا واضحًا للمبيعات بسرعة.",
    strategy_en:
      "A 54-model filterable catalogue, a four-question buying guide that mirrors the sales conversation, a dedicated maintenance path for Cairo and Giza, and a one-minute request form — every screen leads to a quote, a call or WhatsApp.",
    strategy_ar:
      "كتالوج 54 موديلًا بفلاتر، ودليل شراء من أربعة أسئلة يحاكي محادثة المبيعات، ومسار صيانة مستقل للقاهرة والجيزة، وفورم طلب في دقيقة — كل شاشة تقود لطلب سعر أو مكالمة أو واتساب.",
    result_en:
      "Verified scope: the delivered Arabic website and social designs. No enquiry, sales or revenue figures are attributed to this project.",
    result_ar:
      "نطاق موثق: الموقع العربي وتصميمات السوشيال ميديا المسلّمة. لا تُنسب لهذا المشروع أرقام استفسارات أو مبيعات أو إيرادات.",
    metrics: [],
    image: "https://media.triovibe.agency/site/v2/case-studies/zoser-tech-egypt.webp",
    alt_en:
      "Zoser Tech copier-sales website on desktop and mobile with the maintenance hero in Arabic",
    alt_ar: "موقع Zoser Tech لبيع ماكينات التصوير على الكمبيوتر والموبايل بواجهة الصيانة العربية",
  },
  {
    slug: "proenglish-uae",
    client: "Pro English UAE",
    kind: "scope",
    sector_en: "Education / English-language training",
    sector_ar: "تعليم / تدريب لغة إنجليزية",
    market_en: "Abu Dhabi, UAE",
    market_ar: "أبوظبي، الإمارات",
    duration_en: "Website redesign and rebuild",
    duration_ar: "إعادة تصميم وبناء الموقع",
    services_en: "Website redesign & development",
    services_ar: "إعادة تصميم وتطوير موقع",
    title_en: "A website redesign that turns course interest into enquiries",
    title_ar: "إعادة تصميم موقع تحوّل الاهتمام بالكورسات إلى استفسارات",
    summary_en:
      "Pro English, an English-language institute in Abu Dhabi with more than 11 years of teaching, needed its website to explain six course tracks clearly and make it easy for students and parents to ask about the right one.",
    summary_ar:
      "Pro English معهد لغة إنجليزية في أبوظبي بخبرة أكثر من 11 سنة، احتاج موقعه يشرح ستة مسارات كورسات بوضوح ويُسهّل على الطلاب وأولياء الأمور السؤال عن المسار المناسب.",
    challenge_en:
      "Good courses were hidden behind a generic, interrupted website: a stock-photo hero, a newsletter pop-up covering the page, course cards without a direct next step, title-only course pages and a placement-test page that could not start.",
    challenge_ar:
      "كورسات جيدة كانت مخفية خلف موقع عام ومقاطَع: واجهة بصورة جاهزة، وبوب أب نشرة يغطي الصفحة، وكروت كورسات بلا خطوة تالية مباشرة، وصفحات كورسات بعنوان فقط، وصفحة اختبار تحديد مستوى لا تبدأ.",
    strategy_en:
      "Course-led UX: a clear promise with 11+ years of credibility in the first screen, every course a decision page with duration, level and call/WhatsApp/form routes, the pop-up removed, placement test rebuilt, and a fixed mobile call/WhatsApp/register bar.",
    strategy_ar:
      "تجربة تقودها الكورسات: وعد واضح ومصداقية 11+ سنة في أول شاشة، وكل كورس صفحة قرار بالمدة والمستوى ومسارات مكالمة وواتساب وفورم، وإزالة البوب أب، وإعادة بناء اختبار تحديد المستوى، وشريط موبايل ثابت للمكالمة والواتساب والتسجيل.",
    result_en:
      "Verified scope: the redesigned website experience and visible before/after changes. No enquiry, enrolment or revenue figures are attributed to this project.",
    result_ar:
      "نطاق موثق: تجربة الموقع المعاد تصميمها وتغيّرات قبل/بعد الظاهرة. لا تُنسب لهذا المشروع أرقام استفسارات أو تسجيلات أو إيرادات.",
    metrics: [],
    image: "https://media.triovibe.agency/site/v2/case-studies/proenglish-uae.webp",
    alt_en: "Pro English UAE redesigned website on desktop and mobile",
    alt_ar: "موقع Pro English UAE بعد إعادة التصميم على الكمبيوتر والموبايل",
  },
  {
    slug: "rsa-plus-qatar",
    client: "RSA+ Qatar",
    kind: "scope",
    sector_en: "Roadside assistance",
    sector_ar: "مساعدة على الطريق",
    market_en: "Qatar",
    market_ar: "قطر",
    duration_en: "Bilingual website build",
    duration_ar: "بناء موقع ثنائي اللغة",
    services_en: "Website design & development",
    services_ar: "تصميم وتطوير موقع",
    title_en: "A bilingual roadside-assistance website built for urgent decisions",
    title_ar: "موقع مساعدة على الطريق ثنائي اللغة مبني لقرارات عاجلة",
    summary_en:
      "RSA+ needed a digital experience that could explain its coverage and membership model without slowing down a driver who may already need help.",
    summary_ar:
      "RSA+ احتاجت تجربة رقمية تشرح التغطية ونموذج العضوية من غير ما تبطّئ سائقًا قد يحتاج المساعدة فعلًا.",
    challenge_en:
      "Explain towing, tyre assistance, battery jump-start, emergency fuel delivery and membership benefits while keeping call and WhatsApp actions easy to reach.",
    challenge_ar:
      "شرح السحب ومساعدة الإطارات وشحن البطارية وتوصيل الوقود الطارئ ومزايا العضوية، مع بقاء المكالمة والواتساب في المتناول.",
    strategy_en:
      "A bilingual Arabic/English service journey: service-led navigation, membership comparison including plans presented from QAR 99/year, direct contact at the first decision points, and reusable WordPress sections.",
    strategy_ar:
      "رحلة خدمة ثنائية اللغة عربي/إنجليزي: تنقّل تقوده الخدمات، ومقارنة عضويات منها خطط معروضة من 99 ر.ق/سنة، وتواصل مباشر عند أول نقاط القرار، وأقسام WordPress قابلة لإعادة الاستخدام.",
    result_en:
      "Verified scope: the delivered bilingual website experience. No campaign, sales or conversion performance is attributed to this project.",
    result_ar:
      "نطاق موثق: تجربة الموقع ثنائي اللغة المسلّمة. لا يُنسب لهذا المشروع أداء حملات أو مبيعات أو تحويلات.",
    metrics: [],
    image: "https://media.triovibe.agency/site/v2/case-studies/rsa-plus-qatar.webp",
    alt_en: "RSA+ Qatar website shown in a browser frame with roadside-assistance service content",
    alt_ar: "موقع RSA+ قطر داخل إطار متصفح بمحتوى خدمة المساعدة على الطريق",
  },
  {
    slug: "99-general-trading-uae",
    client: "99 General Trading",
    kind: "scope",
    sector_en: "B2B food supply",
    sector_ar: "توريد أغذية للشركات",
    market_en: "UAE",
    market_ar: "الإمارات",
    duration_en: "Corporate website build",
    duration_ar: "بناء موقع شركة",
    services_en: "B2B website design & development",
    services_ar: "تصميم وتطوير موقع شركات",
    title_en: "Turning a broad food-supply portfolio into a clearer B2B website",
    title_ar: "تحويل محفظة توريد أغذية واسعة إلى موقع شركات أوضح",
    summary_en:
      "99 General Trading needed a corporate website capable of presenting a wide product range while building confidence with supermarkets, hotels, restaurants and catering buyers.",
    summary_ar:
      "99 General Trading احتاجت موقع شركة يعرض نطاق منتجات واسعًا ويبني ثقة مشتري السوبر ماركت والفنادق والمطاعم وشركات التموين.",
    challenge_en:
      "A wide product range presented without structure reads as noise to a B2B buyer. The site had to organise the portfolio and carry the confidence a supply relationship is judged on.",
    challenge_ar:
      "نطاق منتجات واسع بلا تنظيم يبدو ضجيجًا لمشتري الشركات. الموقع احتاج ينظّم المحفظة ويحمل الثقة التي تُقاس عليها علاقة التوريد.",
    strategy_en:
      "A corporate website structured around the product portfolio, written for supermarket, hotel, restaurant and catering buyers rather than end consumers.",
    strategy_ar:
      "موقع شركة منظّم حول محفظة المنتجات، مكتوب لمشتري السوبر ماركت والفنادق والمطاعم والتموين لا للمستهلك النهائي.",
    result_en:
      "Verified scope: the delivered corporate website. No sales or enquiry figures are attributed to this project.",
    result_ar: "نطاق موثق: موقع الشركة المسلّم. لا تُنسب لهذا المشروع أرقام مبيعات أو استفسارات.",
    metrics: [],
    image: "https://media.triovibe.agency/site/v2/case-studies/99-general-trading-uae.webp",
    alt_en: "99 General Trading corporate website presenting its food-supply range",
    alt_ar: "موقع شركة 99 General Trading يعرض نطاق توريد الأغذية",
  },
  {
    slug: "dotlynx-integrated-digital-growth",
    client: "DotLynx",
    kind: "scope",
    sector_en: "Recruitment, RPO and business support",
    sector_ar: "توظيف ودعم أعمال",
    market_en: "Qatar",
    market_ar: "قطر",
    duration_en: "Integrated ongoing engagement",
    duration_ar: "تعاون متكامل مستمر",
    services_en: "Website / SEO / paid media / creative",
    services_ar: "موقع / SEO / إعلانات مدفوعة / محتوى إعلاني",
    title_en: "Website upgrade for B2B services in Qatar",
    title_ar: "تطوير موقع لخدمات شركات في قطر",
    summary_en:
      "DotLynx operates across services with different buying cycles, from recruitment and RPO to HR outsourcing and business support.",
    summary_ar:
      "DotLynx تعمل عبر خدمات بدورات شراء مختلفة، من التوظيف و RPO إلى إسناد الموارد البشرية ودعم الأعمال.",
    challenge_en:
      "Qatar business buyers had to understand outsourcing, workforce secondment and recruitment, then reach the right team with a relevant enquiry.",
    challenge_ar:
      "مشتري الشركات في قطر احتاجوا يفهموا الإسناد وإعارة القوى العاملة والتوظيف، ثم يوصلوا للفريق الصحيح باستفسار مناسب.",
    strategy_en:
      "Six clear service paths — BPO, workforce outsourcing and secondment, RPO, executive search, HR outsourcing and call center outsourcing — connected to sector pages, employer guidance, SEO foundations and campaign creative, with a structured commercial enquiry form.",
    strategy_ar:
      "ستة مسارات خدمة واضحة — BPO وإسناد وإعارة القوى العاملة و RPO والبحث التنفيذي وإسناد الموارد البشرية وإسناد مراكز الاتصال — مربوطة بصفحات قطاعات وإرشادات لأصحاب العمل وأساسيات SEO ومحتوى إعلاني للحملات، مع نموذج استفسار تجاري منظّم.",
    result_en:
      "Verified scope: the upgraded website, service structure, SEO foundations and creative support. Quantitative lead, sales and advertising results are not published for this project.",
    result_ar:
      "نطاق موثق: الموقع المطوّر وهيكل الخدمات وأساسيات SEO ودعم المحتوى الإعلاني. نتائج العملاء المحتملين والمبيعات والإعلانات الكمية غير منشورة لهذا المشروع.",
    metrics: [],
    image:
      "https://media.triovibe.agency/site/v2/case-studies/dotlynx-integrated-digital-growth.webp",
    alt_en:
      "DotLynx website shown in a browser frame with recruitment and business-support service cards",
    alt_ar: "موقع DotLynx داخل إطار متصفح بكروت خدمات التوظيف ودعم الأعمال",
  },
  {
    slug: "egypt-national-expo",
    client: "Egypt National Expo",
    kind: "performance",
    sector_en: "Real estate / integrated campaign",
    sector_ar: "عقارات / حملة متكاملة",
    market_en: "Egypt",
    market_ar: "مصر",
    duration_en: "6 weeks",
    duration_ar: "6 أسابيع",
    services_en: "Paid media, content, PR, outdoor, website",
    services_ar: "إعلانات مدفوعة ومحتوى وعلاقات عامة وإعلانات خارجية وموقع",
    title_en: "An integrated real-estate exhibition campaign",
    title_ar: "حملة متكاملة لمعرض عقاري",
    summary_en:
      "Historical campaign work: a six-week real-estate marketing case connecting paid media, content, public relations, outdoor activity and a dedicated website around one exhibition day.",
    summary_ar:
      "شغل حملة تاريخي: حالة تسويق عقاري لستة أسابيع تربط الإعلانات المدفوعة والمحتوى والعلاقات العامة ونشاط الإعلانات الخارجية وموقعًا مخصصًا حول يوم معرض واحد.",
    challenge_en:
      "A first one-day edition in a category occupied by recognised exhibition brands: awareness, visitor demand and unit enquiries had to move together in a short launch window.",
    challenge_ar:
      "نسخة أولى ليوم واحد في فئة تشغلها علامات معارض معروفة: الوعي وطلب الزوار واستفسارات الوحدات احتاجت تتحرك معًا في نافذة إطلاق قصيرة.",
    strategy_en:
      "Paid media, content, PR and outdoor activity connected around a dedicated exhibition website, so attention from every channel landed in one place.",
    strategy_ar:
      "إعلانات مدفوعة ومحتوى وعلاقات عامة وإعلانات خارجية مربوطة حول موقع معرض مخصص، ليصل انتباه كل قناة لمكان واحد.",
    result_en:
      "Source-reported over six weeks: EGP 900K investment, 4M social reach, 50K+ website visits, 8K leads, 4K–5K event visitors and EGP 120M reported value of booked units. Figures are reproduced from the source material, not independently audited.",
    result_ar:
      "مُبلَّغ في المصدر عبر ستة أسابيع: استثمار 900K جنيه، وصول سوشيال 4M، زيارات موقع 50K+، و8K عميل محتمل، و4K–5K زائر حدث، وقيمة وحدات محجوزة مُبلَّغة 120M جنيه. الأرقام منقولة من مادة المصدر، وليست مدققة بشكل مستقل.",
    metrics: [
      {
        value: "EGP 900K",
        label_en: "investment reported in source",
        label_ar: "استثمار مُبلَّغ في المصدر",
      },
      reach("4M"),
      {
        value: "50K+",
        label_en: "reported website visits",
        label_ar: "زيارة موقع مُبلَّغة في المصدر",
      },
      { value: "8K", label_en: "reported leads", label_ar: "عميل محتمل مُبلَّغ في المصدر" },
      {
        value: "4K–5K",
        label_en: "reported event visitors",
        label_ar: "زائر حدث مُبلَّغ في المصدر",
      },
      {
        value: "EGP 120M",
        label_en: "reported value of booked units",
        label_ar: "قيمة وحدات محجوزة مُبلَّغة في المصدر",
      },
    ],
    image:
      "https://media.triovibe.agency/site/v2/case-studies/egypt-national-expo/00-egypt-national-expo.webp",
    image_ar:
      "https://media.triovibe.agency/site/v2/case-studies/egypt-national-expo/00-egypt-national-expo-ar.webp",
    alt_en:
      "Trio Vibe cover artwork for Egypt National Expo: the black-on-black detective welcoming visitors over a night skyline — identity artwork, not client documentation",
    alt_ar:
      "غلاف تعريفي بهوية Trio Vibe لحالة Egypt National Expo: المحقق بالأسود يرحّب بالزوار فوق أفق مدينة ليلي — تصميم هوية، ليس مستندًا من العميل",
  },
  {
    slug: "ta-vie-fashion",
    client: "TA VIE",
    kind: "performance",
    sector_en: "Fashion / social commerce",
    sector_ar: "أزياء / تجارة سوشيال",
    market_en: "Egypt",
    market_ar: "مصر",
    duration_en: "18 months, ongoing in source deck",
    duration_ar: "18 شهرًا، مستمر في عرض المصدر",
    services_en: "Social media marketing",
    services_ar: "تسويق سوشيال ميديا",
    title_en: "Building social demand for a fashion retailer",
    title_ar: "بناء طلب سوشيال لمتجر أزياء",
    summary_en:
      "A fashion retailer used Facebook and Instagram to build awareness, conversations and online sales demand over an ongoing 18-month engagement.",
    summary_ar:
      "متجر أزياء استخدم فيسبوك وإنستجرام لبناء الوعي والمحادثات وطلب المبيعات أونلاين عبر تعاون مستمر 18 شهرًا.",
    challenge_en:
      "No established online presence and no website in a busy fashion category: social channels had to build familiarity and a practical route to conversations and orders.",
    challenge_ar:
      "لا حضور أونلاين قائم ولا موقع في فئة أزياء مزدحمة: قنوات السوشيال احتاجت تبني الألفة ومسارًا عمليًا للمحادثات والطلبات.",
    strategy_en:
      "Facebook and Instagram worked as one social-commerce system over 18 months: awareness content feeding conversations, conversations feeding online sales demand.",
    strategy_ar:
      "فيسبوك وإنستجرام اشتغلا كنظام تجارة سوشيال واحد عبر 18 شهرًا: محتوى وعي يغذي المحادثات، والمحادثات تغذي طلب المبيعات أونلاين.",
    result_en:
      "Source-reported over 18 months: EGP 105K investment, 6M social reach, 11.7K messages, EGP 450K revenue, 1M engagement and 48K page likes. Figures are reproduced from the source material, not independently audited.",
    result_ar:
      "مُبلَّغ في المصدر عبر 18 شهرًا: استثمار 105K جنيه، وصول سوشيال 6M، و11.7K رسالة، وإيرادات 450K جنيه، وتفاعل 1M، وإعجاب صفحة 48K. الأرقام منقولة من مادة المصدر، وليست مدققة بشكل مستقل.",
    metrics: [
      {
        value: "EGP 105K",
        label_en: "investment reported in source",
        label_ar: "استثمار مُبلَّغ في المصدر",
      },
      reach("6M"),
      messages("11.7K"),
      { value: "EGP 450K", label_en: "reported revenue", label_ar: "إيرادات مُبلَّغة في المصدر" },
      { value: "1M", label_en: "reported engagement", label_ar: "تفاعل مُبلَّغ في المصدر" },
      { value: "48K", label_en: "reported page likes", label_ar: "إعجاب صفحة مُبلَّغ في المصدر" },
    ],
    image:
      "https://media.triovibe.agency/site/v2/case-studies/ta-vie-fashion/00-ta-vie-fashion.webp",
    image_ar:
      "https://media.triovibe.agency/site/v2/case-studies/ta-vie-fashion/00-ta-vie-fashion-ar.webp",
    alt_en:
      "Trio Vibe cover artwork for TA VIE: the black-on-black detective adjusting his lapel beside a fedora — identity artwork, not client documentation",
    alt_ar:
      "غلاف تعريفي بهوية Trio Vibe لحالة TA VIE: المحقق بالأسود يعدّل ياقة معطفه بجانب قبعة فيدورا — تصميم هوية، ليس مستندًا من العميل",
  },
  {
    slug: "life-ev",
    client: "Life EV",
    kind: "performance",
    sector_en: "Automotive / category education",
    sector_ar: "سيارات / تثقيف بالفئة",
    market_en: "Egypt",
    market_ar: "مصر",
    duration_en: "4 months",
    duration_ar: "4 أشهر",
    services_en: "Social media, brand identity, website, video",
    services_ar: "سوشيال ميديا وهوية بصرية وموقع وفيديو",
    title_en: "Making electric vehicles easier to discover",
    title_ar: "جعل السيارات الكهربائية أسهل في الاكتشاف",
    summary_en:
      "Category education, social media, brand identity, website development and video connected around electric-vehicle awareness and enquiries.",
    summary_ar:
      "تثقيف بالفئة وسوشيال ميديا وهوية بصرية وتطوير موقع وفيديو مربوطة حول الوعي بالسيارات الكهربائية والاستفسارات عنها.",
    challenge_en:
      "Electric vehicles were unfamiliar to much of the audience and vehicle availability was limited: marketing had to explain the category value before asking for enquiries.",
    challenge_ar:
      "السيارات الكهربائية غير مألوفة لجزء كبير من الجمهور وتوافر المركبات محدود: التسويق احتاج يشرح قيمة الفئة قبل طلب الاستفسارات.",
    strategy_en:
      "Education-led content across social and video, a brand identity and website to land on, so discovery and enquiry lived in one journey.",
    strategy_ar:
      "محتوى يقوده التثقيف عبر السوشيال والفيديو، وهوية وموقع للوصول إليهما، ليكون الاكتشاف والاستفسار في رحلة واحدة.",
    result_en:
      "Source-reported over four months: EGP 25K investment, 4.7M social reach, 3.6K messages, EGP 8M revenue, 1.3M engagement and 20.5K page likes. Figures are reproduced from the source material, not independently audited.",
    result_ar:
      "مُبلَّغ في المصدر عبر أربعة أشهر: استثمار 25K جنيه، وصول سوشيال 4.7M، و3.6K رسالة، وإيرادات 8M جنيه، وتفاعل 1.3M، وإعجاب صفحة 20.5K. الأرقام منقولة من مادة المصدر، وليست مدققة بشكل مستقل.",
    metrics: [
      {
        value: "EGP 25K",
        label_en: "investment reported in source",
        label_ar: "استثمار مُبلَّغ في المصدر",
      },
      reach("4.7M"),
      messages("3.6K"),
      { value: "EGP 8M", label_en: "reported revenue", label_ar: "إيرادات مُبلَّغة في المصدر" },
      { value: "1.3M", label_en: "reported engagement", label_ar: "تفاعل مُبلَّغ في المصدر" },
      { value: "20.5K", label_en: "reported page likes", label_ar: "إعجاب صفحة مُبلَّغ في المصدر" },
    ],
    image: "https://media.triovibe.agency/site/v2/case-studies/life-ev/00-life-ev.webp",
    image_ar: "https://media.triovibe.agency/site/v2/case-studies/life-ev/00-life-ev-ar.webp",
    alt_en:
      "Trio Vibe cover artwork for Life EV: the black-on-black detective walking toward the viewer past an outlined lightning bolt — identity artwork, not client documentation",
    alt_ar:
      "غلاف تعريفي بهوية Trio Vibe لحالة Life EV: المحقق بالأسود يتقدم نحو المشاهد بجانب صاعقة مرسومة بخط — تصميم هوية، ليس مستندًا من العميل",
  },
  {
    slug: "onestop-training",
    client: "OneStop",
    kind: "performance",
    sector_en: "Education / lead journey",
    sector_ar: "تعليم / رحلة عملاء محتملين",
    market_en: "Egypt",
    market_ar: "مصر",
    duration_en: "11 months",
    duration_ar: "11 شهرًا",
    services_en: "Content, social media, website, video, paid acquisition",
    services_ar: "محتوى وسوشيال ميديا وموقع وفيديو واكتساب مدفوع",
    title_en: "Turning education pain points into demand",
    title_ar: "تحويل آلام التعليم إلى طلب",
    summary_en:
      "Audience-led content, social media, website development, video and paid acquisition for a new training and consulting brand.",
    summary_ar:
      "محتوى يقوده الجمهور وسوشيال ميديا وتطوير موقع وفيديو واكتساب مدفوع لعلامة تدريب واستشارات جديدة.",
    challenge_en:
      "OneStop entered the market without an established audience and with a more limited course range than major education platforms. The offer had to become relevant before asking people to subscribe.",
    challenge_ar:
      "OneStop دخلت السوق من غير جمهور قائم وبنطاق كورسات أضيق من منصات التعليم الكبرى. العرض احتاج يبقى ذا صلة قبل مطالبة الناس بالاشتراك.",
    strategy_en:
      "Start with fresh graduates' and junior professionals' recognised learning and career problems, connect content to a website destination, then expand targeting and add LinkedIn and Google as signals appeared.",
    strategy_ar:
      "البدء بمشاكل التعلّم والمهنة المعروفة لدى الخريجين الجدد والمهنيين المبتدئين، وربط المحتوى بوجهة موقع، ثم توسيع الاستهداف وإضافة LinkedIn و Google مع ظهور الإشارات.",
    result_en:
      "Source-reported over 11 months: EGP 150K investment, 3M social reach, 8K messages, 4.5K leads, EGP 450K revenue, 90K engagement and 20K page likes. Figures are reproduced from the original project deck, not independently audited.",
    result_ar:
      "مُبلَّغ في المصدر عبر 11 شهرًا: استثمار 150K جنيه، وصول سوشيال 3M، و8K رسالة، و4.5K عميل محتمل، وإيرادات 450K جنيه، وتفاعل 90K، وإعجاب صفحة 20K. الأرقام منقولة من عرض المشروع الأصلي، وليست مدققة بشكل مستقل.",
    metrics: [
      reach("3M"),
      messages("8K"),
      { value: "4.5K", label_en: "reported leads", label_ar: "عميل محتمل مُبلَّغ في المصدر" },
      { value: "EGP 450K", label_en: "reported revenue", label_ar: "إيرادات مُبلَّغة في المصدر" },
      {
        value: "EGP 150K",
        label_en: "investment reported in source",
        label_ar: "استثمار مُبلَّغ في المصدر",
      },
      { value: "90K", label_en: "reported engagement", label_ar: "تفاعل مُبلَّغ في المصدر" },
      { value: "20K", label_en: "reported page likes", label_ar: "إعجاب صفحة مُبلَّغ في المصدر" },
    ],
    image:
      "https://media.triovibe.agency/site/v2/case-studies/onestop-training/00-onestop-training.webp",
    image_ar:
      "https://media.triovibe.agency/site/v2/case-studies/onestop-training/00-onestop-training-ar.webp",
    alt_en:
      "Trio Vibe cover artwork for OneStop: the black-on-black detective pointing along ascending learning steps and a skeleton key — identity artwork, not client documentation",
    alt_ar:
      "غلاف تعريفي بهوية Trio Vibe لحالة OneStop: المحقق بالأسود يشير إلى درجات تعلّم صاعدة ومفتاح قديم — تصميم هوية، ليس مستندًا من العميل",
  },
  {
    slug: "new-life-clinics",
    client: "New Life Clinics",
    kind: "performance",
    sector_en: "Healthcare / trust journey",
    sector_ar: "رعاية صحية / رحلة ثقة",
    market_en: "Egypt",
    market_ar: "مصر",
    duration_en: "7 years",
    duration_ar: "7 سنوات",
    services_en: "Social media marketing, personal branding",
    services_ar: "تسويق سوشيال ميديا وبناء علامة شخصية",
    title_en: "Building trust before the appointment",
    title_ar: "بناء الثقة قبل الموعد",
    summary_en:
      "Trust, personal branding, patient enquiries and clinic traffic across a long-term digital programme.",
    summary_ar: "ثقة وبناء علامة شخصية واستفسارات مرضى وحركة عيادة عبر برنامج رقمي طويل الأمد.",
    challenge_en:
      "A competitive field, a doctor without a public work presence and a limited initial budget: communication had to feel respectful and credible before promoting appointments.",
    challenge_ar:
      "مجال تنافسي وطبيب بلا حضور عمل عام وميزانية أولية محدودة: التواصل احتاج يكون محترمًا وموثوقًا قبل الترويج للمواعيد.",
    strategy_en:
      "A long-term social programme built on trust and personal branding, turning sustained presence into patient enquiries and clinic traffic over seven years.",
    strategy_ar:
      "برنامج سوشيال طويل الأمد مبني على الثقة والعلامة الشخصية، يحوّل الحضور المستمر إلى استفسارات مرضى وحركة عيادة عبر سبع سنوات.",
    result_en:
      "Source-reported over seven years: EGP 1M investment, 13M social reach, 240K+ messages, EGP 16M+ revenue, 3M engagement and 190K+ page likes. Figures are reproduced from the source material, not independently audited.",
    result_ar:
      "مُبلَّغ في المصدر عبر سبع سنوات: استثمار 1M جنيه، وصول سوشيال 13M، وأكثر من 240K رسالة، وإيرادات أكثر من 16M جنيه، وتفاعل 3M، وإعجاب صفحة أكثر من 190K. الأرقام منقولة من مادة المصدر، وليست مدققة بشكل مستقل.",
    metrics: [
      {
        value: "EGP 1M",
        label_en: "investment reported in source",
        label_ar: "استثمار مُبلَّغ في المصدر",
      },
      reach("13M"),
      messages("240K+"),
      { value: "EGP 16M+", label_en: "reported revenue", label_ar: "إيرادات مُبلَّغة في المصدر" },
      { value: "3M", label_en: "reported engagement", label_ar: "تفاعل مُبلَّغ في المصدر" },
      { value: "190K+", label_en: "reported page likes", label_ar: "إعجاب صفحة مُبلَّغ في المصدر" },
    ],
    image:
      "https://media.triovibe.agency/site/v2/case-studies/new-life-clinics/00-new-life-clinics.webp",
    image_ar:
      "https://media.triovibe.agency/site/v2/case-studies/new-life-clinics/00-new-life-clinics-ar.webp",
    alt_en:
      "Trio Vibe cover artwork for New Life Clinics: the black-on-black detective taking notes beside a vintage telephone and a pulse line — identity artwork, not client documentation",
    alt_ar:
      "غلاف تعريفي بهوية Trio Vibe لحالة New Life Clinics: المحقق بالأسود يدوّن ملاحظات بجانب هاتف قديم وخط نبض — تصميم هوية، ليس مستندًا من العميل",
  },
];

const transferredServiceAreas: Record<string, [ServiceAreaId, ServiceAreaId[]]> = {
  "zoser-tech-egypt": ["websites-apps", ["websites-apps", "content-digital"]],
  "proenglish-uae": ["websites-apps", ["websites-apps"]],
  "rsa-plus-qatar": ["websites-apps", ["websites-apps"]],
  "99-general-trading-uae": ["websites-apps", ["websites-apps"]],
  "dotlynx-integrated-digital-growth": [
    "content-digital",
    ["marketing-strategy", "content-digital", "websites-apps"],
  ],
  "egypt-national-expo": ["content-digital", ["content-digital", "websites-apps"]],
  "ta-vie-fashion": ["content-digital", ["content-digital"]],
  "life-ev": ["content-digital", ["branding-design", "content-digital", "websites-apps"]],
  "onestop-training": ["content-digital", ["content-digital", "websites-apps"]],
  "new-life-clinics": ["content-digital", ["branding-design", "content-digital"]],
};

export const caseStudies: CaseStudy[] = [
  ...ogCaseStudies,
  ...transferredCaseStudies.map((item) => {
    const [primaryServiceArea, areas] = transferredServiceAreas[item.slug]!;
    return { ...item, primaryServiceArea, serviceAreas: areas };
  }),
];

/** Cover for the active language: Arabic variant when one exists. */
export const caseCoverImage = (c: CaseStudy, ar: boolean) =>
  ar && c.image_ar ? c.image_ar : c.image;

export const caseStudyBySlug = (slug: string) => caseStudies.find((c) => c.slug === slug);
