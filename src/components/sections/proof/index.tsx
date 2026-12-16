import { ChevronLeft, ChevronRight } from "lucide-react";
import { useRef } from "react";
import type { Lang, Media } from "@/lib/content.types";
import { localized } from "@/lib/content.types";
import type { Tables } from "@/integrations/supabase/types";
import { SectionShell } from "@/components/ui/section-shell";
import { Counter } from "@/components/ui/counter";
import { MediaImage } from "@/components/ui/media-image";
import { Stagger, StaggerItem } from "@/components/ui/reveal";

// Owner-approved headline results (2026-12-13). These intentionally replace
// the older database stats on the home page until the admin data is updated
// to match, so publishing the code is enough to show the approved figures.
const RESULTS = [
  {
    id: "experience",
    value: 4,
    prefix: "+",
    suffix: "",
    minIntegerDigits: 2,
    label_en: "Years of experience",
    label_ar: "سنة خبرة",
  },
  {
    id: "campaigns",
    value: 121,
    prefix: "+",
    suffix: "",
    minIntegerDigits: 1,
    label_en: "Campaigns we've run",
    label_ar: "حملة نفّذناها",
  },
  {
    id: "clients",
    value: 95,
    prefix: "+",
    suffix: "",
    minIntegerDigits: 1,
    label_en: "Clients served",
    label_ar: "عميل عملنا معه",
  },
  {
    id: "ad-spend",
    value: 120,
    prefix: "+$",
    suffix: "K",
    minIntegerDigits: 1,
    label_en: "Ad spend",
    label_ar: "إنفاق إعلاني",
  },
] as const;

function ResultsGrid({ lang, roomy = false }: { lang: Lang; roomy?: boolean }) {
  const ar = lang === "ar";
  return (
    <Stagger className="grid grid-cols-2 border-y border-border lg:grid-cols-4">
      {RESULTS.map((stat, index) => (
        <StaggerItem
          key={stat.id}
          className={`spotlight border-border ${roomy ? "p-5 lg:p-8" : "p-4 sm:p-6 lg:p-8"} ${
            index % 2 === 0 ? "border-e" : ""
          } ${index < 2 ? "border-b lg:border-b-0" : ""} ${index < 3 ? "lg:border-e" : "lg:border-e-0"}`}
        >
          <p className="stat-value font-display text-[clamp(1.7rem,7vw,2.9rem)] font-bold leading-none text-primary">
            <Counter
              value={stat.value}
              prefix={stat.prefix}
              suffix={stat.suffix}
              minIntegerDigits={stat.minIntegerDigits}
              delay={index * 0.09}
              lang={lang}
            />
          </p>
          <p className="mt-3 text-sm font-semibold leading-6 ltr:uppercase ltr:tracking-[0.13em]">
            {ar ? stat.label_ar : stat.label_en}
          </p>
        </StaggerItem>
      ))}
    </Stagger>
  );
}

export function Proof({
  section,
  cases,
  media,
  lang,
  compact = false,
}: {
  section: Tables<"sections">;
  cases: Tables<"cases">[];
  media: Record<string, Media>;
  lang: Lang;
  compact?: boolean;
}) {
  const rowRef = useRef<HTMLDivElement>(null);
  const ar = lang === "ar";
  const scrollRow = (dir: 1 | -1) => {
    const el = rowRef.current;
    if (!el) return;
    const rtl = getComputedStyle(el).direction === "rtl";
    el.scrollBy({ left: dir * (rtl ? -1 : 1) * Math.min(el.clientWidth * 0.85, 480), behavior: "smooth" });
  };

  if (compact) {
    return (
      <section id="proof" className="relative py-3 sm:py-6">
        <div className="container-site">
          <h2 className="eyebrow mb-5">{ar ? "01 — النتائج" : "01 — Results"}</h2>
          <ResultsGrid lang={lang} />
        </div>
      </section>
    );
  }

  return (
    <SectionShell
      id="proof"
      eyebrow={localized(section, "eyebrow", lang)}
      title={localized(section, "headline", lang)}
      sub={localized(section, "sub", lang)}
    >
      <ResultsGrid lang={lang} roomy />
      <div className="mt-10 flex items-center justify-between gap-3 sm:mt-14">
        <p className="text-[13px] font-semibold uppercase ltr:tracking-[0.14em] text-muted-foreground">
          {ar ? "اسحب لتصفّح الحالات" : "Drag to browse the cases"}
        </p>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => scrollRow(-1)}
            aria-label={ar ? "الحالة السابقة" : "Previous case"}
            className="grid size-11 place-items-center rounded-full border border-border text-muted-foreground transition-colors hover:border-primary hover:text-primary"
          >
            <ChevronLeft className="size-5 rtl:-scale-x-100" />
          </button>
          <button
            type="button"
            onClick={() => scrollRow(1)}
            aria-label={ar ? "الحالة التالية" : "Next case"}
            className="grid size-11 place-items-center rounded-full border border-border text-muted-foreground transition-colors hover:border-primary hover:text-primary"
          >
            <ChevronRight className="size-5 rtl:-scale-x-100" />
          </button>
        </div>
      </div>
      <div
        ref={rowRef}
        className="no-scrollbar mt-5 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-ps-1 scroll-pe-6 pb-2 pe-1 sm:gap-5"
      >
        {cases.map((item, index) => (
          <article
            key={item.id}
            className="group w-[82vw] max-w-md shrink-0 snap-start overflow-hidden rounded-2xl border border-border bg-card transition-colors hover:border-primary/50 sm:w-[52vw] lg:w-[36vw]"
          >
            <MediaImage
              media={item.media_id ? media[item.media_id] : null}
              lang={lang}
              eager={index === 0}
              contain
              className="aspect-[4/3]! border-b border-border"
              sizes="(max-width: 640px) 82vw, 36vw"
            />
            <div className="p-5 sm:p-6">
              <p className="eyebrow">{localized(item, "category", lang)}</p>
              <h3 className="mt-3 font-display text-2xl font-bold sm:text-3xl">{localized(item, "title", lang)}</h3>
              <p className="mt-3 text-base leading-8 text-muted-foreground [unicode-bidi:plaintext] sm:mt-4">
                {localized(item, "description", lang)}
              </p>
              <p
                className="mt-5 border-t border-border pt-4 font-display text-xl font-bold text-primary [unicode-bidi:plaintext] sm:mt-6 sm:pt-5 sm:text-2xl"
                dir="auto"
              >
                <bdi>{localized(item, "metric", lang)}</bdi>
              </p>
            </div>
          </article>
        ))}
        <div aria-hidden className="w-2 shrink-0 sm:w-4" />
      </div>
    </SectionShell>
  );
}
