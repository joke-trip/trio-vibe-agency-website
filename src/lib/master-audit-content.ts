// Master-audit content layer (2026-12-13).
// Arabic voice: a clear Egypt+Gulf mix — close and human, neither stiff
// fusha nor full Egyptian dialect. English: plain B2B, no buzzword filler.
// Nothing here invents a client fact, count, period or budget. Where the
// published record does not document a step, the copy says so plainly and
// names what the owner still needs to verify before it can be published.

export type CaseSection = { key: string; title_en: string; title_ar: string; body_en: string; body_ar: string };

const notDocumented = {
  en: "Brief, period and budget are not documented here, so we do not invent them.",
  ar: "الموجز والفترة والميزانية غير موثقة هنا، فلا نخترعها.",
};

type CaseSeed = {
  client_en: string; client_ar: string;
  industry_en: string; industry_ar: string;
  challenge_en?: string; challenge_ar?: string;
  objective_en: string; objective_ar: string;
  strategy_en?: string; strategy_ar?: string;
  execution_en?: string; execution_ar?: string;
  insight_en: string; insight_ar: string;
};

const caseSeeds: Record<string, CaseSeed> = {
  "reflection-point": {
    client_en: "Reflection Point, a local-services brand.", client_ar: "Reflection Point، علامة خدمات محلية.",
    industry_en: "Media buying.", industry_ar: "ميديا باينج.",
    objective_en: "Turn existing demand into enquiries without raising the ad budget.", objective_ar: "تحويل الطلب الموجود إلى استفسارات من غير رفع ميزانية الإعلانات.",
    strategy_en: "Target people already searching for the service.", strategy_ar: "استهداف من يبحث عن الخدمة فعلًا.",
    insight_en: "33× is the case return, not ROAS. We keep the two separate.", insight_ar: "33× عائد الحالة، وليس ROAS. نفصل بين الرقمين دائمًا.",
  },
  "beauty-select": {
    client_en: "Beauty Select, a beauty e-commerce brand.", client_ar: "Beauty Select، علامة تجميل للتجارة الإلكترونية.",
    industry_en: "Performance campaigns.", industry_ar: "حملات أداء.",
    objective_en: "Grow completed orders: 21 to 78.", objective_ar: "زيادة الطلبات المكتملة: من 21 إلى 78.",
    insight_en: "Judge beauty campaigns by orders first, then cost per order.", insight_ar: "حملات التجميل تُقاس بالطلبات أولًا، ثم تكلفة الطلب.",
  },
  luxury: {
    client_en: "Luxury, a premium retail brand.", client_ar: "Luxury، علامة تجزئة فاخرة.",
    industry_en: "Performance campaigns.", industry_ar: "حملات أداء.",
    objective_en: "Sell at a return the margin can carry: 4.33× ROAS.", objective_ar: "البيع بعائد يتحمله الهامش: 4.33× ROAS.",
    insight_en: "Premium ads must look as good as the product.", insight_ar: "إعلان المنتج الفاخر يجب أن يليق به.",
  },
  khadija: {
    client_en: "Khadija, a Saudi e-commerce brand.", client_ar: "خديجة، علامة تجارة إلكترونية سعودية.",
    industry_en: "E-commerce in Saudi Arabia.",
    industry_ar: "تجارة إلكترونية في السعودية.",
    objective_en: "Sales at a workable acquisition cost: 158,900 SAR, lowest CPA 7.5 SAR.", objective_ar: "مبيعات بتكلفة اكتساب مناسبة: 158,900 ر.س، وأقل تكلفة 7.5 ر.س.",
    insight_en: "Lowest CPA is a floor, not an average.", insight_ar: "أقل تكلفة اكتساب حد أدنى، وليست متوسطًا.",
  },
};

export function caseSections(slug: string, descriptionEn: string, descriptionAr: string, metricEn: string, metricAr: string): CaseSection[] {
  const seed = caseSeeds[slug];
  if (!seed) return [];
  const rows: [string, string, string, string, string][] = [
    ["client", "Client", "العميل", `${seed.client_en} ${seed.industry_en}`, `${seed.client_ar} ${seed.industry_ar}`],
    ["objective", "Objective", "الهدف", seed.objective_en, seed.objective_ar],
    ["approach", "Approach", "طريقة العمل", seed.strategy_en ?? seed.execution_en ?? notDocumented.en, seed.strategy_ar ?? seed.execution_ar ?? notDocumented.ar],
    ["results", "Result", "النتيجة", `${metricEn}. ${descriptionEn}`, `${metricAr}. ${descriptionAr}`],
    ["insights", "What we learned", "ما تعلمناه", seed.insight_en, seed.insight_ar],
  ];
  return rows.map(([key, title_en, title_ar, body_en, body_ar]) => ({ key, title_en, title_ar, body_en, body_ar }));
}

// Plan deliverables are types of work, never invented counts. Quantities,
// dates and revisions are fixed in the written proposal by scope — and the
// admin-editable fields (features / who / promise, plus deliverables /
// excluded / duration when those columns are migrated) override these.
export type PlanDetail = {
  deliverables_en: string[]; deliverables_ar: string[];
  excluded_en: string; excluded_ar: string;
  duration_en: string; duration_ar: string;
};

export const planDetails: Record<string, PlanDetail> = {
  launch: {
    deliverables_en: ["Identity and logo system, or a starter content system", "Design rules your team can reuse", "Content direction for the first publish cycle"],
    deliverables_ar: ["هوية ونظام شعار، أو نظام محتوى تأسيسي", "قواعد تصميم يستخدمها فريقك", "اتجاه محتوى لأول دورة نشر"],
    excluded_en: "Monthly management, ad spend, printing and external shoots.",
    excluded_ar: "الإدارة الشهرية وميزانية الإعلانات والطباعة والتصوير الخارجي.",
    duration_en: "One project. Timeline fixed in writing before we start.",
    duration_ar: "مشروع واحد، والمدة تُثبّت كتابةً قبل البدء.",
  },
  growth: {
    deliverables_en: ["A monthly content system", "Campaigns managed by cost per result", "A monthly review and next step"],
    deliverables_ar: ["نظام محتوى شهري", "حملات تُدار بتكلفة النتيجة", "مراجعة شهرية وخطوة تالية"],
    excluded_en: "Ad spend, printing and external shoots.",
    excluded_ar: "ميزانية الإعلانات والطباعة والتصوير الخارجي.",
    duration_en: "Monthly. Quantities and dates fixed in writing.",
    duration_ar: "شهريًا، والكميات والمواعيد تُثبّت كتابةً.",
  },
  partner: {
    deliverables_en: ["Identity, content and performance, one team", "Campaigns in Egypt, Saudi Arabia or the UAE", "Planning and reviews on an agreed rhythm"],
    deliverables_ar: ["هوية ومحتوى وأداء بفريق واحد", "حملات في مصر أو السعودية أو الإمارات", "تخطيط ومراجعة بإيقاع متفق عليه"],
    excluded_en: "Ad spend, printing and external production.",
    excluded_ar: "ميزانية الإعلانات والطباعة والإنتاج الخارجي.",
    duration_en: "Monthly partnership, reviewed as work grows.",
    duration_ar: "شراكة شهرية، تُراجع مع نمو العمل.",
  },
};

export type MarketPage = {
  slug: string; code: "EG" | "SA" | "AE";
  name_en: string; name_ar: string;
  title_en: string; title_ar: string;
  description_en: string; description_ar: string;
  headline_en: string; headline_ar: string;
  intro_en: string; intro_ar: string;
  points_en: string[]; points_ar: string[];
  proof_en: string; proof_ar: string;
  faq_en: [string, string][]; faq_ar: [string, string][];
};

export const marketPages: MarketPage[] = [
  {
    slug: "egypt", code: "EG", name_en: "Egypt", name_ar: "مصر",
    title_en: "Marketing Agency in Egypt — Branding, Content & Media Buying — Trio Vibe",
    title_ar: "وكالة تسويق في مصر — هوية ومحتوى وميديا باينج — Trio Vibe",
    description_en: "Trio Vibe builds brand identity, content systems and performance campaigns for Egyptian brands, with published price ranges and documented cases.",
    description_ar: "Trio Vibe تبني الهوية وأنظمة المحتوى وحملات الأداء لعلامات مصرية، بنطاقات سعر منشورة وحالات موثقة.",
    headline_en: "A marketing agency in Egypt that shows its numbers first.",
    headline_ar: "وكالة تسويق في مصر تعرض أرقامها أولًا.",
    intro_en: "Identity, content and ads in one direction, at published price ranges.", intro_ar: "هوية ومحتوى وإعلانات في اتجاه واحد، وبنطاقات سعر منشورة.",
    points_en: ["Brand identity that survives signage, packaging and a phone screen", "Content systems for clinics, beauty, furniture, cars and local services", "Media buying judged on cost per conversation or order, not reach"],
    points_ar: ["هوية تصمد على اللافتة والتغليف وشاشة الهاتف", "أنظمة محتوى للعيادات والتجميل والأثاث والسيارات والخدمات المحلية", "ميديا باينج يُحكم عليها بتكلفة المحادثة أو الطلب، لا بالوصول"],
    proof_en: "148 real pieces across eight sectors, plus four documented cases.", proof_ar: "148 عملًا حقيقيًا في ثمانية قطاعات، وأربع حالات موثقة.",
    faq_en: [["Do you work with small Egyptian brands?", "Yes. Launch is a focused start, priced in writing first."], ["Is ad spend included?", "No, it is separate from our fee."]],
    faq_ar: [["هل تعملون مع علامات مصرية صغيرة؟", "نعم. باقة الانطلاق لبداية مركزة، والسعر يُثبّت كتابةً قبل البدء."], ["هل ميزانية الإعلانات مشمولة؟", "لا، هي منفصلة عن أتعابنا."]],
  },
  {
    slug: "saudi-arabia", code: "SA", name_en: "Saudi Arabia", name_ar: "السعودية",
    title_en: "Marketing Agency in Saudi Arabia — Content & Performance — Trio Vibe",
    title_ar: "وكالة تسويق في السعودية — محتوى وأداء — Trio Vibe",
    description_en: "Content and performance campaigns for Saudi brands, judged on CPA and sales. Documented: 158,900 SAR in sales at a lowest recorded CPA of 7.5 SAR.",
    description_ar: "محتوى وحملات أداء لعلامات سعودية تُحكم بتكلفة الاكتساب والمبيعات. موثق: مبيعات 158,900 ر.س وأقل تكلفة اكتساب مسجلة 7.5 ر.س.",
    headline_en: "Saudi campaigns judged on sales, not screenshots.",
    headline_ar: "حملات في السعودية تُحكم بالمبيعات، لا بلقطات الشاشة.",
    intro_en: "Content and campaigns built around one number: cost per order.", intro_ar: "محتوى وحملات حول رقم واحد: تكلفة الطلب.",
    points_en: ["E-commerce creative built around the offer, not the logo", "CPA and ROAS read against margin before any scaling decision", "Arabic copy written for Gulf customers, not translated at them"],
    points_ar: ["كريتيف تجارة إلكترونية مبني حول العرض، لا حول الشعار", "قراءة تكلفة الاكتساب والعائد مقابل الهامش قبل أي قرار توسع", "كتابة عربية لعملاء الخليج، لا ترجمة موجهة إليهم"],
    proof_en: "Khadija case: 158,900 SAR in sales, lowest CPA 7.5 SAR.", proof_ar: "حالة خديجة: مبيعات 158,900 ر.س، وأقل تكلفة اكتساب 7.5 ر.س.",
    faq_en: [["Can you manage campaigns remotely for a Saudi brand?", "Yes. Planning, creative and reporting run online, with scope and dates fixed in the written proposal."], ["What does a monthly plan cost?", "Published ranges run $400–1,200 for Growth and $1,000–3,000 for Partner, fixed in writing by scope. Ad spend is separate."]],
    faq_ar: [["هل تديرون الحملات عن بُعد؟", "نعم، مع تثبيت النطاق والمواعيد كتابةً."], ["كم تكلفة الباقة الشهرية؟", "النمو 400–1,200 دولار، والشريك 1,000–3,000 دولار. ميزانية الإعلانات منفصلة."]],
  },
  {
    slug: "uae", code: "AE", name_en: "UAE", name_ar: "الإمارات",
    title_en: "Branding & Marketing Agency for UAE Brands — Trio Vibe",
    title_ar: "وكالة هوية وتسويق لعلامات الإمارات — Trio Vibe",
    description_en: "Brand identity, content and performance for UAE brands, from one accountable team.",
    description_ar: "هوية ومحتوى وأداء لعلامات في الإمارات، من فريق واحد مسؤول.",
    headline_en: "Premium creative for UAE brands.",
    headline_ar: "تصميم ومحتوى بمستوى عالٍ لعلامات الإمارات.",
    intro_en: "Premium creative, with one team accountable for the result.", intro_ar: "تصميم ومحتوى بمستوى عالٍ، وفريق واحد مسؤول عن النتيجة.",
    points_en: ["Identity systems built for retail, clinics, beauty and B2B services", "Content in Arabic and English at equal quality, RTL and LTR", "Performance reporting tied to cost per result, reviewed monthly"],
    points_ar: ["أنظمة هوية للتجزئة والعيادات والتجميل وخدمات الأعمال", "محتوى بالعربية والإنجليزية بجودة متساوية، RTL وLTR", "تقارير أداء مرتبطة بتكلفة النتيجة وتُراجع شهريًا"],
    proof_en: "No UAE case is published yet. Judge us on our documented cases and archive.", proof_ar: "لا توجد حالة إماراتية منشورة بعد. قيّمنا من حالاتنا الموثقة وأرشيفنا.",
    faq_en: [["Do you have a UAE office?", "No, and we will not pretend otherwise. We work remotely with scope, dates and reporting fixed in writing."], ["Can you produce Arabic and English content?", "Yes — both languages are built into the system, not translated as an afterthought."]],
    faq_ar: [["هل لديكم مكتب في الإمارات؟", "لا. نعمل عن بُعد، والنطاق والمواعيد والتقارير مكتوبة."], ["هل تنتجون محتوى بالعربية والإنجليزية؟", "نعم، بالجودة نفسها في اللغتين."]],
  },
];

export const marketSlugs = marketPages.map((m) => m.slug);
