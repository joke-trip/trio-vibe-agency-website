import { createFileRoute } from "@tanstack/react-router";
import { getHomeContent } from "@/lib/home.functions";
import { pageHead, breadcrumbJsonLd } from "@/components/seo/meta";
import { Cta } from "@/components/ui/cta";
import { ServiceIndex } from "@/components/sections/service-index";
import { BrandBook } from "@/components/sections/brand-book";
import { BrandCharacter } from "@/components/ui/brand-character";
import { contactHref } from "@/lib/contact-prefill";

// Services index: the three disciplines (identity / content / growth), each
// with its real capabilities, linking to its own service page. Replaces the
// old /services 404.
export const Route = createFileRoute("/$lang/services/")({
  loader: ({ params }) => getHomeContent({ data: { lang: params.lang as "en" | "ar" } }),
  head: ({ params, loaderData }) => {
    const lang = params.lang as "en" | "ar";
    const head = pageHead({
      lang,
      siteUrl: loaderData?.siteUrl ?? "",
      path: `/${lang}/services`,
      title: lang === "en" ? "Branding, Content & Media Buying Services in Egypt, Saudi Arabia & the UAE — Trio Vibe" : "خدمات الهوية والمحتوى وشراء الإعلانات في مصر والسعودية والإمارات — Trio Vibe",
      description: lang === "en"
        ? "Brand identity, social media design and management, video, paid advertising and media buying in Egypt, Saudi Arabia and the UAE. Published ranges from $250 per project."
        : "الهوية البصرية وتصميم وإدارة السوشيال ميديا والفيديو والإعلانات المدفوعة وشراء الإعلانات في مصر والسعودية والإمارات. نطاقات منشورة تبدأ من 250 دولارًا للمشروع.",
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
        <BrandCharacter src="/brand/detective-thinking.svg" className="pointer-events-none absolute -top-28 end-56 hidden w-40 opacity-90 xl:block" />
      </div>
      <p className="mt-6 max-w-2xl text-lg leading-8 text-muted-foreground">
        {ar
          ? "هوية ومحتوى وأداء، بفريق واحد مسؤول عن النتيجة، لعلامات في مصر والسعودية والإمارات. اختر حسب المشكلة التي تواجهها، لا حسب اسم الخدمة."
          : "Identity, content and performance, with one team accountable for the result, for brands in Egypt, Saudi Arabia and the UAE. Choose by the problem you face, not by the service name."}
      </p>
      <section aria-label={ar ? "اختر حسب المشكلة" : "Choose by problem"} className="mt-10 grid gap-4 md:grid-cols-3">
        {[
          { href: `/${lang}/services/brand`, title: ar ? "شكلي لا يشبه سعري" : "My look does not match my price", text: ar ? "ابدأ بالهوية: شعار ونظام بصري وقواعد يستطيع فريقك اتباعها." : "Start with identity: logo, visual system and rules your team can follow." },
          { href: `/${lang}/services/content`, title: ar ? "أنشر ولا يحدث شيء" : "I post and nothing happens", text: ar ? "ابدأ بالمحتوى: خطة وركائز وتصميم وفيديو بإيقاع ثابت يُقاس بالمحادثات." : "Start with content: plan, pillars, design and video on a steady rhythm, measured by conversations." },
          { href: `/${lang}/services/performance`, title: ar ? "أصرف ولا أعرف العائد" : "I spend and cannot read the return", text: ar ? "ابدأ بالأداء: حملات وشراء إعلانات بتكلفة نتيجة واضحة وقواعد إيقاف وتوسع." : "Start with performance: campaigns and media buying with a clear cost per result and kill/scale rules." },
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
