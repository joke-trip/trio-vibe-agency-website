import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { getHomeContent } from "@/lib/home.functions";
import { PortfolioUnified } from "@/components/sections/work/portfolio-unified";
import { CaseStudies } from "@/components/sections/work/case-studies";
import { pageHead, breadcrumbJsonLd } from "@/components/seo/meta";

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
          ? "Portfolio — Sectors, Companies & Case Studies — Trio Vibe"
          : "Portfolio — قطاعات وشركات وCase studies — Trio Vibe",
      description:
        lang === "en"
          ? "Trio Vibe portfolio in one place: pick a sector, search its companies by name, and see their work images grouped by company — then open the case studies below."
          : "Portfolio Trio Vibe في مكان واحد: اختر القطاع، وابحث عن شركاته بالاسم، وشاهد صور أعمالها مجمعة بكل شركة، ثم افتح Case studies تحتها.",
      ...(loaderData?.ogUrl ? { image: loaderData.ogUrl } : {}),
    });
    return {
      ...head,
      scripts: [
        breadcrumbJsonLd(lang, loaderData?.siteUrl ?? "", [
          ["Trio Vibe", `/${lang}`],
          [lang === "ar" ? "Portfolio" : "Portfolio", ""],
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
  const [active, setActive] = useState<"sectors" | "cases">("sectors");

  useEffect(() => {
    const update = () => {
      const cases = document.getElementById("case-studies");
      setActive(cases && cases.getBoundingClientRect().top <= 180 ? "cases" : "sectors");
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
    `flex min-h-11 flex-1 items-center justify-center whitespace-nowrap rounded-full px-2 py-2 text-center text-[0.8rem] transition-colors min-[400px]:text-sm sm:flex-none sm:px-6 ${isActive ? "bg-primary font-semibold text-primary-foreground" : "text-muted-foreground hover:text-primary"}`;

  return (
    <div className="container-site sticky top-[4.5rem] z-40">
      <nav
        aria-label={ar ? "أقسام Portfolio" : "Portfolio sections"}
        className="flex gap-1 rounded-full border border-border bg-background/95 p-1 shadow-lg shadow-black/20 backdrop-blur"
      >
        <a
          href="#portfolio-sectors"
          aria-current={active === "sectors" ? "true" : undefined}
          onClick={() => setActive("sectors")}
          className={linkClass(active === "sectors")}
        >
          {ar ? "القطاعات والشركات" : "Sectors & companies"}
        </a>
        <a
          href="#case-studies"
          aria-current={active === "cases" ? "true" : undefined}
          onClick={() => setActive("cases")}
          className={linkClass(active === "cases")}
        >
          Case studies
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
        <p className="eyebrow">{ar ? "Portfolio" : "Portfolio"}</p>
        <h1 className="mt-3 font-display text-[clamp(1.9rem,5vw,3rem)] font-bold leading-tight">
          {ar
            ? "كل قطاع في مكانه: شركاته وصوره"
            : "Every sector in one place: its companies and images"}
        </h1>
        <p className="mt-4 max-w-3xl text-base leading-8 text-muted-foreground sm:text-lg sm:leading-9">
          {ar
            ? "اختر القطاع، وابحث عن الشركة بالاسم أو صفِّ بالشركة، وشاهد صور أعمالها مجمعة تحت لوجوها واسمها. الصور تظهر تدريجيًا بزر «عرض المزيد»، وتحت القطاعات تجد Case studies كاملة."
            : "Pick a sector, search for a company by name or filter by company, and see its work images grouped under its logo and name. Images reveal gradually with “Show more”, and the full case studies sit below the sectors."}
        </p>
      </section>
      <WorkJumpNav ar={ar} />
      <section
        id="portfolio-sectors"
        aria-label={ar ? "قطاعات Portfolio وشركاتها" : "Portfolio sectors and their companies"}
        className="container-site scroll-mt-36 pb-16 pt-6"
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
      <div className="[&>section]:scroll-mt-36">
        <CaseStudies lang={content.lang} />
      </div>
    </main>
  );
}
