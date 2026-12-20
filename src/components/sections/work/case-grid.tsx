import { ArrowUpRight, RotateCcw } from "lucide-react";
import type { Lang } from "@/lib/content.types";
import { caseCoverImage, caseStudies, serviceAreas, type ServiceAreaId } from "@/lib/case-studies";
import { localSrcSet, localThumb } from "@/lib/responsive-image";
import { RouteLink as Link } from "@/components/ui/internal-link";
import { Reveal } from "@/components/ui/reveal";

// Portfolio case grid (simplification 2026-12-16): every case visible at
// once as one unified card — image, sector, market, name, one result
// line, case link. One filter only (service area) with an active state,
// a results count and a reset; the route owns the filter value so it
// lives in the URL (?service=…). The dossier carousel, file drawer,
// drag/swipe stepping and the four big service-nav cards that used to
// sit on this page are gone. Card result lines use plain customer
// wording (no internal "reported in source" phrasing, no investment
// figure as the headline); scope cases show their delivered services
// instead of an invented number. No reveal/opacity wrapper and no
// masked scroll strip: filter and cards are plainly visible on mobile.
export type CaseFilter = "all" | ServiceAreaId;

// Arabic counted nouns via CLDR plural categories (same pattern as
// src/lib/url.ts): 1 حالة، 2 حالة، 3-10 حالات، 11-99 حالةً، 100+ حالة.
const arPlural = new Intl.PluralRules("ar");
function caseWord(count: number, ar: boolean): string {
  if (!ar) return count === 1 ? "case" : "cases";
  const forms = { one: "حالة", two: "حالة", few: "حالات", many: "حالةً", other: "حالة" };
  return forms[arPlural.select(count) as keyof typeof forms] ?? forms.other;
}

// Headline metric for a card: first result figure, never the
// investment line, with internal source phrasing stripped for display.
function cardMetric(item: (typeof caseStudies)[number], ar: boolean) {
  const metric =
    item.metrics.find((m) => !/investment|استثمار/.test(m.label_en + m.label_ar)) ??
    item.metrics[0];
  if (!metric) return null;
  const label = (ar ? metric.label_ar : metric.label_en)
    .replace(/\s*(?:reported in source|in source)$/i, "")
    .replace(/^reported\s+/i, "")
    .replace(/\s*مُبلَّغ(?:ة|ون)? في المصدر$/, "")
    .trim();
  return { value: metric.value, label };
}

export function CaseGrid({
  lang,
  filter,
  onFilterChange,
}: {
  lang: Lang;
  filter: CaseFilter;
  onFilterChange: (filter: CaseFilter) => void;
}) {
  const ar = lang === "ar";
  const visible =
    filter === "all" ? caseStudies : caseStudies.filter((c) => c.serviceAreas.includes(filter));
  const filtering = filter !== "all";

  const chipClass = (active: boolean) =>
    `inline-flex min-h-12 min-w-0 items-center justify-center gap-2 whitespace-normal rounded-full px-5 py-2.5 text-center text-sm font-semibold leading-snug ${active ? "btn-chip-active" : "btn-chip"}`;

  return (
    <div>
      {/* The one filter: service area, active state + count per chip. */}
      <div
        className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap panel-surface-soft p-3 sm:p-4"
        role="group"
        aria-label={ar ? "فلترة دراسات الحالة حسب الخدمة" : "Filter case studies by service"}
      >
        <button
          type="button"
          aria-pressed={!filtering}
          onClick={() => onFilterChange("all")}
          className={chipClass(!filtering)}
        >
          <bdi>{ar ? "كل الحالات" : "All cases"}</bdi>
          <bdi dir="ltr" className="bidi-num text-xs opacity-80">
            {caseStudies.length}
          </bdi>{" "}
          <span className="sr-only">{caseWord(caseStudies.length, ar)}</span>
        </button>
        {serviceAreas.map((area, areaIndex) => {
          const count = caseStudies.filter((c) => c.serviceAreas.includes(area.id)).length;
          const active = filter === area.id;
          return (
            <button
              key={area.id}
              type="button"
              aria-pressed={active}
              onClick={() => onFilterChange(active ? "all" : area.id)}
              className={`${chipClass(active)} ${(serviceAreas.length + 1) % 2 === 1 && areaIndex === serviceAreas.length - 1 ? "col-span-2 w-[calc((100%-0.5rem)/2)] justify-self-center sm:col-span-1 sm:w-auto" : ""}`}
            >
              <bdi>{ar ? area.title_ar : area.title_en}</bdi>
              <bdi dir="ltr" className="bidi-num text-xs opacity-80">
                {count}
              </bdi>{" "}
              <span className="sr-only">{caseWord(count, ar)}</span>
            </button>
          );
        })}
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2">
        <p
          className="type-body font-semibold text-muted-foreground"
          role="status"
          aria-live="polite"
        >
          {ar ? (
            <>
              عرض <span className="bidi-num font-semibold text-foreground">{visible.length}</span>{" "}
              من{" "}
              <span className="bidi-num font-semibold text-foreground">{caseStudies.length}</span>{" "}
              {caseWord(caseStudies.length, ar)}
            </>
          ) : (
            <>
              Showing{" "}
              <span className="bidi-num font-semibold text-foreground">{visible.length}</span> of{" "}
              <span className="bidi-num font-semibold text-foreground">{caseStudies.length}</span>{" "}
              cases
            </>
          )}
        </p>
        {filtering ? (
          <button
            type="button"
            onClick={() => onFilterChange("all")}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-full px-3 text-sm font-bold text-[oklch(81.2%_0.135_62)] underline underline-offset-4 transition-colors motion-reduce:transition-none"
          >
            <RotateCcw aria-hidden className="size-4 rtl:-scale-x-100" />
            {ar ? "إعادة تعيين الفلتر" : "Reset filter"}
          </button>
        ) : null}
      </div>

      {/* One grid, every matching case visible — no carousel, no drawer. */}
      <ul className="grid-cards mt-6 grid grid-cols-1 lg:grid-cols-2">
        {visible.map((item, index) => {
          const metric = cardMetric(item, ar);
          return (
            <Reveal
              as="li"
              key={item.slug}
              delay={Math.min(index % 4, 3) * 0.06}
              className="min-w-0"
            >
              <Link
                to="/$lang/work/case/$slug"
                params={{ lang, slug: item.slug }}
                className="card-lift group flex h-full flex-col overflow-hidden card-accent bg-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary motion-reduce:transition-none motion-reduce:hover:translate-y-0"
              >
                <span className="block overflow-hidden bg-[radial-gradient(120%_120%_at_50%_0%,oklch(26%_0.02_45),oklch(16%_0.01_45))] p-1">
                  <img
                    src={localThumb(caseCoverImage(item, ar))}
                    srcSet={localSrcSet(caseCoverImage(item, ar))}
                    sizes="(max-width: 640px) 92vw, (max-width: 1024px) 92vw, 640px"
                    alt={ar ? item.alt_ar : item.alt_en}
                    width={1440}
                    height={900}
                    loading="lazy"
                    decoding="async"
                    fetchPriority="low"
                    draggable={false}
                    className="aspect-[16/10] w-full select-none object-contain object-center transition-transform duration-500 group-hover:scale-[1.02] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                  />
                </span>
                <span className="flex flex-1 flex-col p-5 text-start sm:p-7">
                  <span
                    aria-hidden
                    dir="ltr"
                    className="mb-3 inline-flex w-fit items-center rounded-full border border-primary/40 px-3 py-1 text-xs font-black tracking-[0.18em] text-primary"
                  >
                    {String(index + 1).padStart(2, "0")} / {String(visible.length).padStart(2, "0")}
                  </span>
                  <span className="block min-h-5 text-start text-[13px] font-bold uppercase leading-5 ltr:tracking-[0.14em] text-muted-foreground [unicode-bidi:isolate]">
                    {ar ? item.sector_ar : item.sector_en}
                    <span aria-hidden className="mx-1.5 text-primary">
                      ·
                    </span>
                    {ar ? item.market_ar : item.market_en}
                  </span>
                  <h3 className="type-title mt-2 text-start text-foreground [unicode-bidi:isolate]">
                    <bdi>{item.client}</bdi>
                  </h3>
                  <span className="type-body mt-3 line-clamp-3 min-h-12 text-start text-muted-foreground [unicode-bidi:isolate]">
                    {metric ? (
                      <>
                        <bdi dir="ltr" className="font-display text-xl font-black text-primary">
                          {metric.value}
                        </bdi>{" "}
                        {metric.label}
                      </>
                    ) : ar ? (
                      item.services_ar
                    ) : (
                      item.services_en
                    )}
                  </span>
                  <span className="mt-auto inline-flex min-h-11 items-center gap-2 self-start pt-5 text-start text-base font-bold text-primary">
                    {ar ? "افتح الحالة" : "Open the case"}
                    <ArrowUpRight
                      aria-hidden
                      className="size-4 transition-transform group-hover:-translate-y-0.5 motion-reduce:transition-none rtl:-scale-x-100"
                    />
                  </span>
                </span>
              </Link>
            </Reveal>
          );
        })}
      </ul>

      {visible.length === 0 ? (
        <div className="mt-5 rounded-2xl border border-border p-8 text-center">
          <p className="text-muted-foreground">
            {ar ? "لا حالات في هذه الخدمة بعد." : "No cases in this service yet."}
          </p>
          <button
            type="button"
            onClick={() => onFilterChange("all")}
            className="mt-4 inline-flex min-h-11 items-center rounded-full px-5 text-sm font-semibold btn-secondary"
          >
            {ar ? "إظهار كل الحالات" : "Show all cases"}
          </button>
        </div>
      ) : null}
    </div>
  );
}
