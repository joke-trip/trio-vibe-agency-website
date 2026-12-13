import { createFileRoute } from "@tanstack/react-router";
import { getShellContent } from "@/lib/shell.functions";
import { pageHead } from "@/components/seo/meta";

// Plain-language terms page: only what is true today. No invented legal
// entity, prices, guarantees, or jurisdiction clauses.
export const Route = createFileRoute("/$lang/terms")({
  loader: ({ params }) => getShellContent({ data: { lang: params.lang as "en" | "ar" } }),
  head: ({ params, loaderData }) => {
    const lang = params.lang as "en" | "ar";
    return pageHead({
      lang,
      siteUrl: loaderData?.siteUrl ?? "",
      path: `/${lang}/terms`,
      title: lang === "en" ? "Terms — Trio Vibe" : "الشروط — Trio Vibe",
      description: lang === "en" ? "The basic terms for using the Trio Vibe website and requesting a quote." : "الشروط الأساسية لاستخدام موقع Trio Vibe وطلب عرض سعر.",
    });
  },
  component: TermsRoute,
});

function TermsRoute() {
  const shell = Route.useLoaderData();
  const ar = shell.lang === "ar";
  const email = shell.contact.email;
  const blocks = ar
    ? [
        ["الموقع ده إيه", "الموقع ده بيعرض خدمات Trio Vibe وأعمالها وبيتيح لك طلب عرض سعر. المحتوى المعروض تعريفي، والاتفاق النهائي على أي مشروع بيتم كتابةً بيننا وبينك قبل بدء الشغل."],
        ["الأسعار وعروض الأسعار", "الباقات المعروضة من غير أسعار ثابتة، لأن السعر بيتحدد حسب حجم الشغل والسوق والمدة. أي ترشيح من حاسبة الميزانية ترشيح مبدئي، وعرض السعر النهائي بيوصلك بعد مكالمة قصيرة نفهم فيها المشروع."],
        ["الأعمال والنتائج المعروضة", "الأرقام والحالات المعروضة نتائج موثقة من شغل سابق، وهي مش وعد بنتيجة مماثلة لأي مشروع جديد؛ النتائج بتختلف حسب السوق والمنتج والميزانية."],
        ["الملكية الفكرية", "محتوى الموقع وتصميمه وشعار Trio Vibe ملك للوكالة. أعمال العملاء المعروضة تظل ملكًا لأصحابها، ومعروضة هنا بغرض عرض الأعمال."],
        ["التواصل", `لأي استفسار عن الشروط دي راسلنا على ${email} أو عبر صفحة التواصل.`],
      ]
    : [
        ["What this site is", "This website presents Trio Vibe's services and work and lets you request a quote. The content is informational; any project is agreed in writing between us before work begins."],
        ["Pricing and quotes", "Plans are shown without fixed prices because price depends on scope, market, and timeline. Any budget-calculator recommendation is an initial suggestion; your final quote follows a short call to understand the project."],
        ["Work and results shown", "The figures and cases shown are documented results from past work. They are not a promise of a similar result for any new project; outcomes vary by market, product, and budget."],
        ["Intellectual property", "The site's content, design, and the Trio Vibe logo belong to the agency. Client work shown remains its owners' property and is displayed here as portfolio."],
        ["Contact", `For any question about these terms, write to ${email} or use the contact page.`],
      ];
  return (
    <main className="container-site max-w-3xl pb-24 pt-32 md:pt-40">
      <p className="eyebrow">{ar ? "الشروط" : "Terms"}</p>
      <h1 className="mt-4 font-display text-[clamp(2rem,5vw,3.2rem)] font-bold leading-tight">
        {ar ? "شروط واضحة، من غير تعقيد" : "Clear terms, no fine-print games"}
      </h1>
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
