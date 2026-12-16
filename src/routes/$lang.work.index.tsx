import { createFileRoute } from "@tanstack/react-router";
import { getHomeContent } from "@/lib/home.functions";
import { CaseGrid, type CaseFilter } from "@/components/sections/work/case-grid";
import { WorkArchive } from "@/components/sections/work/work-archive";
import { pageHead, breadcrumbJsonLd } from "@/components/seo/meta";
import { serviceAreas, type ServiceAreaId } from "@/lib/case-studies";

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
  loader: ({ params }) => getHomeContent({ data: { lang: params.lang as "en" | "ar" } }),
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
      {/* Short hero: the cases start immediately below. */}
      <section className="container-site pb-5 pt-8 sm:pt-10">
        <p className="eyebrow">{ar ? "معرض الأعمال" : "Portfolio"}</p>
        <h1 className="mt-2 font-display text-[clamp(1.75rem,4.5vw,2.75rem)] font-bold leading-tight">
          {ar ? "الشغل نفسه، من غير لف." : "The work itself, no detours."}
        </h1>
        <p className="mt-2 max-w-2xl leading-7 text-muted-foreground">
          {ar
            ? "عشرين دراسة حالة ظاهرة كلها — فلتر بالخدمة وافتح الحالة اللي تهمك. وبعدها أرشيف الصور واللوجوهات."
            : "All twenty case studies, visible at once — filter by service and open the case you care about. The image and logo archive follows."}
        </p>
      </section>

      <section
        id="case-studies"
        aria-labelledby="case-studies-title"
        className="container-site scroll-mt-36 pb-12"
      >
        <p className="eyebrow">{ar ? "دراسات الحالة" : "Case studies"}</p>
        <h2
          id="case-studies-title"
          className="mb-5 mt-2 font-display text-[clamp(1.5rem,3.5vw,2.25rem)] font-bold leading-tight text-foreground"
        >
          {ar ? "حالات حقيقية، بنتائجها" : "Real cases, with their results"}
        </h2>
        <CaseGrid lang={content.lang} filter={service ?? "all"} onFilterChange={onFilterChange} />
      </section>

      <section
        id="work-archive"
        aria-labelledby="work-archive-title"
        className="container-site scroll-mt-36 pb-12"
      >
        <p className="eyebrow">{ar ? "الأرشيف" : "Archive"}</p>
        <h2
          id="work-archive-title"
          className="mt-2 font-display text-[clamp(1.5rem,3.5vw,2.25rem)] font-bold leading-tight"
        >
          {ar ? "صور ولوجوهات من شغلنا" : "Images and logos from our work"}
        </h2>
        <p className="mb-5 mt-2 max-w-2xl leading-7 text-muted-foreground">
          {ar
            ? "عينات تنفيذ بصرية حسب القطاع، وابحث باسم الشركة. دي مش دراسات حالة — القصة الكاملة فوق."
            : "Visual execution samples by sector — search by company name. These are not case studies; the full stories are above."}
        </p>
        <WorkArchive sectors={content.sectors} counts={content.sectorCounts} lang={content.lang} />
      </section>
    </main>
  );
}
