import { ArrowUpRight } from "lucide-react";
import type { Lang } from "@/lib/content.types";
import { SectionShell } from "@/components/ui/section-shell";
import { caseStudies, type CaseStudy } from "@/lib/case-studies";

// Case-studies evidence board (2026-12-13): the ten cases transferred
// from the owner's previous site, in Trio Vibe's mafia/investigation
// identity — case-file number, red pin, evidence stamp. Scope cases
// carry no performance claim; performance numbers stay labelled
// source-reported exactly as in the source material.
export function CaseStudyCard({ item, index, lang }: { item: CaseStudy; index: number; lang: Lang }) {
  const ar = lang === "ar";
  const fileNo = String(index + 1).padStart(2, "0");
  return (
    <a href={`/${lang}/work/case/${item.slug}`} className="spotlight card-lift group relative flex flex-col overflow-hidden rounded-2xl border border-border bg-card">
      <span aria-hidden className="absolute start-4 top-4 z-10 size-2.5 rounded-full bg-red-600 shadow-[0_0_0_3px_rgba(220,38,38,0.25)]" />
      <div className="relative overflow-hidden border-b border-border">
        <img src={item.image} alt={ar ? item.alt_ar : item.alt_en} loading="lazy" width={1440} height={1080} className="aspect-[4/3] w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
        <span aria-hidden className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
        <span className="absolute bottom-3 start-3 rounded-full bg-black/70 px-3 py-1 text-xs font-bold text-primary backdrop-blur">
          {ar ? `ملف قضية ${fileNo}` : `Case file ${fileNo}`}
        </span>
        <span className="absolute end-3 top-3 -rotate-6 rounded border-2 border-primary/80 px-2 py-0.5 text-[11px] font-black uppercase text-primary backdrop-blur-sm">
          {item.kind === "performance" ? (ar ? "أرقام المصدر" : "Source figures") : (ar ? "نطاق موثق" : "Verified scope")}
        </span>
      </div>
      <div className="flex flex-1 flex-col p-4 sm:p-6">
        <p className="eyebrow">{ar ? item.sector_ar : item.sector_en} · {ar ? item.market_ar : item.market_en}</p>
        <h3 className="mt-2 flex items-start justify-between gap-2 font-display text-lg font-bold leading-snug sm:text-xl [unicode-bidi:plaintext]">
          {item.client}
          <ArrowUpRight className="size-5 shrink-0 text-primary transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 rtl:-scale-x-100" />
        </h3>
        <p className="mt-1.5 font-display text-[15px] font-semibold leading-6 text-foreground/90 [unicode-bidi:plaintext]">{ar ? item.title_ar : item.title_en}</p>
        <p className="mt-2 line-clamp-3 text-sm leading-6 text-muted-foreground [unicode-bidi:plaintext]">{ar ? item.summary_ar : item.summary_en}</p>
        {item.metrics.length ? (
          <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-dashed border-border pt-4">
            {item.metrics.slice(0, 2).map((metric) => (
              <div key={metric.value + metric.label_en}>
                <dd className="font-display text-2xl font-black text-primary" dir="ltr"><bdi>{metric.value}</bdi></dd>
                <dt className="mt-0.5 text-xs leading-5 text-muted-foreground">{ar ? metric.label_ar : metric.label_en}</dt>
              </div>
            ))}
          </dl>
        ) : (
          <p className="mt-4 border-t border-dashed border-border pt-4 text-sm font-semibold text-primary">
            {ar ? item.duration_ar : item.duration_en}
          </p>
        )}
        <p className="mt-3 text-xs leading-5 text-muted-foreground">{ar ? item.services_ar : item.services_en} · {ar ? item.duration_ar : item.duration_en}</p>
      </div>
    </a>
  );
}

export function CaseStudies({ lang, eyebrow }: { lang: Lang; eyebrow?: string }) {
  const ar = lang === "ar";
  return (
    <SectionShell
      id="case-studies"
      eyebrow={eyebrow ?? (ar ? "الكيس ستاديز" : "Case studies")}
      title={ar ? "ملفات قضايا حقيقية، بالأدلة والأرقام" : "Real case files, with evidence and numbers"}
      sub={ar
        ? "عشر حالات من أعمالنا: خمسة نطاق موقع وتصميم موثق بلا ادعاء أداء، وخمسة أرقام أداء كما وردت في مادة المصدر وموسومة بذلك. افتح أي ملف لقراءة التحدي والاستراتيجية والنتيجة."
        : "Ten cases from our work: five verified website and design scope with no performance claim, and five with performance figures exactly as reported in the source material and labelled as such. Open any file for the challenge, strategy and result."}
    >
      <div className="grid gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
        {caseStudies.map((item, index) => (
          <CaseStudyCard key={item.slug} item={item} index={index} lang={lang} />
        ))}
      </div>
    </SectionShell>
  );
}
