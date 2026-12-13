import { Link } from "@tanstack/react-router";
import { Pause, Play } from "lucide-react";
import { useState } from "react";
import type { Lang, Media } from "@/lib/content.types";
import { localized } from "@/lib/content.types";
import type { Tables } from "@/integrations/supabase/types";
import { SectionShell } from "@/components/ui/section-shell";
import { MediaImage } from "@/components/ui/media-image";

// Creative wall: two real images from each of the 8 sectors, interleaved,
// each captioned with its sector and linking to that sector page. Pauses on
// hover, touch and keyboard focus so captions stay readable.
export function CreativeWall({ section, items, media, lang, wall = [], sectors = [] }: {
  section: Tables<"sections">;
  items: Tables<"portfolio_items">[];
  media: Record<string, Media>;
  lang: Lang;
  wall?: Media[];
  sectors?: Tables<"sectors">[];
}) {
  const ar = lang === "ar";
  const [paused, setPaused] = useState(false);
  const sectorOf = (item: Media) => sectors.find((sector) => sector.id === item.sector_id);
  const fallback = items.filter((item) => item.media_id).slice(2, 12)
    .map((item) => media[item.media_id!]).filter(Boolean) as Media[];
  const images = wall.length ? wall : fallback;
  if (!images.length) return null;
  return (
    <SectionShell id="creative" eyebrow={localized(section, "eyebrow", lang)} title={localized(section, "headline", lang)} sub={localized(section, "sub", lang)} className="overflow-hidden pb-12 sm:pb-16 lg:pb-20">
      <div className="marquee-viewport relative [mask-image:linear-gradient(to_right,transparent,black_4%,black_96%,transparent)]">
        <div className={`marquee-track flex gap-4 ${paused ? "is-paused" : ""}`} style={{ animationDuration: "60s" }}>
          {[...images, ...images].map((item, index) => {
            const sector = sectorOf(item);
            const caption = (ar ? item.alt_ar : item.alt_en)
              .replace(/\s*من أرشيف أعمال Trio Vibe$/, "")
              .replace(/\s*from the Trio Vibe work archive$/, "");
            const inner = (
              <>
                <MediaImage media={item} lang={lang} contain className="aspect-[4/3]! rounded-xl border border-border" sizes="(max-width: 640px) 62vw, 24vw" />
                <p className="mt-2.5 flex items-center justify-between gap-2 text-sm">
                  <span className="truncate font-medium">{sector ? localized(sector, "name", lang) : caption}</span>
                  <span className="eyebrow shrink-0">{ar ? "قطاع" : "Sector"}</span>
                </p>
              </>
            );
            const className = "group block w-[62vw] shrink-0 sm:w-[34vw] lg:w-[24vw]";
            return sector ? (
              <Link key={`${item.id}-${index}`} to="/$lang/work/$sector" params={{ lang, sector: sector.slug }} className={className} aria-hidden={index >= images.length || undefined} tabIndex={index >= images.length ? -1 : undefined}>
                {inner}
              </Link>
            ) : (
              <div key={`${item.id}-${index}`} className={className} aria-hidden={index >= images.length || undefined}>{inner}</div>
            );
          })}
        </div>
      </div>
      <div className="mt-5 flex justify-center">
        <button type="button" onClick={() => setPaused((v) => !v)} aria-pressed={paused} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-border px-5 text-sm font-semibold text-muted-foreground transition-colors hover:border-primary hover:text-primary">
          {paused ? <Play className="size-4" /> : <Pause className="size-4" />}
          {paused ? (ar ? "تشغيل الحائط المتحرك" : "Play the moving wall") : (ar ? "إيقاف الحائط المتحرك" : "Pause the moving wall")}
        </button>
      </div>
    </SectionShell>
  );
}
