// Portfolio case profiles (2026-12-13).
// Structure follows agency case-study practice: concise card (client,
// sector, service, what we did, result with context) opening a full case
// (challenge → strategy → execution → result → lesson).
// Copy rules: Egypt+Gulf Arabic, plain English, human voice.
// Honesty rule: only the four documented cases and their published
// numbers. No invented period, budget, channel detail or testimonial.
// Where the record does not document a step, the copy says what the
// work was judged on instead of inventing how it was done.

export type CaseProfile = {
  sector: string; sector_en: string; sector_ar: string;
  archiveSector: string; // sector-archive page slug
  services: string[];
  did_en: string; did_ar: string;
  achieved_en: string; achieved_ar: string;
  challenge_en: string; challenge_ar: string;
  strategy_en: string; strategy_ar: string;
  execution_en: string; execution_ar: string;
  result_en: string; result_ar: string;
  lesson_en: string; lesson_ar: string;
};

export const serviceLabels: Record<string, { en: string; ar: string }> = {
  "media-buying": { en: "Media buying", ar: "شراء الإعلانات" },
  performance: { en: "Performance campaigns", ar: "حملات الأداء" },
  "e-commerce": { en: "E-commerce growth", ar: "نمو التجارة الإلكترونية" },
};

export const caseProfiles: Record<string, CaseProfile> = {
  "reflection-point": {
    sector: "local-services", sector_en: "Local services", sector_ar: "خدمات محلية",
    archiveSector: "agency-b2b",
    services: ["media-buying"],
    did_en: "Media buying aimed at people already looking for the service, instead of a bigger budget.",
    did_ar: "شراء إعلانات موجّه لمن يبحث عن الخدمة فعلًا، بدل زيادة الميزانية.",
    achieved_en: "33× case return recorded on the case.",
    achieved_ar: "عائد مسجل 33× على الحالة.",
    challenge_en: "A local-services brand does not need more reach. It needs the people who are already searching to actually enquire — without simply raising the ad budget.",
    challenge_ar: "علامة الخدمات المحلية لا تحتاج وصولًا أوسع، بل أن يتحول من يبحث عن الخدمة فعلًا إلى استفسار، من غير رفع ميزانية الإعلانات وخلاص.",
    strategy_en: "Capture existing intent first. Put the budget where demand already exists, and judge every step by enquiries, not impressions.",
    strategy_ar: "التقاط نية الشراء الموجودة أولًا: الميزانية تروح حيث الطلب قائم، والحكم على كل خطوة بالاستفسارات لا بالمشاهدات.",
    execution_en: "Campaigns targeted purchase intent rather than broad audiences, and the case was read on return, not on reach or clicks.",
    execution_ar: "الحملات استهدفت نية الشراء بدل الجمهور الواسع، وقُرئت الحالة بالعائد لا بالوصول أو النقرات.",
    result_en: "A 33× return was recorded on the case. That is the case return, not ROAS — we keep the two numbers separate and label each one.",
    result_ar: "سُجّل عائد 33× على الحالة. هذا عائد الحالة، وليس ROAS، ونفصل بين الرقمين ونسمّي كل واحد باسمه.",
    lesson_en: "When intent is captured well, budget stops being the first lever. Relevance is.",
    lesson_ar: "حين تُصاب نية الشراء بدقة، لا تعود الميزانية أول رافعة. الملاءمة هي الرافعة.",
  },
  "beauty-select": {
    sector: "beauty-ecommerce", sector_en: "Beauty e-commerce", sector_ar: "تجارة تجميل إلكترونية",
    archiveSector: "beauty-aesthetics",
    services: ["performance", "e-commerce"],
    did_en: "Performance campaigns for a beauty store, judged on completed orders.",
    did_ar: "حملات أداء لمتجر تجميل، تُقاس بالطلبات المكتملة.",
    achieved_en: "Orders grew from 21 to 78.",
    achieved_ar: "الطلبات ارتفعت من 21 إلى 78.",
    challenge_en: "Beauty feeds are crowded and pretty content is cheap. The store needed orders, not compliments — a campaign that could be judged in completed purchases.",
    challenge_ar: "فيد التجميل مزدحم والمحتوى الجميل وحده لا يكفي. المتجر احتاج طلبات لا إعجابًا، وحملة تُقاس بمشتريات مكتملة.",
    strategy_en: "Judge the work by orders first, then by cost per order. Anything that did not move completed orders did not count as progress.",
    strategy_ar: "الحكم على العمل بالطلبات أولًا، ثم بتكلفة الطلب. ما لا يحرّك الطلبات المكتملة لا يُحسب تقدمًا.",
    execution_en: "Performance campaigns ran against that order target, with the before-and-after kept in plain sight: 21 orders at the start of the record, 78 after.",
    execution_ar: "حملات أداء اشتغلت على هدف الطلبات نفسه، وقبل وبعد واضحان: 21 طلبًا في بداية السجل، و78 بعده.",
    result_en: "Completed orders rose from 21 to 78 — more than three and a half times the starting point, on the same measure both times.",
    result_ar: "الطلبات المكتملة ارتفعت من 21 إلى 78، أكثر من ثلاثة أضعاف ونصف نقطة البداية، وبالمقياس نفسه في المرتين.",
    lesson_en: "In beauty, creative earns its budget when it sells. Orders first, applause later.",
    lesson_ar: "في التجميل، المحتوى الإعلاني يستحق ميزانيته حين يبيع. الطلبات أولًا، والتصفيق بعدها.",
  },
  luxury: {
    sector: "premium-retail", sector_en: "Premium retail", sector_ar: "تجزئة فاخرة",
    archiveSector: "products-ecommerce",
    services: ["performance"],
    did_en: "Performance campaigns for a premium retail brand, held to a return the margin can carry.",
    did_ar: "حملات أداء لعلامة تجزئة فاخرة، بعائد يتحمله هامش الربح.",
    achieved_en: "4.33× ROAS recorded across the case.",
    achieved_ar: "عائد على الإنفاق الإعلاني 4.33× مسجل عبر الحالة.",
    challenge_en: "Premium products break when ads look cheap, and they break again when return is read without the margin. The brand needed both: presentation that fits the price, and a return worth keeping.",
    challenge_ar: "المنتج الفاخر يتضرر حين يبدو الإعلان رخيصًا، ويتضرر مرة أخرى حين يُقرأ العائد من غير الهامش. العلامة احتاجت الاثنين: عرضًا يليق بالسعر، وعائدًا يستحق الاستمرار.",
    strategy_en: "Hold the campaign to ROAS against margin, not to clicks or reach. If the return could not carry the product's economics, it was not a win.",
    strategy_ar: "ربط الحملة بالعائد مقابل الهامش، لا بالنقرات أو الوصول. عائد لا يتحمل اقتصاديات المنتج ليس فوزًا.",
    execution_en: "Performance campaigns ran under that single test, and the recorded figure is the return across the case, not a best day picked out of it.",
    execution_ar: "حملات الأداء اشتغلت تحت هذا الاختبار الواحد، والرقم المسجل هو عائد الحالة كاملة، لا أفضل يوم منتقى منها.",
    result_en: "4.33× ROAS was recorded across the case — return on ad spend, stated as ROAS and nothing else.",
    result_ar: "سُجّل عائد على الإنفاق الإعلاني 4.33× عبر الحالة، مذكور باسمه ROAS ولا شيء غيره.",
    lesson_en: "Premium advertising has two jobs: look the part, and pay for itself. One without the other is decoration.",
    lesson_ar: "إعلان المنتج الفاخر له مهمتان: أن يليق به، وأن يدفع تكلفته. واحدة من غير الأخرى مجرد زينة.",
  },
  khadija: {
    sector: "saudi-ecommerce", sector_en: "Saudi e-commerce", sector_ar: "تجارة إلكترونية سعودية",
    archiveSector: "products-ecommerce",
    services: ["performance", "e-commerce"],
    did_en: "E-commerce campaigns in Saudi Arabia, built around cost per order.",
    did_ar: "حملات تجارة إلكترونية في السعودية، مبنية حول تكلفة الطلب.",
    achieved_en: "158,900 SAR in sales, lowest recorded CPA 7.5 SAR.",
    achieved_ar: "مبيعات 158,900 ر.س، وأقل تكلفة اكتساب مسجلة 7.5 ر.س.",
    challenge_en: "Selling into Saudi e-commerce means every order has a price. The brand needed sales volume that still made sense after acquisition cost, not volume at any cost.",
    challenge_ar: "البيع في التجارة الإلكترونية السعودية يعني أن لكل طلب ثمنًا. العلامة احتاجت حجم مبيعات يظل منطقيًا بعد تكلفة الاكتساب، لا حجمًا بأي ثمن.",
    strategy_en: "Build around one number: cost per order, read against sales. Scale only what keeps that relationship healthy.",
    strategy_ar: "البناء حول رقم واحد: تكلفة الطلب مقروءة مقابل المبيعات، والتوسع فقط فيما يحافظ على صحة هذه العلاقة.",
    execution_en: "Campaigns were managed on CPA and sales together, so a cheap order that did not sell and a sale bought too dearly both counted as problems.",
    execution_ar: "الحملات أُديرت بتكلفة الاكتساب والمبيعات معًا، فطلب رخيص لا يبيع وبيع مشترى بثمن غالٍ كلاهما مشكلة.",
    result_en: "158,900 SAR in sales were generated, with a lowest recorded CPA of 7.5 SAR. Lowest is a floor, not an average — we say so wherever the number appears.",
    result_ar: "تحققت مبيعات بقيمة 158,900 ر.س، مع أقل تكلفة اكتساب مسجلة 7.5 ر.س. الأقل حد أدنى وليس متوسطًا، ونقول ذلك حيثما ظهر الرقم.",
    lesson_en: "A CPA number is only honest with its label. Floor, average and ceiling are three different stories.",
    lesson_ar: "رقم تكلفة الاكتساب لا يكون صادقًا إلا باسمه. الحد الأدنى والمتوسط والسقف ثلاث قصص مختلفة.",
  },
};

export const portfolioSectors = [...new Map(Object.values(caseProfiles).map((p) => [p.sector, p])).values()];
export const portfolioServices = Object.keys(serviceLabels);
