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
  return <SectionShell id="positioning" eyebrow={localized(section, "eyebrow", lang)} title={localized(section, "headline", lang)}>
    <div className="grid items-start gap-12 lg:grid-cols-2"><Reveal><MediaImage media={media} lang={lang} contain className="rounded-2xl border border-border" /></Reveal><div>{groups.map((paragraph, index) => <Reveal key={index} delay={index * 0.08}><p className="mb-5 text-base leading-8 text-muted-foreground">{paragraph}</p></Reveal>)}</div></div>
    <div className="mt-16 grid border-t border-border sm:grid-cols-2 lg:grid-cols-4">{pillars.map((pillar, index) => <Reveal key={pillar.id} delay={index * 0.07} className="border-b border-border p-6 sm:border-e"><span className="text-xs text-primary">0{index + 1}</span><h3 className="mt-8 text-sm font-semibold uppercase tracking-[0.08em]">{localized(pillar, "title", lang)}</h3><p className="mt-4 text-sm leading-7 text-muted-foreground">{localized(pillar, "description", lang)}</p></Reveal>)}</div>
  </SectionShell>;
}
