import { useEffect, useState } from "react";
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

// Sticky jump bar between the two halves of this page — sectors and
// their companies above, Case studies below — so the client can cross
// between them from anywhere on the page, on mobile and desktop. It
// sits as a direct child of <main>, so it stays stuck through both
// sections instead of scrolling away with the first one.
function WorkJumpNav({ ar }: { ar: boolean }) {
  const [active, setActive] = useState<"sectors" | "cases">("cases");

  useEffect(() => {
    const update = () => {
      const archive = document.getElementById("portfolio-sectors");
      setActive(archive && archive.getBoundingClientRect().top <= 220 ? "sectors" : "cases");
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  const linkClass = (isActive: boolean) =>
    `flex min-h-11 flex-1 items-center justify-center whitespace-nowrap rounded-full px-2 py-2 text-center text-[0.8rem] transition-colors min-[400px]:text-sm sm:flex-none sm:px-6 ${isActive ? "btn-chip-active font-semibold" : "btn-chip"}`;

  return (
    <div className="container-site sticky top-[4.5rem] z-40">
      <nav
        aria-label={ar ? "أقسام معرض الأعمال" : "Portfolio sections"}
        className="mx-auto flex w-full gap-1 rounded-full border border-border bg-background/95 p-1 shadow-lg shadow-black/20 backdrop-blur sm:w-fit"
      >
        <a
          href="#case-studies"
          aria-current={active === "cases" ? "true" : undefined}
          onClick={() => setActive("cases")}
          className={linkClass(active === "cases")}
        >
          {ar ? "دراسات الحالة حسب الخدمة" : "Case studies by service"}
        </a>
        <a
          href="#portfolio-sectors"
          aria-current={active === "sectors" ? "true" : undefined}
          onClick={() => setActive("sectors")}
          className={linkClass(active === "sectors")}
        >
          {ar ? "أرشيف الصور حسب القطاع" : "Visual archive by sector"}
        </a>
      </nav>
    </div>
  );
}

function WorkRoute() {
  const content = Route.useLoaderData();
  const ar = content.lang === "ar";
  return (
    <main className="pt-28">
      <section className="container-site pb-6 pt-10 sm:pt-14">
        <p className="eyebrow">{ar ? "معرض الأعمال" : "Portfolio"}</p>
        <h1 className="mt-3 font-display text-[clamp(1.9rem,5vw,3rem)] font-bold leading-tight">
          {ar
            ? "ابدأ بالخدمة. وبعدها شوف الدليل."
            : "Start with the service. Then inspect the evidence."}
        </h1>
        <p className="mt-4 max-w-3xl text-base leading-8 text-muted-foreground sm:text-lg sm:leading-9">
          {ar
            ? "دراسات الحالة فوق مرتبة حسب خدماتنا الأربع: الاستراتيجية، العلامة والتصميم، المحتوى والتسويق الرقمي، والمواقع والتطبيقات. وتحتّها أرشيف صور منفصل حسب القطاع والشركة، عشان القصة ما تختلطش بالعينات البصرية."
            : "Case studies come first, organised by our four services: strategy, branding, content and websites. Below them sits a separate visual archive by sector and company, so the story never mixes with image samples."}
        </p>
      </section>
      <WorkJumpNav ar={ar} />
      <div className="[&>section]:scroll-mt-36">
        <CaseStudies lang={content.lang} />
      </div>
      <section className="container-site pt-12" aria-labelledby="visual-archive-title">
        <p className="eyebrow">{ar ? "أرشيف الصور" : "Visual archive"}</p>
        <h2 id="visual-archive-title" className="mt-3 font-display text-[clamp(1.7rem,4vw,2.6rem)] font-bold leading-tight">{ar ? "عينات بصرية حسب القطاع والشركة" : "Visual samples by sector and company"}</h2>
        <p className="mt-3 max-w-3xl leading-8 text-muted-foreground">{ar ? "ده أرشيف تنفيذ بصري، مش دراسات حالة. اختر القطاع وابحث عن الشركة وشاهد صورها مجمعة تحت اسمها ولوجوها." : "This is a visual execution archive, not case studies. Pick a sector, search a company, and see its images grouped under its name and logo."}</p>
      </section>
      <section
        id="portfolio-sectors"
        aria-label={ar ? "قطاعات معرض الأعمال وشركاتها" : "Portfolio sectors and their companies"}
        className="container-site scroll-mt-36 pb-16 pt-10"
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
      <section className="container-site pb-16" aria-labelledby="client-logos-title">
        <p className="eyebrow">{ar ? "شركات عملنا معها" : "Businesses we have worked with"}</p>
        <h2 id="client-logos-title" className="mt-3 font-display text-[clamp(1.7rem,4vw,2.6rem)] font-bold leading-tight">
          {ar ? "شركات أخرى عملنا معها" : "More businesses we have worked with"}
        </h2>
        <ul className="mt-6 grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-6">
          {(content.clientLogos?.length ? content.clientLogos : ogClientLogos).map((logo) => (
            <li key={logo.src} className="flex h-24 items-center justify-center rounded-2xl border border-border bg-[#f4f1ea] p-3">
              <img src={logo.src} alt={ar ? logo.alt_ar : logo.alt_en} width={logo.w} height={logo.h} loading="lazy" decoding="async" className="max-h-full w-auto max-w-full object-contain" />
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
