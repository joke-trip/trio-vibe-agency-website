import type { CaseStudy } from "./case-studies";

// Portfolio transferred 2026-12-14 from the owner's previous OG site at the
// owner's instruction. Facts and scope come from each source case; copy is
// rewritten in Trio Vibe's voice. No result is claimed unless the source
// published it, and the one published result stays labelled source-reported.
const scopeResult = {
  result_en:
    "Verified scope: the delivered work described in the source case. No sales, revenue or conversion figures are attributed to this project.",
  result_ar:
    "النطاق الموثق: العمل المسلّم الموصوف في حالة المصدر. لا تُنسب لهذا المشروع أرقام مبيعات أو إيرادات أو تحويلات.",
};

export const ogCaseStudies: CaseStudy[] = [
  {
    slug: "mcc-security",
    client: "MCC",
    kind: "scope",
    primaryServiceArea: "marketing-strategy",
    serviceAreas: ["marketing-strategy", "branding-design", "content-digital", "websites-apps"],
    sector_en: "Security & surveillance systems",
    sector_ar: "أنظمة الأمن والمراقبة",
    market_en: "Regional case file",
    market_ar: "ملف حالة إقليمي",
    duration_en: "Research, brand and growth system",
    duration_ar: "بحث ونظام علامة ونمو",
    services_en:
      "Research, positioning, identity, profile, pricing, marketing plan, social direction, website",
    services_ar: "بحث وتموضع وهوية وبروفايل وتسعير وخطة تسويق واتجاه سوشيال وموقع",
    title_en: "Watchful 24/7: turning an installer into a trusted security partner",
    title_ar: "يقظ 24/7: تحويل منفّذ أنظمة إلى شريك أمن موثوق",
    summary_en:
      "Research and a complete brand and growth system for a security solutions integrator, built on one idea: the owl's eyes become camera lenses.",
    summary_ar:
      "بحث ونظام متكامل للعلامة والنمو لشركة تكامل حلول أمنية، مبني على فكرة واحدة: عينا البومة تتحولان إلى عدسات كاميرات.",
    challenge_en:
      "MCC does not manufacture cameras; it turns surveillance, access control, alarms and protection into installed systems. In a market of resellers and technicians, it needed to be seen as the partner that studies risk, designs the setup, installs it and stays after handover.",
    challenge_ar:
      "MCC لا تصنع الكاميرات؛ بل تحوّل المراقبة والتحكم في الدخول والإنذار والحماية إلى أنظمة مركّبة. وفي سوق مليء بالموزعين والفنيين، احتاجت أن تُرى كشريك يدرس المخاطر ويصمم الحل ويركّبه ويبقى بعد التسليم.",
    strategy_en:
      "Map competitor language, customer needs and the market gap; set the positioning and pricing logic; then carry the owl-eye identity into the profile, marketing plan, social direction, website, fleet, uniforms and signage.",
    strategy_ar:
      "رسم لغة المنافسين واحتياجات العملاء وفجوة السوق، ثم تثبيت التموضع ومنطق التسعير، ونقل هوية عين البومة إلى البروفايل وخطة التسويق واتجاه السوشيال والموقع والسيارات والزي واللافتات.",
    ...scopeResult,
    metrics: [],
    image: "https://media.triovibe.agency/site/v2/case-studies/mcc/mcc-card.webp",
    alt_en: "MCC brand identity: the owl-eye mark beside a watchful owl",
    alt_ar: "هوية MCC: علامة عين البومة بجانب بومة يقظة",
  },
  {
    slug: "monme-cafe",
    client: "MOnME",
    kind: "scope",
    primaryServiceArea: "branding-design",
    serviceAreas: ["marketing-strategy", "branding-design", "content-digital"],
    sector_en: "Dessert-first café",
    sector_ar: "كافيه الحلويات أولًا",
    market_en: "UAE",
    market_ar: "الإمارات",
    duration_en: "Repositioning, naming and launch system",
    duration_ar: "إعادة تموضع وتسمية ونظام إطلاق",
    services_en:
      "Positioning, naming, pricing, marketing plan, identity, guidelines, profile, packaging, social direction",
    services_ar: "تموضع وتسمية وتسعير وخطة تسويق وهوية ودليل وبروفايل وعبوات واتجاه سوشيال",
    title_en: "From one molten cake to a dessert-first café brand",
    title_ar: "من كيكة مولتن واحدة إلى علامة كافيه الحلويات أولًا",
    summary_en:
      "A UAE dessert café outgrew a name tied to one product. It received a new position, name and complete brand, with a plan for opening, selling and growing.",
    summary_ar:
      "كافيه حلويات في الإمارات كبر على اسم مرتبط بمنتج واحد، فحصل على تموضع واسم وعلامة كاملة وخطة للافتتاح والبيع والنمو.",
    challenge_en:
      "The café opened as Molten Me, so people saw it as a place for one cake. The owners wanted a destination for desserts, drinks and time together that could carry new products, packaging and branches.",
    challenge_ar:
      "افتتح الكافيه باسم Molten Me، فرآه الناس مكانًا لكيكة واحدة. أراد الملاك وجهة للحلويات والمشروبات والوقت المشترك تستطيع حمل منتجات وعبوات وفروع جديدة.",
    strategy_en:
      "Set the dessert-first position, name it MOnME, price each line from cost and customer value, then build identity, guidelines, packaging, café applications, photography direction and the digital launch plan.",
    strategy_ar:
      "تثبيت تموضع الحلويات أولًا وتسميته MOnME وتسعير كل خط من التكلفة وقيمة العميل، ثم بناء الهوية والدليل والعبوات وتطبيقات الكافيه واتجاه التصوير وخطة الإطلاق الرقمي.",
    ...scopeResult,
    metrics: [],
    image: "https://media.triovibe.agency/site/v2/case-studies/mon-me/mon-me-card.webp",
    alt_en: "MOnME café counter with branded boxes, cups and desserts",
    alt_ar: "كاونتر كافيه MOnME بعلب وأكواب وحلويات تحمل الهوية",
  },
  {
    slug: "intext-contracting",
    client: "INTEXT",
    kind: "performance",
    primaryServiceArea: "marketing-strategy",
    serviceAreas: ["marketing-strategy", "branding-design"],
    sector_en: "Landscape & specialist contracting",
    sector_ar: "لاندسكيب ومقاولات متخصصة",
    market_en: "Egypt",
    market_ar: "مصر",
    duration_en: "Positioning and company profile",
    duration_ar: "تموضع وبروفايل شركة",
    services_en: "Positioning and company profile",
    services_ar: "تموضع وبروفايل شركة",
    title_en: "Many disciplines, one point of accountability",
    title_ar: "تخصصات كثيرة، ومسؤولية واحدة واضحة",
    summary_en:
      "Positioning and a 66-page company profile for an Egyptian landscape and water contractor with six specialist departments, its own nurseries and equipment.",
    summary_ar:
      "تموضع وبروفايل شركة من 66 صفحة لمقاول لاندسكيب ومياه مصري لديه ستة أقسام متخصصة ومشاتل ومعدات خاصة.",
    challenge_en:
      "Hotels, resorts and developers compared INTEXT trade by trade, hiding the value of one connected partner across landscape, irrigation, pools, water features and sports facilities.",
    challenge_ar:
      "قارن الفنادق والمنتجعات والمطورون INTEXT حرفة بحرفة، فاختفت قيمة شريك واحد مترابط في اللاندسكيب والري وحمامات السباحة والعناصر المائية والمنشآت الرياضية.",
    strategy_en:
      "Reframe the offer around one accountable outdoor system, then prove it in a profile covering the integrated approach, seven-step method, team, resources, services, partners, clients and project portfolio.",
    strategy_ar:
      "إعادة صياغة العرض حول نظام خارجي واحد بمسؤولية واضحة، ثم إثباته في بروفايل يغطي النهج المتكامل وطريقة السبع خطوات والفريق والموارد والخدمات والشركاء والعملاء والمشروعات.",
    result_en:
      "Source-reported within three months of launch: 10 new contracts and 3 new clients. Figures are reproduced from the source case, not independently audited.",
    result_ar:
      "مُبلَّغ في المصدر خلال ثلاثة أشهر من الإطلاق: 10 عقود جديدة و3 عملاء جدد. الأرقام منقولة من حالة المصدر وليست مدققة بشكل مستقل.",
    metrics: [
      {
        value: "10",
        label_en: "reported new contracts in 3 months",
        label_ar: "عقود جديدة مُبلَّغة في 3 أشهر",
      },
      {
        value: "3",
        label_en: "reported new clients in 3 months",
        label_ar: "عملاء جدد مُبلَّغون في 3 أشهر",
      },
      { value: "66", label_en: "company-profile pages", label_ar: "صفحة في بروفايل الشركة" },
    ],
    image: "https://media.triovibe.agency/site/v2/case-studies/intext/intext-card.webp",
    alt_en: "INTEXT engineers in branded hard hats reviewing plans at a resort pool",
    alt_ar: "مهندسو INTEXT بخوذ تحمل الهوية يراجعون مخططات عند حمام سباحة منتجع",
  },
  {
    slug: "mambo-juices",
    client: "Mambo",
    kind: "scope",
    primaryServiceArea: "branding-design",
    serviceAreas: ["branding-design", "marketing-strategy"],
    sector_en: "Fresh juices & summer drinks",
    sector_ar: "عصائر طازجة ومشروبات صيفية",
    market_en: "Regional case file",
    market_ar: "ملف حالة إقليمي",
    duration_en: "Brand built from scratch",
    duration_ar: "علامة بُنيت من الصفر",
    services_en:
      "Identity, guidelines, pattern system, product and packaging design, menu and pricing",
    services_ar: "هوية ودليل ونظام نقوش وتصميم منتج وعبوات ومنيو وتسعير",
    title_en: "A summer juice brand whose last letter is the cup",
    title_ar: "علامة عصير صيفية حرفها الأخير هو الكوب",
    summary_en:
      "A fresh juice brand built from scratch: identity, drinks range, menu and prices working as one system.",
    summary_ar:
      "علامة عصائر طازجة بُنيت من الصفر: الهوية ونطاق المشروبات والمنيو والأسعار كنظام واحد.",
    challenge_en:
      "A juice shop competes on taste and first look: the cup in the customer's hand, the board above the counter and the price beside each drink. Mambo needed a complete brand and a menu that was easy to order from.",
    challenge_ar:
      "محل العصير ينافس بالطعم والانطباع الأول: الكوب في يد العميل واللوحة فوق الكاونتر والسعر بجانب كل مشروب. احتاج Mambo علامة كاملة ومنيو سهل الطلب.",
    strategy_en:
      "Build the logo, colours, typography and tropical pattern with usage guidelines; shape the drinks range and cup presentation; then design the menu and set prices together.",
    strategy_ar:
      "بناء الشعار والألوان والخطوط والنقش الاستوائي مع دليل استخدام، وتشكيل نطاق المشروبات وشكل الكوب، ثم تصميم المنيو وتحديد الأسعار معًا.",
    ...scopeResult,
    metrics: [],
    image: "https://media.triovibe.agency/site/v2/case-studies/mambo/mambo-card.webp",
    alt_en: "A Mambo orange juice cup with the brand pattern on a café table",
    alt_ar: "كوب عصير برتقال Mambo بنقش العلامة على طاولة كافيه",
  },
  {
    slug: "go-egypt-app",
    client: "Go Egypt",
    kind: "scope",
    primaryServiceArea: "marketing-strategy",
    serviceAreas: ["marketing-strategy", "branding-design", "content-digital", "websites-apps"],
    sector_en: "Ride-hailing app",
    sector_ar: "تطبيق نقل ركاب",
    market_en: "Egypt",
    market_ar: "مصر",
    duration_en: "Research to launch and operations",
    duration_ar: "من البحث إلى الإطلاق والتشغيل",
    services_en:
      "Research, business model, naming, identity, app, marketing plan, campaign, social, photo and video",
    services_ar: "بحث ونموذج عمل وتسمية وهوية وتطبيق وخطة تسويق وحملة وسوشيال وتصوير وفيديو",
    title_en: "A ride-hailing app built from the name up",
    title_ar: "تطبيق نقل ركاب بُني من الاسم إلى التشغيل",
    summary_en:
      "Research, business model, name, identity, app, marketing plan, campaign, content and production for an Egyptian ride-hailing service.",
    summary_ar:
      "بحث ونموذج عمل واسم وهوية وتطبيق وخطة تسويق وحملة ومحتوى وإنتاج لخدمة نقل ركاب مصرية.",
    challenge_en:
      "A ride-hailing service is judged twice on every trip, by rider and driver. The business model, app, marketing and operations all had to say the same thing, so the work could not stop at a logo.",
    challenge_ar:
      "خدمة نقل الركاب تُحاكم مرتين في كل رحلة، من الراكب والسائق. كان يجب أن يقول نموذج العمل والتطبيق والتسويق والتشغيل الشيء نفسه، فلم يكن العمل شعارًا فقط.",
    strategy_en:
      "Study riders, drivers and city movement; set the business model; name and identify the brand; carry it into the app, cars and team; then run the campaign, social, digital and production into operations.",
    strategy_ar:
      "دراسة الركاب والسائقين وحركة المدينة، وتحديد نموذج العمل، وتسمية العلامة وبناء هويتها ونقلها إلى التطبيق والسيارات والفريق، ثم تشغيل الحملة والسوشيال والرقمي والإنتاج حتى التشغيل.",
    ...scopeResult,
    metrics: [],
    image: "https://media.triovibe.agency/site/v2/case-studies/go-egypt/go-egypt-card.webp",
    alt_en: "A rider gets into a white Go Egypt car on the Nile Corniche at dusk",
    alt_ar: "راكب يدخل سيارة Go Egypt بيضاء على كورنيش النيل وقت الغروب",
  },
  {
    slug: "rokaya-jaheen",
    client: "Rokaya Jaheen",
    kind: "scope",
    primaryServiceArea: "branding-design",
    serviceAreas: ["marketing-strategy", "branding-design", "content-digital"],
    sector_en: "Modest fashion design",
    sector_ar: "تصميم أزياء محتشمة",
    market_en: "Regional case file",
    market_ar: "ملف حالة إقليمي",
    duration_en: "Identity, packaging and social system",
    duration_ar: "نظام هوية وعبوات وسوشيال",
    services_en:
      "Research, identity, applications, packaging, media production, social management and campaigns",
    services_ar: "بحث وهوية وتطبيقات وعبوات وإنتاج وسائط وإدارة سوشيال وحملات",
    title_en: "A name stitched in gold, carried into every piece",
    title_ar: "اسم مخيّط بالذهب يصل إلى كل قطعة",
    summary_en:
      "An identity built around a needle passing through the designer's Arabic name, carried into labels, packaging, photography, social media and campaigns.",
    summary_ar:
      "هوية مبنية حول إبرة تمر عبر اسم المصممة بالعربية، منقولة إلى الملصقات والعبوات والتصوير والسوشيال والحملات.",
    challenge_en:
      "Contemporary modest fashion and careful hand tailoring needed one calm, refined character across the collection, packaging, photography and social presence.",
    challenge_ar:
      "الأزياء المحتشمة المعاصرة والخياطة اليدوية الدقيقة احتاجتا شخصية واحدة هادئة وراقية عبر المجموعة والعبوات والتصوير وحضور السوشيال.",
    strategy_en:
      "Define the look from fabrics, pleats and calm tones; build the calligraphic needle mark and palette; then extend it to woven labels, gift packaging, stationery, collection photography, social content and campaigns.",
    strategy_ar:
      "تعريف الشكل من الأقمشة والطيات والدرجات الهادئة، وبناء علامة الإبرة الخطية ولوحة الألوان، ثم تمديدها إلى الملصقات المنسوجة وعبوات الهدايا والمطبوعات وتصوير المجموعة ومحتوى السوشيال والحملات.",
    ...scopeResult,
    metrics: [],
    image:
      "https://media.triovibe.agency/site/v2/case-studies/rokaya-jaheen/rokaya-jaheen-card.webp",
    alt_en: "Rokaya Jaheen atelier: a cashmere coat on a dress form beside the gold logo",
    alt_ar: "أتيليه Rokaya Jaheen: معطف كشمير على مانيكان بجانب الشعار الذهبي",
  },
  {
    slug: "al-dhafrah-rental",
    client: "Al Dhafrah",
    kind: "scope",
    primaryServiceArea: "branding-design",
    serviceAreas: ["marketing-strategy", "branding-design", "content-digital", "websites-apps"],
    sector_en: "Car rental",
    sector_ar: "تأجير سيارات",
    market_en: "Dubai, UAE",
    market_ar: "دبي، الإمارات",
    duration_en: "Research, rebrand, profile and website",
    duration_ar: "بحث وإعادة علامة وبروفايل وموقع",
    services_en:
      "Research, positioning, rebranding, identity, applications, company profile, website and SEO",
    services_ar: "بحث وتموضع وإعادة علامة وهوية وتطبيقات وبروفايل شركة وموقع و SEO",
    title_en: "A Dubai car-rental brand rebuilt from the market up",
    title_ar: "علامة تأجير سيارات في دبي أُعيد بناؤها من السوق",
    summary_en:
      "Market, customer and competitor research led to a new position, logo and identity carried into the company profile, website and physical touchpoints.",
    summary_ar:
      "بحث السوق والعملاء والمنافسين قاد إلى تموضع وشعار وهوية جديدة انتقلت إلى بروفايل الشركة والموقع ونقاط التواصل الفعلية.",
    challenge_en:
      "Dubai has many car-rental companies that look and sound alike. Al Dhafrah needed a clear place in the market before a new logo could mean anything.",
    challenge_ar:
      "في دبي شركات تأجير سيارات كثيرة تتشابه في الشكل والصوت. احتاجت Al Dhafrah مكانًا واضحًا في السوق قبل أن يكون للشعار الجديد معنى.",
    strategy_en:
      "Research the market and competitors, set the positioning, redraw the logo around a red motion curve, then carry the identity into profile, stationery, booking website, SEO, signage, uniforms and fleet applications.",
    strategy_ar:
      "بحث السوق والمنافسين وتحديد التموضع وإعادة رسم الشعار حول منحنى حركة أحمر، ثم نقل الهوية إلى البروفايل والمطبوعات وموقع الحجز و SEO واللافتات والزي وتطبيقات الأسطول.",
    ...scopeResult,
    metrics: [],
    image: "https://media.triovibe.agency/site/v2/case-studies/al-dhafrah/al-dhafrah-card.webp",
    alt_en: "Al Dhafrah storefront with branded flags and the fleet outside",
    alt_ar: "واجهة Al Dhafrah بأعلام تحمل الهوية والأسطول بالخارج",
  },
  {
    slug: "cainira-natural",
    client: "Cainira",
    kind: "scope",
    primaryServiceArea: "branding-design",
    serviceAreas: ["marketing-strategy", "branding-design", "content-digital"],
    sector_en: "Herbs, oils & natural products",
    sector_ar: "أعشاب وزيوت ومنتجات طبيعية",
    market_en: "Regional case file",
    market_ar: "ملف حالة إقليمي",
    duration_en: "Name to market system",
    duration_ar: "نظام من الاسم إلى السوق",
    services_en:
      "Research, naming, identity, packaging, pricing, market entry, photography, social and paid ads",
    services_ar: "بحث وتسمية وهوية وعبوات وتسعير ودخول سوق وتصوير وسوشيال وإعلانات مدفوعة",
    title_en: "Many plants, one origin: a natural-products brand from name to shelf",
    title_ar: "نباتات كثيرة وأصل واحد: علامة منتجات طبيعية من الاسم إلى الرف",
    summary_en:
      "Cainira was built from research and naming to identity, packaging, pricing, market entry, photography, social media and ads.",
    summary_ar:
      "بُنيت Cainira من البحث والتسمية إلى الهوية والعبوات والتسعير ودخول السوق والتصوير والسوشيال والإعلانات.",
    challenge_en:
      "Herbs, oils and natural products compete on trust at the shelf. The brand needed one recognisable origin across jars, bottles, pouches, gifts, social content and advertising.",
    challenge_ar:
      "الأعشاب والزيوت والمنتجات الطبيعية تنافس بالثقة على الرف. احتاجت العلامة أصلًا واحدًا معروفًا عبر البرطمانات والزجاجات والأكياس والهدايا ومحتوى السوشيال والإعلان.",
    strategy_en:
      "Research where people buy and what they compare; create the orchard-based name and identity; structure range and pricing; then direct photography, social, campaigns, store and fleet applications.",
    strategy_ar:
      "بحث أين يشتري الناس وبماذا يقارنون، وابتكار الاسم والهوية من فكرة البستان، وتنظيم النطاق والتسعير، ثم إخراج التصوير والسوشيال والحملات وتطبيقات المتجر والسيارات.",
    ...scopeResult,
    metrics: [],
    image: "https://media.triovibe.agency/site/v2/case-studies/kanera/kanera-card.webp",
    alt_en: "Cainira herb jars, natural oils and a gift box on a wooden table in an orchard",
    alt_ar: "برطمانات أعشاب وزيوت طبيعية وعلبة هدايا Cainira على طاولة خشبية في بستان",
  },
  {
    slug: "savoury-hospitality",
    client: "Savoury",
    kind: "scope",
    primaryServiceArea: "marketing-strategy",
    serviceAreas: ["marketing-strategy", "branding-design", "content-digital", "websites-apps"],
    sector_en: "F&B hospitality development",
    sector_ar: "تطوير مطاعم وضيافة",
    market_en: "UAE",
    market_ar: "الإمارات",
    duration_en: "Idea to operating brand",
    duration_ar: "من فكرة إلى علامة عاملة",
    services_en: "Research, naming, identity, marketing plan, website and social management",
    services_ar: "بحث وتسمية وهوية وخطة تسويق وموقع وإدارة سوشيال",
    title_en: "From an idea with no name to an F&B development brand",
    title_ar: "من فكرة بلا اسم إلى علامة تطوير مطاعم وضيافة",
    summary_en:
      "Savoury creates, develops and manages restaurants and cafés in the UAE. It began as an idea and was built from research to name, identity, marketing plan, website and social media.",
    summary_ar:
      "Savoury تنشئ وتطوّر وتدير مطاعم وكافيهات في الإمارات. بدأت فكرة وبُنيت من البحث إلى الاسم والهوية وخطة التسويق والموقع والسوشيال.",
    challenge_en:
      "The founder had only an idea: no name, identity or plan. The work had to start from the F&B market and customer, not from a logo.",
    challenge_ar:
      "كان لدى المؤسس فكرة فقط: لا اسم ولا هوية ولا خطة. كان يجب أن يبدأ العمل من سوق المطاعم والعميل، لا من الشعار.",
    strategy_en:
      "Research the market, customers and competitors; name the company around the table; build the black-and-gold identity; then write the marketing plan, design the website and manage social media.",
    strategy_ar:
      "بحث السوق والعملاء والمنافسين، وتسمية الشركة حول المائدة، وبناء الهوية السوداء والذهبية، ثم كتابة خطة التسويق وتصميم الموقع وإدارة السوشيال.",
    ...scopeResult,
    metrics: [],
    image: "https://media.triovibe.agency/site/v2/case-studies/savoury/savoury-card.webp",
    alt_en: "A Savoury dining room set for evening service, the logo on the menu card",
    alt_ar: "قاعة طعام Savoury مجهزة لخدمة المساء والشعار على بطاقة المنيو",
  },
  {
    slug: "kgy-pastry",
    client: "KGY",
    kind: "scope",
    primaryServiceArea: "marketing-strategy",
    serviceAreas: ["marketing-strategy", "branding-design", "content-digital"],
    sector_en: "Pastry manufacturing & trade supply",
    sector_ar: "تصنيع حلويات وتوريد تجاري",
    market_en: "Egypt",
    market_ar: "مصر",
    duration_en: "Go-to-market, identity and packaging",
    duration_ar: "دخول سوق وهوية وعبوات",
    services_en:
      "Research, marketing plan, pricing, identity, guidelines, packaging, profile, photography and social",
    services_ar: "بحث وخطة تسويق وتسعير وهوية ودليل وعبوات وبروفايل وتصوير وسوشيال",
    title_en: "From the factory to the second order",
    title_ar: "من المصنع إلى الطلب الثاني",
    summary_en:
      "An Egyptian pastry maker supplying restaurants, cafés and hotels, with a dessert range for home buyers. The plan, identity and story follow the route from factory to venue.",
    summary_ar:
      "صانع حلويات مصري يورّد للمطاعم والكافيهات والفنادق، مع نطاق حلويات للمشتري المنزلي. الخطة والهوية والحكاية تتبع الطريق من المصنع إلى المكان.",
    challenge_en:
      "KGY sells to two different buyers: venues choosing a regular supplier and families choosing dessert for an occasion. One identity had to speak to both, and trade buyers needed a reason to try and reorder.",
    challenge_ar:
      "تبيع KGY لمشتريين مختلفين: أماكن تختار مورّدًا منتظمًا وعائلات تختار حلوى لمناسبة. كان يجب أن تخاطب هوية واحدة الطرفين، وأن يجد مشتري التجارة سببًا للتجربة وإعادة الطلب.",
    strategy_en:
      "Segment buyers, set the business model, go-to-market plan, pricing and delivery feasibility; then carry the factory-to-venue story into identity, two packaging families, profile, food photography and social content.",
    strategy_ar:
      "تقسيم المشترين وتحديد نموذج العمل وخطة دخول السوق والتسعير وجدوى التوصيل، ثم نقل حكاية المصنع إلى المكان في الهوية وعائلتي العبوات والبروفايل وتصوير الطعام ومحتوى السوشيال.",
    ...scopeResult,
    metrics: [],
    image: "https://media.triovibe.agency/site/v2/case-studies/kgy/kgy-card.webp",
    alt_en: "A KGY box with chocolate cake and baklava side by side",
    alt_ar: "علبة KGY بجانب كيك شوكولاتة وبقلاوة",
  },
];
