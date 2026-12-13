import { createFileRoute } from "@tanstack/react-router";
import { getShellContent } from "@/lib/shell.functions";
import { pageHead } from "@/components/seo/meta";

// Plain-language privacy page: only what the site actually does today.
// No invented legal entity, address, or retention promises.
export const Route = createFileRoute("/$lang/privacy")({
  loader: ({ params }) => getShellContent({ data: { lang: params.lang as "en" | "ar" } }),
  head: ({ params, loaderData }) => {
    const lang = params.lang as "en" | "ar";
    return pageHead({
      lang,
      siteUrl: loaderData?.siteUrl ?? "",
      path: `/${lang}/privacy`,
      title: lang === "en" ? "Privacy — Trio Vibe" : "الخصوصية — Trio Vibe",
      description: lang === "en" ? "How Trio Vibe handles the details you send through this website." : "كيف تتعامل Trio Vibe مع البيانات التي ترسلها عبر هذا الموقع.",
    });
  },
  component: PrivacyRoute,
});

function PrivacyRoute() {
  const shell = Route.useLoaderData();
  const ar = shell.lang === "ar";
  const email = shell.contact.email;
  const blocks = ar
    ? [
        ["ما الذي نجمعه", "عند إرسال طلب مشروع من صفحة التواصل، نستلم اسمك واسم علامتك وبريدك الإلكتروني ورقم هاتفك أو واتساب والسوق والخدمات المطلوبة ونطاق الميزانية وتفاصيل المشروع التي كتبتها."],
        ["لماذا نستخدمه", "نستخدم هذه البيانات للرد على طلبك وإعداد عرض سعر ومتابعة التواصل معك بشأن مشروعك. لا نبيع بياناتك ولا نشاركها مع أطراف تسويقية."],
        ["واتساب والبريد الإلكتروني", "بعد إرسال النموذج يظهر لك ملخص رسالتك مع خيار إرساله عبر واتساب أو البريد الإلكتروني. يتم هذا الإرسال من حسابك أنت، ويخضع لسياسات واتساب ومزوّد بريدك."],
        ["القياس والتحليلات", "قد يستخدم الموقع أدوات قياس زيارات لفهم الصفحات الأكثر زيارة وتحسين الموقع. هذه البيانات إحصائية ولا نستخدمها للتعرف عليك شخصيًا."],
        ["حقوقك", `يمكنك في أي وقت طلب معرفة البيانات التي نحتفظ بها عنك أو تعديلها أو حذفها، بمراسلتنا على ${email}.`],
      ]
    : [
        ["What we collect", "When you send a project request from the contact page, we receive your name, brand name, email, phone/WhatsApp number, market, requested services, budget range, and the project details you wrote."],
        ["Why we use it", "We use this information to reply to your request, prepare a quote, and follow up about your project. We do not sell your data or share it with marketing third parties."],
        ["WhatsApp and email", "After submitting the form, you see a summary of your message with the option to send it on WhatsApp or by email. That send happens from your own account and is subject to WhatsApp's and your email provider's policies."],
        ["Measurement and analytics", "The site may use visit-measurement tools to understand which pages are visited most and improve the site. That data is statistical and is not used to identify you personally."],
        ["Your rights", `You can ask at any time what data we hold about you, or ask us to correct or delete it, by writing to ${email}.`],
      ];
  return (
    <main className="container-site max-w-3xl pb-24 pt-32 md:pt-40">
      <p className="eyebrow">{ar ? "الخصوصية" : "Privacy"}</p>
      <h1 className="mt-4 font-display text-[clamp(2rem,5vw,3.2rem)] font-bold leading-tight">
        {ar ? "بياناتك، ببساطة" : "Your data, in plain language"}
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
