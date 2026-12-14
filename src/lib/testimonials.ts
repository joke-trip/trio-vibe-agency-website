// The twelve client testimonials, transferred from the owner's previous agency
// site (ogagencye.com) with permission, Arabic and English as published there;
// the only adaptation is the agency name OG -> Trio Vibe.
//
// This is the fallback copy. The site reads the `testimonials` table first and
// uses this list only when the table is empty or the query fails.

export type Testimonial = {
  quote_en: string;
  quote_ar: string;
  name_en: string;
  name_ar: string;
  role_en: string;
  role_ar: string;
};

export const TESTIMONIALS: Testimonial[] = [
  {
    quote_en:
      "We came in wanting a logo. We left with market research, an identity, packaging, pricing, an ads plan, photography and advice on the gym’s interior. The difference is that every decision was based on understanding the customer, not on the designer’s taste. Trio Vibe has practically become our marketing department.",
    quote_ar:
      "دخلنا عايزين لوجو. خرجنا ومعانا دراسة سوق، وهوية، وباكدجنج، وتسعير، وخطة إعلانات، وتصوير، ورأي في ديكور الجيم نفسه. الفرق إن كل قرار كان مبني على فهم للعميل، مش على ذوق المصمم. Trio Vibe بقوا عملياً قسم التسويق بتاعنا.",
    name_en: "Mahmoud Osama",
    name_ar: "محمود أسامة",
    role_en: "CEO, Fitness Reps",
    role_ar: "الرئيس التنفيذي، Fitness Reps",
  },
  {
    quote_en:
      "We sell to companies, and a company judges you from your first presentation. Trio Vibe organised our message and our look so we come across at our real size and speak the client’s language. After that, walking into a meeting and closing became much easier.",
    quote_ar:
      "احنا بنبيع لشركات، والشركة بتحكم عليك من أول عرض تقديمي. Trio Vibe رتّبوا رسالتنا وشكلنا بحيث نبان بحجمنا الحقيقي ونتكلم بلغة العميل. بعدها بقى أسهل بكتير إننا ندخل اجتماع ونقفل.",
    name_en: "Mina Louis",
    name_ar: "مينا لويس",
    role_en: "CEO, INNOV HR",
    role_ar: "الرئيس التنفيذي، INNOV HR",
  },
  {
    quote_en:
      "Our work is designing and producing sculptures, and I was worried someone would build our identity without understanding the craft. Trio Vibe got it from the first meeting. They rebuilt the brand, defined our positioning, and wrote the guidelines and the profile. Today, when we present the profile to a new client, it speaks for us before we say a word.",
    quote_ar:
      "شغلنا تصميم وتنفيذ مجسّمات، وكنت متخوّف إن أحد يسوي لنا هوية وهو ما يفهم الصنعة. Trio Vibe فهموها من أول اجتماع. أعادوا بناء البراند، وحددوا تموضعنا، وكتبوا الدليل والبروفايل. اليوم لما نقدّم البروفايل لعميل جديد، الشكل يقول عنّا قبل لا نتكلم.",
    name_en: "Eng. Ahmed Al-Qudaihi",
    name_ar: "م. أحمد القديحي",
    role_en: "Art Creator",
    role_ar: "Art Creator",
  },
  {
    quote_en:
      "In medicine there is no room for trial and error. Trio Vibe listened carefully, understood the patient before the design, and came up with a look that reassures at first sight.",
    quote_ar:
      "في المجال الطبي مفيش مساحة للتجربة. Trio Vibe سمعوا كويس، وفهموا المريض قبل ما يفهموا التصميم، وطلّعوا شكل يطمّن من أول نظرة.",
    name_en: "Dr. Amr Saeed",
    name_ar: "د. عمرو سعيد",
    role_en: "Bin Cure",
    role_ar: "Bin Cure",
  },
  {
    quote_en:
      "Before launching the product I had one question: what is missing in the market? Trio Vibe answered it with research and a gap analysis, and then came the name, the product design, the pricing and the social media. We entered the market knowing who we are and what makes us different, and that saved us a lot of costly trial and error.",
    quote_ar:
      "قبل ما نطلق المنتج كان عندي سؤال واحد: إيه الناقص في السوق؟ Trio Vibe جاوبوا عليه بالبحث وتحليل الفجوة، وبعدها جه الاسم وتصميم المنتج والتسعير والسوشيال. نزلنا السوق وإحنا عارفين إحنا مين ومختلفين في إيه، وده وفّر علينا تجارب كتير كانت هتكلّفنا.",
    name_en: "Abdullah Saafan",
    name_ar: "عبدالله سعفان",
    role_en: "Kanera",
    role_ar: "Kanera",
  },
  {
    quote_en:
      "Our printed materials are the first thing a customer holds from us, and we don’t accept a single mistake in them. Trio Vibe were precise in every detail, from design to delivery. That’s why we came back to them with more than one company in the group.",
    quote_ar:
      "المطبوعات أول إشي بيمسكه الزبون منّا، وما بنقبل فيها ولا غلطة. Trio Vibe كانوا دقيقين بكل تفصيلة من التصميم لحد التسليم. عشان هيك رجعنالهم بأكثر من شركة بالمجموعة.",
    name_en: "Eng. Khattab Al Hazza",
    name_ar: "م. خطاب الهزاع",
    role_en: "Al Hazza Group & Al Taj Mills",
    role_ar: "مجموعة الهزاع ومطاحن التاج",
  },
  {
    quote_en:
      "The detergents and personal-care market is crowded, and every product on the shelf looks alike. We wanted a brand you can spot from a distance and that catches the eye. That is what Trio Vibe did with Sayyib, from the name to the bottle.",
    quote_ar:
      "سوق المنظفات والعناية الشخصية زحمة، وكل المنتجات على الرف شبه بعض. كنا نبغي علامة تنشاف من بعيد وتنتبه لها العين. هذا اللي سوّته Trio Vibe مع صيّب، من الاسم للعبوة.",
    name_en: "Hamad Al Rumahi",
    name_ar: "حمد الرماحي",
    role_en: "Al Rimah Al Awali (Sayyib)",
    role_ar: "الرماح العوالي (صيّب)",
  },
  {
    quote_en:
      "A partner who thinks with you before executing, and who tells you no when they have a reason. That’s rare among agencies.",
    quote_ar:
      "شريك بيفكر معاك قبل ما ينفّذ، وبيقولك لأ لما يكون عنده سبب. ده نادر في الوكالات.",
    name_en: "Eng. Yasser El Sheikh",
    name_ar: "م. ياسر الشيخ",
    role_en: "KGY & Shulqi",
    role_ar: "KGY وShulqi",
  },
  {
    quote_en:
      "Branding, packaging, social media, the website and even the exhibition booth were all done with one team. That’s why everything came out with the same spirit, and visitors at the exhibition recognised us from a distance before they came closer. As a CEO, dealing with one partner who understands the whole picture saves you time and nerves.",
    quote_ar:
      "البراندنج، والباكدجنج، والسوشيال، والموقع، وحتى بوث المعرض، كلها اتعملت مع فريق واحد. علشان كده طلعت بنفس الروح، والزوار في المعرض كانوا بيعرفونا من بعيد قبل ما يقرّبوا. لما تبقى مدير تنفيذي، إنك تتعامل مع جهة واحدة فاهمة الصورة كلها بيوفّر عليك وقت وأعصاب.",
    name_en: "Ahmed Saqr",
    name_ar: "أحمد صقر",
    role_en: "CEO, KGY & Shulqi",
    role_ar: "الرئيس التنفيذي، KGY وShulqi",
  },
  {
    quote_en:
      "We worked with Trio Vibe on two brands, and on both they took care of everything: packaging, pricing, marketing and social media. If I had a third brand, it would be with them too.",
    quote_ar:
      "اشتغلنا مع Trio Vibe في براندين، وفي الاتنين مسكوا كل حاجة: الباكدجنج والتسعير والتسويق والسوشيال. لو عندي براند تالت هيبقى معاهم برضه.",
    name_en: "Eng. Ahmed Awad",
    name_ar: "م. أحمد عوض",
    role_en: "Owner, Mother Made & LivingWell",
    role_ar: "مالك Mother Made وLivingWell",
  },
  {
    quote_en:
      "When I started Savoury I only had an idea: no name, no identity, no plan. Trio Vibe didn’t draw anything until they understood the market and the customer, then walked with me step by step, from the name to the identity, the website and the social media. When it was time for Pistachio, I didn’t even think of looking for anyone else. That says it all.",
    quote_ar:
      "لما بلّشت بـ Savory كان عندي فكرة بس، لا اسم ولا هوية ولا خطة. Trio Vibe ما رسموا شي قبل ما يفهموا السوق والزبون، وبعدين مشيوا معي خطوة خطوة من الاسم للهوية للموقع وإدارة السوشال. لما إجا وقت Pistachio ما فكّرت أدوّر على حدا تاني، وهاد بيحكي كل شي.",
    name_en: "Hany Nezar",
    name_ar: "هاني نزار",
    role_en: "Founder, Savoury & Pistachio",
    role_ar: "مؤسس Savoury وPistachio",
  },
  {
    quote_en:
      "I’ve worked with Trio Vibe on a restaurant, a gym, a children’s rehabilitation center, and dental and cosmetic clinics. Four businesses with nothing in common, and every time they started from zero to understand that place’s customer. I don’t recommend people easily, but I’ve recommended Trio Vibe to more than one business owner, and every one of them thanked me.",
    quote_ar:
      "اشتغلت مع Trio Vibe في مطعم، وجيم، ومركز تأهيل أطفال، وعيادات أسنان وتجميل. أربع مجالات مالهاش علاقة ببعض، وفي كل مرة كانوا بيبدأوا من الصفر ويفهموا عميل المكان ده تحديداً. أنا مش برشّح حد بسهولة، بس Trio Vibe رشّحتهم لأكتر من صاحب بيزنس، وكلهم شكروني.",
    name_en: "Mamdouh Anani",
    name_ar: "ممدوح عناني",
    role_en: "Owner, Jouri, Fitness Reps, Five Senses & View Clinics",
    role_ar: "مالك جوري وFitness Reps وFive Senses وعيادات View",
  },
];
