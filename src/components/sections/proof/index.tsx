import type { Lang, Media } from "@/lib/content.types";
import { localized } from "@/lib/content.types";
import type { Tables } from "@/integrations/supabase/types";
import { SectionShell } from "@/components/ui/section-shell";
import { Counter } from "@/components/ui/counter";
import { MediaImage } from "@/components/ui/media-image";
import { Stagger, StaggerItem } from "@/components/ui/reveal";

// Proof renders stats and cases from their database tables.
export function Proof({ section, stats, cases, media, lang }: { section: Tables<"sections">; stats: Tables<"stats">[]; cases: Tables<"cases">[]; media: Record<string, Media>; lang: Lang }) {
  return <SectionShell id="proof" eyebrow={localized(section, "eyebrow", lang)} title={localized(section, "headline", lang)} sub={localized(section, "sub", lang)}>
    <Stagger className="grid grid-cols-2 border-y border-border lg:grid-cols-4">
      {stats.map((stat) => <StaggerItem key={stat.id} className="border-border p-5 odd:border-e lg:border-e lg:p-8"><p className="font-display text-4xl text-primary md:text-6xl"><Counter value={Number(stat.value)} prefix={stat.prefix} suffix={stat.suffix} /></p><p className="mt-3 text-[10px] font-semibold uppercase tracking-[0.13em]">{localized(stat, "label", lang)}</p><p className="mt-2 text-xs leading-5 text-muted-foreground">{localized(stat, "note", lang)}</p></StaggerItem>)}
    </Stagger>
    <div className="mt-14 flex snap-x snap-mandatory gap-5 overflow-x-auto pb-6 [scrollbar-width:thin]">
      {cases.map((item, index) => <article key={item.id} className="group w-[86vw] max-w-md shrink-0 snap-start overflow-hidden rounded-2xl border border-border bg-card transition-colors hover:border-primary/50 sm:w-[58vw] lg:w-[38vw]">
        <MediaImage media={item.media_id ? media[item.media_id] : null} lang={lang} eager={index === 0} contain className="aspect-[4/3]! border-b border-border" />
        <div className="p-6"><p className="eyebrow">{localized(item, "category", lang)}</p><h3 className="mt-3 font-display text-4xl">{localized(item, "title", lang)}</h3><p className="mt-4 text-sm leading-7 text-muted-foreground">{localized(item, "description", lang)}</p><p className="mt-6 border-t border-border pt-5 font-display text-3xl text-primary" dir="ltr">{localized(item, "metric", lang)}</p></div>
      </article>)}
    </div>
  </SectionShell>;
}
