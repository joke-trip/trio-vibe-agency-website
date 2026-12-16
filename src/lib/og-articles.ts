import type { DetectiveRoleId } from "./detective-system";

// Article catalogue transferred 2026-12-14 from the owner's previous OG site,
// excluding the two events/exhibitions articles. Titles and topics come from
// the source; bodies below are Trio Vibe case-file adaptations built from the
// published article promise, not verbatim copies of the long-form source.
export type OgArticleSeed = {
  slug: string; cat: string; role: DetectiveRoleId; date: string;
  title_en: string; title_ar: string; excerpt_en: string; excerpt_ar: string;
  body_en: string; body_ar: string; keyword_en: string; keyword_ar: string;
  cover: string; brandCover: string;
};

type Row = [slug: string, cat: string, role: DetectiveRoleId, title_en: string, title_ar: string, excerpt_en: string, excerpt_ar: string];

const rows: Row[] = [
  ["seven-questions-before-agency","e-marketing-tips","account-lead","Seven questions about your business before paying any agency","سبع أسئلة عن البيزنس قبل ما تدفع لأي وكالة","An agency works on inputs: a goal, a customer, an offer and numbers. Answer seven questions first, so you can judge any proposal.","الوكالة تشتغل على مدخلات: هدف وعميل وعرض وأرقام. جاوب سبع أسئلة الأول عشان تقدر تحكم على أي عرض."],
  ["sales-readiness-before-launch","e-marketing-tips","account-lead","Before the launch: is the sales team ready or not?","قبل الإطلاق: فريق المبيعات جاهز ولا لأ؟","A launch brings enquiries; the sales team decides how many become customers.","الإطلاق يجيب استفسارات، وفريق المبيعات يقرر كم واحد يبقى عميل."],
  ["b2b-marketing-target-accounts","e-marketing-tips","market-strategist","Marketing to companies (B2B): start with a list of companies, not a general audience","التسويق لشركات (B2B): ابدأ بقايمة الشركات مش بالجمهور العام","In B2B the market is often a few hundred named companies. Build, prioritise and reach the target list.","في B2B السوق غالبًا مئات الشركات المعروفة بالاسم. ابنِ القائمة ورتّبها ووصل لصناع القرار."],
  ["marketing-sales-handoff","e-marketing-tips","account-lead","Marketing says “we brought leads”, sales says “they are not serious”: how to close the gap","التسويق بيقول «جبنا عملاء» والمبيعات بتقول «مش جادين»: إزاي تقفل الفجوة؟","When marketing and sales disagree on a good lead, enquiries fall between them.","لما التسويق والمبيعات يختلفوا على العميل الجاد، الاستفسارات تقع بينهم."],
  ["handling-price-objection","e-marketing-tips","market-strategist","The customer said “too expensive”: how to respond without cutting the price","العميل قال «غالي»: ترد إزاي من غير ما تنزّل السعر؟","“Too expensive” usually means unclear value, the wrong comparison or the wrong customer.","«غالي» غالبًا معناها قيمة مش واضحة أو مقارنة غلط أو عميل غلط."],
  ["lead-qualification-questions","performance-media-buying","media-planner","Serious buyer or browser? Qualification questions that save wasted quotes","عميل جاد ولا متفرج؟ أسئلة التأهيل اللي توفر عليك عروض سعر ضايعة","Not every enquiry deserves a full quote. Separate serious buyers from browsers without putting people off.","مش كل استفسار يستحق عرض سعر كامل. افرق الجاد عن المتفرج من غير ما تنفّر الناس."],
  ["online-booking-ordering-own-or-platform","seo","experience-designer","Online booking and ordering: on your own site or on a platform?","حجز وطلب أونلاين: على موقعك ولا على منصة؟ القرار قبل ما تدفع في أي نظام","Platforms bring reach and take a cut; your own system brings control and needs traffic.","المنصات تجيب وصول وتاخد نسبة، ونظامك يديك تحكم ويحتاج زيارات."],
  ["inquiries-to-simple-crm","e-marketing-tips","digital-engineer","From WhatsApp messages to a first customer system: when a sheet is enough, and when you need a CRM","من رسائل واتساب لأول نظام عملاء: إمتى الجدول يكفي وإمتى تحتاج CRM؟","Enquiries scattered across phones get lost. Start simple, record the right fields, then upgrade on evidence.","الاستفسارات المتفرقة على التليفونات تضيع. ابدأ بسيط وسجل الصح وطوّر بالدليل."],
  ["website-speed-business-decision","seo","experience-designer","Slow website? Why speed is a business decision before it is a technical one","الموقع بطيء؟ ليه السرعة قرار تجاري قبل ما تكون قرار تقني","A slow site loses visitors before they see the offer. Measure first, then fix in business order.","الموقع البطيء يخسر الزوار قبل ما يشوفوا العرض. قِس الأول وصلّح بترتيب تجاري."],
  ["research-before-production","e-marketing-tips","market-strategist","“Would you buy this?” is the worst question to ask before production","«هتشتري ده؟» أسوأ سؤال ممكن تسأله قبل الإنتاج","Friends promise to buy, then do not. Ask about real past behaviour instead.","الأصحاب يوعدوا بالشراء وبعدين ما يشتروش. اسأل عن سلوك حقيقي فات."],
  ["marketing-before-production","e-marketing-tips","market-strategist","Why marketing has to start before the factory does","ليه التسويق لازم يبدأ قبل ما المصنع يشتغل؟","What the customer pays for shapes product, price, pack and sales channel.","اللي العميل يدفع عشانه يشكل المنتج والسعر والعبوة وقناة البيع."],
  ["website-visitors-no-enquiries","seo","experience-designer","Visitors come, but nobody calls? Where your website is losing them","الموقع بيتزار ومحدش بيتواصل: المشكلة فين","Five usual leaks explain why a website gets visits but no enquiries.","خمس تسريبات معروفة تشرح ليه الموقع يتزار ومحدش يتواصل."],
  ["website-store-or-app","seo","experience-designer","Website, online store or app? What your business actually needs now","موقع ولا متجر إلكتروني ولا تطبيق؟ إيه اللي يلزم دلوقتي فعلًا","Choose by customer behaviour, transaction needs and maintenance capacity, not fashion.","اختار حسب سلوك العميل واحتياج المعاملة وقدرة الصيانة، مش الموضة."],
  ["marketing-numbers-that-matter","performance-media-buying","digital-engineer","Marketing numbers that matter, and numbers that only distract","أرقام التسويق اللي بتفرق في القرار، واللي بتشتت بس","Tell a decision number from a distraction with one test and a clear owner.","افرّق رقم القرار عن رقم التشتت باختبار واحد ومسؤول واضح."],
  ["packaging-decisions-before-design","brand-identity","brand-architect","Your pack sells before anyone reads it: packaging decisions before design","العبوة بتبيع قبل ما حد يقرا: قرارات التغليف اللي قبل التصميم","Packs are recognised in a glance. Settle recognition, hierarchy and range logic before artwork.","العبوات تتعرف في لمحة. احسم التمييز والتسلسل ومنطق النطاق قبل التصميم."],
  ["when-you-need-a-marketing-audit","e-marketing-tips","market-strategist","A marketing audit: when it is worth commissioning, and what it should give back","مراجعة التسويق: إمتى الحاجة ليها، وبتطلع بإيه بالظبط","An audit is worth it when it changes a spending decision, not when it produces a longer report.","المراجعة تستاهل لما تغيّر قرار إنفاق، مش لما تنتج تقرير أطول."],
  ["in-house-or-outsourced-marketing-team","e-marketing-tips","account-lead","In-house or outsourced marketing team? Choosing by the stage of the business","فريق تسويق داخلي ولا خارجي؟ الاختيار حسب مرحلة البيزنس","Map the work, stage and management capacity before choosing the team model.","ارسم الشغل والمرحلة وقدرة الإدارة قبل اختيار نموذج الفريق."],
  ["new-or-returning-customers","e-marketing-tips","community-builder","New or returning customers? Who to focus on, and when","عميل جديد ولا عميل راجع؟ التركيز على مين وإمتى","Split effort between acquisition and return using margin, repeat rate and capacity.","قسّم الجهد بين الجديد والراجع بالهامش ومعدل التكرار والسعة."],
  ["early-customers-as-partners","e-marketing-tips","market-strategist","Early customers as partners: how they can help you build the product","أول عملاء كشركاء: إزاي يساعدوك في بناء المنتج","Turn a few early customers into product partners without surrendering the final decision.","حوّل أول عملاء لشركاء منتج من غير ما تسلّم القرار النهائي."],
  ["taking-your-brand-to-a-new-market","brand-identity","market-strategist","Taking your brand to a new market: what travels, and what has to change","علامتك رايحة سوق جديد: إيه اللي يتنقل وإيه اللي لازم يتغير","Keep the core, adapt the proof and test before committing the full budget.","حافظ على الأساس وكيّف الدليل واختبر قبل الالتزام بالميزانية كاملة."],
  ["before-changing-your-logo-ask-customers","brand-identity","brand-architect","Before changing your logo: find out what your customers recognise first","قبل تغيير اللوجو: صوت عملائك الأول","Test recognition before deciding whether to change, refresh or keep the logo.","اختبر التمييز قبل قرار التغيير أو التجديد أو الإبقاء."],
  ["before-talking-to-an-investor","e-marketing-tips","account-lead","Before talking to an investor: what needs to be ready first","قبل الكلام مع مستثمر: إيه اللي لازم يبقى جاهز الأول","Investors rarely reject an idea; they reject an unclear story and weak evidence.","المستثمر نادرًا يرفض فكرة، يرفض حكاية مش واضحة ودليل ضعيف."],
  ["why-you-need-og-agency","e-marketing-tips","account-lead","Why Trio Vibe? Because your idea has potential and needs a professional touch","ليه Trio Vibe؟ لأن فكرتك فيها إمكانيات ومحتاجة لمسة محترفة","When an agency is worth it, which service fits which situation, and when a freelancer is better.","إمتى الوكالة تستاهل، وأي خدمة تناسب أي وضع، وإمتى الفريلانسر أفضل."],
  ["stuck-creatively-fresh-ideas","e-marketing-tips","content-producer","Stuck on the creative road? Where fresh ideas really come from","الأفكار وقفت؟ الأفكار الجديدة بتيجي منين فعلًا، وإزاي نعمل مع بعض حاجة استثنائية","When content looks the same every month, talent is rarely the problem.","لما المحتوى يتشابه كل شهر، الموهبة نادرًا تكون المشكلة."],
  ["product-unique-story","brand-identity","brand-architect","Every product has its own story: how to find it and make the market remember it","كل منتج ليه حكايته: إزاي نلاقيها ونخلي السوق يفتكرها","Good products get forgotten when they sound like everyone else.","المنتجات الجيدة تتنسي لما تتكلم زي كل الناس."],
  ["b2b-buying-committee","e-marketing-tips","market-strategist","Selling to companies: why deals stall, and who really decides","البيع لشركات: ليه الصفقة بتتأخر، ومين اللي بيقرر فعلًا؟","Company purchases are decided by several people with different worries.","قرارات الشركات ياخدها كذا شخص، وكل واحد عنده قلق مختلف."],
  ["first-90-days-after-launch","e-marketing-tips","digital-engineer","The first 90 days after launch: what to measure, and what to scale","أول 90 يوم بعد الإطلاق: إيه اللي يتقاس وإيه اللي يكبر","A 90-day plan built on few numbers, small tests and a weekly scorecard.","خطة 90 يوم بأرقام قليلة واختبارات صغيرة وبطاقة أسبوعية."],
  ["one-page-sales-plan","e-marketing-tips","account-lead","A sales plan on one page: from the target to the customer you will call this week","خطة مبيعات في صفحة واحدة: من الهدف للعميل اللي هتكلموه الأسبوع ده","A target means little until it becomes customers, activities and a weekly rhythm.","الهدف مالوش معنى لحد ما يبقى عملاء وأنشطة وإيقاع أسبوعي."],
  ["agency-cost","e-marketing-tips","account-lead","What does an agency cost? How to compare quotes without falling for the lowest number","كام تكلفة الوكالة؟ إزاي تقارن عروض الأسعار من غير ما تقع في فخ الرقم الأقل","Quotes differ because scope differs. Compare what each proposal actually includes.","العروض تختلف لأن النطاق يختلف. قارن كل عرض بيضم إيه فعلًا."],
  ["boost-slow-moving-business","e-marketing-tips","market-strategist","Business moving slowly? How to find what is holding it back, and speed it up","البيزنس ماشي ببطء؟ إزاي نلاقي اللي معطّله ونسرّعه","A two-week diagnosis for the five usual brakes on growth.","تشخيص أسبوعين لخمس فرامل معروفة بتعطل النمو."],
  ["brand-identity-or-marketing","brand-identity","brand-architect","Brand, identity or marketing? Each one solves a different problem","العلامة ولا الهوية ولا التسويق؟ كل واحد بيحل مشكلة مختلفة","Use symptoms to decide whether the problem is meaning, recognition or demand.","استخدم الأعراض لتقرر المشكلة معنى ولا تمييز ولا طلب."],
  ["campaign-is-not-strategy","e-marketing-tips","market-strategist","A campaign is not a strategy: the difference, and how to make campaigns add up","الحملة مش استراتيجية: الفرق بينهم، وإزاي الحملات تبني على بعض","A run of campaigns becomes strategy only when each one compounds the same position.","سلسلة الحملات تبقى استراتيجية لما كل واحدة تبني على نفس التموضع."],
  ["company-profile-that-sells","brand-identity","brand-architect","A company profile that actually sells: why most are opened and closed","بروفايل الشركة: ليه أغلبها بيتفتح ويتقفل، وإزاي يبقى أداة بيع","Build the profile around buyer questions, proof and the next meeting.","ابنِ البروفايل حول أسئلة المشتري والدليل والاجتماع التالي."],
  ["first-call-with-og-agency","e-marketing-tips","account-lead","Before we start: what happens in your first conversation with Trio Vibe","قبل ما نبدأ: إيه اللي بيحصل في أول كلام مع Trio Vibe؟","A one-page prep sheet, the questions we ask and what happens next.","ورقة تحضير صفحة واحدة والأسئلة اللي بنسألها وإيه اللي بعدها."],
  ["first-year-marketing-plan-new-business","e-marketing-tips","market-strategist","A first-year marketing plan for a new business: what it should decide","خطة تسويق أول سنة لمشروع جديد: إيه اللي لازم يتحسم","A first-year plan is a few decisions, not a post calendar.","خطة أول سنة قرارات قليلة، مش تقويم بوستات."],
  ["local-seo-google-business-profile","seo","digital-engineer","Can nearby customers find you? Local SEO and your Google Business Profile","الناس القريبة مش لاقياك: السيو المحلي وملف النشاط على جوجل","A business can be on Google Maps and still not show up nearby.","البيزنس ممكن يكون على خرائط جوجل ولسه ما يظهرش للقريبين."],
  ["make-your-brand-stronger","brand-identity","brand-architect","Stronger than you think: what actually makes a brand strong, and how to build it","علامتك أقوى من اللي باين: إيه اللي بيقوّي العلامة فعلًا وإزاي نبنيه","A strong brand is recognised, understood, chosen and proven.","العلامة القوية تتعرف وتتفهم وتتختار وتتثبت."],
  ["marketing-investment-or-expense","e-marketing-tips","digital-engineer","Marketing is an investment in the future, not an expense: what makes the difference","التسويق استثمار في المستقبل مش مصاريف: إيه اللي بيعمل الفرق","The same money becomes investment when it builds a measurable asset.","نفس الفلوس تبقى استثمار لما تبني أصل قابل للقياس."],
  ["menu-pricing-cost-and-feeling","sector-guides","market-strategist","Pricing your menu: between the cost of the plate and how the guest feels","تسعير المنيو: بين تكلفة الأكل وإحساس الزبون","Price from true plate cost, menu engineering and how guests read choices.","سعّر من تكلفة الطبق الحقيقية وهندسة المنيو وقراءة الضيف للاختيارات."],
  ["new-business-identity-day-one","brand-identity","brand-architect","A new business identity: what to build on day one, and what can wait","هوية المشروع الجديد: إيه اللي يتعمل من أول يوم وإيه اللي يستنى","Separate identity decisions that cannot wait from assets that can grow later.","افرّق قرارات الهوية اللي ما تستناش عن الأصول اللي تكبر بعدين."],
  ["new-product-pricing-how-the-offer-shapes-choice","e-marketing-tips","market-strategist","Pricing a new product: how the way you present the offer shapes the choice","تسعير المنتج الجديد: إزاي شكل العرض بيغيّر قرار العميل","Find the floor, the range and the option to lead with, then test honestly.","لاقي الحد الأدنى والنطاق والاختيار اللي تقود بيه، وبعدين اختبر بصدق."],
  ["new-restaurant-decide-before-decor","sector-guides","brand-architect","A new restaurant or café: six decisions to make before any decor","مطعم أو كافيه جديد: 6 قرارات قبل أي ديكور","Guest, concept, location, menu, service and identity come before fit-out.","الضيف والمفهوم والموقع والمنيو والخدمة والهوية قبل التشطيب."],
  ["selling-on-facebook-whatsapp-ceiling","e-marketing-tips","community-builder","Selling on Facebook and WhatsApp: when it is enough, and when it becomes a ceiling","البيع على فيسبوك وواتساب: إمتى يكفي وإمتى يبقى سقف","Chat selling works until volume, trust and follow-up need a system.","البيع بالمحادثة يشتغل لحد ما الحجم والثقة والمتابعة يحتاجوا نظام."],
  ["targeting-the-wrong-customer","performance-media-buying","media-planner","Targeting the wrong customer? How to find the one your business is really for","الاستهداف رايح للعميل الغلط؟ إزاي نلاقي العميل اللي البيزنس معمول علشانه","Ads bring people who ask the price and vanish when the customer definition is weak.","الإعلانات تجيب ناس تسأل السعر وتختفي لما تعريف العميل ضعيف."],
  ["test-business-idea-before-spending","e-marketing-tips","market-strategist","Love your business idea? How to test it before spending the first pound","فكرة المشروع عاجباك؟ إزاي تتجرّب قبل صرف أول جنيه","Test with evidence that counts before the big spend.","اختبر بدليل له قيمة قبل الإنفاق الكبير."],
  ["value-proposition-one-sentence","brand-identity","brand-architect","The offer in one sentence: how a value proposition is written, and when it fails","العرض في جملة واحدة: إزاي بتتكتب، وإمتى بتفشل؟","Who it is for, the problem, the offer and the difference, in the customer's words.","لمن، والمشكلة، والعرض، والفرق، بكلمات العميل."],
  ["website-that-sells","seo","experience-designer","Is your website selling, or just watching? What the market needs from a company site","الموقع بتاعك بيبيع ولا بيتفرج؟ اللي السوق محتاجه من موقع الشركة","A company site must help visitors understand, trust and take the next step.","موقع الشركة لازم يساعد الزائر يفهم ويثق وياخد الخطوة التالية."],
  ["when-discounts-help-or-hurt","e-marketing-tips","market-strategist","Discounts are not always the answer: when they help, and when they hurt","الخصم مش حل: إمتى بيساعد وإمتى بيضر","A discount earns its cost only when margin, urgency and repeat behaviour support it.","الخصم يستاهل تكلفته لما الهامش والإلحاح وسلوك التكرار يدعموه."],
];

const roleCover: Record<DetectiveRoleId, string> = {
  "market-strategist": "https://media.triovibe.agency/site/v1/brand/detective-thinking.svg",
  "brand-architect": "https://media.triovibe.agency/site/v1/brand/detective-pointing.svg",
  "content-producer": "https://media.triovibe.agency/site/v1/brand/detective-hero.svg",
  "digital-engineer": "https://media.triovibe.agency/site/v1/brand/evidence-board.svg",
  "media-planner": "https://media.triovibe.agency/site/v1/brand/bullet-target.svg",
  "community-builder": "https://media.triovibe.agency/site/v1/brand/fingerprint-evidence.svg",
  "experience-designer": "https://media.triovibe.agency/site/v1/brand/evidence-board.svg",
  "account-lead": "https://media.triovibe.agency/site/v1/brand/briefcase-growth.svg",
};

const roleMethod: Record<DetectiveRoleId, { en: string[]; ar: string[]; mistakes_en: string[]; mistakes_ar: string[] }> = {
  "market-strategist": {
    en: ["Name the buyer, the trigger and the alternative they compare you with.", "Check price, margin and capacity before promising growth.", "Test the offer on a small segment and record objections word for word.", "Scale only the segment that buys at a workable margin."],
    ar: ["سمِّ المشتري والمحفز والبديل اللي يقارنك بيه.", "راجع السعر والهامش والسعة قبل وعد النمو.", "اختبر العرض على شريحة صغيرة وسجل الاعتراضات حرفيًا.", "كبّر الشريحة اللي تشتري بهامش ينفع بس."],
    mistakes_en: ["Targeting everyone because the market feels small.", "Copying a competitor without their margin or capacity.", "Calling activity a strategy when no position compounds."],
    mistakes_ar: ["استهداف الكل لأن السوق يبان صغير.", "نسخ منافس من غير هامشه أو سعته.", "تسمية النشاط استراتيجية من غير تموضع يتراكم."],
  },
  "brand-architect": {
    en: ["Audit every touchpoint the customer sees before deciding.", "Set recognition rules: name, colour, type, layout and tone.", "Build the smallest system that stays consistent in daily use.", "Test recognition without the logo before rolling it out."],
    ar: ["راجع كل نقطة يشوفها العميل قبل القرار.", "حط قواعد التمييز: الاسم واللون والخط والتخطيط والنبرة.", "ابنِ أصغر نظام يفضل ثابت في الاستخدام اليومي.", "اختبر التمييز من غير اللوجو قبل الإطلاق."],
    mistakes_en: ["Redesigning the mark while the message stays unclear.", "Approving artwork without packaging, profile and print contexts.", "Adding versions until nobody recognises the brand."],
    mistakes_ar: ["تغيير العلامة والرسالة لسه مش واضحة.", "اعتماد التصميم من غير سياق العبوة والبروفايل والطباعة.", "إضافة نسخ لحد ما محدش يعرف البراند."],
  },
  "content-producer": {
    en: ["Start from one customer question or proof point.", "Write the hook before choosing the format.", "Produce one strong asset, then adapt it per channel.", "Review saves, shares and conversations, not likes alone."],
    ar: ["ابدأ من سؤال عميل أو نقطة دليل واحدة.", "اكتب الهوك قبل اختيار الصيغة.", "أنتج أصل قوي واحد وبعدين كيّفه لكل قناة.", "راجع الحفظ والمشاركة والمحادثات، مش الإعجاب بس."],
    mistakes_en: ["Posting daily filler to look active.", "Making every asset say everything.", "Judging creative before the offer is clear."],
    mistakes_ar: ["نشر حشو يومي عشان الشكل نشط.", "خلي كل أصل يقول كل حاجة.", "الحكم على الإبداع قبل وضوح العرض."],
  },
  "digital-engineer": {
    en: ["Define the decision and the number that will change it.", "Fix tracking and naming before adding channels.", "Compare periods with the same definitions and enough volume.", "Keep a weekly scorecard with one owner per number."],
    ar: ["حدد القرار والرقم اللي هيغيره.", "صلّح التتبع والتسمية قبل إضافة قنوات.", "قارن فترات بنفس التعريفات وحجم كافي.", "خلي بطاقة أسبوعية ومسؤول واحد لكل رقم."],
    mistakes_en: ["Reporting reach when the decision needs enquiries or orders.", "Changing definitions mid-test.", "Collecting dashboards nobody acts on."],
    mistakes_ar: ["تقرير وصول والقرار محتاج استفسارات أو طلبات.", "تغيير التعريفات وسط الاختبار.", "جمع لوحات محدش يتحرك بناءً عليها."],
  },
  "media-planner": {
    en: ["Qualify the lead before judging the campaign.", "Separate prospecting, retargeting and existing-customer budgets.", "Read cost per qualified conversation against margin.", "Move budget to the angle and audience that produce buyers."],
    ar: ["أهّل العميل قبل الحكم على الحملة.", "افرّق ميزانيات الجذب وإعادة الاستهداف والعملاء الحاليين.", "اقرأ تكلفة المحادثة المؤهلة مقابل الهامش.", "انقل الميزانية للزاوية والجمهور اللي يطلعوا مشترين."],
    mistakes_en: ["Optimising for cheap clicks that never buy.", "Scaling before sales follow-up is ready.", "Changing audience, creative and offer at the same time."],
    mistakes_ar: ["تحسين نقرات رخيصة ما تشتريش.", "التوسع قبل جاهزية متابعة المبيعات.", "تغيير الجمهور والإبداع والعرض مرة واحدة."],
  },
  "community-builder": {
    en: ["Map the questions customers ask before and after buying.", "Set a reply rhythm and ownership for every channel.", "Turn repeated answers into posts, highlights and FAQs.", "Move serious enquiries into a recorded follow-up system."],
    ar: ["ارسم أسئلة العملاء قبل الشراء وبعده.", "حط إيقاع رد ومسؤول لكل قناة.", "حوّل الإجابات المتكررة لبوستات وهايلايت وأسئلة شائعة.", "انقل الاستفسارات الجادة لنظام متابعة مسجل."],
    mistakes_en: ["Treating comments as decoration, not sales evidence.", "Replying fast with no qualification or record.", "Posting offers without trust-building proof."],
    mistakes_ar: ["اعتبار التعليقات زينة مش دليل بيع.", "الرد بسرعة من غير تأهيل أو تسجيل.", "نشر عروض من غير دليل يبني ثقة."],
  },
  "experience-designer": {
    en: ["Write the visitor's next step before designing screens.", "Remove every field, click and claim that does not help that step.", "Test the full journey on a phone with real content.", "Measure enquiries or orders, then fix the largest leak first."],
    ar: ["اكتب خطوة الزائر التالية قبل تصميم الشاشات.", "شيل كل حقل ونقرة وادعاء ما يساعدش الخطوة.", "اختبر الرحلة كاملة على تليفون بمحتوى حقيقي.", "قِس الاستفسارات أو الطلبات وصلّح أكبر تسريب الأول."],
    mistakes_en: ["Choosing an app before repeat behaviour exists.", "Designing desktop first for mobile buyers.", "Launching without speed, tracking or follow-up ownership."],
    mistakes_ar: ["اختيار تطبيق قبل وجود سلوك تكرار.", "تصميم الديسكتوب الأول لمشترين موبايل.", "الإطلاق من غير سرعة أو تتبع أو مسؤول متابعة."],
  },
  "account-lead": {
    en: ["Agree the goal, owner, deadline and evidence of success.", "Write scope, exclusions and approval steps before work starts.", "Review progress against decisions, not activity lists.", "Close with a handover: files, numbers, lessons and next owner."],
    ar: ["اتفق على الهدف والمسؤول والموعد ودليل النجاح.", "اكتب النطاق والاستثناءات وخطوات الاعتماد قبل الشغل.", "راجع التقدم مقابل القرارات، مش قوائم النشاط.", "اقفل بتسليم: ملفات وأرقام ودروس ومسؤول تالي."],
    mistakes_en: ["Comparing quotes with different scopes as if they were equal.", "Starting without a named approver.", "Letting enquiries sit with no owner or follow-up date."],
    mistakes_ar: ["مقارنة عروض بنطاقات مختلفة كأنها متساوية.", "البدء من غير مسؤول اعتماد معروف.", "ترك الاستفسارات من غير مسؤول أو موعد متابعة."],
  },
};

function bodyEn(row: Row) {
  const [, , role, title, , excerpt] = row;
  const method = roleMethod[role];
  return `## The case file\n\n${excerpt}\n\n## Start with evidence\n\nWrite the decision in one sentence, name the customer it affects, and list what you already know from sales, enquiries, reviews or numbers. Separate facts from guesses before choosing a channel, design or budget.\n\n## A practical method\n\n${method.en.map((step, i) => `${i + 1}. ${step}`).join("\n")}\n\n## Mistakes that waste money\n\n${method.mistakes_en.map((item) => `- ${item}`).join("\n")}\n\n## Next step\n\nUse “${title}” as a working question this week: collect the missing evidence first, then choose the move.`;
}

function bodyAr(row: Row) {
  const [, , role, , title, , excerpt] = row;
  const method = roleMethod[role];
  return `## ملف القضية\n\n${excerpt}\n\n## ابدأ بالدليل\n\nاكتب القرار في جملة واحدة، وسمِّ العميل المتأثر بيه، واجمع اللي تعرفه فعلًا من المبيعات والاستفسارات والتقييمات والأرقام. افرّق الحقائق عن التخمين قبل اختيار قناة أو تصميم أو ميزانية.\n\n## طريقة عملية\n\n${method.ar.map((step, i) => `${i + 1}. ${step}`).join("\n")}\n\n## أخطاء تضيع الفلوس\n\n${method.mistakes_ar.map((item) => `- ${item}`).join("\n")}\n\n## الخطوة التالية\n\nاستخدم «${title}» كسؤال شغل الأسبوع ده: اجمع الدليل الناقص الأول، وبعدين اختر الحركة.`;
}

export const ogArticleSeeds: OgArticleSeed[] = rows.map((row) => {
  const [slug, cat, role, title_en, title_ar, excerpt_en, excerpt_ar] = row;
  return {
    slug, cat, role,
    date: "", // no verified source date; never invent one
    title_en, title_ar, excerpt_en, excerpt_ar,
    body_en: bodyEn(row), body_ar: bodyAr(row),
    keyword_en: title_en.replace(/[?:“”]/g, "").slice(0, 80),
    keyword_ar: title_ar.replace(/[؟:«»]/g, "").slice(0, 80),
    cover: "agency-b2b",
    brandCover: `https://media.triovibe.agency/site/v1/articles/generated/${slug}.svg`,
  };
});

// Reading minutes computed from the actual full article bodies with the
// declared formula in src/lib/article-body.ts (ceil(words / wpm),
// EN 200 wpm, AR 180 wpm, on the normalized body). Article cards and
// pages compute this live; this table only remains for consumers that
// sort by depth without a body. Regenerate if a body changes length.
export const ogArticleReadingMinutes: Record<string, { en: number; ar: number }> = {
  "agency-cost": { en: 18, ar: 15 },
  "b2b-buying-committee": { en: 19, ar: 16 },
  "b2b-marketing-target-accounts": { en: 17, ar: 14 },
  "before-changing-your-logo-ask-customers": { en: 11, ar: 10 },
  "before-talking-to-an-investor": { en: 11, ar: 9 },
  "boost-slow-moving-business": { en: 10, ar: 9 },
  "brand-identity-or-marketing": { en: 12, ar: 11 },
  "campaign-is-not-strategy": { en: 12, ar: 11 },
  "company-profile-that-sells": { en: 10, ar: 9 },
  "early-customers-as-partners": { en: 10, ar: 9 },
  "first-90-days-after-launch": { en: 15, ar: 13 },
  "first-call-with-og-agency": { en: 12, ar: 10 },
  "first-year-marketing-plan-new-business": { en: 11, ar: 9 },
  "handling-price-objection": { en: 19, ar: 15 },
  "in-house-or-outsourced-marketing-team": { en: 10, ar: 9 },
  "inquiries-to-simple-crm": { en: 19, ar: 15 },
  "lead-qualification-questions": { en: 19, ar: 15 },
  "local-seo-google-business-profile": { en: 12, ar: 11 },
  "make-your-brand-stronger": { en: 11, ar: 10 },
  "marketing-before-production": { en: 18, ar: 15 },
  "marketing-investment-or-expense": { en: 11, ar: 10 },
  "marketing-numbers-that-matter": { en: 9, ar: 10 },
  "marketing-sales-handoff": { en: 18, ar: 15 },
  "menu-pricing-cost-and-feeling": { en: 11, ar: 10 },
  "new-business-identity-day-one": { en: 9, ar: 9 },
  "new-or-returning-customers": { en: 11, ar: 9 },
  "new-product-pricing-how-the-offer-shapes-choice": { en: 10, ar: 10 },
  "new-restaurant-decide-before-decor": { en: 12, ar: 10 },
  "one-page-sales-plan": { en: 18, ar: 15 },
  "online-booking-ordering-own-or-platform": { en: 20, ar: 16 },
  "packaging-decisions-before-design": { en: 10, ar: 10 },
  "product-unique-story": { en: 11, ar: 9 },
  "research-before-production": { en: 18, ar: 15 },
  "sales-readiness-before-launch": { en: 17, ar: 14 },
  "selling-on-facebook-whatsapp-ceiling": { en: 11, ar: 10 },
  "seven-questions-before-agency": { en: 17, ar: 14 },
  "stuck-creatively-fresh-ideas": { en: 10, ar: 9 },
  "taking-your-brand-to-a-new-market": { en: 9, ar: 9 },
  "targeting-the-wrong-customer": { en: 11, ar: 9 },
  "test-business-idea-before-spending": { en: 11, ar: 11 },
  "value-proposition-one-sentence": { en: 19, ar: 15 },
  "website-speed-business-decision": { en: 19, ar: 16 },
  "website-store-or-app": { en: 10, ar: 9 },
  "website-that-sells": { en: 19, ar: 16 },
  "website-visitors-no-enquiries": { en: 11, ar: 10 },
  "when-discounts-help-or-hurt": { en: 11, ar: 10 },
  "when-you-need-a-marketing-audit": { en: 11, ar: 9 },
  "why-you-need-og-agency": { en: 15, ar: 13 },
};
