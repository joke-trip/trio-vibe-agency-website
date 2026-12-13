import type { Lang, Media } from "@/lib/content.types";
import { localized } from "@/lib/content.types";
import type { Tables } from "@/integrations/supabase/types";
import { SectionShell } from "@/components/ui/section-shell";
import { MediaImage } from "@/components/ui/media-image";
import { Stagger, StaggerItem } from "@/components/ui/reveal";

// Team renders only real founder names, roles and supplied portraits.
export function Team({ section, founders, media, lang }: { section: Tables<"sections">; founders: Tables<"founders">[]; media: Record<string, Media>; lang: Lang }) {
  return <SectionShell id="team" eyebrow={localized(section, "eyebrow", lang)} title={localized(section, "headline", lang)} sub={localized(section, "sub", lang)}><Stagger className="grid gap-6 md:grid-cols-3">{founders.map((founder, index) => <StaggerItem key={founder.id} className="group"><MediaImage media={founder.media_id ? media[founder.media_id] : null} lang={lang} className="aspect-[4/5]! rounded-2xl border border-border" imageClassName="grayscale-[25%] transition-all group-hover:grayscale-0" /><div className="mt-5 flex items-start justify-between border-t border-border pt-4"><div><h3 className="font-display text-3xl">{localized(founder, "name", lang)}</h3>{localized(founder, "bio", lang) ? <p className="mt-2 text-sm text-muted-foreground">{localized(founder, "bio", lang)}</p> : null}</div><div className="text-end"><span className="text-xs text-primary">0{index + 1}</span><p className="mt-1 text-[10px] uppercase tracking-[0.12em] text-muted-foreground">{localized(founder, "role", lang)}</p></div></div></StaggerItem>)}</Stagger></SectionShell>;
}
