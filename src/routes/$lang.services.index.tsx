import { createFileRoute, Link } from "@tanstack/react-router";
import { SmartLink } from "@/components/ui/internal-link";
import { getHomeContent } from "@/lib/home.functions";
import { pageHead, breadcrumbJsonLd } from "@/components/seo/meta";
import { Cta } from "@/components/ui/cta";
import { ServiceIndex } from "@/components/sections/service-index";
import { contactHref } from "@/lib/contact-prefill";

// Services index: one four-door map — Marketing & Strategy, Branding &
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
    <main className="container-site pb-24 page-top">
      <p className="eyebrow">{ar ? "الخدمات" : "Services"}</p>
      <h1 className="mt-4 max-w-4xl font-display text-[clamp(2rem,5vw,3.4rem)] font-bold leading-tight">
        {ar ? "خدماتنا" : "Our services"}
      </h1>
      <p className="mt-6 max-w-2xl text-lg leading-8 text-muted-foreground">
        {ar
          ? "أربعة أبواب واضحة: التسويق والاستراتيجية، العلامة والتصميم، المحتوى والتسويق الرقمي، والمواقع والتطبيقات — بفريق واحد مسؤول عن النتيجة، لعلامات في مصر والسعودية والإمارات. اختار حسب المشكلة اللي قدامك، مش حسب اسم الخدمة."
          : "Four clear doors: Marketing & Strategy, Branding & Design, Content & Digital Marketing, and Websites & Apps — with one team accountable for the result, for brands in Egypt, Saudi Arabia and the UAE. Choose by the problem you face, not by the service name."}
      </p>
      <div className="mt-7 flex flex-wrap gap-3">
        <Cta href={contactHref(lang, { intent: "diagnostic" })}>{ar ? "احجز تشخيص تسويقي" : "Book a marketing diagnostic"}</Cta>
        <Cta href="#services-strategy" secondary>{ar ? "الكتالوج كامل (42)" : "Full catalogue (42)"}</Cta>
      </div>
      <section aria-label={ar ? "اختار حسب المشكلة" : "Choose by problem"} className="mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-3 md:grid md:snap-none md:overflow-visible md:pb-0 lg:grid-cols-4">
        {[
          { href: `/${lang}/services/strategy`, title: ar ? "أصرف ولا أعرف أين أبدأ" : "I spend and do not know where to start", text: ar ? "باب التسويق والاستراتيجية: جمهور وتموضع وعرض وخطة قنوات تُحسم قبل الإنتاج أو الإنفاق." : "Marketing & Strategy door: audience, positioning, offer and channel plan decided before production or spend." },
          { href: `/${lang}/services/brand`, title: ar ? "شكلي لا يشبه سعري" : "My look does not match my price", text: ar ? "باب العلامة والتصميم: شعار ونظام بصري وقواعد يستطيع فريقك اتباعها." : "Branding & Design door: logo, visual system and rules your team can follow." },
          { href: `/${lang}/services/content`, title: ar ? "أنشر ولا يحدث شيء" : "I post and nothing happens", text: ar ? "باب المحتوى والتسويق الرقمي: خطة وتصميم وفيديو وحملات مدفوعة تُقاس بالمحادثات والطلبات." : "Content & Digital Marketing door: plan, design, video and paid campaigns measured by conversations and orders." },
          { href: `/${lang}/services/websites-apps`, title: ar ? "أحتاج موقعًا أو تطبيقًا يبيع" : "I need a website or app that sells", text: ar ? "باب المواقع والتطبيقات: موقع شركة أو متجر أو تطبيق، بنطاق مكتوب قبل البناء." : "Websites & Apps door: a company site, store or app, with a written scope before build." },
        ].map((item) => <SmartLink key={item.href} href={item.href} className="min-w-[82%] snap-start rounded-2xl border border-border bg-card p-4 transition-[border-color,transform] duration-300 hover:-translate-y-1 hover:border-primary motion-reduce:transition-none motion-reduce:hover:translate-y-0 sm:p-6 md:min-w-0"><h2 className="font-display text-xl font-bold">{item.title}</h2><p className="mt-3 leading-7 text-muted-foreground">{item.text}</p></SmartLink>)}
      </section>
      <div className="mt-8 md:mt-12"><ServiceIndex capabilities={content.capabilities} services={content.services} lang={lang} /></div>
      <section aria-label={ar ? "من أين نبدأ؟" : "Where do we start?"} className="mt-16">
        <h2 className="font-display text-[clamp(1.6rem,3.4vw,2.6rem)] font-bold">{ar ? "من أين نبدأ؟" : "Where do we start?"}</h2>
        <p className="mt-3 max-w-2xl leading-8 text-muted-foreground">{ar ? "اختار موقفك، وهنرتب الخدمات اللي تخدمه بترتيب التنفيذ." : "Pick your situation and we sequence the services that serve it."}</p>
        <div className="mt-7 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[
            { title: ar ? "بدء نشاط جديد" : "Starting a new business", links: [["market-research", ar ? "أبحاث السوق" : "Market research"], ["naming-verbal-identity", ar ? "التسمية" : "Naming"], ["brand-identity", ar ? "الهوية البصرية" : "Visual identity"], ["website-design-development", ar ? "الموقع" : "Website"]] },
            { title: ar ? "نمو نشاط قائم" : "Growing an existing business", links: [["marketing-audits", ar ? "مراجعة شاملة" : "Full audit"], ["content-creation", ar ? "المحتوى" : "Content"], ["media-buying", ar ? "شراء الإعلانات" : "Media buying"], ["analytics-conversion", ar ? "التحليلات" : "Analytics"]] },
            { title: ar ? "دخول سوق جديد" : "Entering a new market", links: [["launch-market-entry", ar ? "استراتيجية الدخول" : "Entry strategy"], ["customer-research", ar ? "أبحاث العملاء" : "Customer research"], ["local-seo", ar ? "SEO المحلي" : "Local SEO"], ["social-media-ads", ar ? "إعلانات السوشيال ميديا" : "Social ads"]] },
            { title: ar ? "البيع للشركات B2B" : "Selling to businesses (B2B)", links: [["branding-strategy", ar ? "التموضع" : "Positioning"], ["company-profiles-presentations", ar ? "بروفايل الشركة" : "Company profile"], ["seo", "SEO"], ["customer-communications", ar ? "تواصل العملاء" : "Customer communications"]] },
            { title: ar ? "تجديد العلامة" : "Renewing the brand", links: [["marketing-audits", ar ? "مراجعة العلامة" : "Brand audit"], ["brand-identity", ar ? "الهوية البصرية" : "Visual identity"], ["packaging-design", ar ? "العبوات" : "Packaging"], ["interior-space-design", ar ? "حضور العلامة في المكان" : "Brand space"]] },
            { title: ar ? "مشروع محدد أم فريق مستمر؟" : "One project or an ongoing team?", links: [["outsourced-marketing-team", ar ? "فريق تسويق خارجي" : "Outsourced team"], ["social-media-management", ar ? "إدارة السوشيال" : "Social management"], ["website-maintenance-hosting", ar ? "صيانة واستضافة" : "Maintenance & hosting"]] },
          ].map((s) => (
            <article key={s.title} className="rounded-2xl border border-border bg-card p-6">
              <h3 className="font-display text-xl font-bold">{s.title}</h3>
              <ul className="mt-4 space-y-1">{s.links.map(([slug, label]) => <li key={slug}><Link to="/$lang/services/$slug" params={{ lang, slug: slug as string }} className="inline-flex min-h-11 items-center text-primary hover:underline">{label}</Link></li>)}</ul>
            </article>
          ))}
        </div>
      </section>
      <section aria-label={ar ? "أسئلة شائعة" : "FAQ"} className="mt-16">
        <h2 className="font-display text-[clamp(1.6rem,3.4vw,2.6rem)] font-bold">{ar ? "أسئلة قبل ما تبدأ" : "Questions before you start"}</h2>
        <div className="mt-6">
          {[
            [ar ? "هل أقدر أطلب خدمة واحدة بس؟" : "Can I order a single service?", ar ? "أيوه. كل خدمة لها نطاق مكتوب مستقل، ونربطها بباقي المنظومة لو احتجت بعدين." : "Yes. Every service has its own written scope, and we connect it to the wider system later if needed."],
            [ar ? "هل البحث لازم دائمًا؟" : "Is research always required?", ar ? "لا. نبدأ بالبحث لما القرار كبير أو السوق جديد؛ والخدمات الواضحة تبدأ بنطاق مباشر." : "No. Research leads when the decision is large or the market is new; clear services start with a direct scope."],
            [ar ? "كيف يُتفق على النطاق؟" : "How is scope agreed?", ar ? "مكالمة قصيرة، ثم نطاق وسعر ومواعيد مكتوبة قبل التنفيذ." : "A short call, then scope, price and dates in writing before execution."],
            [ar ? "بتشتغلوا في مصر والخليج؟" : "Do you work in Egypt and the Gulf?", ar ? "أيوه، مصر والسعودية والإمارات، مع تكييف اللغة والعروض والدليل لكل سوق." : "Yes — Egypt, Saudi Arabia and the UAE, adapting language, offers and proof per market."],
          ].map(([q, a]) => <details key={q} className="border-b border-border py-5"><summary className="flex min-h-11 cursor-pointer items-center font-semibold">{q}</summary><p className="mt-3 max-w-3xl leading-7 text-muted-foreground">{a}</p></details>)}
        </div>
      </section>
      <div className="mt-16 rounded-2xl border border-primary/30 p-8 md:flex md:items-center md:justify-between">
        <div>
          <h2 className="font-display text-[clamp(1.4rem,2.8vw,2.1rem)] font-bold">
            {ar ? "غير متأكد من أين تبدأ؟" : "Not sure where to start?"}
          </h2>
          <p className="mt-2 max-w-xl leading-7 text-muted-foreground">{ar ? "احجز تشخيص تسويقي: نراجع الهوية والمحتوى والإعلانات ونسمي أول إصلاح قبل أي باقة." : "Book a marketing diagnostic: we review identity, content and ads and name the first fix before any package."}</p>
        </div>
        <div className="mt-6 shrink-0 md:mt-0">
          <Cta href={contactHref(lang, { intent: "diagnostic" })}>{ar ? "احجز تشخيص تسويقي" : "Book a marketing diagnostic"}</Cta>
        </div>
      </div>
    </main>
  );
}
