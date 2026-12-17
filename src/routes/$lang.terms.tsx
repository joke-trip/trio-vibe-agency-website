import { createFileRoute } from "@tanstack/react-router";
import { getShellContent } from "@/lib/shell.functions";
import { pageHead, breadcrumbJsonLd } from "@/components/seo/meta";

// Plain-language terms page: only what is true today. No invented legal
// entity, prices, guarantees, or jurisdiction clauses.
export const Route = createFileRoute("/$lang/terms")({
  loader: ({ params }) => getShellContent({ data: { lang: params.lang as "en" | "ar" } }),
  head: ({ params, loaderData }) => {
    const lang = params.lang as "en" | "ar";
    const head = pageHead({
      lang,
      siteUrl: loaderData?.siteUrl ?? "",
      path: `/${lang}/terms`,
      title: lang === "en" ? "Terms & Conditions — Trio Vibe" : "الشروط والأحكام — Trio Vibe",
      description:
        lang === "en"
          ? "The basic terms for using the Trio Vibe website and requesting a quote: scope, pricing, payment, revisions, delivery dates, intellectual property and cancellation."
          : "الشروط الأساسية لاستخدام موقع Trio Vibe وطلب عرض سعر: النطاق والتسعير والدفع والمراجعات ومواعيد التسليم والملكية الفكرية والإلغاء.",
    });
    return {
      ...head,
      scripts: [
        breadcrumbJsonLd(lang, loaderData?.siteUrl ?? "", [
          ["Trio Vibe", `/${lang}`],
          [lang === "ar" ? "الشروط" : "Terms", ""],
        ]),
      ],
    };
  },
  component: TermsRoute,
});

function TermsRoute() {
  const shell = Route.useLoaderData();
  const ar = shell.lang === "ar";
  const email = shell.contact.email;
  const blocks = ar
    ? [
        [
          "ما هذا الموقع",
          "يعرض هذا الموقع خدمات Trio Vibe وأعمالها ويتيح لك طلب عرض سعر. المحتوى المعروض تعريفي، ويُتفق على أي مشروع كتابةً بيننا وبينك قبل بدء العمل.",
        ],
        [
          "الأسعار وعروض الأسعار",
          "النطاقات المنشورة هي: الانطلاق (Launch) من 250 إلى 800 دولار للمشروع، والنمو (Growth) من 400 إلى 1,200 دولار شهري، والشريك (Partner) من 1,000 إلى 3,000 دولار شهري. هذه نطاقات إرشادية لا سعر نهائي؛ السعر والمدة النهائيان يتحددان حسب حجم العمل والسوق ويُثبتان في عرض مكتوب قبل بدء العمل. ميزانية الإعلانات المدفوعة منفصلة عن أتعاب الإدارة ما لم ينص العرض على غير ذلك. أي ترشيح من حاسبة الميزانية ترشيح مبدئي، ويصلك عرض السعر النهائي بعد مكالمة قصيرة نفهم فيها المشروع.",
        ],
        [
          "الأعمال والنتائج المعروضة",
          "الأرقام والحالات المعروضة نتائج موثقة من أعمال سابقة، وليست وعدًا بنتيجة مماثلة لأي مشروع جديد؛ فالنتائج تختلف حسب السوق والمنتج والميزانية.",
        ],
        [
          "المخرجات والكميات",
          "مخرجات كل باقة وعددها ومواعيد تسليمها تُثبّت كتابةً في عرضك قبل بدء العمل، مضبوطة على حجم عملك وسوقك. لا توجد أعداد جاهزة ملزمة خارج العرض المكتوب.",
        ],
        [
          "صور الأرشيف",
          "بعض صور الحالات المعروضة من أرشيف القطاع وليست تصميم العميل نفسه، وتُوسم بذلك صراحة أينما ظهرت.",
        ],
        [
          "الدفع والتعديلات والإلغاء",
          "الدفع والعربون وعدد التعديلات ومواعيد التسليم وشروط الإيقاف أو الإلغاء ومسؤوليات الاعتماد وحساب الإعلانات وإذن عرض الأعمال تُثبّت كلها في العرض المكتوب قبل بدء العمل، ولا تسري شروط خارجة عنه.",
        ],
        [
          "الملكية الفكرية",
          "محتوى الموقع وتصميمه وشعار Trio Vibe ملك للوكالة. أعمال العملاء المعروضة تظل ملكًا لأصحابها، وتُعرض هنا لغرض عرض الأعمال.",
        ],
        ["التواصل", `لأي استفسار عن هذه الشروط راسلنا على ${email} أو عبر صفحة التواصل.`],
      ]
    : [
        [
          "What this site is",
          "This website presents Trio Vibe's services and work and lets you request a quote. The content is informational; any project is agreed in writing between us before work begins.",
        ],
        [
          "Pricing and quotes",
          "The published ranges are: Launch $250–800 per project, Growth $400–1,200 per month, and Partner $1,000–3,000 per month. These are indicative ranges, not a final price; the final price and timeline depend on scope and market and are fixed in a written proposal before work starts. Paid ad spend is separate from management fees unless the proposal says otherwise. Any budget-calculator recommendation is an initial suggestion; your final quote follows a short call to understand the project.",
        ],
        [
          "Work and results shown",
          "The figures and cases shown are documented results from past work. They are not a promise of a similar result for any new project; outcomes vary by market, product, and budget.",
        ],
        [
          "Deliverables and quantities",
          "Each plan's deliverables, quantities and delivery dates are fixed in writing in your proposal before work starts, sized to your scope and market. No template counts bind either side outside the written proposal.",
        ],
        [
          "Archive images",
          "Some case images shown come from the sector archive rather than the client's own creative, and are labelled as such wherever they appear.",
        ],
        [
          "Payment, revisions and cancellation",
          "Payment, deposits, revision counts, delivery dates, pause/cancellation terms, approval responsibilities, the ad account, and portfolio-display permission are all fixed in the written proposal before work starts; nothing outside it applies.",
        ],
        [
          "Intellectual property",
          "The site's content, design, and the Trio Vibe logo belong to the agency. Client work shown remains its owners' property and is displayed here as portfolio.",
        ],
        [
          "Contact",
          `For any question about these terms, write to ${email} or use the contact page.`,
        ],
      ];
  return (
    <main className="container-site max-w-3xl pb-24 page-top">
      <p className="eyebrow">{ar ? "الشروط" : "Terms"}</p>
      <h1 className="page-title mt-4 font-display font-bold leading-tight">
        {ar ? "شروط واضحة بلا تعقيد" : "Clear terms, no fine-print games"}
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
