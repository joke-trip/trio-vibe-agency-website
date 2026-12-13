import type { Lang, Media } from "@/lib/content.types";
import { localized } from "@/lib/content.types";
import type { Tables } from "@/integrations/supabase/types";
import { SectionShell } from "@/components/ui/section-shell";
import { MediaImage } from "@/components/ui/media-image";

// Creative wall reuses the portfolio media, never duplicate uploads.
export function CreativeWall({ section, items, media, lang }: { section: Tables<"sections">; items: Tables<"portfolio_items">[]; media: Record<string, Media>; lang: Lang }) {
  const images = items.filter((item) => item.media_id).slice(2, 12);
  return <SectionShell id="creative" eyebrow={localized(section, "eyebrow", lang)} title={localized(section, "headline", lang)} sub={localized(section, "sub", lang)} className="overflow-hidden pb-12 sm:pb-16 lg:pb-20">
    <div className="relative [mask-image:linear-gradient(to_right,transparent,black_4%,black_96%,transparent)]">
      <div className="marquee-track flex gap-4" style={{ animationDuration: "55s" }}>
        {[...images, ...images].map((item, index) => <div key={`${item.id}-${index}`} className="group w-[62vw] shrink-0 sm:w-[34vw] lg:w-[24vw]" aria-hidden={index >= images.length}><MediaImage media={item.media_id ? media[item.media_id] : null} lang={lang} contain className="aspect-[4/3]! rounded-xl border border-border" sizes="(max-width: 640px) 62vw, 24vw" /><p className="mt-2.5 flex items-center justify-between gap-2 text-sm"><span className="truncate font-medium [unicode-bidi:plaintext]">{localized(item, "title", lang)}</span><span className="eyebrow shrink-0">{item.category}</span></p></div>)}
      </div>
    </div>
  </SectionShell>;
}
