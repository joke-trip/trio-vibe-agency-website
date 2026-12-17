import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Compass,
  Fingerprint,
  Megaphone,
  MonitorSmartphone,
  Shapes,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import type { Lang } from "@/lib/content.types";
import { SectionShell } from "@/components/ui/section-shell";
import {
  caseCoverImage,
  caseStudies,
  serviceAreas,
  type CaseStudy,
  type ServiceAreaId,
} from "@/lib/case-studies";
import { localSrcSet, localThumb } from "@/lib/responsive-image";
import { RouteLink as Link } from "@/components/ui/internal-link";

// Case studies as one open investigation dossier instead of ten identical
// cards: a pinned evidence photo, orange thread and stamp on the board, and a
// compact file drawer underneath for all ten cases. Selecting a file swaps
// the dossier in place (click, swipe, arrows or keyboard), so the section
// stays short on mobile and desktop while every case remains one tap away.
// Scope cases carry no performance claim; performance numbers stay labelled
// source-reported exactly as in the source material.
type Filter = "all" | ServiceAreaId;

// Arabic counted nouns via CLDR plural categories (same pattern as
// src/lib/url.ts): 1 صورة، 2 صورة، 3-10 صور، 11-99 صورةً، 100+ صورة.
const arPlural = new Intl.PluralRules("ar");
function countedWord(
  count: number,
  ar: boolean,
  forms: {
    one: string;
    two: string;
    few: string;
    many: string;
    other: string;
    enOne: string;
    enMany: string;
  },
) {
  if (!ar) return count === 1 ? forms.enOne : forms.enMany;
  return forms[arPlural.select(count) as "one" | "two" | "few" | "many" | "other"] ?? forms.other;
}

const fileWord = (n: number, ar: boolean) =>
  countedWord(n, ar, {
    one: "ملف",
    two: "ملف",
    few: "ملفات",
    many: "ملفًا",
    other: "ملف",
    enOne: "file",
    enMany: "files",
  });

const areaIcons = {
  "marketing-strategy": Compass,
  "branding-design": Shapes,
  "content-digital": Megaphone,
  "websites-apps": MonitorSmartphone,
} as const;

export function CaseStudies({ lang, eyebrow }: { lang: Lang; eyebrow?: string }) {
  const ar = lang === "ar";
  const [filter, setFilter] = useState<Filter>("all");
  const [activeSlug, setActiveSlug] = useState(caseStudies[0]!.slug);
  const railRef = useRef<HTMLDivElement>(null);
  const photoRef = useRef<HTMLElement>(null);
  const dragStart = useRef<number | null>(null);
  const dragged = useRef(false);

  const visible = useMemo(
    () =>
      filter === "all" ? caseStudies : caseStudies.filter((c) => c.serviceAreas.includes(filter)),
    [filter],
  );
  const activeIndex = Math.max(
    0,
    visible.findIndex((c) => c.slug === activeSlug),
  );
  const item = visible[activeIndex] ?? visible[0]!;
  const fileNo = String(caseStudies.indexOf(item) + 1).padStart(2, "0");

  const select = (next: CaseStudy) => setActiveSlug(next.slug);
  const step = (delta: number) => {
    const next = visible[(activeIndex + delta + visible.length) % visible.length]!;
    select(next);
  };
  const applyFilter = (next: Filter) => {
    setFilter(next);
    const list =
      next === "all" ? caseStudies : caseStudies.filter((c) => c.serviceAreas.includes(next));
    if (!list.some((c) => c.slug === activeSlug)) setActiveSlug(list[0]!.slug);
  };

  // Entering the page or switching language always starts on the first
  // card with no filter; the component stays mounted across a language
  // switch, so state would otherwise keep the previous file.
  useEffect(() => {
    setFilter("all");
    setActiveSlug(caseStudies[0]!.slug);
    const rail = railRef.current;
    if (rail) rail.scrollLeft = 0;
  }, [lang]);

  // Keep the open file visible inside the drawer without moving the page.
  // The first file sits at the drawer's start edge: jump straight there
  // instead of smooth-centring it (which also fought the reset above).
  useEffect(() => {
    const rail = railRef.current;
    const tab = rail?.querySelector<HTMLElement>(`[data-case-tab="${item.slug}"]`);
    if (!rail || !tab) return;
    if (activeIndex === 0) {
      rail.scrollLeft = 0;
      return;
    }
    if (typeof rail.scrollTo !== "function") return;
    rail.scrollTo({
      left: tab.offsetLeft - rail.clientWidth / 2 + tab.clientWidth / 2,
      behavior: "smooth",
    });
  }, [item.slug, activeIndex]);

  // Gentle evidence-photo tilt, fine pointers only, transform written
  // directly to the element (no React re-render per pointer move).
  const tilt = (event: React.PointerEvent<HTMLElement>) => {
    const el = photoRef.current;
    if (!el || event.pointerType !== "mouse") return;
    const rect = el.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    el.style.transform = `perspective(900px) rotateX(${(-y * 5).toFixed(2)}deg) rotateY(${(x * 7).toFixed(2)}deg) rotate(-1.1deg)`;
  };
  const untilt = () => {
    if (photoRef.current) photoRef.current.style.transform = "";
  };

  const headlineMetrics = item.metrics.length
    ? [item.metrics[1], item.metrics[2], item.metrics[3]].filter(Boolean)
    : [];

  const activeArea = serviceAreas.find((area) => area.id === filter);

  return (
    <SectionShell
      id="case-studies"
      className="scroll-mt-36"
      eyebrow={eyebrow ?? (ar ? "دراسات الحالة" : "Case studies")}
      title={ar ? "افتح ملفًا. شاهد الدليل بنفسك." : "Open a file. See the evidence yourself."}
      sub={
        ar
          ? "عشرين دراسة حالة مرتبة حسب خدماتنا الأربع. ابدأ بالخدمة اللي محتاجها، وكل ملف يوضح خدمته الأساسية والخدمات المرتبطة بيه."
          : "Twenty case studies organised by our four service areas. Start with the service you need; each file shows its primary and connected services."
      }
    >
      <div
        className="case-dossier"
        onKeyDown={(event) => {
          if (event.key === "ArrowRight") step(ar ? -1 : 1);
          if (event.key === "ArrowLeft") step(ar ? 1 : -1);
        }}
      >
        <div
          className="mb-4 grid grid-cols-2 gap-2 lg:grid-cols-4"
          role="group"
          aria-label={ar ? "أقسام دراسات الحالة حسب الخدمة" : "Case-study service areas"}
        >
          {serviceAreas.map((area) => {
            const Icon = areaIcons[area.id];
            const count = caseStudies.filter((c) => c.serviceAreas.includes(area.id)).length;
            return (
              <button
                key={area.id}
                type="button"
                aria-pressed={filter === area.id}
                onClick={() => applyFilter(filter === area.id ? "all" : area.id)}
                className={`min-h-11 rounded-2xl border p-3 text-start transition-colors sm:p-4 ${filter === area.id ? "border-primary bg-primary/10" : "border-border bg-card hover:border-primary/60"}`}
              >
                <span className="flex items-center justify-between gap-2">
                  <Icon aria-hidden className="size-5 text-primary" />
                  <span className="inline-flex items-baseline gap-1 text-xs font-bold text-muted-foreground">
                    <bdi dir="ltr">{count}</bdi> <span>{fileWord(count, ar)}</span>
                  </span>
                </span>
                <span className="mt-2 block font-display font-bold">
                  {ar ? area.title_ar : area.title_en}
                </span>
                <span className="mt-1 hidden text-[13px] leading-5 text-muted-foreground sm:block">
                  {ar ? area.body_ar : area.body_en}
                </span>
              </button>
            );
          })}
        </div>
        <p className="mb-3 text-sm leading-6 text-muted-foreground" role="status">
          {activeArea
            ? ar
              ? `تعرض الآن ملفات ${activeArea.title_ar}. بعض المشروعات تظهر في أكثر من قسم لأنها جمعت أكثر من خدمة.`
              : `Showing ${activeArea.title_en} files. Integrated projects can appear in more than one area.`
            : ar
              ? "كل الملفات ظاهرة. اختار خدمة عشان نضيّق الدليل على احتياجك."
              : "All files are visible. Choose a service to narrow the evidence to your need."}
        </p>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            aria-pressed={filter === "all"}
            onClick={() => applyFilter("all")}
            className={`min-h-11 rounded-full border px-4 text-sm font-semibold transition-colors motion-reduce:transition-none ${filter === "all" ? "btn-chip-active" : "btn-chip"}`}
          >
            <bdi>{ar ? "كل الملفات" : "All files"}</bdi>{" "}
            <span className="ms-1.5 inline-flex items-baseline gap-1 text-xs opacity-75">
              <bdi dir="ltr">{caseStudies.length}</bdi>
              <span>{fileWord(caseStudies.length, ar)}</span>
            </span>
          </button>
          <div className="flex items-center gap-2">
            <p className="text-sm font-semibold text-muted-foreground" dir="ltr" aria-hidden>
              {activeIndex + 1} / {visible.length}
            </p>
            <button
              type="button"
              onClick={() => step(-1)}
              aria-label={ar ? "الملف السابق" : "Previous file"}
              className="btn-icon"
            >
              <ArrowLeft className="size-5 rtl:-scale-x-100" />
            </button>
            <button
              type="button"
              onClick={() => step(1)}
              aria-label={ar ? "الملف التالي" : "Next file"}
              className="btn-icon"
            >
              <ArrowRight className="size-5 rtl:-scale-x-100" />
            </button>
          </div>
        </div>

        <article
          key={item.slug}
          aria-live="polite"
          aria-label={
            ar ? `ملف قضية ${fileNo}: ${item.client}` : `Case file ${fileNo}: ${item.client}`
          }
          className="evidence-board case-board relative overflow-hidden rounded-3xl border border-border"
          style={{ touchAction: "pan-y" }}
          onPointerDown={(event) => {
            dragStart.current = event.clientX;
            dragged.current = false;
          }}
          onPointerMove={(event) => {
            if (dragStart.current !== null && Math.abs(event.clientX - dragStart.current) > 10)
              dragged.current = true;
          }}
          onPointerUp={(event) => {
            if (dragStart.current === null) return;
            const dx = event.clientX - dragStart.current;
            dragStart.current = null;
            if (Math.abs(dx) < 56) return;
            step(ar ? (dx > 0 ? 1 : -1) : dx < 0 ? 1 : -1);
          }}
          onPointerCancel={() => {
            dragStart.current = null;
          }}
          onClickCapture={(event) => {
            if (dragged.current) {
              event.preventDefault();
              event.stopPropagation();
              dragged.current = false;
            }
          }}
        >
          <div aria-hidden className="evidence-string case-thread" />
          <span aria-hidden className="case-folder-tab">
            {ar ? (
              <>
                ملف قضية <bdi dir="ltr">{fileNo}</bdi>
              </>
            ) : (
              <>
                Case file <bdi dir="ltr">{fileNo}</bdi>
              </>
            )}
          </span>
          <span aria-hidden className="evidence-stamp case-stamp end-4 top-5 sm:end-8">
            {item.kind === "performance"
              ? ar
                ? "أرقام المصدر"
                : "Source figures"
              : ar
                ? "نطاق موثق"
                : "Verified scope"}
          </span>

          <div className="relative z-[1] grid items-start gap-5 px-4 pb-6 pt-16 sm:px-8 lg:grid-cols-[1.02fr_0.98fr] lg:gap-10 lg:px-12 lg:pb-9 lg:pt-20">
            <figure
              ref={photoRef}
              className="case-photo relative z-0 mx-auto w-full max-w-[34rem]"
              onPointerMove={tilt}
              onPointerLeave={untilt}
            >
              <span
                aria-hidden
                className="evidence-pin start-1/2 top-2 z-10 -translate-x-1/2 rtl:translate-x-1/2"
              />
              <span aria-hidden className="case-tape" />
              <img
                src={localThumb(caseCoverImage(item, ar))}
                srcSet={localSrcSet(caseCoverImage(item, ar))}
                sizes="(max-width: 640px) 92vw, 576px"
                fetchPriority="low"
                alt={ar ? item.alt_ar : item.alt_en}
                width={1440}
                height={900}
                loading="lazy"
                decoding="async"
                draggable={false}
                className="aspect-[16/10] w-full select-none rounded-[4px] bg-[radial-gradient(120%_120%_at_50%_0%,oklch(26%_0.02_45),oklch(16%_0.01_45))] object-contain object-center"
              />
              <figcaption className="flex items-center justify-between gap-3 px-1 pt-2.5 text-[13px] font-semibold text-[#3d2c1c]">
                <bdi className="[unicode-bidi:plaintext]">{item.client}</bdi>
                <span className="[unicode-bidi:plaintext]">
                  {ar ? item.market_ar : item.market_en}
                </span>
              </figcaption>
            </figure>

            <div className="relative z-10 min-w-0 lg:pt-2">
              <p className="text-start text-xs font-bold uppercase ltr:tracking-[0.16em] text-primary [unicode-bidi:plaintext]">
                {ar ? item.sector_ar : item.sector_en} · {ar ? item.duration_ar : item.duration_en}
              </p>
              <h3 className="mt-2 font-display text-[clamp(1.5rem,3.5vw,2.25rem)] font-black leading-[1.15] rtl:leading-[1.35] [unicode-bidi:plaintext]">
                {item.client}
              </h3>
              <p className="mt-1.5 font-display text-lg font-semibold leading-7 text-foreground/92 [unicode-bidi:plaintext]">
                {ar ? item.title_ar : item.title_en}
              </p>
              <p className="mt-2.5 line-clamp-3 max-w-xl text-[15px] leading-7 text-muted-foreground [unicode-bidi:plaintext]">
                {ar ? item.summary_ar : item.summary_en}
              </p>

              <div
                className="mt-4 flex flex-wrap gap-1.5"
                aria-label={ar ? "خدمات هذا الملف" : "Services in this file"}
              >
                {item.serviceAreas.map((areaId) => {
                  const area = serviceAreas.find((a) => a.id === areaId)!;
                  const Icon = areaIcons[areaId];
                  return (
                    <span
                      key={areaId}
                      className={`inline-flex min-h-8 items-center gap-1.5 rounded-full border px-2.5 text-xs font-semibold ${areaId === item.primaryServiceArea ? "border-primary bg-primary/10 text-primary" : "border-border text-muted-foreground"}`}
                    >
                      <Icon aria-hidden className="size-3.5" />
                      {ar ? area.title_ar : area.title_en}
                      {areaId === item.primaryServiceArea
                        ? ar
                          ? " · الأساسية"
                          : " · primary"
                        : ""}
                    </span>
                  );
                })}
              </div>

              {headlineMetrics.length ? (
                <dl className="mt-5 grid grid-cols-3 gap-3 border-y border-dashed border-white/15 py-4">
                  {headlineMetrics.map((metric, i) => (
                    <div
                      key={metric!.value + metric!.label_en}
                      className="case-metric"
                      style={{ animationDelay: `${120 + i * 90}ms` }}
                    >
                      <dd
                        className="font-display text-[clamp(1.35rem,4.5vw,2.1rem)] font-black leading-none text-primary"
                        dir="ltr"
                      >
                        <bdi>{metric!.value}</bdi>
                      </dd>
                      <dt className="mt-1.5 text-[13px] leading-5 text-muted-foreground">
                        {ar ? metric!.label_ar : metric!.label_en}
                      </dt>
                    </div>
                  ))}
                </dl>
              ) : (
                <p className="mt-5 flex items-start gap-2.5 border-y border-dashed border-white/15 py-4 text-[15px] font-semibold leading-7">
                  <Fingerprint aria-hidden className="mt-1 size-5 shrink-0 text-primary" />
                  <span className="[unicode-bidi:plaintext]">
                    {ar ? item.services_ar : item.services_en}
                  </span>
                </p>
              )}

              <div className="mt-5 flex flex-wrap items-center gap-3">
                <Link
                  to="/$lang/work/case/$slug"
                  params={{ lang, slug: item.slug }}
                  className="inline-flex min-h-12 items-center gap-1.5 rounded-full px-6 font-semibold btn-primary"
                >
                  {ar ? "افتح الملف كاملًا" : "Open the full file"}
                  <ArrowUpRight aria-hidden className="size-4 rtl:-scale-x-100" />
                </Link>
                <button
                  type="button"
                  onClick={() => step(1)}
                  className="inline-flex min-h-12 items-center px-2 font-semibold text-primary underline-offset-4 hover:underline"
                >
                  {ar ? "الملف التالي" : "Next file"}
                </button>
              </div>
            </div>
          </div>

          <div aria-hidden className="case-progress">
            <span style={{ transform: `scaleX(${(activeIndex + 1) / visible.length})` }} />
          </div>
        </article>

        <div
          ref={railRef}
          className="case-drawer no-scrollbar mt-3 flex gap-2.5 overflow-x-auto pb-1"
          role="group"
          aria-label={ar ? "درج ملفات القضايا" : "Case file drawer"}
        >
          {visible.map((c) => {
            const active = c.slug === item.slug;
            const no = String(caseStudies.indexOf(c) + 1).padStart(2, "0");
            return (
              <button
                key={c.slug}
                type="button"
                data-case-tab={c.slug}
                aria-current={active}
                onClick={() => select(c)}
                className={`case-tab group relative w-[8.75rem] shrink-0 overflow-hidden rounded-xl border text-start transition-[border-color,transform,opacity] duration-200 motion-reduce:transition-none sm:w-44 ${
                  active
                    ? "border-primary opacity-100"
                    : "border-border opacity-70 hover:-translate-y-0.5 hover:border-primary/50 hover:opacity-100"
                }`}
              >
                <span className="relative block overflow-hidden">
                  <img
                    src={localThumb(caseCoverImage(c, ar))}
                    alt=""
                    aria-hidden
                    width={352}
                    height={198}
                    loading="lazy"
                    decoding="async"
                    fetchPriority="low"
                    draggable={false}
                    className="aspect-[16/9] w-full select-none bg-[radial-gradient(120%_120%_at_50%_0%,oklch(26%_0.02_45),oklch(16%_0.01_45))] object-contain object-center"
                  />
                  <span
                    aria-hidden
                    className={`absolute start-2 top-2 size-2 rounded-full shadow-[0_0_0_3px_oklch(72.3%_0.181_48.5/0.25)] ${active ? "bg-primary" : "bg-black/70 ring-1 ring-primary/50"}`}
                  />
                  <span
                    aria-hidden
                    className="absolute bottom-1.5 end-2 rounded bg-black/75 px-1.5 py-0.5 font-display text-xs font-black text-primary"
                    dir="ltr"
                  >
                    {no}
                  </span>
                </span>
                <span className="block bg-card px-2.5 py-2">
                  <bdi className="block text-sm font-bold leading-snug [unicode-bidi:plaintext]">
                    {c.client}
                  </bdi>
                  <span className="mt-0.5 block text-[13px] font-medium leading-snug text-muted-foreground">
                    {ar
                      ? serviceAreas.find((a) => a.id === c.primaryServiceArea)?.title_ar
                      : serviceAreas.find((a) => a.id === c.primaryServiceArea)?.title_en}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
        <p className="mt-3 text-center text-sm text-muted-foreground">
          {ar
            ? "اضغط أي ملف أو اسحب اللوحة — كل قضية تُفتح في مكانها"
            : "Select a file or swipe the board — each case opens in place"}
        </p>
      </div>
    </SectionShell>
  );
}
