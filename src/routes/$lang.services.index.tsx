import { createFileRoute } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import { getHomeContent } from "@/lib/home.functions";
import { pageHead, breadcrumbJsonLd } from "@/components/seo/meta";
import { Cta } from "@/components/ui/cta";
import { AnimatedHeading } from "@/components/ui/motion-extras";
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
    <main className="container-site pb-12 page-top">
      <div>
        <p className="eyebrow">
          <bdi dir="ltr" className="tabular-nums">
            01 — 04
          </bdi>
          {" · "}
          {ar ? "أربع مجموعات · 42 خدمة" : "Four groups · 42 services"}
        </p>
        <h1 className="type-display mt-3 max-w-4xl">{ar ? "خدماتنا" : "Our services"}</h1>
        <p className="type-lead mt-4 max-w-2xl text-foreground/80">
          {ar
            ? "تسويق واستراتيجية، علامة وتصميم، محتوى وتسويق رقمي، ومواقع وتطبيقات — فريق واحد مسؤول عن النتيجة في مصر والسعودية والإمارات."
            : "Marketing & strategy, branding & design, content & digital marketing, and websites & apps — one team accountable for the result in Egypt, Saudi Arabia and the UAE."}
        </p>
        <div className="mt-6 flex flex-wrap gap-2.5 sm:items-center">
          <Cta href={contactHref(lang, { intent: "diagnostic" })} className="min-w-0 flex-1 px-4 sm:flex-none sm:px-7">
            {ar ? "احجز تشخيص تسويقي" : "Book a marketing diagnostic"}
          </Cta>
          <Cta href={`/${lang}/work`} secondary className="min-w-0 flex-1 px-4 sm:flex-none sm:px-7">
            {ar ? "شوف الشغل" : "See the work"}
          </Cta>
        </div>
      </div>
      <ServiceIndex lang={lang} />
      <section aria-label={ar ? "أسئلة شائعة" : "FAQ"} className="mt-10">
        <AnimatedHeading
          text={ar ? "أسئلة قبل ما تبدأ" : "Questions before you start"}
          className="type-title"
        />
        <div className="mt-4 grid gap-3">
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
            <details key={q} className="group card-surface-soft px-4 py-2 sm:px-5">
              <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 font-semibold hover:text-primary [&::-webkit-details-marker]:hidden">
                <span>{q}</span>
                <span className="grid size-8 shrink-0 place-items-center rounded-full border border-primary/30 text-primary transition-transform group-open:rotate-45">
                  <Plus aria-hidden className="size-4" />
                </span>
              </summary>
              <p className="max-w-3xl pb-3 leading-7 text-foreground/80">{a}</p>
            </details>
          ))}
        </div>
      </section>
      <section
        aria-label={ar ? "غير متأكد من أين تبدأ؟" : "Not sure where to start?"}
        className="mt-16 border-t border-primary/25 pt-10 md:flex md:items-center md:justify-between md:gap-8"
      >
        <div>
          <AnimatedHeading
            text={ar ? "غير متأكد من أين تبدأ؟" : "Not sure where to start?"}
            className="type-title"
          />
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
