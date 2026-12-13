import { ChevronLeft, ChevronRight } from "lucide-react";
import { useRef } from "react";
import type { Lang, Media } from "@/lib/content.types";
import { localized } from "@/lib/content.types";
import type { Tables } from "@/integrations/supabase/types";
import { SectionShell } from "@/components/ui/section-shell";
import { Counter } from "@/components/ui/counter";
import { MediaImage } from "@/components/ui/media-image";
import { Stagger, StaggerItem } from "@/components/ui/reveal";

// Proof renders stats and cases from their database tables.
// 12x = documented ROAS (stat/hero). 33x = the recorded *return* on the
// Reflection Point case, labelled "Return" in its metric - a different
// measure, not a second ROAS figure. Approved numbers are unchanged.
export function Proof({ section, stats, cases, media, lang, compact = false }: { section: Tables<"sections">; stats: Tables<"stats">[]; cases: Tables<"cases">[]; media: Record<string, Media>; lang: Lang; compact?: boolean }) {
  const rowRef = useRef<HTMLDivElement>(null);
  const ar = lang === "ar";
  const scrollRow = (dir: 1 | -1) => {
    const el = rowRef.current;
    if (!el) return;
    const rtl = getComputedStyle(el).direction === "rtl";
    el.scrollBy({ left: dir * (rtl ? -1 : 1) * Math.min(el.clientWidth * 0.85, 480), behavior: "smooth" });
  };
  if (compact) return <section id="proof" className="relative py-10 sm:py-14"><div className="container-site">
    <h2 className="eyebrow mb-5">{ar ? "01 — النتائج" : "01 — Proof"}</h2>
    <Stagger className="grid grid-cols-2 border-y border-border lg:grid-cols-4">
      {stats.map((stat) => <StaggerItem key={stat.id} className="spotlight border-border p-4 odd:border-e lg:border-e lg:p-8"><p className="stat-value font-display text-[clamp(1.7rem,7vw,2.9rem)] font-bold leading-none text-primary"><Counter value={Number(stat.value)} prefix={stat.prefix} suffix={stat.suffix} lang={lang} /></p><p className="mt-3 text-[10px] font-semibold uppercase ltr:tracking-[0.13em]">{localized(stat, "label", lang)}</p></StaggerItem>)}
    </Stagger>
    <p className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-muted-foreground">
      <span className="text-[11px] font-semibold uppercase ltr:tracking-[0.14em] text-primary">{ar ? "حالات موثقة" : "Documented cases"}</span>
      {cases.map((item) => <span key={item.id} className="flex items-center gap-3"><span className="[unicode-bidi:plaintext]">{localized(item, "title", lang)}</span><i aria-hidden className="size-1 rounded-full bg-primary/60" /></span>)}
    </p>
    <p className="mt-3 text-xs leading-6 text-muted-foreground [unicode-bidi:plaintext]">{ar ? "12× هي ROAS موثقة، و33× عائد مسجل على حالة Reflection Point — مقياسان مختلفان. و4+ حملات موثقة بالأسماء، بينما بطاقات الأعمال المختارة أسفلها 6 (الحالات الأربع + عملان)." : "12× is a documented ROAS; 33× is the recorded return on the Reflection Point case — two different measures. 4+ is the named documented campaigns; the 6 selected-work cards below are those 4 cases plus 2 pieces."}</p>
  <p className="mt-2 text-xs leading-6 text-muted-foreground">{ar ? "الدليل: كل رقم مرتبط بحالة مسماة أدناه. لا نذكر فترة أو ميزانية إعلانات غير موثقة هنا." : "Evidence: each figure ties to a named case below. No period or ad budget is claimed here without documentation."}</p>
  </div></section>;
  return <SectionShell id="proof" eyebrow={localized(section, "eyebrow", lang)} title={localized(section, "headline", lang)} sub={localized(section, "sub", lang)}>
    <Stagger className="grid grid-cols-2 border-y border-border lg:grid-cols-4">
      {stats.map((stat) => <StaggerItem key={stat.id} className="spotlight border-border p-5 odd:border-e lg:border-e lg:p-8"><p className="stat-value font-display text-[clamp(1.7rem,7vw,2.9rem)] font-bold leading-none text-primary"><Counter value={Number(stat.value)} prefix={stat.prefix} suffix={stat.suffix} lang={lang} /></p><p className="mt-3 text-[10px] font-semibold uppercase ltr:tracking-[0.13em]">{localized(stat, "label", lang)}</p><p className="mt-2 text-xs leading-5 text-muted-foreground">{localized(stat, "note", lang)}</p></StaggerItem>)}
    </Stagger>
    <div className="mt-10 flex items-center justify-between gap-3 sm:mt-14">
      <p className="text-[11px] font-semibold uppercase ltr:tracking-[0.14em] text-muted-foreground">{ar ? "اسحب لتصفّح الحالات" : "Drag to browse the cases"}</p>
      <div className="flex gap-2">
        <button type="button" onClick={() => scrollRow(-1)} aria-label={ar ? "الحالة السابقة" : "Previous case"} className="grid size-11 place-items-center rounded-full border border-border text-muted-foreground transition-colors hover:border-primary hover:text-primary"><ChevronLeft className="size-5 rtl:-scale-x-100" /></button>
        <button type="button" onClick={() => scrollRow(1)} aria-label={ar ? "الحالة التالية" : "Next case"} className="grid size-11 place-items-center rounded-full border border-border text-muted-foreground transition-colors hover:border-primary hover:text-primary"><ChevronRight className="size-5 rtl:-scale-x-100" /></button>
      </div>
    </div>
    <div ref={rowRef} className="no-scrollbar mt-5 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-ps-1 scroll-pe-6 pb-2 pe-1 sm:gap-5">
      {cases.map((item, index) => <article key={item.id} className="group w-[82vw] max-w-md shrink-0 snap-start overflow-hidden rounded-2xl border border-border bg-card transition-colors hover:border-primary/50 sm:w-[52vw] lg:w-[36vw]">
        <MediaImage media={item.media_id ? media[item.media_id] : null} lang={lang} eager={index === 0} contain className="aspect-[4/3]! border-b border-border" sizes="(max-width: 640px) 82vw, 36vw" />
        <div className="p-5 sm:p-6"><p className="eyebrow">{localized(item, "category", lang)}</p><h3 className="mt-3 font-display text-2xl font-bold sm:text-3xl">{localized(item, "title", lang)}</h3><p className="mt-3 text-base leading-8 text-muted-foreground [unicode-bidi:plaintext] sm:mt-4">{localized(item, "description", lang)}</p><p className="mt-5 border-t border-border pt-4 font-display text-xl font-bold text-primary [unicode-bidi:plaintext] sm:mt-6 sm:pt-5 sm:text-2xl" dir="auto"><bdi>{localized(item, "metric", lang)}</bdi></p></div>
      </article>)}
      {/* Trailing spacer so the last card is never clipped by the container edge (incl. RTL). */}
      <div aria-hidden className="w-2 shrink-0 sm:w-4" />
    </div>
    <p className="mt-4 text-xs leading-6 text-muted-foreground [unicode-bidi:plaintext]">
      {ar
        ? "توضيح الأرقام: 12× هي ROAS موثقة، أما 33× فهي العائد المسجل على حالة Reflection Point — مقياسان مختلفان."
        : "Reading the numbers: 12× is a documented ROAS; 33× is the recorded return on the Reflection Point case — two different measures."}
    </p>
  </SectionShell>;
}
