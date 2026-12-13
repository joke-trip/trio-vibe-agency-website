import type { Lang, Media } from "@/lib/content.types";
import { localized } from "@/lib/content.types";
import type { Tables } from "@/integrations/supabase/types";
import { SectionShell } from "@/components/ui/section-shell";
import { MediaImage } from "@/components/ui/media-image";
import { Reveal } from "@/components/ui/reveal";

// Positioning reads its manifesto, pillars and visual from sections/pillars/media.
export function Positioning({ section, pillars, media, lang }: { section: Tables<"sections">; pillars: Tables<"pillars">[]; media?: Media | undefined; lang: Lang }) {
  const sentences = localized(section, "body", lang).match(/[^.!?]+[.!?]+/g) ?? [];
  const groups = [sentences.slice(0, 2).join(" "), sentences.slice(2, 5).join(" "), sentences.slice(5).join(" ")].filter(Boolean);
  // Only the passed media is used; an unrelated table-of-contents visual is hidden, not shown.
  const mediaLabel = `${media?.storage_path ?? ""} ${media?.alt_en ?? ""} ${media?.alt_ar ?? ""}`;
  const showMedia = Boolean(media?.src) && !/table[\s_-]*of[\s_-]*content|\btoc\b/i.test(mediaLabel);
  return <SectionShell id="positioning" eyebrow={localized(section, "eyebrow", lang)} title={localized(section, "headline", lang)}>
    <div className={`grid items-start gap-8 lg:gap-12 ${showMedia ? "lg:grid-cols-2" : "max-w-3xl"}`}>{showMedia ? <Reveal><MediaImage media={media} lang={lang} contain className="max-h-[420px] rounded-2xl border border-border" sizes="(max-width: 1024px) 100vw, 50vw" /></Reveal> : null}<div>{groups.map((paragraph, index) => <Reveal key={index} delay={index * 0.08}><p className="mb-5 text-base leading-8 text-muted-foreground">{paragraph}</p></Reveal>)}</div></div>
    <div className="mt-10 grid border-t border-border sm:mt-14 sm:grid-cols-2 lg:grid-cols-4">{pillars.map((pillar, index) => <Reveal key={pillar.id} delay={index * 0.07} className="border-b border-border p-5 sm:border-e sm:p-6"><span className="text-xs text-primary">0{index + 1}</span><h3 className="mt-5 text-sm font-semibold uppercase ltr:tracking-[0.08em] sm:mt-8">{localized(pillar, "title", lang)}</h3><p className="mt-3 text-base leading-8 text-muted-foreground sm:mt-4">{localized(pillar, "description", lang)}</p></Reveal>)}</div>
  </SectionShell>;
}
