import { ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";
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

type ResultStat = (typeof RESULTS)[number];

function finalValue(stat: ResultStat) {
  const digits = stat.value.toLocaleString("en-US", {
    minimumIntegerDigits: stat.minIntegerDigits,
  });
  return `${stat.prefix}${digits}${stat.suffix}`;
}

// Static final value with the counter's own classes, so swapping it in
// is invisible when the count-up already landed on the same number.
function FinalValue({ stat, lang }: { stat: ResultStat; lang: Lang }) {
  const digits = stat.value.toLocaleString("en-US", {
    minimumIntegerDigits: stat.minIntegerDigits,
  });
  return (
    <span className="stat-counter is-landed" dir={lang === "ar" ? "rtl" : "ltr"}>
      <span className="sr-only">{finalValue(stat)}</span>
      <span aria-hidden className="stat-live" dir="ltr">
        <span className="stat-sym">{stat.prefix}</span>
        <span dir="ltr" className="bidi-num stat-num">
          {digits}
        </span>
        {stat.suffix ? (
          <span className="stat-tail" dir="ltr">
            {stat.suffix}
          </span>
        ) : null}
      </span>
    </span>
  );
}

function ResultsGrid({ lang }: { lang: Lang }) {
  const ar = lang === "ar";
  const gridRef = useRef<HTMLDivElement>(null);
  // Final-value guarantee: Counter renders the final value for SSR/no-JS
  // and reduced motion, but on the client it zeroes before first paint
  // and counts up in view — if that animation never runs or never
  // lands, the strip would sit on 0. Once the strip has been visible
  // longer than the count-up needs (1.6s + up to 0.3s stagger), swap
  // every counter for its static final value; a landed counter swaps
  // to the identical number, a stuck one is rescued. Without
  // IntersectionObserver the same swap happens on a plain timer.
  const [settled, setSettled] = useState(false);
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const arm = () => {
      timer = setTimeout(() => setSettled(true), 3000);
    };
    const el = gridRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      arm();
      return () => clearTimeout(timer);
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          arm();
          observer.disconnect();
        }
      },
      { threshold: 0.2 },
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      clearTimeout(timer);
    };
  }, []);
  return (
    <div ref={gridRef}>
      <Stagger className="results-strip grid grid-cols-2 gap-3 px-3 py-5 sm:gap-4 sm:px-6 sm:py-7 lg:grid-cols-4 lg:py-8">
        {RESULTS.map((stat, index) => (
          <StaggerItem
            key={stat.id}
            className="border border-white/10 bg-black/30 px-2 py-6 text-center sm:py-8"
          >
            <p className="stat-value font-display font-bold leading-none text-primary">
              {settled ? (
                <FinalValue stat={stat} lang={lang} />
              ) : (
                <Counter
                  value={stat.value}
                  prefix={stat.prefix}
                  suffix={stat.suffix}
                  minIntegerDigits={stat.minIntegerDigits}
                  delay={(index % 4) * 0.1}
                  duration={1.6}
                  lang={lang}
                />
              )}
            </p>
            <p className="mt-2 text-[13px] font-medium leading-6 text-muted-foreground sm:text-sm ltr:uppercase ltr:tracking-[0.13em]">
              {ar ? stat.label_ar : stat.label_en}
            </p>
          </StaggerItem>
        ))}
      </Stagger>
    </div>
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
    el.scrollBy({
      left: dir * (rtl ? -1 : 1) * Math.min(el.clientWidth * 0.85, 480),
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
    });
  };

  if (compact) {
    return (
      <section id="proof" className="relative section-rhythm-compact">
        <div className="container-site">
          <h2 className="eyebrow proof-eyebrow mb-5">
            {ar ? "Trio Vibe بالأرقام" : "Trio Vibe in numbers"}
          </h2>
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
      <ResultsGrid lang={lang} />
      <div className="mt-10 flex items-center justify-between gap-3 sm:mt-14">
        <p className="text-[13px] font-semibold uppercase ltr:tracking-[0.14em] text-muted-foreground">
          {ar ? "اسحب لتصفّح الحالات" : "Drag to browse the cases"}
        </p>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => scrollRow(-1)}
            aria-label={ar ? "الحالة السابقة" : "Previous case"}
            className="btn-icon"
          >
            <ChevronLeft className="size-5 rtl:-scale-x-100" />
          </button>
          <button
            type="button"
            onClick={() => scrollRow(1)}
            aria-label={ar ? "الحالة التالية" : "Next case"}
            className="btn-icon"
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
            className="group w-[82vw] max-w-md shrink-0 snap-start overflow-hidden card-surface transition-colors hover:border-primary/50 sm:w-[52vw] lg:w-[36vw]"
          >
            <MediaImage
              media={item.media_id ? media[item.media_id] : null}
              lang={lang}
              contain
              className="aspect-[4/3]! border-b border-border"
              sizes="(max-width: 640px) 82vw, 36vw"
            />
            <div className="card-pad">
              <p className="eyebrow">{localized(item, "category", lang)}</p>
              <h3 className="type-card-title mt-3">{localized(item, "title", lang)}</h3>
              <p className="mt-3 text-base leading-8 text-muted-foreground [unicode-bidi:plaintext] sm:mt-4">
                {localized(item, "description", lang)}
              </p>
              <p
                className="mt-5 border-t border-border pt-4 type-card-title text-primary [unicode-bidi:plaintext] sm:mt-6 sm:pt-5"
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
