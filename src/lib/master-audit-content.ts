// Master-audit content layer (2026-12-13).
// Arabic voice: a clear Egypt+Gulf mix — close and human, neither stiff
// fusha nor full Egyptian dialect. English: plain B2B, no buzzword filler.
// Nothing here invents a client fact, count, period or budget. Where the
// published record does not document a step, the copy says so plainly and
// names what the owner still needs to verify before it can be published.

export type CaseSection = { key: string; title_en: string; title_ar: string; body_en: string; body_ar: string };

const notDocumented = {
  en: "This step is not documented in the published case record, so we do not reconstruct it after the fact. It will be added here once the owner verifies the original brief, period and budget.",
  ar: "هذه الخطوة غير موثقة في سجل الحالة المنشور، فلا نعيد بناءها بعد الحدث. سنضيفها هنا بعد ما يؤكد المالك الموجز الأصلي والفترة والميزانية.",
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
    client_en: "Reflection Point — a local-services brand. The published record names the brand and its category; it does not publish the city, offer details or contract period.",
    client_ar: "Reflection Point — علامة خدمات محلية. السجل المنشور يذكر اسم العلامة وفئتها، ولا ينشر المدينة أو تفاصيل العرض أو فترة التعاقد.",
    industry_en: "Local services, driven by media buying.",
    industry_ar: "خدمات محلية تعتمد على الميديا باينج.",
    objective_en: "Turn existing demand into enquiries without simply raising the ad budget — that is the lever the documented result is tied to.",
    objective_ar: "تحويل الطلب الموجود أصلًا إلى استفسارات من غير رفع ميزانية الإعلانات ببساطة، وهذا هو العامل المرتبط بالنتيجة الموثقة.",
    strategy_en: "Intent capture: reach people already looking for the service instead of buying broader reach.",
    strategy_ar: "استهداف نية الشراء: الوصول لمن يبحث عن الخدمة فعلًا بدل شراء انتشار أوسع.",
    execution_en: "Media buying managed against the case return. Channels, spend and dates are not in the published record yet.",
    execution_ar: "إدارة الميديا باينج وفق عائد الحالة. القنوات والإنفاق والتواريخ غير موجودة في السجل المنشور بعد.",
    insight_en: "A 33× case return is not ROAS. Keeping the two metrics separate is what makes the number believable — and it is why our headline ROAS stays at the documented 12×.",
    insight_ar: "عائد الحالة 33× ليس ROAS. الفصل بين المقياسين هو ما يجعل الرقم قابلًا للتصديق، ولهذا يبقى رقم ROAS الرئيسي عندنا 12× الموثق.",
  },
  "beauty-select": {
    client_en: "Beauty Select — an e-commerce beauty brand. The published record names the brand and category; product range and market are not published here.",
    client_ar: "Beauty Select — علامة تجميل للتجارة الإلكترونية. السجل المنشور يذكر الاسم والفئة، ولا ينشر نطاق المنتجات أو السوق هنا.",
    industry_en: "Beauty e-commerce, performance-led.",
    industry_ar: "تجارة إلكترونية في التجميل، بقيادة الأداء.",
    objective_en: "Grow completed orders. The documented movement is from 21 orders to 78.",
    objective_ar: "زيادة الطلبات المكتملة. الحركة الموثقة من 21 طلبًا إلى 78 طلبًا.",
    insight_en: "Order count is a harder number to dress up than clicks. Judging beauty campaigns on orders first, then cost per order, keeps creative honest.",
    insight_ar: "عدد الطلبات رقم أصعب في التجميل من النقرات. الحكم على حملات التجميل بالطلبات أولًا ثم تكلفة الطلب يبقي الكريتيف صادقًا.",
  },
  luxury: {
    client_en: "Luxury — a premium retail brand. The published record names the brand and category; the exact range and market are not published here.",
    client_ar: "Luxury — علامة تجزئة فاخرة. السجل المنشور يذكر الاسم والفئة، ولا ينشر النطاق الدقيق أو السوق هنا.",
    industry_en: "Premium retail, performance-led.",
    industry_ar: "تجزئة فاخرة بقيادة الأداء.",
    objective_en: "Sell at a return the margin can carry. The documented result is 4.33× ROAS.",
    objective_ar: "البيع بعائد يتحمله هامش الربح. النتيجة الموثقة 4.33× ROAS.",
    insight_en: "Premium brands lose when ads look cheaper than the product. Return holds when creative, price and landing step tell the same story.",
    insight_ar: "العلامات الفاخرة تخسر حين يبدو الإعلان أرخص من المنتج. العائد يصمد حين يحكي الكريتيف والسعر وخطوة الشراء القصة نفسها.",
  },
  khadija: {
    client_en: "Khadija — a Saudi e-commerce brand. The published record names the brand, market and sales result.",
    client_ar: "خديجة — علامة تجارة إلكترونية سعودية. السجل المنشور يذكر الاسم والسوق ونتيجة المبيعات.",
    industry_en: "E-commerce in Saudi Arabia.",
    industry_ar: "تجارة إلكترونية في السعودية.",
    objective_en: "Generate sales at an acquisition cost the margin can carry. Documented: 158,900 SAR in sales with a lowest recorded CPA of 7.5 SAR.",
    objective_ar: "تحقيق مبيعات بتكلفة اكتساب يتحملها الهامش. الموثق: مبيعات 158,900 ر.س مع أقل تكلفة اكتساب مسجلة 7.5 ر.س.",
    insight_en: "Lowest CPA is a floor, not an average. We publish it as the lowest recorded figure so a client can ask the right next question: what did the average order cost?",
    insight_ar: "أقل تكلفة اكتساب هي حد أدنى، ليست متوسطًا. ننشرها كأقل رقم مسجل حتى يسأل العميل السؤال الصحيح التالي: كم كلّف الطلب في المتوسط؟",
  },
};

export function caseSections(slug: string, descriptionEn: string, descriptionAr: string, metricEn: string, metricAr: string): CaseSection[] {
  const seed = caseSeeds[slug];
  if (!seed) return [];
  const rows: [string, string, string, string, string][] = [
    ["client", "Client overview", "نبذة عن العميل", seed.client_en, seed.client_ar],
    ["industry", "Industry", "القطاع", seed.industry_en, seed.industry_ar],
    ["challenge", "The challenge", "التحدي", seed.challenge_en ?? notDocumented.en, seed.challenge_ar ?? notDocumented.ar],
    ["objective", "Objective", "الهدف", seed.objective_en, seed.objective_ar],
    ["strategy", "Strategy", "الاستراتيجية", seed.strategy_en ?? notDocumented.en, seed.strategy_ar ?? notDocumented.ar],
    ["execution", "Execution", "التنفيذ", seed.execution_en ?? notDocumented.en, seed.execution_ar ?? notDocumented.ar],
    ["results", "Results", "النتيجة", `${metricEn}. ${descriptionEn}`, `${metricAr}. ${descriptionAr}`],
    ["insights", "Key insight", "أهم ما تعلمناه", seed.insight_en, seed.insight_ar],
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
    deliverables_en: ["Identity direction and core logo system, or a starter content system", "Design rules your team can reuse without us in the room", "Launch-ready content direction for the first publish cycle"],
    deliverables_ar: ["اتجاه هوية ونظام شعار أساسي، أو نظام محتوى تأسيسي", "قواعد تصميم يقدر فريقك يعيد استخدامها من غير وجودنا", "اتجاه محتوى جاهز للإطلاق لأول دورة نشر"],
    excluded_en: "Ongoing monthly management, ad spend, printing and external shoots are outside this plan unless the written proposal adds them.",
    excluded_ar: "الإدارة الشهرية المستمرة وميزانية الإعلانات والطباعة والتصوير الخارجي خارج هذه الباقة ما لم يضفها العرض المكتوب.",
    duration_en: "One project. The exact timeline is fixed in writing by identity scope and number of applications, before work starts.",
    duration_ar: "مشروع واحد. المدة الدقيقة تُثبت كتابةً حسب حجم الهوية وعدد التطبيقات، قبل بدء العمل.",
  },
  growth: {
    deliverables_en: ["A monthly content system: pillars, formats and a publish rhythm", "Performance campaigns and media buying managed against cost per result", "A monthly review with what worked, what did not, and the next step"],
    deliverables_ar: ["نظام محتوى شهري: ركائز وصيغ وإيقاع نشر", "حملات أداء وميديا باينج تُدار وفق تكلفة النتيجة", "مراجعة شهرية: ما نجح وما لم ينجح والخطوة التالية"],
    excluded_en: "Ad spend paid to platforms, printing, external shoots and paid tools in your name are separate from the management fee.",
    excluded_ar: "ميزانية الإعلانات المدفوعة للمنصات والطباعة والتصوير الخارجي والأدوات المدفوعة باسمك منفصلة عن أتعاب الإدارة.",
    duration_en: "Monthly. Quantities, dates and revision rounds for each month are fixed in the written proposal by scope.",
    duration_ar: "شهريًا. الكميات والمواعيد وجولات التعديل لكل شهر تُثبت في العرض المكتوب حسب حجم العمل.",
  },
  partner: {
    deliverables_en: ["Identity, content and performance run as one system by one team", "Campaigns across Egypt, Saudi Arabia or the UAE as agreed in writing", "A planning and iteration cadence agreed in writing, with one accountable team"],
    deliverables_ar: ["الهوية والمحتوى والأداء كنظام واحد بفريق واحد", "حملات في مصر أو السعودية أو الإمارات كما يُتفق كتابةً", "إيقاع تخطيط وتطوير متفق عليه كتابةً، وفريق واحد مسؤول"],
    excluded_en: "Ad spend, printing, external production and anything outside the written scope are quoted separately before they start.",
    excluded_ar: "ميزانية الإعلانات والطباعة والإنتاج الخارجي وأي عمل خارج النطاق المكتوب تُسعّر منفصلة قبل أن تبدأ.",
    duration_en: "Monthly partnership. Scope, quantities and dates are fixed in the written proposal and reviewed as the work grows.",
    duration_ar: "شراكة شهرية. النطاق والكميات والمواعيد تُثبت في العرض المكتوب وتُراجع مع نمو العمل.",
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
    intro_en: "Most Egyptian brands do not need more posts. They need identity, content and ads pulling in one direction, priced in the open. That is the system we build — and the ranges on our pricing page are the same ranges we quote from.",
    intro_ar: "أغلب العلامات في مصر لا تحتاج منشورات أكثر، بل هوية ومحتوى وإعلانات تمشي في اتجاه واحد وبسعر واضح. هذا هو النظام الذي نبنيه، ونطاقات صفحة الأسعار هي نفسها التي نُسعّر منها.",
    points_en: ["Brand identity that survives signage, packaging and a phone screen", "Content systems for clinics, beauty, furniture, cars and local services", "Media buying judged on cost per conversation or order, not reach"],
    points_ar: ["هوية تصمد على اللافتة والتغليف وشاشة الهاتف", "أنظمة محتوى للعيادات والتجميل والأثاث والسيارات والخدمات المحلية", "ميديا باينج يُحكم عليها بتكلفة المحادثة أو الطلب، لا بالوصول"],
    proof_en: "Start with the documented cases and the sector archive — 148 pieces of real work across eight sectors — then set your budget on the pricing page.",
    proof_ar: "ابدأ بالحالات الموثقة وأرشيف القطاعات — 148 عملًا حقيقيًا في ثمانية قطاعات — ثم حدّد ميزانيتك في صفحة الأسعار.",
    faq_en: [["Do you work with small Egyptian brands?", "Yes. The Launch plan exists for a focused start, and the final price is fixed in writing before work begins."], ["Is ad spend included?", "No. Ad spend paid to platforms is separate from our fee, and we say so before you sign anything."]],
    faq_ar: [["هل تشتغلون مع علامات مصرية صغيرة؟", "نعم. باقة الانطلاق موجودة لبداية مركزة، والسعر النهائي يُثبت كتابةً قبل بدء العمل."], ["هل ميزانية الإعلانات مشمولة؟", "لا. ميزانية الإعلانات المدفوعة للمنصات منفصلة عن أتعابنا، ونقول ذلك قبل توقيع أي شيء."]],
  },
  {
    slug: "saudi-arabia", code: "SA", name_en: "Saudi Arabia", name_ar: "السعودية",
    title_en: "Marketing Agency in Saudi Arabia — Content & Performance — Trio Vibe",
    title_ar: "وكالة تسويق في السعودية — محتوى وأداء — Trio Vibe",
    description_en: "Content and performance campaigns for Saudi brands, judged on CPA and sales. Documented: 158,900 SAR in sales at a lowest recorded CPA of 7.5 SAR.",
    description_ar: "محتوى وحملات أداء لعلامات سعودية تُحكم بتكلفة الاكتساب والمبيعات. موثق: مبيعات 158,900 ر.س وأقل تكلفة اكتساب مسجلة 7.5 ر.س.",
    headline_en: "Saudi campaigns judged on sales, not screenshots.",
    headline_ar: "حملات في السعودية تُحكم بالمبيعات، لا بلقطات الشاشة.",
    intro_en: "In Saudi e-commerce the question is simple: what did one order cost, and can the margin carry it? We build the content and run the campaigns around that number, in Arabic your customers actually speak.",
    intro_ar: "في التجارة الإلكترونية السعودية السؤال بسيط: كم كلّف الطلب الواحد، وهل يتحمله الهامش؟ نبني المحتوى وندير الحملات حول هذا الرقم، بعربية يفهمها عملاؤك فعلًا.",
    points_en: ["E-commerce creative built around the offer, not the logo", "CPA and ROAS read against margin before any scaling decision", "Arabic copy written for Gulf customers, not translated at them"],
    points_ar: ["كريتيف تجارة إلكترونية مبني حول العرض، لا حول الشعار", "قراءة تكلفة الاكتساب والعائد مقابل الهامش قبل أي قرار توسع", "كتابة عربية لعملاء الخليج، لا ترجمة موجهة إليهم"],
    proof_en: "Our Khadija case documents 158,900 SAR in sales with a lowest recorded CPA of 7.5 SAR. Read how we present that number — and what it does not claim — on the case page.",
    proof_ar: "حالة خديجة عندنا توثق مبيعات 158,900 ر.س مع أقل تكلفة اكتساب مسجلة 7.5 ر.س. اقرأ كيف نعرض الرقم وما الذي لا يدّعيه في صفحة الحالة.",
    faq_en: [["Can you manage campaigns remotely for a Saudi brand?", "Yes. Planning, creative and reporting run online, with scope and dates fixed in the written proposal."], ["What does a monthly plan cost?", "Published ranges run $400–1,200 for Growth and $1,000–3,000 for Partner, fixed in writing by scope. Ad spend is separate."]],
    faq_ar: [["هل تديرون الحملات عن بُعد لعلامة سعودية؟", "نعم. التخطيط والكريتيف والتقارير تتم عن بُعد، والنطاق والمواعيد يُثبتان في العرض المكتوب."], ["كم تكلفة الباقة الشهرية؟", "النطاقات المنشورة 400–1,200 دولار لباقة النمو و1,000–3,000 لباقة الشريك، وتُثبت كتابةً حسب حجم العمل. ميزانية الإعلانات منفصلة."]],
  },
  {
    slug: "uae", code: "AE", name_en: "UAE", name_ar: "الإمارات",
    title_en: "Branding & Marketing Agency for UAE Brands — Trio Vibe",
    title_ar: "وكالة هوية وتسويق لعلامات الإمارات — Trio Vibe",
    description_en: "Brand identity, content and performance for UAE brands that need premium creative with accountable numbers, from one team.",
    description_ar: "هوية ومحتوى وأداء لعلامات في الإمارات تحتاج كريتيف فاخرًا وأرقامًا قابلة للمحاسبة، من فريق واحد.",
    headline_en: "Premium creative for UAE brands, with numbers attached.",
    headline_ar: "كريتيف فاخر لعلامات الإمارات، وأرقام مرفقة به.",
    intro_en: "In the UAE, looking premium is table stakes. The gap is accountability: who owns the result when identity, content and ads sit with three different suppliers? With us they sit with one team.",
    intro_ar: "في الإمارات، المظهر الفاخر هو الحد الأدنى. الفجوة الحقيقية هي المسؤولية: من يملك النتيجة حين تكون الهوية والمحتوى والإعلانات عند ثلاثة موردين؟ عندنا هي عند فريق واحد.",
    points_en: ["Identity systems built for retail, clinics, beauty and B2B services", "Content in Arabic and English at equal quality, RTL and LTR", "Performance reporting tied to cost per result, reviewed monthly"],
    points_ar: ["أنظمة هوية للتجزئة والعيادات والتجميل وخدمات الأعمال", "محتوى بالعربية والإنجليزية بجودة متساوية، RTL وLTR", "تقارير أداء مرتبطة بتكلفة النتيجة وتُراجع شهريًا"],
    proof_en: "We do not publish a UAE case we cannot document. Judge us on the four documented cases, the sector archive and the published ranges — then ask us anything on a discovery call.",
    proof_ar: "لا ننشر حالة إماراتية لا نستطيع توثيقها. احكم علينا من الحالات الأربع الموثقة وأرشيف القطاعات والنطاقات المنشورة، ثم اسألنا أي شيء في مكالمة استكشافية.",
    faq_en: [["Do you have a UAE office?", "No, and we will not pretend otherwise. We work remotely with scope, dates and reporting fixed in writing."], ["Can you produce Arabic and English content?", "Yes — both languages are built into the system, not translated as an afterthought."]],
    faq_ar: [["هل لديكم مكتب في الإمارات؟", "لا، ولن ندّعي غير ذلك. نشتغل عن بُعد مع تثبيت النطاق والمواعيد والتقارير كتابةً."], ["هل تنتجون محتوى بالعربية والإنجليزية؟", "نعم، اللغتان جزء من النظام نفسه، لا ترجمة لاحقة."]],
  },
];

export const marketSlugs = marketPages.map((m) => m.slug);
