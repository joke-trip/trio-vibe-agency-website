import { createFileRoute } from "@tanstack/react-router";
import { getHomeContent } from "@/lib/home.functions";
import { pageHead, breadcrumbJsonLd } from "@/components/seo/meta";
import { Cta } from "@/components/ui/cta";
import { ServiceIndex } from "@/components/sections/service-index";
import { BrandBook } from "@/components/sections/brand-book";
import { BrandCharacter } from "@/components/ui/brand-character";
import { contactHref } from "@/lib/contact-prefill";

// Services index: one four-door map — Marketing & Strategy, Brand &
// Design, Content & Digital Marketing, Websites & Apps — each with its
// real capabilities or, for websites/apps, a clear contact door.
export const Route = createFileRoute("/$lang/services/")({
  loader: ({ params }) => getHomeContent({ data: { lang: params.lang as "en" | "ar" } }),
  head: ({ params, loaderData }) => {
    const lang = params.lang as "en" | "ar";
    const head = pageHead({
      lang,
      siteUrl: loaderData?.siteUrl ?? "",
      path: `/${lang}/services`,
      title: lang === "en" ? "Marketing, Branding, Content & Website Services in Egypt, Saudi Arabia & the UAE — Trio Vibe" : "خدمات التسويق والعلامة والمحتوى والمواقع في مصر والسعودية والإمارات — Trio Vibe",
      description: lang === "en"
        ? "Marketing and strategy, brand identity and design, content and digital marketing, and websites and apps in Egypt, Saudi Arabia and the UAE. Published ranges from $250 per project."
        : "التسويق والاستراتيجية، والعلامة والتصميم، والمحتوى والتسويق الرقمي، والمواقع والتطبيقات في مصر والسعودية والإمارات. نطاقات منشورة تبدأ من 250 دولارًا للمشروع.",
      ...(loaderData?.ogUrl ? { image: loaderData.ogUrl } : {}),
    });
    return { ...head, scripts: [breadcrumbJsonLd(lang, loaderData?.siteUrl ?? "", [["Trio Vibe", `/${lang}`], [lang === "ar" ? "الخدمات" : "Services", ""]])] };
  },
  component: ServicesRoute,
});

function ServicesRoute() {
  const content = Route.useLoaderData();
  const { lang } = content;
  const ar = lang === "ar";
  return (
    <main className="container-site pb-24 pt-32 md:pt-40">
      <p className="eyebrow">{ar ? "الخدمات" : "Services"}</p>
      <h1 className="mt-4 max-w-4xl font-display text-[clamp(2rem,5vw,3.4rem)] font-bold leading-tight">
        {ar ? "خدماتنا" : "Our services"}
      </h1>
      <div className="relative">
        <BrandCharacter src="/brand/chess-queen.svg" tag={ar ? "كل حركة محسوبة" : "Every move counted"} className="pointer-events-none absolute -top-36 end-0 hidden w-48 lg:block" />
        <BrandCharacter src="/brand/detective-casefile.svg" className="pointer-events-none absolute -top-28 end-56 hidden w-40 opacity-90 xl:block" />
      </div>
      <p className="mt-6 max-w-2xl text-lg leading-8 text-muted-foreground">
        {ar
          ? "أربعة أبواب واضحة: التسويق والاستراتيجية، العلامة والتصميم، المحتوى والتسويق الرقمي، والمواقع والتطبيقات — بفريق واحد مسؤول عن النتيجة، لعلامات في مصر والسعودية والإمارات. اختر حسب المشكلة التي تواجهها، لا حسب اسم الخدمة."
          : "Four clear doors: Marketing & Strategy, Brand & Design, Content & Digital Marketing, and Websites & Apps — with one team accountable for the result, for brands in Egypt, Saudi Arabia and the UAE. Choose by the problem you face, not by the service name."}
      </p>
      <section aria-label={ar ? "اختر حسب المشكلة" : "Choose by problem"} className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {[
          { href: `/${lang}/services/marketing-strategy`, title: ar ? "أصرف ولا أعرف أين أبدأ" : "I spend and do not know where to start", text: ar ? "باب التسويق والاستراتيجية: جمهور وتموضع وعرض وخطة قنوات تُحسم قبل الإنتاج أو الإنفاق." : "Marketing & Strategy door: audience, positioning, offer and channel plan decided before production or spend." },
          { href: `/${lang}/services/brand`, title: ar ? "شكلي لا يشبه سعري" : "My look does not match my price", text: ar ? "باب العلامة والتصميم: شعار ونظام بصري وقواعد يستطيع فريقك اتباعها." : "Brand & Design door: logo, visual system and rules your team can follow." },
          { href: `/${lang}/services/content`, title: ar ? "أنشر ولا يحدث شيء" : "I post and nothing happens", text: ar ? "باب المحتوى والتسويق الرقمي: خطة وتصميم وفيديو وحملات مدفوعة تُقاس بالمحادثات والطلبات." : "Content & Digital Marketing door: plan, design, video and paid campaigns measured by conversations and orders." },
          { href: contactHref(lang, { service: "full", summary: ar ? "أبدأ بخدمة: المواقع والتطبيقات" : "Starting with: Websites & Apps" }), title: ar ? "أحتاج موقعًا أو تطبيقًا يبيع" : "I need a website or app that sells", text: ar ? "باب المواقع والتطبيقات: موقع شركة أو متجر أو تطبيق، بنطاق مكتوب قبل البناء." : "Websites & Apps door: a company site, store or app, with a written scope before build." },
        ].map((item) => <a key={item.href} href={item.href} className="rounded-2xl border border-border bg-card p-6 transition-colors hover:border-primary"><h2 className="font-display text-xl font-bold">{item.title}</h2><p className="mt-3 leading-7 text-muted-foreground">{item.text}</p></a>)}
      </section>
      <div className="mt-12"><ServiceIndex capabilities={content.capabilities} services={content.services} lang={lang} /><BrandBook lang={lang} /></div>
      <div className="mt-16 rounded-2xl border border-primary/30 p-8 md:flex md:items-center md:justify-between">
        <div>
          <h2 className="font-display text-[clamp(1.4rem,2.8vw,2.1rem)] font-bold">
            {ar ? "غير متأكد من أين تبدأ؟" : "Not sure where to start?"}
          </h2>
          <p className="mt-2 max-w-xl leading-7 text-muted-foreground">{ar ? "احجز تشخيصًا تسويقيًا: نراجع الهوية والمحتوى والإعلانات ونسمي أول إصلاح قبل أي باقة." : "Book a marketing diagnostic: we review identity, content and ads and name the first fix before any package."}</p>
        </div>
        <div className="mt-6 shrink-0 md:mt-0">
          <Cta href={contactHref(lang, { intent: "diagnostic" })}>{ar ? "احجز تشخيصًا تسويقيًا" : "Book a marketing diagnostic"}</Cta>
        </div>
      </div>
    </main>
  );
}
