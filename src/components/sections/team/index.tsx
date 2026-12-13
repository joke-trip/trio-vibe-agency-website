import type { Lang, Media } from "@/lib/content.types";
import { localized } from "@/lib/content.types";
import type { Tables } from "@/integrations/supabase/types";
import { SectionShell } from "@/components/ui/section-shell";
import { MediaImage } from "@/components/ui/media-image";
import { Stagger, StaggerItem } from "@/components/ui/reveal";

// Team renders only real founder names, roles and supplied portraits.
export function Team({ section, founders, media, lang }: { section: Tables<"sections">; founders: Tables<"founders">[]; media: Record<string, Media>; lang: Lang }) {
  // No specialties/bios in the data yet: soften the headline claim instead
  // of promising distinct disciplines the cards cannot show.
  const hasBios = founders.some((f) => localized(f, "bio", lang));
  const title = hasBios ? localized(section, "headline", lang) : (lang === "en" ? "Meet the Trio." : "تعرّف على الثلاثي.");
  const sub = hasBios ? localized(section, "sub", lang) : (lang === "en" ? "Three founders, one accountable team — you work with us directly." : "ثلاثة مؤسسين، فريق واحد مسؤول — تتعامل معنا مباشرة.");
  return <SectionShell id="team" eyebrow={localized(section, "eyebrow", lang)} title={title} sub={sub}><Stagger className="grid grid-cols-3 gap-3 sm:gap-6">{founders.map((founder, index) => <StaggerItem key={founder.id} className="group"><MediaImage media={founder.media_id ? media[founder.media_id] : null} lang={lang} className="mx-auto aspect-[4/5]! w-full max-w-xs rounded-2xl border border-border sm:max-w-none" focalOverride="50% 12%" sizes="(max-width: 640px) 33vw, 33vw" imageClassName="grayscale-[25%] transition-[transform,filter] duration-500 motion-reduce:transition-none group-hover:grayscale-0" /><div className="mx-auto mt-4 flex w-full max-w-xs items-start justify-between border-t border-border pt-4 sm:mt-5 sm:max-w-none"><div><h3 className="font-display text-base sm:text-3xl">{localized(founder, "name", lang)}</h3><p className="mt-1 text-xs font-semibold text-primary">{localized(founder, "role", lang)}</p>{localized(founder, "bio", lang) ? <p className="mt-2 text-sm leading-6 text-muted-foreground">{localized(founder, "bio", lang)}</p> : null}</div><div className="text-end"><span className="bidi-num text-xs text-primary">0{index + 1}</span></div></div></StaggerItem>)}</Stagger></SectionShell>;
}
