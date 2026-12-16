import { createFileRoute } from "@tanstack/react-router";
import { getHomeContent } from "@/lib/home.functions";
import { PortfolioUnified } from "@/components/sections/work/portfolio-unified";
import { CaseStudies } from "@/components/sections/work/case-studies";
import { pageHead, breadcrumbJsonLd } from "@/components/seo/meta";
import { ogClientLogos } from "@/lib/og-client-logos";

export const Route = createFileRoute("/$lang/work/")({
  loader: ({ params }) => getHomeContent({ data: { lang: params.lang as "en" | "ar" } }),
  head: ({ params, loaderData }) => {
    const lang = params.lang as "en" | "ar";
    const head = pageHead({
      lang,
      siteUrl: loaderData?.siteUrl ?? "",
      path: `/${lang}/work`,
      title:
        lang === "en"
          ? "Portfolio by Service — Case Studies & Work Archive — Trio Vibe"
          : "معرض الأعمال حسب الخدمة — دراسات حالة وأرشيف أعمال — Trio Vibe",
      description:
        lang === "en"
          ? "Twenty Trio Vibe case studies organised by marketing strategy, branding, content and websites, followed by a visual archive by sector and company."
          : "عشرين دراسة حالة من Trio Vibe مرتبة حسب الاستراتيجية والعلامة والمحتوى والمواقع، وبعدها أرشيف صور حسب القطاع والشركة.",
      ...(loaderData?.ogUrl ? { image: loaderData.ogUrl } : {}),
    });
    return {
      ...head,
      scripts: [
        breadcrumbJsonLd(lang, loaderData?.siteUrl ?? "", [
          ["Trio Vibe", `/${lang}`],
          [lang === "ar" ? "معرض الأعمال" : "Portfolio", ""],
        ]),
      ],
    };
  },
  component: WorkRoute,
});

function WorkRoute() {
  const content = Route.useLoaderData();
  const ar = content.lang === "ar";
  return (
    <main className="page-top">
      <section className="container-site pb-2 pt-10 sm:pt-14">
        <p className="eyebrow">{ar ? "معرض الأعمال" : "Portfolio"}</p>
        <h1 className="mt-3 font-display text-[clamp(1.9rem,5vw,3rem)] font-bold leading-tight">
          {ar
            ? "ابدأ بالخدمة. وبعدها شوف الدليل."
            : "Start with the service. Then inspect the evidence."}
        </h1>
        <p className="mt-4 max-w-3xl text-base leading-8 text-muted-foreground sm:text-lg sm:leading-9">
          {ar
            ? "دراسات الحالة أولًا، مرتبة حسب خدماتنا الأربع: الاستراتيجية، العلامة والتصميم، المحتوى والتسويق الرقمي، والمواقع والتطبيقات. وبعدها أرشيف صور منفصل حسب القطاع والشركة، عشان القصة ما تختلطش بالعينات البصرية."
            : "Case studies come first, organised by our four services: strategy, branding, content and websites. Below them sits a separate visual archive by sector and company, so the story never mixes with image samples."}
        </p>
      </section>
      <div className="[&>section]:scroll-mt-36 [&>section]:lg:pt-4">
        <CaseStudies lang={content.lang} />
      </div>
      <section className="container-site pt-8" aria-labelledby="visual-archive-title">
        <p className="eyebrow">{ar ? "أرشيف الصور" : "Visual archive"}</p>
        <h2 id="visual-archive-title" className="mt-3 scroll-mt-36 font-display text-[clamp(1.7rem,4vw,2.6rem)] font-bold leading-tight">{ar ? "عينات بصرية حسب القطاع والشركة" : "Visual samples by sector and company"}</h2>
        <p className="mt-3 max-w-3xl leading-8 text-muted-foreground">{ar ? "ده أرشيف تنفيذ بصري، مش دراسات حالة. اختار القطاع وابحث عن الشركة وشوف صورها مجمعة تحت اسمها ولوجوها." : "This is a visual execution archive, not case studies. Pick a sector, search a company, and see its images grouped under its name and logo."}</p>
      </section>
      <section
        id="portfolio-sectors"
        aria-label={ar ? "قطاعات معرض الأعمال وشركاتها" : "Portfolio sectors and their companies"}
        className="container-site scroll-mt-36 pb-10 pt-6"
      >
        <PortfolioUnified
          sectors={content.sectors}
          counts={content.sectorCounts}
          cases={content.cases}
          caseCovers={content.caseCovers}
          media={content.media}
          lang={content.lang}
        />
      </section>
      <section className="container-site pb-10" aria-labelledby="client-logos-title">
        <p className="eyebrow">{ar ? "شركات عملنا معها" : "Businesses we have worked with"}</p>
        <h2 id="client-logos-title" className="mt-3 scroll-mt-36 font-display text-[clamp(1.7rem,4vw,2.6rem)] font-bold leading-tight">
          {ar ? "شركات أخرى عملنا معها" : "More businesses we have worked with"}
        </h2>
        <ul className="mt-6 grid grid-cols-3 gap-2 sm:grid-cols-5 sm:gap-2.5 lg:grid-cols-8">
          {ogClientLogos.map((logo) => (
            <li key={logo.src} className="flex h-16 items-center justify-center rounded-xl border border-border bg-[#f4f1ea] p-2 sm:h-20">
              <img src={logo.src} alt={ar ? logo.alt_ar : logo.alt_en} width={logo.w} height={logo.h} loading="lazy" decoding="async" className="max-h-full w-auto max-w-full object-contain" />
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
