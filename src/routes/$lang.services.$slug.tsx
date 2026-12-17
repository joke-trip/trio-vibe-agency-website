import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { getServiceContent } from "@/lib/pages.functions";
import { localized } from "@/lib/content.types";
import { marketTitle, pageHead, jsonLd, pickOgImage } from "@/components/seo/meta";
import { priceRangeFor, serviceIncludes } from "@/lib/fallback-content";
import { Cta } from "@/components/ui/cta";
import { Reveal } from "@/components/ui/reveal";
import { slugFor } from "@/lib/url";
import { LOGO_DATA_URI } from "@/lib/logo-data";
import { contactHref } from "@/lib/contact-prefill";
import { fitMetaDescription } from "@/lib/seo-text";
import { trackEvent } from "@/lib/analytics";
import { ogServiceBySlug } from "@/lib/og-services";
import { detectiveRoleById, type DetectiveRoleId } from "@/lib/detective-system";
import { DetectiveRoleCard } from "@/components/ui/detective-role";
import { brandSrcSet } from "@/components/ui/brand-image-dims";

export const Route = createFileRoute("/$lang/services/$slug")({
  loader: async ({ params }) => {
    const data = await getServiceContent({
      data: { lang: params.lang as "en" | "ar", slug: params.slug },
    });
    if (!data) throw notFound();
    return data;
  },
  head: ({ params, loaderData }) => {
    const lang = params.lang as "en" | "ar";
    const service = loaderData?.service;
    const title = service
      ? marketTitle(
          localized(service, "seo_title", lang) ||
            (lang === "ar"
              ? `خدمات ${localized(service, "title", lang)} — Trio Vibe`
              : `${localized(service, "title", lang)} Services — Trio Vibe`),
          lang,
        )
      : "Service — Trio Vibe";
    const description = service
      ? fitMetaDescription(
          localized(service, "seo_description", lang) || localized(service, "intro", lang),
          lang,
          localized(service, "intro", lang),
        )
      : "Trio Vibe service.";
    // Service-specific share image: the service's investigation prop,
    // else its discipline detective — never the generic OG when the
    // page itself shows a mapped visual.
    const ogService = service ? ogServiceBySlug.get(service.slug) : undefined;
    const roleId = (ogService?.role ??
      (
        {
          Strategy: "market-strategist",
          Brand: "brand-architect",
          Content: "content-producer",
          Performance: "media-planner",
          Web: "experience-designer",
        } as Record<string, string>
      )[service?.discipline ?? ""]) as DetectiveRoleId | undefined;
    const image = pickOgImage([
      ogService?.prop,
      roleId ? detectiveRoleById(roleId).detective : undefined,
    ]);
    const head = pageHead({
      lang,
      siteUrl: loaderData?.siteUrl ?? "",
      path: `/${lang}/services/${params.slug}`,
      title,
      description,
      ...(image ? { image } : {}),
    });
    const graph: object[] = [
      {
        "@type": "Service",
        name: service ? localized(service, "title", lang) : "Service",
        provider: { "@type": "Organization", name: "Trio Vibe" },
        areaServed: ["Egypt", "Saudi Arabia", "UAE"],
        description,
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Trio Vibe",
            item: `${loaderData?.siteUrl ?? ""}/${lang}`,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: lang === "ar" ? "الخدمات" : "Services",
            item: `${loaderData?.siteUrl ?? ""}/${lang}/services`,
          },
          { "@type": "ListItem", position: 3, name: title },
        ],
      },
    ];
    if (loaderData?.faqs.length)
      graph.push({
        "@type": "FAQPage",
        mainEntity: loaderData.faqs.map((faq) => ({
          "@type": "Question",
          name: localized(faq, "question", lang),
          acceptedAnswer: { "@type": "Answer", text: localized(faq, "answer", lang) },
        })),
      });
    return { ...head, scripts: [jsonLd({ "@context": "https://schema.org", "@graph": graph })] };
  },
  component: ServiceRoute,
});
function ServiceRoute() {
  const { lang, service, capabilities, steps, sectors, articles, faqs } = Route.useLoaderData();
  const intro = localized(service, "intro", lang);
  const rawBody = localized(service, "body", lang).replace(/\\n/g, "\n");
  let serviceBody = (rawBody.startsWith(intro) ? rawBody.slice(intro.length) : rawBody).trim();
  // Deliverables render once, in the structured "includes" cards below —
  // strip the same list from the markdown body so it is not repeated.
  if (serviceIncludes[service.slug]?.[lang]?.length) {
    serviceBody = serviceBody
      .replace(/## (What you receive|ما الذي تستلمه؟)[\s\S]*?(?=## |$)/, "")
      .trim();
  }
  const includes = serviceIncludes[service.slug]?.[lang] ?? [];
  const price = priceRangeFor(service.discipline, lang);
  return (
    <main className="container-site pb-16 page-top">
      <nav
        aria-label={lang === "ar" ? "مسار التنقل" : "Breadcrumb"}
        className="mb-6 flex flex-wrap gap-2 text-sm text-muted-foreground"
      >
        <Link
          to="/$lang"
          params={{ lang }}
          className="inline-flex min-h-11 min-w-11 items-center justify-center hover:text-primary"
        >
          Trio Vibe
        </Link>
        <span aria-hidden>/</span>
        <Link
          to="/$lang/services"
          params={{ lang }}
          className="inline-flex min-h-11 min-w-11 items-center justify-center hover:text-primary"
        >
          {lang === "ar" ? "الخدمات" : "Services"}
        </Link>
        <span aria-hidden>/</span>
        <span aria-current="page" className="text-primary">
          {localized(service, "title", lang)}
        </span>
      </nav>
      <p className="eyebrow">
        {lang === "ar"
          ? ((
              {
                Brand: "العلامة والتصميم",
                Content: "المحتوى والتسويق الرقمي",
                Performance: "الأداء والنمو",
                Strategy: "التسويق والاستراتيجية",
                Web: "المواقع والتطبيقات",
              } as Record<string, string>
            )[service.discipline] ?? service.discipline)
          : ((
              {
                Brand: "Branding & Design",
                Content: "Content & Digital Marketing",
                Performance: "Performance & Growth",
                Strategy: "Marketing & Strategy",
                Web: "Websites & Apps",
              } as Record<string, string>
            )[service.discipline] ?? service.discipline)}{" "}
        / Trio Vibe
      </p>
      <h1 className="article-title mt-5 max-w-5xl font-display leading-none">
        {localized(service, "title", lang)}
      </h1>
      <p className="mt-8 max-w-2xl text-lg leading-8 text-muted-foreground">
        {localized(service, "intro", lang)}
      </p>
      {(() => {
        const og = ogServiceBySlug.get(service.slug);
        const roleId = (og?.role ??
          (
            {
              Strategy: "market-strategist",
              Brand: "brand-architect",
              Content: "content-producer",
              Performance: "media-planner",
              Web: "experience-designer",
            } as Record<string, string>
          )[service.discipline]) as DetectiveRoleId | undefined;
        const role = roleId ? detectiveRoleById(roleId) : undefined;
        return role ? (
          <div className="mt-10 grid items-stretch gap-4 lg:grid-cols-[1.2fr_0.8fr]">
            <DetectiveRoleCard role={role} lang={lang} />
            {og ? (
              <figure className="evidence-board relative grid place-items-center overflow-hidden rounded-3xl border border-border p-6">
                <span aria-hidden className="evidence-pin start-6 top-4" />
                <img
                  src={og.prop}
                  srcSet={brandSrcSet(og.prop)}
                  sizes="(max-width: 640px) 70vw, 320px"
                  alt={
                    lang === "ar"
                      ? `أداة التحقيق لملف ${localized(service, "title", lang)}`
                      : `Investigation tool for the ${localized(service, "title", lang)} file`
                  }
                  width={480}
                  height={480}
                  loading="lazy"
                  decoding="async"
                  className="max-h-56 w-auto object-contain drop-shadow-[0_20px_36px_rgba(0,0,0,0.65)]"
                />
                <figcaption className="mt-4 text-sm font-semibold text-muted-foreground">
                  {lang === "ar"
                    ? "أداة التحقيق لهذا الملف"
                    : "The investigation tool for this file"}
                </figcaption>
              </figure>
            ) : null}
          </div>
        ) : null;
      })()}
      {service.slug === "logo-design" ? (
        <figure className="mt-10 rounded-2xl border border-border bg-card p-6 sm:p-8">
          <figcaption className="eyebrow">
            {lang === "ar"
              ? "مثال بصري — نسخ الشعار التي تستلمها (شعارنا كمثال)"
              : "Visual example — the logo versions you receive (our own mark as the example)"}
          </figcaption>
          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            <div className="grid place-items-center rounded-xl bg-black p-6">
              <img
                src={LOGO_DATA_URI}
                alt={
                  lang === "ar"
                    ? "الشعار الأساسي بالألوان على أسود"
                    : "Primary colour logo on black"
                }
                width={3328}
                height={891}
                loading="lazy"
                decoding="async"
                className="h-auto w-full max-w-44"
              />
            </div>
            <div className="grid place-items-center rounded-xl bg-white p-6">
              <img
                src={LOGO_DATA_URI}
                alt={lang === "ar" ? "الشعار على أبيض للطباعة" : "Logo on white for print"}
                width={3328}
                height={891}
                loading="lazy"
                decoding="async"
                className="h-auto w-full max-w-44"
              />
            </div>
            <div className="grid place-items-center rounded-xl border border-border p-6">
              <span className="grid size-20 place-items-center overflow-hidden rounded-full bg-black">
                <img
                  src={LOGO_DATA_URI}
                  alt={
                    lang === "ar" ? "النسخة المختصرة لصورة الحساب" : "Compact version for avatars"
                  }
                  width={3328}
                  height={891}
                  loading="lazy"
                  decoding="async"
                  className="h-auto w-36 max-w-none"
                />
              </span>
            </div>
          </div>
          <p className="mt-5 text-sm leading-7 text-muted-foreground">
            {lang === "ar"
              ? "أساسي ومختصر، على أسود وأبيض، بملفات مصدر وتصدير جاهزة للطباعة والشاشات."
              : "Primary and compact, on black and white, with source and export files ready for print and screens."}
          </p>
        </figure>
      ) : null}
      {serviceBody ? (
        <div className="prose-article mt-10 max-w-3xl">
          <ReactMarkdown remarkPlugins={[remarkGfm]}>{serviceBody}</ReactMarkdown>
        </div>
      ) : null}
      <section className="mt-14">
        <h2 className="font-display text-[clamp(1.6rem,3.4vw,2.6rem)] font-bold">
          {lang === "en"
            ? `What ${localized(service, "title", lang)} includes`
            : `ماذا تشمل خدمة ${localized(service, "title", lang)}؟`}
        </h2>
        {includes.length ? (
          <ul className="mt-8 grid gap-4 md:grid-cols-2">
            {includes.map((item, index) => (
              <Reveal
                key={item}
                delay={index * 0.05}
                className="rounded-2xl border border-border bg-card p-6"
              >
                <span className="bidi-num text-xs text-primary">0{index + 1}</span>
                <p className="mt-3 leading-8 text-muted-foreground">{item}</p>
              </Reveal>
            ))}
          </ul>
        ) : (
          <div className="mt-8 grid gap-5 md:grid-cols-2">
            {capabilities.map((item, index) => (
              <Reveal
                key={item.id}
                delay={index * 0.05}
                className="rounded-2xl border border-border bg-card p-7"
              >
                <span className="bidi-num text-xs text-primary">0{index + 1}</span>
                <h3 className="mt-5 font-display text-3xl">{localized(item, "title", lang)}</h3>
                <p className="mt-4 text-sm leading-7 text-muted-foreground">
                  {localized(item, "description", lang)}
                </p>
              </Reveal>
            ))}
          </div>
        )}
        <div className="mt-8 rounded-2xl border border-primary/30 bg-card p-7 md:flex md:items-center md:justify-between md:gap-8">
          <div>
            <p className="eyebrow">{lang === "en" ? "Price & timeline" : "السعر والمدة"}</p>
            <p className="mt-3 font-display text-2xl font-bold">
              {price.plan}:{" "}
              <span dir="ltr" className="bidi-num">
                {price.range}
              </span>
            </p>
            <p className="mt-2 max-w-2xl text-sm leading-7 text-muted-foreground">{price.note}</p>
          </div>
          <div className="mt-6 shrink-0 md:mt-0">
            <Cta href={`/${lang}/pricing`} secondary>
              {lang === "en" ? "See all ranges" : "كل النطاقات"}
            </Cta>
          </div>
        </div>
      </section>
      {(() => {
        const depth = (
          {
            Brand: {
              who_en:
                "New brands, relaunches, and businesses whose look no longer matches their price or quality.",
              who_ar: "علامات جديدة، وإعادة إطلاق، وأنشطة لم يعد شكلها يناسب سعرها أو جودتها.",
              problem_en:
                "Customers cannot tell you apart, every designer invents a new look, and premium pricing feels unsupported.",
              problem_ar:
                "العميل لا يميّزك، وكل مصمم يخترع شكلًا جديدًا، والسعر الأعلى يبدو بلا سند.",
              measure_en:
                "Recognition in the feed, consistency across touchpoints, and how fast your team can produce on-brand assets.",
              measure_ar:
                "التمييز في الفيد، والاتساق عبر نقاط التواصل، وسرعة إنتاج فريقك لأصول على الهوية.",
            },
            Content: {
              who_en:
                "Brands that sell through social channels and need a steady, recognisable presence.",
              who_ar: "علامات تبيع عبر السوشيال ميديا وتحتاج حضورًا ثابتًا يمكن تمييزه.",
              problem_en:
                "Posting without a system: irregular rhythm, repeated topics, and content that earns likes but not conversations or orders.",
              problem_ar:
                "نشر بلا نظام: إيقاع متقطع وموضوعات مكررة ومحتوى يكسب الإعجاب لا المحادثات أو الطلبات.",
              measure_en:
                "Saves, shares, profile visits, conversations and orders — reviewed against the content pillars, not likes alone.",
              measure_ar:
                "الحفظ والمشاركة وزيارات الحساب والمحادثات والطلبات، تُراجع مقابل ركائز المحتوى لا الإعجاب وحده.",
            },
            Performance: {
              who_en: "Brands with a proven offer that want paid growth they can read in numbers.",
              who_ar: "علامات لديها عرض مثبت وتريد نموًا مدفوعًا يُقرأ بالأرقام.",
              problem_en:
                "Spend rises while cost per result is unclear, creative is untested, and scaling decisions are guesses.",
              problem_ar:
                "الإنفاق يرتفع وتكلفة النتيجة غير واضحة، والمحتوى الإعلاني غير مختبر، وقرارات التوسع تخمين.",
              measure_en:
                "Cost per conversation, lead or order against your margin, with clear kill and scale rules per creative.",
              measure_ar:
                "تكلفة المحادثة أو العميل المحتمل أو الطلب مقابل هامشك، بقواعد واضحة لإيقاف كل محتوى إعلاني أو توسيعه.",
            },
            Strategy: {
              who_en:
                "Brands facing a big decision: launch, new market, pricing or a growth plateau.",
              who_ar: "علامات أمام قرار كبير: إطلاق أو سوق جديد أو تسعير أو ثبات نمو.",
              problem_en:
                "Spend and production start before the customer, offer and channel roles are decided.",
              problem_ar: "الإنفاق والإنتاج يبدآن قبل حسم العميل والعرض وأدوار القنوات.",
              measure_en:
                "Decision quality: clearer priorities, fewer wasted tests, and a plan the team actually follows.",
              measure_ar: "جودة القرار: أولويات أوضح واختبارات مهدرة أقل وخطة يتبعها الفريق فعلًا.",
            },
            Web: {
              who_en: "Businesses whose website or app must sell, book or serve — not just exist.",
              who_ar: "أنشطة يجب أن يبيع موقعها أو تطبيقها أو يحجز أو يخدم، لا أن يوجد فقط.",
              problem_en:
                "Visitors arrive and leave without a clear next step, or the site cannot be updated.",
              problem_ar: "الزائر يصل ويغادر من غير خطوة تالية واضحة، أو الموقع لا يمكن تحديثه.",
              measure_en:
                "Completed actions per visitor, load speed on phones, and how easily your team updates content.",
              measure_ar:
                "الإجراءات المكتملة لكل زائر، وسرعة التحميل على الهاتف، وسهولة تحديث فريقك للمحتوى.",
            },
          } as Record<string, Record<string, string>>
        )[service.discipline];
        // SEO services must not inherit the Content (social) depth copy:
        // who it fits, the problem and the success measure are about being
        // found in search, in both languages.
        const seoDepth = (
          {
            seo: {
              who_en:
                "Businesses customers search for before they call — clinics, services, stores and B2B — whose website is invisible or unclear in results.",
              who_ar:
                "أنشطة العميل بيدور عليها قبل ما يتصل — عيادات وخدمات ومتاجر وخدمات أعمال — وموقعها مش ظاهر أو مش واضح في النتائج.",
              problem_en:
                "The pages do not match what people search, titles and structure hide the offer, and competitors collect the enquiries your site should earn.",
              problem_ar:
                "الصفحات لا تطابق ما يبحث عنه الناس، والعناوين والبنية تخفي العرض، والمنافسون يجمعون الاستفسارات التي يجب أن يكسبها موقعك.",
              measure_en:
                "Visibility for the searches that matter, clicks from results, and enquiries from organic visits — read in Search Console, with no ranking promised in advance.",
              measure_ar:
                "الظهور في عمليات البحث المهمة، والنقرات من النتائج، والاستفسارات من الزيارات العضوية — تُقرأ في Search Console، من غير وعد بترتيب مسبق.",
            },
            "local-seo": {
              who_en:
                "Shops, clinics and local services whose nearby customers check maps and reviews before visiting.",
              who_ar:
                "محلات وعيادات وخدمات محلية عملاؤها القريبون يراجعون الخرائط والتقييمات قبل الزيارة.",
              problem_en:
                "The business exists on Google but with wrong categories, old photos, inconsistent details or unanswered reviews, so nearby searchers pick someone else.",
              problem_ar:
                "النشاط موجود على Google لكن بتصنيفات خاطئة أو صور قديمة أو بيانات غير متسقة أو تقييمات بلا رد، فيختار الباحث القريب غيرك.",
              measure_en:
                "Calls, direction requests and profile actions from local search, plus review volume and rating over time.",
              measure_ar:
                "المكالمات وطلبات الاتجاهات وإجراءات الملف من البحث المحلي، مع حجم التقييمات ومتوسطها عبر الوقت.",
            },
            "technical-seo": {
              who_en:
                "Websites with good content that search engines crawl slowly, index partially or render badly on phones.",
              who_ar:
                "مواقع محتواها جيد لكن محركات البحث تزحف إليها ببطء أو تفهرسها جزئيًا أو تعرضها بشكل سيئ على الهاتف.",
              problem_en:
                "Blocked or duplicated pages, slow templates and broken structure waste the content you already paid for.",
              problem_ar:
                "صفحات محجوبة أو مكررة وقوالب بطيئة وبنية مكسورة تهدر المحتوى الذي دفعت ثمنه بالفعل.",
              measure_en:
                "Indexed pages, crawl health and Core Web Vitals on enquiry pages, compared before and after with the same measurement.",
              measure_ar:
                "الصفحات المفهرسة وصحة الزحف ومقاييس Core Web Vitals على صفحات الاستفسار، مقارنة قبل وبعد بنفس القياس.",
            },
          } as Record<string, Record<string, string>>
        )[service.slug];
        const depthForService = seoDepth ?? depth;
        return depthForService ? (
          <section className="mt-14">
            <h2 className="font-display text-[clamp(1.6rem,3.4vw,2.6rem)] font-bold">
              {lang === "en" ? "Who it is for, and how we judge it" : "لمن تناسب، وكيف نحكم عليها؟"}
            </h2>
            <div className="mt-7 grid gap-4 md:grid-cols-3">
              {[
                [lang === "en" ? "Who it fits" : "لمن تناسب", depthForService[`who_${lang}`]],
                [
                  lang === "en" ? "The problem it solves" : "المشكلة التي تحلها",
                  depthForService[`problem_${lang}`],
                ],
                [
                  lang === "en" ? "How success is measured" : "كيف يُقاس النجاح",
                  depthForService[`measure_${lang}`],
                ],
              ].map(([title, text]) => (
                <div key={title} className="rounded-2xl border border-border bg-card p-6">
                  <h3 className="font-display text-xl font-bold">{title}</h3>
                  <p className="mt-3 leading-7 text-muted-foreground">{text}</p>
                </div>
              ))}
            </div>
            <p className="mt-5 max-w-3xl leading-7 text-muted-foreground">
              {lang === "en"
                ? "We deliver this service for brands in Egypt, Saudi Arabia and the UAE, adapting language, offers and proof to each market. Quantities and dates are fixed in the written proposal before work starts."
                : "نقدم هذه الخدمة لعلامات في مصر والسعودية والإمارات، مع تكييف اللغة والعروض والدليل لكل سوق. الكميات والمواعيد تُثبّت في العرض المكتوب قبل بدء العمل."}
            </p>
          </section>
        ) : null;
      })()}
      <section className="mt-16">
        <h2 className="font-display text-[clamp(1.6rem,3.4vw,2.6rem)] font-bold">
          {lang === "en" ? "Analysis first. Execution second." : "التحليل أولًا. التنفيذ ثانيًا."}
        </h2>
        <div className="mt-8 border-t border-border">
          {steps.map((step, index) => (
            <div
              key={step.id}
              className="grid gap-3 border-b border-border py-6 md:grid-cols-[0.1fr_0.3fr_0.6fr]"
            >
              <span className="text-primary">0{index + 1}</span>
              <h3 className="font-display text-2xl">{localized(step, "title", lang)}</h3>
              <p className="text-sm leading-7 text-muted-foreground">
                {localized(step, "description", lang)}
              </p>
            </div>
          ))}
        </div>
      </section>
      <section className="mt-16">
        <h2 className="font-display text-[clamp(1.6rem,3.4vw,2.6rem)] font-bold">
          {lang === "en" ? "Related sector work" : "أعمال قطاعات مرتبطة"}
        </h2>
        <div className="mt-7 flex flex-wrap gap-3">
          {sectors.map((sector) => (
            <Cta key={sector.id} href={`/${lang}/work/${sector.slug}`} secondary>
              {localized(sector, "name", lang)}
            </Cta>
          ))}
        </div>
      </section>
      {articles.length ? (
        <section className="mt-16">
          <h2 className="font-display text-[clamp(1.6rem,3.4vw,2.6rem)] font-bold">
            {lang === "en" ? "Related articles" : "مقالات مرتبطة"}
          </h2>
          <div className="mt-7 grid gap-4 md:grid-cols-2">
            {articles.map((article) => (
              <Link
                key={article.id}
                to="/$lang/insights/$slug"
                params={{ lang, slug: slugFor(article, lang) }}
                className="rounded-xl border border-border p-6 hover:border-primary"
              >
                {localized(article, "title", lang)}
              </Link>
            ))}
          </div>
        </section>
      ) : null}
      {faqs.length ? (
        <section className="mt-16">
          <h2 className="font-display text-[clamp(1.6rem,3.4vw,2.6rem)] font-bold">
            {lang === "ar" ? "الأسئلة الشائعة" : "FAQ"}
          </h2>
          <div className="mt-8">
            {faqs.map((faq) => (
              <details key={faq.id} className="border-b border-border py-5">
                <summary className="flex min-h-11 cursor-pointer items-center font-semibold">
                  {localized(faq, "question", lang)}
                </summary>
                <p className="mt-4 max-w-3xl text-sm leading-7 text-muted-foreground">
                  {localized(faq, "answer", lang)}
                </p>
              </details>
            ))}
          </div>
        </section>
      ) : null}
      <div className="mt-16 rounded-2xl border border-primary/30 p-8 md:flex md:items-center md:justify-between">
        <div>
          <h2 className="font-display text-[clamp(1.4rem,2.8vw,2.1rem)] font-bold">
            {lang === "en" ? "Not sure this is the first fix?" : "مش متأكد إن ده هو الإصلاح الأول؟"}
          </h2>
          <p className="mt-2 max-w-xl leading-7 text-muted-foreground">
            {lang === "en"
              ? "Book a marketing diagnostic first: we name the first move and what it would prove."
              : "احجز تشخيص تسويقي أولًا: نسمي الخطوة الأولى وما الذي ستثبته."}
          </p>
        </div>
        <div
          className="mt-6 shrink-0 md:mt-0"
          onClick={() =>
            trackEvent("diagnostic_click", { location: "service", service: service.slug })
          }
        >
          <Cta
            href={contactHref(lang, {
              intent: "diagnostic",
              summary:
                lang === "ar"
                  ? `أريد تشخيص تسويقي قبل خدمة: ${localized(service, "title", lang)}`
                  : `I would like a marketing diagnostic before: ${localized(service, "title", lang)}`,
            })}
          >
            {lang === "en" ? "Book a marketing diagnostic" : "احجز تشخيص تسويقي"}
          </Cta>
        </div>
      </div>
    </main>
  );
}
