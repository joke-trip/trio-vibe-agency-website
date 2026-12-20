import { createFileRoute } from "@tanstack/react-router";
import { getHomeContent } from "@/lib/home.functions";
import { CaseGrid, type CaseFilter } from "@/components/sections/work/case-grid";
import { WorkArchive } from "@/components/sections/work/work-archive";
import { pageHead, breadcrumbJsonLd } from "@/components/seo/meta";
import { caseStudies, serviceAreas, type ServiceAreaId } from "@/lib/case-studies";
import { AnimatedHeading } from "@/components/ui/motion-extras";

// Simplified portfolio (2026-12-16): short hero, the work starts right
// away — one grid with every case visible and a single service filter
// kept in the URL (?service=…), then one calm archive section with the
// sector images and client logos. No dossier carousel, no file drawer,
// no drag stepping, no four-way service navigation.
export const Route = createFileRoute("/$lang/work/")({
  validateSearch: (search: Record<string, unknown>): { service?: ServiceAreaId | undefined } => ({
    service: serviceAreas.some((area) => area.id === search["service"])
      ? (search["service"] as ServiceAreaId)
      : undefined,
  }),
  loader: ({ params }) =>
    getHomeContent({ data: { lang: params.lang as "en" | "ar", scope: "work" } }),
  head: ({ params, loaderData }) => {
    const lang = params.lang as "en" | "ar";
    const head = pageHead({
      lang,
      siteUrl: loaderData?.siteUrl ?? "",
      path: `/${lang}/work`,
      title:
        lang === "en"
          ? "Portfolio — Case Studies, Image Archive & Client Logos — Trio Vibe"
          : "معرض الأعمال — دراسات حالة وأرشيف صور ولوجوهات — Trio Vibe",
      description:
        lang === "en"
          ? "Twenty Trio Vibe case studies in one grid, filterable by service, followed by a visual archive of sector images and client logos."
          : "عشرين دراسة حالة من Trio Vibe في شبكة واحدة قابلة للفلترة حسب الخدمة، وبعدها أرشيف صور القطاعات ولوجوهات الشركات.",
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
  const { service } = Route.useSearch();
  const navigate = Route.useNavigate();
  const ar = content.lang === "ar";

  const onFilterChange = (filter: CaseFilter) => {
    void navigate({
      search: (prev) => ({ ...prev, service: filter === "all" ? undefined : filter }),
      replace: true,
      resetScroll: false,
    });
  };

  return (
    <main className="page-top">
      {/* Buzzing-style editorial hero: oversized title, live counter,
          the cases start immediately below. */}
      <section className="container-site pb-8 pt-10 sm:pb-10 sm:pt-14">
        <div className="flex flex-wrap items-center gap-3">
          <p className="tag-outline min-h-9 px-4">{ar ? "معرض الأعمال" : "Portfolio"}</p>
          <p className="text-sm font-semibold text-muted-foreground">
            <bdi dir="ltr" className="bidi-num text-primary">
              {caseStudies.length}
            </bdi>{" "}
            {ar ? "دراسة حالة" : "case studies"}
            <span aria-hidden className="mx-2 text-primary">
              ·
            </span>
            <bdi dir="ltr" className="bidi-num text-primary">
              {serviceAreas.length}
            </bdi>{" "}
            {ar ? "خدمات" : "services"}
          </p>
        </div>
        <h1 className="type-display mt-4 max-w-6xl">
          {ar ? "الشغل نفسه، من غير لف." : "The work itself, no detours."}
        </h1>
        <p className="type-lead mt-4 max-w-3xl text-muted-foreground">
          {ar
            ? "عشرين دراسة حالة — فلتر بالخدمة وافتح الحالة اللي تهمك. وبعدها أرشيف الصور واللوجوهات."
            : "Twenty case studies — filter by service and open the case you care about. The image and logo archive follows."}
        </p>
      </section>

      <section
        id="case-studies"
        aria-labelledby="case-studies-title"
        className="container-site scroll-mt-36 border-t border-primary/25 pb-16 pt-10 sm:pb-20"
      >
        <p className="eyebrow">{ar ? "دراسات الحالة" : "Case studies"}</p>
        <AnimatedHeading
          id="case-studies-title"
          text={ar ? "حالات حقيقية، بنتائجها" : "Real cases, with their results"}
          className="type-title mb-6 mt-2 max-w-4xl text-foreground sm:mb-8"
        />
        <CaseGrid lang={content.lang} filter={service ?? "all"} onFilterChange={onFilterChange} />
      </section>

      <section
        id="work-archive"
        aria-labelledby="work-archive-title"
        className="container-site scroll-mt-36 border-t border-primary/25 pb-16 pt-10 sm:pb-20"
      >
        <p className="eyebrow">{ar ? "الأرشيف" : "Archive"}</p>
        <AnimatedHeading
          id="work-archive-title"
          text={ar ? "صور ولوجوهات من شغلنا" : "Images and logos from our work"}
          className="type-title mt-2 max-w-4xl"
        />
        <p className="type-lead mb-6 mt-3 max-w-3xl text-muted-foreground sm:mb-8">
          {ar
            ? "عينات تنفيذ بصرية حسب القطاع، وابحث باسم الشركة. دي مش دراسات حالة — القصة الكاملة فوق."
            : "Visual execution samples by sector — search by company name. These are not case studies; the full stories are above."}
        </p>
        <WorkArchive sectors={content.sectors} counts={content.sectorCounts} lang={content.lang} />
      </section>
    </main>
  );
}
