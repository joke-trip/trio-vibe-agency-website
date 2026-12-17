import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { getHomeContent } from "@/lib/home.functions";
import { pageHead, breadcrumbJsonLd } from "@/components/seo/meta";
import { Cta } from "@/components/ui/cta";
import { Reveal } from "@/components/ui/reveal";
import { ServiceIndex } from "@/components/sections/service-index";
import { contactHref } from "@/lib/contact-prefill";

// Services index: compact hero (title, one line, one primary CTA, one
// work link), then the four numbered service groups in ServiceIndex
// with the quiet situation form below the list, FAQ, final CTA.
// Black ground, orange only as the signal; the hero Reveal is the
// page's single light entrance animation.
// Services index: one four-door map — Marketing & Strategy, Branding &
// Design, Content & Digital Marketing, Websites & Apps — each with its
// real capabilities or, for websites/apps, a clear contact door.
export const Route = createFileRoute("/$lang/services/")({
  loader: ({ params }) =>
    getHomeContent({ data: { lang: params.lang as "en" | "ar", scope: "services" } }),
  head: ({ params, loaderData }) => {
    const lang = params.lang as "en" | "ar";
    const head = pageHead({
      lang,
      siteUrl: loaderData?.siteUrl ?? "",
      path: `/${lang}/services`,
      title:
        lang === "en"
          ? "Marketing, Branding, Content & Website Services in Egypt, Saudi Arabia & the UAE — Trio Vibe"
          : "خدمات التسويق والعلامة والمحتوى والمواقع في مصر والسعودية والإمارات — Trio Vibe",
      description:
        lang === "en"
          ? "Marketing and strategy, brand identity and design, content and digital marketing, and websites and apps in Egypt, Saudi Arabia and the UAE. Published ranges from $250 per project."
          : "التسويق والاستراتيجية، والعلامة والتصميم، والمحتوى والتسويق الرقمي، والمواقع والتطبيقات في مصر والسعودية والإمارات. نطاقات منشورة تبدأ من 250 دولارًا للمشروع.",
    });
    return {
      ...head,
      scripts: [
        breadcrumbJsonLd(lang, loaderData?.siteUrl ?? "", [
          ["Trio Vibe", `/${lang}`],
          [lang === "ar" ? "الخدمات" : "Services", ""],
        ]),
      ],
    };
  },
  component: ServicesRoute,
});

function ServicesRoute() {
  const content = Route.useLoaderData();
  const { lang } = content;
  const ar = lang === "ar";
  return (
    <main className="container-site pb-20 page-top">
      <Reveal>
        <p className="eyebrow">
          <span dir="ltr" className="tabular-nums">
            01 — 04
          </span>
          {" · "}
          {ar ? "أربع مجموعات · 42 خدمة" : "Four groups · 42 services"}
        </p>
        <h1 className="page-title mt-3 max-w-4xl text-balance font-display font-bold leading-tight">
          {ar ? "خدماتنا" : "Our services"}
        </h1>
        <p className="mt-4 max-w-2xl text-lg leading-8 text-foreground/80">
          {ar
            ? "تسويق واستراتيجية، علامة وتصميم، محتوى وتسويق رقمي، ومواقع وتطبيقات — فريق واحد مسؤول عن النتيجة في مصر والسعودية والإمارات."
            : "Marketing & strategy, branding & design, content & digital marketing, and websites & apps — one team accountable for the result in Egypt, Saudi Arabia and the UAE."}
        </p>
        <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
          <Cta href={contactHref(lang, { intent: "diagnostic" })}>
            {ar ? "احجز تشخيص تسويقي" : "Book a marketing diagnostic"}
          </Cta>
          <Link
            to="/$lang/work"
            params={{ lang }}
            className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-primary underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            {ar ? "شوف الشغل" : "See the work"}
            <ArrowUpRight aria-hidden className="size-4 rtl:-scale-x-100" />
          </Link>
        </div>
      </Reveal>
      <ServiceIndex lang={lang} />
      <section aria-label={ar ? "أسئلة شائعة" : "FAQ"} className="mt-16">
        <h2 className="font-display text-[clamp(1.6rem,3.4vw,2.6rem)] font-bold">
          {ar ? "أسئلة قبل ما تبدأ" : "Questions before you start"}
        </h2>
        <div className="mt-4">
          {[
            [
              ar ? "هل أقدر أطلب خدمة واحدة بس؟" : "Can I order a single service?",
              ar
                ? "أيوه. كل خدمة لها نطاق مكتوب مستقل، ونربطها بباقي المنظومة لو احتجت بعدين."
                : "Yes. Every service has its own written scope, and we connect it to the wider system later if needed.",
            ],
            [
              ar ? "هل البحث لازم دائمًا؟" : "Is research always required?",
              ar
                ? "لا. نبدأ بالبحث لما القرار كبير أو السوق جديد؛ والخدمات الواضحة تبدأ بنطاق مباشر."
                : "No. Research leads when the decision is large or the market is new; clear services start with a direct scope.",
            ],
            [
              ar ? "كيف يُتفق على النطاق؟" : "How is scope agreed?",
              ar
                ? "مكالمة قصيرة، ثم نطاق وسعر ومواعيد مكتوبة قبل التنفيذ."
                : "A short call, then scope, price and dates in writing before execution.",
            ],
            [
              ar ? "بتشتغلوا في مصر والخليج؟" : "Do you work in Egypt and the Gulf?",
              ar
                ? "أيوه، مصر والسعودية والإمارات، مع تكييف اللغة والعروض والدليل لكل سوق."
                : "Yes — Egypt, Saudi Arabia and the UAE, adapting language, offers and proof per market.",
            ],
          ].map(([q, a]) => (
            <details key={q} className="border-b border-primary/15 py-4">
              <summary className="flex min-h-11 cursor-pointer items-center font-semibold hover:text-primary">
                {q}
              </summary>
              <p className="mt-2 max-w-3xl leading-7 text-foreground/80">{a}</p>
            </details>
          ))}
        </div>
      </section>
      <section
        aria-label={ar ? "غير متأكد من أين تبدأ؟" : "Not sure where to start?"}
        className="mt-16 border-t border-primary/25 pt-10 md:flex md:items-center md:justify-between md:gap-8"
      >
        <div>
          <h2 className="font-display text-[clamp(1.4rem,2.8vw,2.1rem)] font-bold">
            {ar ? "غير متأكد من أين تبدأ؟" : "Not sure where to start?"}
          </h2>
          <p className="mt-2 max-w-xl leading-7 text-foreground/80">
            {ar
              ? "احجز تشخيص تسويقي: نراجع الهوية والمحتوى والإعلانات ونسمي أول إصلاح قبل أي باقة."
              : "Book a marketing diagnostic: we review identity, content and ads and name the first fix before any package."}
          </p>
        </div>
        <div className="mt-6 shrink-0 md:mt-0">
          <Cta href={contactHref(lang, { intent: "diagnostic" })}>
            {ar ? "احجز تشخيص تسويقي" : "Book a marketing diagnostic"}
          </Cta>
        </div>
      </section>
    </main>
  );
}
