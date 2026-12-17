import { ogCaseDetails } from "./og-case-details";
// Full galleries, objectives, strategy steps, lessons and evidence notes
// for the ten transferred cases, from the owner old site work and each
// case page (owner instruction 2026-12-13). Images are the original
// files re-hosted compressed; captions translated EN/AR.
export type CaseGalleryImage = {
  src: string;
  src_ar?: string;
  alt_en: string;
  alt_ar: string;
  caption_en: string;
  caption_ar: string;
  w: number;
  h: number;
};
export type CaseDetail = {
  gallery: CaseGalleryImage[];
  objectives_en: string[];
  objectives_ar: string[];
  steps_en: [string, string][];
  steps_ar: [string, string][];
  lesson_en: string;
  lesson_ar: string;
  evidence_en?: string;
  evidence_ar?: string;
  video?: string;
  videoCaptions?: { ar: string; en: string };
  sections_en?: { title: string; paras: string[] }[];
  sections_ar?: { title: string; paras: string[] }[];
};
export const caseDetails: Record<string, CaseDetail> = {
  ...ogCaseDetails,
  "zoser-tech-egypt": {
    gallery: [
      {
        src: "https://media.triovibe.agency/site/v2/case-studies/zoser-tech-egypt/00-zoser-tech-egypt.webp",
        alt_en:
          "Zoser Tech copier-sales website on desktop and mobile with the maintenance hero in Arabic",
        alt_ar: "الموقع على الكمبيوتر والموبايل بواجهة الصيانة",
        caption_en:
          "Zoser Tech copier-sales website on desktop and mobile with the maintenance hero in Arabic",
        caption_ar: "الموقع على الكمبيوتر والموبايل بواجهة الصيانة",
        w: 1600,
        h: 1200,
      },
      {
        src: "https://media.triovibe.agency/site/v2/case-studies/zoser-tech-egypt/01-screen-home.webp",
        alt_en: "Zoser Tech — Hero with three rotating messages",
        alt_ar: "واجهة بثلاث رسائل متبدلة: بيع ونطاق وصيانة",
        caption_en: "Zoser Tech — Hero with three rotating messages",
        caption_ar: "واجهة بثلاث رسائل متبدلة: بيع ونطاق وصيانة",
        w: 1600,
        h: 955,
      },
      {
        src: "https://media.triovibe.agency/site/v2/case-studies/zoser-tech-egypt/02-screen-models.webp",
        alt_en: "Zoser Tech — A 54-model catalogue with filters",
        alt_ar: "كتالوج 54 موديلًا بفلاتر",
        caption_en: "Zoser Tech — A 54-model catalogue with filters",
        caption_ar: "كتالوج 54 موديلًا بفلاتر",
        w: 1600,
        h: 955,
      },
      {
        src: "https://media.triovibe.agency/site/v2/case-studies/zoser-tech-egypt/03-screen-catalog.webp",
        alt_en: "Zoser Tech — Every model card asks for a price",
        alt_ar: "كل كارت موديل يطلب السعر مباشرة",
        caption_en: "Zoser Tech — Every model card asks for a price",
        caption_ar: "كل كارت موديل يطلب السعر مباشرة",
        w: 1600,
        h: 955,
      },
      {
        src: "https://media.triovibe.agency/site/v2/case-studies/zoser-tech-egypt/04-screen-guide.webp",
        alt_en: "Zoser Tech — A four-question buying guide",
        alt_ar: "دليل شراء من أربعة أسئلة",
        caption_en: "Zoser Tech — A four-question buying guide",
        caption_ar: "دليل شراء من أربعة أسئلة",
        w: 1600,
        h: 955,
      },
      {
        src: "https://media.triovibe.agency/site/v2/case-studies/zoser-tech-egypt/05-screen-maintenance.webp",
        alt_en: "Zoser Tech — Maintenance as its own sales path",
        alt_ar: "الصيانة مسار بيع مستقل",
        caption_en: "Zoser Tech — Maintenance as its own sales path",
        caption_ar: "الصيانة مسار بيع مستقل",
        w: 1600,
        h: 955,
      },
      {
        src: "https://media.triovibe.agency/site/v2/case-studies/zoser-tech-egypt/06-screen-contact.webp",
        alt_en: "Zoser Tech — A one-minute request form",
        alt_ar: "فورم طلب في دقيقة",
        caption_en: "Zoser Tech — A one-minute request form",
        caption_ar: "فورم طلب في دقيقة",
        w: 1600,
        h: 955,
      },
      {
        src: "https://media.triovibe.agency/site/v2/case-studies/zoser-tech-egypt/07-mobile-home.webp",
        alt_en: "Zoser Tech — Mobile hero with sticky call and WhatsApp",
        alt_ar: "واجهة موبايل بمكالمة وواتساب ثابتين",
        caption_en: "Zoser Tech — Mobile hero with sticky call and WhatsApp",
        caption_ar: "واجهة موبايل بمكالمة وواتساب ثابتين",
        w: 1600,
        h: 2893,
      },
      {
        src: "https://media.triovibe.agency/site/v2/case-studies/zoser-tech-egypt/08-mobile-services.webp",
        alt_en: "Zoser Tech — Service cards stacked for one-hand scrolling",
        alt_ar: "كروت خدمات متراكبة لتمرير بيد واحدة",
        caption_en: "Zoser Tech — Service cards stacked for one-hand scrolling",
        caption_ar: "كروت خدمات متراكبة لتمرير بيد واحدة",
        w: 1600,
        h: 2893,
      },
      {
        src: "https://media.triovibe.agency/site/v2/case-studies/zoser-tech-egypt/09-mobile-models.webp",
        alt_en: "Zoser Tech — Swipeable model cards with price requests",
        alt_ar: "كروت موديلات قابلة للتمرير بطلب سعر",
        caption_en: "Zoser Tech — Swipeable model cards with price requests",
        caption_ar: "كروت موديلات قابلة للتمرير بطلب سعر",
        w: 1600,
        h: 2893,
      },
      {
        src: "https://media.triovibe.agency/site/v2/case-studies/zoser-tech-egypt/10-zoser-operating-cost-480.webp",
        alt_en:
          "Social design for Zoser Tech — Operating-cost message: machine + toner + maintenance",
        alt_ar: "تصميم: تكلفة التشغيل = ماكينة وحبر وصيانة",
        caption_en:
          "Social design for Zoser Tech — Operating-cost message: machine + toner + maintenance",
        caption_ar: "تصميم: تكلفة التشغيل = ماكينة وحبر وصيانة",
        w: 1600,
        h: 2000,
      },
      {
        src: "https://media.triovibe.agency/site/v2/case-studies/zoser-tech-egypt/11-zoser-three-tasks-480.webp",
        alt_en: "Social design for Zoser Tech — Print, copy and scan: one multifunction printer",
        alt_ar: "تصميم: طباعة ونسخ ومسح في ماكينة واحدة",
        caption_en:
          "Social design for Zoser Tech — Print, copy and scan: one multifunction printer",
        caption_ar: "تصميم: طباعة ونسخ ومسح في ماكينة واحدة",
        w: 1600,
        h: 2000,
      },
      {
        src: "https://media.triovibe.agency/site/v2/case-studies/zoser-tech-egypt/12-zoser-maintenance-480.webp",
        alt_en: "Social design for Zoser Tech — Scheduled maintenance in Cairo and Giza",
        alt_ar: "تصميم: صيانة دورية في القاهرة والجيزة",
        caption_en: "Social design for Zoser Tech — Scheduled maintenance in Cairo and Giza",
        caption_ar: "تصميم: صيانة دورية في القاهرة والجيزة",
        w: 1600,
        h: 2000,
      },
      {
        src: "https://media.triovibe.agency/site/v2/case-studies/zoser-tech-egypt/13-zoser-after-sale-480.webp",
        alt_en: "Social design for Zoser Tech — New-customer offer: first maintenance month free",
        alt_ar: "تصميم: أول شهر صيانة مجانًا للعملاء الجدد",
        caption_en:
          "Social design for Zoser Tech — New-customer offer: first maintenance month free",
        caption_ar: "تصميم: أول شهر صيانة مجانًا للعملاء الجدد",
        w: 1600,
        h: 2000,
      },
      {
        src: "https://media.triovibe.agency/site/v2/case-studies/zoser-tech-egypt/14-zoser-model-advice-480.webp",
        alt_en: "Social design for Zoser Tech — Model advice for companies choosing a copier",
        alt_ar: "تصميم: نصيحة اختيار الموديل للشركات",
        caption_en: "Social design for Zoser Tech — Model advice for companies choosing a copier",
        caption_ar: "تصميم: نصيحة اختيار الموديل للشركات",
        w: 1600,
        h: 2000,
      },
    ],
    objectives_en: [
      "Show the full model range in a way buyers can filter",
      "Turn the sales conversation into a short self-serve buying guide",
      "Make every screen lead to a quote, a call or WhatsApp",
    ],
    objectives_ar: [
      "عرض نطاق الموديلات كاملًا بفلاتر سهلة",
      "تحويل محادثة المبيعات لدليل شراء قصير ذاتي",
      "كل شاشة تقود لطلب سعر أو مكالمة أو واتساب",
    ],
    steps_en: [
      [
        "Build a filterable model catalogue",
        "54 Kyocera and Triumph-Adler models with brand, device-type, colour and name filters, each card leading to a price request.",
      ],
      [
        "Turn the sales questions into a guide",
        "Four questions on volume, colour, paper size and functions help buyers prepare requirements before contacting sales.",
      ],
      [
        "Give maintenance its own path",
        "Scheduled maintenance in Cairo and Giza has a dedicated section, checklist and request type, with call and WhatsApp one tap away.",
      ],
    ],
    steps_ar: [
      [
        "بناء كتالوج موديلات بفلاتر",
        "54 موديل Kyocera و Triumph-Adler بفلاتر العلامة والنوع واللون والاسم، وكل كارت يقود لطلب سعر.",
      ],
      [
        "تحويل أسئلة المبيعات لدليل",
        "أربعة أسئلة عن الحجم واللون ومقاس الورق والوظائف تجهّز المشتري قبل التواصل.",
      ],
      [
        "مسار مستقل للصيانة",
        "الصيانة الدورية في القاهرة والجيزة بقسم وقائمة ونوع طلب خاص، والمكالمة والواتساب بضغطة.",
      ],
    ],
    lesson_en:
      "A website that sells like a good sales rep: when it asks the right questions and shows the right machines, the request reaching sales is already qualified.",
    lesson_ar:
      "موقع يبيع كمندوب مبيعات جيد: لما يسأل الأسئلة الصحيحة ويعرض الماكينات الصحيحة، الطلب الواصل للمبيعات مؤهل أصلًا.",
    evidence_en:
      "Screens captured from the live website; social designs are the delivered work. No enquiry or sales figures are claimed.",
    evidence_ar:
      "الشاشات من الموقع الحي، وتصميمات السوشيال ميديا هي العمل المسلّم. لا أرقام استفسارات أو مبيعات مدّعاة.",
  },
  "proenglish-uae": {
    video: "https://media.triovibe.agency/site/v1/case-studies/proenglish-uae/reel.mp4",
    // Verified 2026-12-17 by local transcription (faster-whisper, VAD
    // on and off): the 35s reel has music and Arabic on-screen text,
    // no speech. These descriptive WebVTT tracks transcribe the
    // on-screen text scene by scene so the message survives muted,
    // small-screen and screen-reader use; the case route renders them
    // as <track kind="captions"> via a Blob URL.
    videoCaptions: {
      ar: `WEBVTT

00:00.000 --> 00:03.500
[موسيقى] موقعك هو أول انطباع عن البيزنس بتاعك، فهل بيكسبك عملاء… ولا بيخسرك؟

00:03.500 --> 00:06.000
قبل التطوير: بوب أب بيغطي الصفحة كلها.

00:06.000 --> 00:08.000
شاشة تحميل بطيئة.

00:08.000 --> 00:10.500
اختبار لغة… من غير أسئلة!

00:10.500 --> 00:12.500
تجربة موبايل مش مريحة.

00:12.500 --> 00:14.500
فقررنا نبدأ من جديد… إعادة تصميم وتطوير كاملة.

00:14.500 --> 00:17.500
الصفحة الرئيسية: هوية أقوى، رسالة أوضح، تواصل مباشر.

00:17.500 --> 00:20.500
قسم الدورات: كروت دورات واضحة، وزر استفسار وتسجيل.

00:20.500 --> 00:23.500
صفحات الدورات: صفحات دورات احترافية بدعوة واضحة للتواصل.

00:23.500 --> 00:27.000
نسخة الموبايل: واجهة أوضح، أزرار تواصل ثابتة، تصفح أسهل.

00:27.000 --> 00:30.500
فورم التواصل والحجز: طلبات أكتر… بخطوات أقل.

00:30.500 --> 00:35.000
النتيجة؟ موقع يبيع عنك: تصميم عصري بهوية واضحة، تجربة موبايل سلسة، واتساب واتصال في كل صفحة، مسار حجز وتسجيل أسهل، من غير بوب أب مزعج.
`,
      en: `WEBVTT

00:00.000 --> 00:03.500
[Music] Your website is the first impression of your business — is it winning you customers, or losing them?

00:03.500 --> 00:06.000
Before the rebuild: a pop-up covering the whole page.

00:06.000 --> 00:08.000
A slow loading screen.

00:08.000 --> 00:10.500
A language test… with no questions!

00:10.500 --> 00:12.500
An uncomfortable mobile experience.

00:12.500 --> 00:14.500
So we started again… a complete redesign and rebuild.

00:14.500 --> 00:17.500
Homepage: stronger identity, clearer message, direct contact.

00:17.500 --> 00:20.500
Courses section: clear course cards, with enquiry and registration buttons.

00:20.500 --> 00:23.500
Course pages: professional course pages with a clear call to contact.

00:23.500 --> 00:27.000
Mobile version: clearer interface, fixed contact buttons, easier browsing.

00:27.000 --> 00:30.500
Contact and booking form: more requests… in fewer steps.

00:30.500 --> 00:35.000
The result? A website that sells for you: modern design with a clear identity, a smooth mobile experience, WhatsApp and calling on every page, an easier booking and registration path, and no annoying pop-up.
`,
    },
    gallery: [
      {
        src: "https://media.triovibe.agency/site/v2/case-studies/proenglish-uae/00-proenglish-uae.webp",
        alt_en:
          "Redesigned Pro English UAE website on desktop and mobile with the Abu Dhabi English courses hero",
        alt_ar: "الموقع بعد إعادة التصميم على الكمبيوتر والموبايل",
        caption_en:
          "Redesigned Pro English UAE website on desktop and mobile with the Abu Dhabi English courses hero",
        caption_ar: "الموقع بعد إعادة التصميم على الكمبيوتر والموبايل",
        w: 1600,
        h: 1200,
      },
      {
        src: "https://media.triovibe.agency/site/v2/case-studies/proenglish-uae/01-issue-popup.webp",
        alt_en: "A newsletter pop-up covered the content while visitors scrolled.",
        alt_ar: "المشكلة: بوب أب نشرة يغطي المحتوى",
        caption_en: "A newsletter pop-up covered the content while visitors scrolled.",
        caption_ar: "المشكلة: بوب أب نشرة يغطي المحتوى",
        w: 1600,
        h: 890,
      },
      {
        src: "https://media.triovibe.agency/site/v2/case-studies/proenglish-uae/02-issue-test.webp",
        alt_en: "The placement-test page showed an unfinished test that could not start.",
        alt_ar: "المشكلة: صفحة اختبار تحديد مستوى لا تبدأ",
        caption_en: "The placement-test page showed an unfinished test that could not start.",
        caption_ar: "المشكلة: صفحة اختبار تحديد مستوى لا تبدأ",
        w: 1600,
        h: 900,
      },
      {
        src: "https://media.triovibe.agency/site/v2/case-studies/proenglish-uae/03-before-home.webp",
        alt_en: "Before: Homepage — Pro English UAE",
        alt_ar: "قبل: الصفحة الرئيسية",
        caption_en: "Before: Homepage — Pro English UAE",
        caption_ar: "قبل: الصفحة الرئيسية",
        w: 1600,
        h: 890,
      },
      {
        src: "https://media.triovibe.agency/site/v2/case-studies/proenglish-uae/04-after-home.webp",
        alt_en: "After: Homepage — Pro English UAE",
        alt_ar: "بعد: الصفحة الرئيسية",
        caption_en: "After: Homepage — Pro English UAE",
        caption_ar: "بعد: الصفحة الرئيسية",
        w: 1600,
        h: 890,
      },
      {
        src: "https://media.triovibe.agency/site/v2/case-studies/proenglish-uae/05-before-courses.webp",
        alt_en: "Before: Course cards — Pro English UAE",
        alt_ar: "قبل: كروت الكورسات",
        caption_en: "Before: Course cards — Pro English UAE",
        caption_ar: "قبل: كروت الكورسات",
        w: 1600,
        h: 890,
      },
      {
        src: "https://media.triovibe.agency/site/v2/case-studies/proenglish-uae/06-after-courses.webp",
        alt_en: "After: Course cards — Pro English UAE",
        alt_ar: "بعد: كروت الكورسات",
        caption_en: "After: Course cards — Pro English UAE",
        caption_ar: "بعد: كروت الكورسات",
        w: 1600,
        h: 890,
      },
      {
        src: "https://media.triovibe.agency/site/v2/case-studies/proenglish-uae/07-before-course-page.webp",
        alt_en: "Before: Course pages — Pro English UAE",
        alt_ar: "قبل: صفحات الكورسات",
        caption_en: "Before: Course pages — Pro English UAE",
        caption_ar: "قبل: صفحات الكورسات",
        w: 1600,
        h: 890,
      },
      {
        src: "https://media.triovibe.agency/site/v2/case-studies/proenglish-uae/08-after-course-page.webp",
        alt_en: "After: Course pages — Pro English UAE",
        alt_ar: "بعد: صفحات الكورسات",
        caption_en: "After: Course pages — Pro English UAE",
        caption_ar: "بعد: صفحات الكورسات",
        w: 1600,
        h: 890,
      },
      {
        src: "https://media.triovibe.agency/site/v2/case-studies/proenglish-uae/09-before-mobile.webp",
        alt_en: "Before: Mobile experience — Pro English UAE",
        alt_ar: "قبل: تجربة الموبايل",
        caption_en: "Before: Mobile experience — Pro English UAE",
        caption_ar: "قبل: تجربة الموبايل",
        w: 1600,
        h: 1137,
      },
      {
        src: "https://media.triovibe.agency/site/v2/case-studies/proenglish-uae/10-after-mobile.webp",
        alt_en: "After: Mobile experience — Pro English UAE",
        alt_ar: "بعد: تجربة الموبايل",
        caption_en: "After: Mobile experience — Pro English UAE",
        caption_ar: "بعد: تجربة الموبايل",
        w: 1600,
        h: 1135,
      },
      {
        src: "https://media.triovibe.agency/site/v2/case-studies/proenglish-uae/11-proenglish-kids-480.webp",
        alt_en: "Social design for Pro English — English courses for children",
        alt_ar: "تصميم: كورسات إنجليزي للأطفال",
        caption_en: "Social design for Pro English — English courses for children",
        caption_ar: "تصميم: كورسات إنجليزي للأطفال",
        w: 1600,
        h: 2000,
      },
      {
        src: "https://media.triovibe.agency/site/v2/case-studies/proenglish-uae/12-proenglish-general-480.webp",
        alt_en: "Social design for Pro English — General English: speaking with confidence",
        alt_ar: "تصميم: إنجليزي عام بثقة في الكلام",
        caption_en: "Social design for Pro English — General English: speaking with confidence",
        caption_ar: "تصميم: إنجليزي عام بثقة في الكلام",
        w: 1600,
        h: 2000,
      },
      {
        src: "https://media.triovibe.agency/site/v2/case-studies/proenglish-uae/13-proenglish-business-480.webp",
        alt_en: "Social design for Pro English — Business English courses",
        alt_ar: "تصميم: كورسات إنجليزي للأعمال",
        caption_en: "Social design for Pro English — Business English courses",
        caption_ar: "تصميم: كورسات إنجليزي للأعمال",
        w: 1600,
        h: 2000,
      },
      {
        src: "https://media.triovibe.agency/site/v2/case-studies/proenglish-uae/14-proenglish-toefl-480.webp",
        alt_en: "Social design for Pro English — TOEFL preparation courses",
        alt_ar: "تصميم: كورسات التحضير لـTOEFL",
        caption_en: "Social design for Pro English — TOEFL preparation courses",
        caption_ar: "تصميم: كورسات التحضير لـTOEFL",
        w: 1600,
        h: 2000,
      },
    ],
    objectives_en: [
      "Explain the institute and its six course tracks in the first screens",
      "Give every course a direct enquiry route by call, WhatsApp or form",
      "Make the full journey fast and clear on mobile",
    ],
    objectives_ar: [
      "شرح المعهد ومساراته الستة في أول الشاشات",
      "مسار استفسار مباشر لكل كورس بمكالمة أو واتساب أو فورم",
      "رحلة كاملة سريعة وواضحة على الموبايل",
    ],
    steps_en: [
      [
        "Lead with a clear promise",
        "A hero stating what the institute teaches in Abu Dhabi, backed by 11+ years, with the current offer and contact in view.",
      ],
      [
        "Turn every course into a decision page",
        "Cards and pages show duration and level, with call, WhatsApp and form actions carrying the course name.",
      ],
      [
        "Remove friction on mobile",
        "Intrusive pop-up removed, placement-test entry rebuilt, fixed mobile bar for call, WhatsApp and registration.",
      ],
    ],
    steps_ar: [
      [
        "وعد واضح في البداية",
        "واجهة تقول ما يدرّسه المعهد في أبوظبي مدعومة بـ11+ سنة، والعرض والتواصل ظاهرين.",
      ],
      [
        "كل كورس صفحة قرار",
        "الكروت والصفحات تعرض المدة والمستوى، وأزرار مكالمة وواتساب وفورم تحمل اسم الكورس.",
      ],
      [
        "إزالة الاحتكاك على الموبايل",
        "حذف البوب أب المزعج، وإعادة بناء اختبار تحديد المستوى، وشريط ثابت للمكالمة والواتساب والتسجيل.",
      ],
    ],
    lesson_en:
      "When each course explains itself and offers a direct way to ask, the website stops being a brochure and works as a sales path.",
    lesson_ar:
      "لما كل كورس يشرح نفسه ويقدم طريقة سؤال مباشرة، الموقع يبطل يكون بروشور ويشتغل كمسار بيع.",
    evidence_en:
      "Screens from the previous website and the live redesigned website, plus the project reel. No enquiry or enrolment figures are claimed.",
    evidence_ar:
      "شاشات من الموقع السابق والموقع الحي بعد إعادة التصميم، مع فيديو المشروع. لا أرقام استفسارات أو تسجيلات مدّعاة.",
  },
  "rsa-plus-qatar": {
    gallery: [
      {
        src: "https://media.triovibe.agency/site/v2/case-studies/rsa-plus-qatar/00-rsa-plus-qatar.webp",
        alt_en:
          "RSA+ Qatar website shown in a browser frame with roadside-assistance service content",
        alt_ar: "موقع RSA+ داخل إطار متصفح بمحتوى المساعدة على الطريق",
        caption_en:
          "RSA+ Qatar website shown in a browser frame with roadside-assistance service content",
        caption_ar: "موقع RSA+ داخل إطار متصفح بمحتوى المساعدة على الطريق",
        w: 1600,
        h: 899,
      },
    ],
    objectives_en: [
      "Clarify roadside-assistance services and coverage",
      "Make annual membership options easier to compare",
      "Keep urgent contact actions visible on mobile and desktop",
    ],
    objectives_ar: [
      "توضيح خدمات المساعدة على الطريق والتغطية",
      "تسهيل مقارنة خيارات العضوية السنوية",
      "إبقاء التواصل العاجل ظاهرًا على الموبايل والكمبيوتر",
    ],
    steps_en: [
      [
        "Lead with urgent context",
        "Assistance actions and core service explanations close to the first decision points.",
      ],
      [
        "Separate services from memberships",
        "Emergency services understood on their own, annual memberships compared, including plans from QAR 99/year.",
      ],
      [
        "Make the content editable",
        "Reusable WordPress sections so bilingual service and membership content keeps evolving.",
      ],
    ],
    steps_ar: [
      ["سياق عاجل في البداية", "أزرار المساعدة وشرح الخدمات الأساسية قرب أول نقاط القرار."],
      [
        "فصل الخدمات عن العضويات",
        "خدمات الطوارئ مفهومة وحدها، والعضويات السنوية قابلة للمقارنة ومنها خطط من 99 ر.ق/سنة.",
      ],
      [
        "محتوى قابل للتعديل",
        "أقسام WordPress قابلة لإعادة الاستخدام لتطوير المحتوى ثنائي اللغة باستمرار.",
      ],
    ],
    lesson_en:
      "A clearer digital service journey brings urgent help, membership information and bilingual content into one responsive experience.",
    lesson_ar:
      "رحلة خدمة رقمية أوضح تجمع المساعدة العاجلة ومعلومات العضوية والمحتوى ثنائي اللغة في تجربة واحدة متجاوبة.",
    evidence_en:
      "Supplied website artwork and the live project link as experience evidence. No calls, revenue, memberships or conversion rate are claimed.",
    evidence_ar:
      "عمل الموقع المسلّم ورابط المشروع الحي كدليل تجربة. لا ادعاء مكالمات أو إيرادات أو عضويات أو معدل تحويل.",
  },
  "99-general-trading-uae": {
    gallery: [
      {
        src: "https://media.triovibe.agency/site/v2/case-studies/99-general-trading-uae/00-99-general-trading-uae.webp",
        alt_en:
          "99 General Trading UAE website shown in a browser frame with food-supply product discovery",
        alt_ar: "موقع 99 General Trading واكتشاف منتجات توريد الأغذية",
        caption_en:
          "99 General Trading UAE website shown in a browser frame with food-supply product discovery",
        caption_ar: "موقع 99 General Trading واكتشاف منتجات توريد الأغذية",
        w: 1600,
        h: 853,
      },
    ],
    objectives_en: [
      "Present product categories clearly",
      "Build confidence with supermarkets, hotels, restaurants and catering buyers",
      "Create a direct enquiry path for B2B supply conversations",
    ],
    objectives_ar: [
      "عرض فئات المنتجات بوضوح",
      "بناء ثقة مشتري السوبر ماركت والفنادق والمطاعم والتموين",
      "مسار استفسار مباشر لمحادثات توريد الشركات",
    ],
    steps_en: [
      [
        "Create a product taxonomy",
        "Fresh produce, grains, flour, sugar, beverages, pre-cut and sanitised produce, salads and essentials grouped for fast scanning.",
      ],
      [
        "Show supply capability",
        "Corporate credibility sections and gallery routes support B2B confidence.",
      ],
      [
        "Keep enquiry close",
        "Contact routes inside the discovery journey, not a separate final step.",
      ],
    ],
    steps_ar: [
      [
        "تصنيف واضح للمنتجات",
        "خضار وفاكهة طازجة وحبوب ودقيق وسكر ومشروبات ومنتجات مقطعة ومعقمة وسلطات وأساسيات مجمعة لمسح سريع.",
      ],
      ["إظهار قدرة التوريد", "أقسام مصداقية شركة ومسارات معرض تدعم ثقة الشركات."],
      ["الاستفسار قريب دائمًا", "مسارات التواصل داخل رحلة الاكتشاف لا خطوة أخيرة منفصلة."],
    ],
    lesson_en:
      "A scalable B2B website makes the supply offer, product categories and enquiry path easier to understand.",
    lesson_ar:
      "موقع شركات قابل للتوسع يجعل عرض التوريد وفئات المنتجات ومسار الاستفسار أسهل في الفهم.",
    evidence_en:
      "Supplied website artwork and the live project link as experience evidence. No sales, traffic, client-count or geographic claims.",
    evidence_ar:
      "عمل الموقع المسلّم ورابط المشروع الحي كدليل تجربة. لا ادعاء مبيعات أو زيارات أو عدد عملاء أو انتشار جغرافي.",
  },
  "dotlynx-integrated-digital-growth": {
    gallery: [
      {
        src: "https://media.triovibe.agency/site/v2/case-studies/dotlynx-integrated-digital-growth/00-dotlynx-integrated-digital-growth.webp",
        alt_en:
          "DotLynx website shown in a browser frame with recruitment and business-support service cards",
        alt_ar: "موقع DotLynx بكروت خدمات التوظيف ودعم الأعمال",
        caption_en:
          "DotLynx website shown in a browser frame with recruitment and business-support service cards",
        caption_ar: "موقع DotLynx بكروت خدمات التوظيف ودعم الأعمال",
        w: 1600,
        h: 899,
      },
      {
        src: "https://media.triovibe.agency/site/v2/case-studies/dotlynx-integrated-digital-growth/01-dotlynx-outsourcing-480.webp",
        alt_en:
          "Social design for DotLynx — Outsourcing: recruitment, payroll, support and operations",
        alt_ar: "تصميم: إسناد التوظيف والرواتب والدعم والعمليات",
        caption_en:
          "Social design for DotLynx — Outsourcing: recruitment, payroll, support and operations",
        caption_ar: "تصميم: إسناد التوظيف والرواتب والدعم والعمليات",
        w: 1600,
        h: 2000,
      },
      {
        src: "https://media.triovibe.agency/site/v2/case-studies/dotlynx-integrated-digital-growth/02-dotlynx-hiring-480.webp",
        alt_en: "Social design for DotLynx — Faster hiring for growing businesses",
        alt_ar: "تصميم: توظيف أسرع للشركات النامية",
        caption_en: "Social design for DotLynx — Faster hiring for growing businesses",
        caption_ar: "تصميم: توظيف أسرع للشركات النامية",
        w: 1600,
        h: 2000,
      },
      {
        src: "https://media.triovibe.agency/site/v2/case-studies/dotlynx-integrated-digital-growth/03-dotlynx-workload-480.webp",
        alt_en: "Social design for DotLynx — Growth brings workload: outsource it",
        alt_ar: "تصميم: النمو يجلب أعباء، اسندها لنا",
        caption_en: "Social design for DotLynx — Growth brings workload: outsource it",
        caption_ar: "تصميم: النمو يجلب أعباء، اسندها لنا",
        w: 1600,
        h: 2000,
      },
    ],
    objectives_en: [
      "Structure six services around distinct buyer needs",
      "Connect service and industry pages with useful search content",
      "Make commercial enquiries easier to route and measure",
    ],
    objectives_ar: [
      "تنظيم ست خدمات حول احتياجات مشترين مختلفة",
      "ربط صفحات الخدمات والقطاعات بمحتوى بحث مفيد",
      "تسهيل توجيه الاستفسارات التجارية وقياسها",
    ],
    steps_en: [
      [
        "Upgrade the WordPress website and service structure",
        "Dedicated paths for BPO, workforce outsourcing and secondment, RPO, executive search, HR outsourcing and call center outsourcing.",
      ],
      [
        "Connect services, sectors and guidance",
        "Sector pages and practical employer guidance around each service, descriptive titles and internal links.",
      ],
      [
        "Coordinate paid and creative work",
        "Campaign creative and content leading visitors to relevant service pages.",
      ],
    ],
    steps_ar: [
      [
        "تطوير موقع WordPress وهيكل الخدمات",
        "مسارات مخصصة لـBPO وإسناد وإعارة القوى العاملة و RPO والبحث التنفيذي وإسناد الموارد البشرية ومراكز الاتصال.",
      ],
      [
        "ربط الخدمات والقطاعات والإرشاد",
        "صفحات قطاعات وإرشادات عملية لأصحاب العمل حول كل خدمة، بعناوين وصفية وروابط داخلية.",
      ],
      [
        "تنسيق المدفوع والمحتوى الإعلاني",
        "محتوى إعلاني لحملات يقودان الزوار لصفحات الخدمة المناسبة.",
      ],
    ],
    lesson_en:
      "A connected acquisition foundation: services, sectors, practical articles and the enquiry path working as one system.",
    lesson_ar:
      "أساس اكتساب مترابط: الخدمات والقطاعات والمقالات العملية ومسار الاستفسار كنظام واحد.",
    evidence_en:
      "The upgraded live website, six service paths, sector pages, employer guidance, structured enquiry form, SEO foundations and creative support. Quantitative results are not published.",
    evidence_ar:
      "الموقع الحي المطوّر وستة مسارات خدمة وصفحات قطاعات وإرشادات ونموذج استفسار منظّم وأساسيات SEO ودعم بالمحتوى الإعلاني. النتائج الكمية غير منشورة.",
  },
  "egypt-national-expo": {
    gallery: [
      {
        src: "https://media.triovibe.agency/site/v2/case-studies/egypt-national-expo/00-egypt-national-expo.webp",
        src_ar:
          "https://media.triovibe.agency/site/v2/case-studies/egypt-national-expo/00-egypt-national-expo-ar.webp",
        alt_en:
          "Trio Vibe cover artwork for Egypt National Expo: the black-on-black detective welcoming visitors over a night skyline — identity artwork, not client documentation",
        alt_ar:
          "غلاف تعريفي بهوية Trio Vibe لحالة Egypt National Expo: المحقق بالأسود يرحّب بالزوار فوق أفق مدينة ليلي — تصميم هوية، ليس مستندًا من العميل",
        caption_en:
          "Cover artwork by Trio Vibe in its detective identity — not client evidence or documentation",
        caption_ar: "غلاف تعريفي بهوية محقق Trio Vibe — ليس دليلًا ولا مستندًا من العميل",
        w: 1600,
        h: 1200,
      },
      {
        src: "https://media.triovibe.agency/site/v2/case-studies/egypt-national-expo/01-ene-social-01.webp",
        alt_en: "Egypt National Expo social campaign artwork from the supplied portfolio",
        alt_ar: "عمل حملة سوشيال ميديا من ملف الأعمال المسلّم",
        caption_en: "Egypt National Expo social campaign artwork from the supplied portfolio",
        caption_ar: "عمل حملة سوشيال ميديا من ملف الأعمال المسلّم",
        w: 1600,
        h: 899,
      },
      {
        src: "https://media.triovibe.agency/site/v2/case-studies/egypt-national-expo/02-ene-social-02.webp",
        alt_en: "Additional Egypt National Expo campaign creative from the supplied portfolio",
        alt_ar: "محتوى إعلاني إضافي للحملة من ملف الأعمال المسلّم",
        caption_en: "Additional Egypt National Expo campaign creative from the supplied portfolio",
        caption_ar: "محتوى إعلاني إضافي للحملة من ملف الأعمال المسلّم",
        w: 1600,
        h: 899,
      },
    ],
    objectives_en: [
      "Build recognition for a new exhibition brand",
      "Attract 4,000–5,000 visitors",
      "Generate property enquiries and support booked units",
    ],
    objectives_ar: [
      "بناء معرفة بعلامة معرض جديدة",
      "جذب 4,000–5,000 زائر",
      "توليد استفسارات عقارية ودعم حجز الوحدات",
    ],
    steps_en: [
      [
        "Build recognition first",
        "Explain the event, exhibitors and visitor value before increasing sales-led communication.",
      ],
      [
        "Connect online and offline reach",
        "Social, PR and outdoor as one launch story, not unrelated placements.",
      ],
      [
        "Create a measurable destination",
        "Event website capturing traffic and enquiries while signals informed the remaining launch.",
      ],
    ],
    steps_ar: [
      ["بناء المعرفة أولًا", "شرح الحدث والعارضين وقيمة الزيارة قبل زيادة التواصل البيعي."],
      [
        "ربط الوصول عبر الإنترنت وخارجه",
        "سوشيال ميديا وعلاقات عامة وإعلانات خارجية كقصة إطلاق واحدة لا مواضع منفصلة.",
      ],
      ["وجهة قابلة للقياس", "موقع حدث يلتقط الزيارات والاستفسارات وإشاراته توجه باقي الإطلاق."],
    ],
    lesson_en:
      "A short event launch becomes more accountable when story, media, destination and post-lead objective are designed together from the start.",
    lesson_ar:
      "إطلاق حدث قصير يصبح أكثر قابلية للمساءلة لما القصة والوسائط والوجهة وهدف ما بعد العميل المحتمل تُصمم معًا من البداية.",
    evidence_en:
      "Campaign artwork from the supplied portfolio follows the cover; the cover itself is Trio Vibe detective identity artwork, not client evidence. Figures above are source-reported, not independently audited.",
    evidence_ar:
      "عمل الحملة من ملف الأعمال المسلّم يأتي بعد الغلاف؛ والغلاف نفسه تصميم بهوية محقق Trio Vibe، وليس دليلًا من العميل. الأرقام أعلاه مُبلَّغة في المصدر وليست مدققة مستقلًا.",
  },
  "ta-vie-fashion": {
    gallery: [
      {
        src: "https://media.triovibe.agency/site/v2/case-studies/ta-vie-fashion/00-ta-vie-fashion.webp",
        src_ar:
          "https://media.triovibe.agency/site/v2/case-studies/ta-vie-fashion/00-ta-vie-fashion-ar.webp",
        alt_en:
          "Trio Vibe cover artwork for TA VIE: the black-on-black detective adjusting his lapel beside a fedora — identity artwork, not client documentation",
        alt_ar:
          "غلاف تعريفي بهوية Trio Vibe لحالة TA VIE: المحقق بالأسود يعدّل ياقة معطفه بجانب قبعة فيدورا — تصميم هوية، ليس مستندًا من العميل",
        caption_en:
          "Cover artwork by Trio Vibe in its detective identity — not client evidence or documentation",
        caption_ar: "غلاف تعريفي بهوية محقق Trio Vibe — ليس دليلًا ولا مستندًا من العميل",
        w: 1600,
        h: 1200,
      },
    ],
    objectives_en: [
      "Increase brand awareness",
      "Generate online sales conversations",
      "Support visits to the physical store",
    ],
    objectives_ar: [
      "زيادة الوعي بالعلامة",
      "توليد محادثات مبيعات أونلاين",
      "دعم زيارات المتجر الفعلي",
    ],
    steps_en: [
      [
        "Establish a recognisable presence",
        "Consistent social storytelling introducing the brand and its style.",
      ],
      [
        "Create an emotional connection",
        "Content around fashion's role in the customer's day, not isolated product posts.",
      ],
      [
        "Shift investment with maturity",
        "From balanced awareness-and-sales to sales-weighted after the audience base developed; first six months balanced.",
      ],
    ],
    steps_ar: [
      ["حضور معروف", "سرد على السوشيال ميديا ثابت يقدم العلامة وأسلوبها."],
      ["ارتباط عاطفي", "محتوى حول دور الأزياء في يوم العميلة لا منشورات منتجات معزولة."],
      [
        "تحويل الاستثمار مع النضج",
        "من توازن وعي ومبيعات في أول ستة أشهر إلى ترجيح المبيعات بعد بناء الجمهور.",
      ],
    ],
    lesson_en:
      "When a retailer starts without a website, social content, community conversations and a clear order route are one operating journey.",
    lesson_ar:
      "لما متجر يبدأ بلا موقع، محتوى السوشيال ميديا ومحادثات المجتمع ومسار طلب واضح رحلة تشغيل واحدة.",
    evidence_en:
      "No separate creative gallery was supplied, so none is invented; the cover is Trio Vibe detective identity artwork, not client evidence. Figures above are source-reported, not independently audited.",
    evidence_ar:
      "لم يُسلّم معرض منفصل للمحتوى الإعلاني فلا نخترعه؛ والغلاف تصميم بهوية محقق Trio Vibe، وليس دليلًا من العميل. الأرقام أعلاه مُبلَّغة في المصدر وليست مدققة مستقلًا.",
  },
  "life-ev": {
    gallery: [
      {
        src: "https://media.triovibe.agency/site/v2/case-studies/life-ev/00-life-ev.webp",
        src_ar: "https://media.triovibe.agency/site/v2/case-studies/life-ev/00-life-ev-ar.webp",
        alt_en:
          "Trio Vibe cover artwork for Life EV: the black-on-black detective walking toward the viewer past an outlined lightning bolt — identity artwork, not client documentation",
        alt_ar:
          "غلاف تعريفي بهوية Trio Vibe لحالة Life EV: المحقق بالأسود يتقدم نحو المشاهد بجانب صاعقة مرسومة بخط — تصميم هوية، ليس مستندًا من العميل",
        caption_en:
          "Cover artwork by Trio Vibe in its detective identity — not client evidence or documentation",
        caption_ar: "غلاف تعريفي بهوية محقق Trio Vibe — ليس دليلًا ولا مستندًا من العميل",
        w: 1600,
        h: 1200,
      },
      {
        src: "https://media.triovibe.agency/site/v2/case-studies/life-ev/01-life-ev-social.webp",
        alt_en: "Life EV social media artwork from the supplied portfolio",
        alt_ar: "عمل سوشيال ميديا من ملف الأعمال المسلّم",
        caption_en: "Life EV social media artwork from the supplied portfolio",
        caption_ar: "عمل سوشيال ميديا من ملف الأعمال المسلّم",
        w: 1600,
        h: 899,
      },
      {
        src: "https://media.triovibe.agency/site/v2/case-studies/life-ev/02-life-ev-website.webp",
        alt_en: "Life EV website presentation from the supplied portfolio",
        alt_ar: "عرض موقع Life EV من ملف الأعمال المسلّم",
        caption_en: "Life EV website presentation from the supplied portfolio",
        caption_ar: "عرض موقع Life EV من ملف الأعمال المسلّم",
        w: 1600,
        h: 899,
      },
    ],
    objectives_en: [
      "Build awareness for Life EV and the category",
      "Generate qualified enquiries",
      "Give the brand a connected digital presence",
    ],
    objectives_ar: [
      "بناء وعي بـLife EV وبالفئة",
      "توليد استفسارات مؤهلة",
      "حضور رقمي مترابط للعلامة",
    ],
    steps_en: [
      [
        "Explain the unfamiliar value",
        "Translate electric-vehicle benefits into accessible content before expecting an enquiry.",
      ],
      [
        "Build a recognisable system",
        "Identity, social creative and website presentation reinforcing the same brand.",
      ],
      [
        "Keep a direct response path",
        "Category education paired with campaign messages and clear next actions.",
      ],
    ],
    steps_ar: [
      [
        "شرح القيمة غير المألوفة",
        "ترجمة مزايا السيارات الكهربائية لمحتوى مفهوم قبل توقع الاستفسار.",
      ],
      ["نظام معروف", "هوية ومحتوى إعلاني للسوشيال ميديا وعرض موقع يعززون نفس العلامة."],
      ["مسار استجابة مباشر", "تثقيف بالفئة مع رسائل حملات وخطوات تالية واضحة."],
    ],
    lesson_en:
      "Emerging categories need marketing that reduces the audience's learning cost while keeping the commercial action visible.",
    lesson_ar: "الفئات الناشئة تحتاج تسويقًا يقلل تكلفة تعلّم الجمهور ويبقي الخطوة التجارية ظاهرة.",
    evidence_en:
      "The cover is Trio Vibe detective identity artwork, not client evidence; the social artwork and website presentation after it are from the supplied portfolio. Figures above are source-reported, not independently audited.",
    evidence_ar:
      "الغلاف تصميم بهوية محقق Trio Vibe وليس دليلًا من العميل؛ وعمل السوشيال ميديا وعرض الموقع بعده من ملف الأعمال المسلّم. الأرقام أعلاه مُبلَّغة في المصدر وليست مدققة مستقلًا.",
  },
  "onestop-training": {
    gallery: [
      {
        src: "https://media.triovibe.agency/site/v2/case-studies/onestop-training/00-onestop-training.webp",
        src_ar:
          "https://media.triovibe.agency/site/v2/case-studies/onestop-training/00-onestop-training-ar.webp",
        alt_en:
          "Trio Vibe cover artwork for OneStop: the black-on-black detective pointing along ascending learning steps and a skeleton key — identity artwork, not client documentation",
        alt_ar:
          "غلاف تعريفي بهوية Trio Vibe لحالة OneStop: المحقق بالأسود يشير إلى درجات تعلّم صاعدة ومفتاح قديم — تصميم هوية، ليس مستندًا من العميل",
        caption_en:
          "Cover artwork by Trio Vibe in its detective identity — not client evidence or documentation",
        caption_ar: "غلاف تعريفي بهوية محقق Trio Vibe — ليس دليلًا ولا مستندًا من العميل",
        w: 1600,
        h: 1200,
      },
      {
        src: "https://media.triovibe.agency/site/v2/case-studies/onestop-training/01-onestop-social.webp",
        alt_en: "OneStop education campaign artwork from the supplied portfolio",
        alt_ar: "عمل حملة تعليم من ملف الأعمال المسلّم",
        caption_en: "OneStop education campaign artwork from the supplied portfolio",
        caption_ar: "عمل حملة تعليم من ملف الأعمال المسلّم",
        w: 1600,
        h: 899,
      },
      {
        src: "https://media.triovibe.agency/site/v2/case-studies/onestop-training/02-onestop-website.webp",
        alt_en: "OneStop website presentation from the supplied portfolio",
        alt_ar: "عرض موقع OneStop من ملف الأعمال المسلّم",
        caption_en: "OneStop website presentation from the supplied portfolio",
        caption_ar: "عرض موقع OneStop من ملف الأعمال المسلّم",
        w: 1600,
        h: 899,
      },
    ],
    objectives_en: [
      "Build awareness for a new brand",
      "Generate course subscriptions and leads",
      "Increase website traffic",
    ],
    objectives_ar: [
      "بناء وعي بعلامة جديدة",
      "توليد اشتراكات كورسات وعملاء محتملين",
      "زيادة زيارات الموقع",
    ],
    steps_en: [
      [
        "Name the real learning problem",
        "Content around obstacles juniors already recognise, not a generic course list.",
      ],
      [
        "Connect content to a destination",
        "Website organising programmes and easing interest-to-enquiry or subscription.",
      ],
      [
        "Expand after learning",
        "Broaden audience and add LinkedIn and Google after first signals.",
      ],
    ],
    steps_ar: [
      ["تسمية مشكلة التعلّم الحقيقية", "محتوى حول عقبات يعرفها المبتدئون لا قائمة كورسات عامة."],
      [
        "ربط المحتوى بوجهة",
        "موقع ينظّم البرامج ويسهّل الانتقال من الاهتمام للاستفسار أو الاشتراك.",
      ],
      ["التوسع بعد التعلّم", "توسيع الجمهور وإضافة LinkedIn و Google بعد أول الإشارات."],
    ],
    lesson_en:
      "Education demand grows when content starts with a learner's recognised problem and the website makes the next choice easier.",
    lesson_ar:
      "طلب التعليم ينمو لما المحتوى يبدأ من مشكلة يعرفها المتعلم والموقع يسهّل الاختيار التالي.",
    evidence_en:
      "The cover is Trio Vibe detective identity artwork, not client evidence; the social creative and website presentation after it are from the supplied portfolio. Figures above are source-reported, not independently audited.",
    evidence_ar:
      "الغلاف تصميم بهوية محقق Trio Vibe وليس دليلًا من العميل؛ والمحتوى الإعلاني للسوشيال ميديا وعرض الموقع بعده من ملف الأعمال المسلّم. الأرقام أعلاه مُبلَّغة في المصدر وليست مدققة مستقلًا.",
  },
  "new-life-clinics": {
    gallery: [
      {
        src: "https://media.triovibe.agency/site/v2/case-studies/new-life-clinics/00-new-life-clinics.webp",
        src_ar:
          "https://media.triovibe.agency/site/v2/case-studies/new-life-clinics/00-new-life-clinics-ar.webp",
        alt_en:
          "Trio Vibe cover artwork for New Life Clinics: the black-on-black detective taking notes beside a vintage telephone and a pulse line — identity artwork, not client documentation",
        alt_ar:
          "غلاف تعريفي بهوية Trio Vibe لحالة New Life Clinics: المحقق بالأسود يدوّن ملاحظات بجانب هاتف قديم وخط نبض — تصميم هوية، ليس مستندًا من العميل",
        caption_en:
          "Cover artwork by Trio Vibe in its detective identity — not client evidence or documentation",
        caption_ar: "غلاف تعريفي بهوية محقق Trio Vibe — ليس دليلًا ولا مستندًا من العميل",
        w: 1600,
        h: 1200,
      },
      {
        src: "https://media.triovibe.agency/site/v2/case-studies/new-life-clinics/01-new-life-social.webp",
        alt_en: "New Life Clinics social media artwork from the supplied portfolio",
        alt_ar: "عمل سوشيال ميديا من ملف الأعمال المسلّم",
        caption_en: "New Life Clinics social media artwork from the supplied portfolio",
        caption_ar: "عمل سوشيال ميديا من ملف الأعمال المسلّم",
        w: 1600,
        h: 899,
      },
    ],
    objectives_en: [
      "Generate appointment enquiries",
      "Build the doctor's personal brand",
      "Support clinic traffic and service awareness",
    ],
    objectives_ar: [
      "توليد استفسارات مواعيد",
      "بناء العلامة الشخصية للطبيب",
      "دعم حركة العيادة والوعي بالخدمات",
    ],
    steps_en: [
      [
        "Set a respectful voice",
        "Clear, calm communication suited to a sensitive healthcare decision.",
      ],
      [
        "Build a visible expert presence",
        "Educational content and personal-brand cues across digital touchpoints.",
      ],
      [
        "Use proof responsibly",
        "Source-approved testimonial themes without medical efficacy claims.",
      ],
    ],
    steps_ar: [
      ["صوت محترم", "تواصل واضح وهادئ يناسب قرار رعاية صحية حساس."],
      ["حضور خبير ظاهر", "محتوى تعليمي وإشارات علامة شخصية عبر نقاط التواصل الرقمية."],
      ["استخدام الدليل بمسؤولية", "موضوعات شهادات معتمدة من المصدر بلا ادعاءات فعالية طبية."],
    ],
    lesson_en:
      "In healthcare marketing, trust, clarity and the quality of the enquiry journey matter before media volume.",
    lesson_ar: "في تسويق الرعاية الصحية، الثقة والوضوح وجودة رحلة الاستفسار قبل حجم الوسائط.",
    evidence_en:
      "The cover is Trio Vibe detective identity artwork, not client evidence; the social artwork after it is from the supplied portfolio. Marketing activity only; no medical outcome claims. Figures above are source-reported, not independently audited.",
    evidence_ar:
      "الغلاف تصميم بهوية محقق Trio Vibe وليس دليلًا من العميل؛ وعمل السوشيال ميديا بعده من ملف الأعمال المسلّم. نشاط تسويقي فقط بلا ادعاءات نتائج طبية. الأرقام أعلاه مُبلَّغة في المصدر وليست مدققة مستقلًا.",
  },
};
