import { createFileRoute } from "@tanstack/react-router";
import { getShellContent } from "@/lib/shell.functions";
import { pageHead, breadcrumbJsonLd } from "@/components/seo/meta";

// Plain-language privacy page: only what the site actually does today.
// No invented legal entity, address, or retention promises.
export const Route = createFileRoute("/$lang/privacy")({
  loader: ({ params }) => getShellContent({ data: { lang: params.lang as "en" | "ar" } }),
  head: ({ params, loaderData }) => {
    const lang = params.lang as "en" | "ar";
    const head = pageHead({
      lang,
      siteUrl: loaderData?.siteUrl ?? "",
      path: `/${lang}/privacy`,
      title: lang === "en" ? "Privacy Policy — Trio Vibe" : "سياسة الخصوصية — Trio Vibe",
      description:
        lang === "en"
          ? "How Trio Vibe handles the details you send through this website: what the contact form collects, why it is used, where it is stored, and how to ask for it to be deleted."
          : "كيف تتعامل Trio Vibe مع البيانات التي ترسلها عبر هذا الموقع: ما الذي يجمعه نموذج التواصل، ولماذا يُستخدم، وأين يُحفظ، وكيف تطلب حذفه.",
    });
    return {
      ...head,
      scripts: [
        breadcrumbJsonLd(lang, loaderData?.siteUrl ?? "", [
          ["Trio Vibe", `/${lang}`],
          [lang === "ar" ? "سياسة الخصوصية" : "Privacy", ""],
        ]),
      ],
    };
  },
  component: PrivacyRoute,
});

function PrivacyRoute() {
  const shell = Route.useLoaderData();
  const ar = shell.lang === "ar";
  const email = shell.contact.email;
  const blocks = ar
    ? [
        [
          "ما الذي نجمعه",
          "عند إرسال طلب مشروع من صفحة التواصل، نستلم اسمك واسم علامتك وبريدك الإلكتروني ورقم هاتفك أو واتساب والسوق والخدمات المطلوبة ونطاق الميزانية وتفاصيل المشروع التي كتبتها.",
        ],
        [
          "لماذا نستخدمه",
          "نستخدم هذه البيانات للرد على طلبك وإعداد عرض سعر ومتابعة التواصل معك بشأن مشروعك. لا نبيع بياناتك ولا نشاركها مع أطراف تسويقية.",
        ],
        [
          "واتساب والبريد الإلكتروني",
          "بعد إرسال النموذج يظهر لك ملخص رسالتك مع خيار إرساله عبر واتساب أو البريد الإلكتروني. يتم هذا الإرسال من حسابك أنت، ويخضع لسياسات واتساب ومزوّد بريدك.",
        ],
        [
          "ملفات تعريف الارتباط (الكوكيز) والقياس",
          "قد يستخدم الموقع ملفات تعريف ارتباط وأدوات قياس زيارات (مثل Google Analytics وMeta Pixel عند تفعيلها) لفهم الصفحات الأكثر زيارة وقياس الحملات وتحسين الموقع. يمكنك حظر الكوكيز أو حذفها من إعدادات متصفحك، وسيعمل الموقع ونموذج التواصل دونها. لا نستخدم هذه البيانات للتعرف عليك شخصيًا ولا نبيعها.",
        ],
        [
          "أين تُحفظ البيانات",
          "تُحفظ طلبات المشروعات لدى مزوّدي الاستضافة وقاعدة البيانات الذين يشغّلون هذا الموقع، ويقتصر الوصول إليها على فريق Trio Vibe. نحتفظ بطلبك ما دامت الحاجة قائمة للرد والمتابعة، ويمكنك طلب حذفه في أي وقت.",
        ],
        [
          "الهاتف أو البريد يكفي",
          "يكفي ترك رقم هاتف/واتساب أو بريد إلكتروني واحد للرد عليك؛ لا نطلب الاثنين. وملخص حاسبة الميزانية إن وصلت منها يُرسل منفصلًا عن تفاصيل مشروعك ويمكنك تحريره أو حذفه قبل الإرسال.",
        ],
        [
          "حماية النموذج والإشعارات",
          "قد يمر النموذج بفحص حماية من الرسائل المزعجة (Cloudflare Turnstile عند تفعيله)، وقد يصلنا إشعار داخلي بطلبك عبر خدمة إشعارات. لا تُستخدم هذه البيانات للإعلان.",
        ],
        [
          "زمن الرد",
          "نهدف للرد على طلبات المشروع خلال يوم عمل واحد على وسيلة التواصل التي تركتها.",
        ],
        [
          "حقوقك",
          `يمكنك في أي وقت طلب معرفة البيانات التي نحتفظ بها عنك أو تعديلها أو حذفها، بمراسلتنا على ${email}.`,
        ],
      ]
    : [
        [
          "What we collect",
          "When you send a project request from the contact page, we receive your name, brand name, email, phone/WhatsApp number, market, requested services, budget range, and the project details you wrote.",
        ],
        [
          "Why we use it",
          "We use this information to reply to your request, prepare a quote, and follow up about your project. We do not sell your data or share it with marketing third parties.",
        ],
        [
          "WhatsApp and email",
          "After submitting the form, you see a summary of your message with the option to send it on WhatsApp or by email. That send happens from your own account and is subject to WhatsApp's and your email provider's policies.",
        ],
        [
          "Cookies and measurement",
          "The site may use cookies and visit-measurement tools (such as Google Analytics and Meta Pixel when enabled) to understand which pages are visited most, measure campaigns and improve the site. You can block or delete cookies in your browser settings; the site and contact form still work without them. We do not use this data to identify you personally and we do not sell it.",
        ],
        [
          "Where data is stored",
          "Project requests are stored with the hosting and database providers that run this site, and access is limited to the Trio Vibe team. We keep your request while it is needed to reply and follow up, and you can ask us to delete it at any time.",
        ],
        [
          "Phone or email is enough",
          "One phone/WhatsApp number or one email is enough for us to reply; we do not require both. If you arrived from the budget calculator, its summary is sent separately from your project details and you can edit or clear it before sending.",
        ],
        [
          "Form protection and notifications",
          "The form may pass an anti-spam check (Cloudflare Turnstile when enabled), and an internal notification of your request may reach us through a notification service. This data is not used for advertising.",
        ],
        [
          "Response time",
          "We aim to reply to project requests within one business day on the contact channel you left.",
        ],
        [
          "Your rights",
          `You can ask at any time what data we hold about you, or ask us to correct or delete it, by writing to ${email}.`,
        ],
      ];
  return (
    <main className="container-site max-w-3xl pb-24 page-top">
      <p className="eyebrow">{ar ? "الخصوصية" : "Privacy"}</p>
      <h1 className="page-title mt-4 font-display font-bold leading-tight">
        {ar ? "بياناتك، ببساطة" : "Your data, in plain language"}
      </h1>
      <p className="mt-5 text-sm text-muted-foreground">
        {ar ? "تاريخ السريان: 13 ديسمبر 2026" : "Effective date: 13 December 2026"}
      </p>
      <div className="mt-10 grid gap-8">
        {blocks.map(([title, body]) => (
          <section key={title}>
            <h2 className="font-display text-2xl font-bold">{title}</h2>
            <p className="mt-3 text-base leading-8 text-muted-foreground">{body}</p>
          </section>
        ))}
      </div>
    </main>
  );
}
