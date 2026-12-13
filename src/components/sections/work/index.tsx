import { AnimatePresence, motion } from "motion/react";
import { useState, useTransition } from "react";
import { useServerFn } from "@tanstack/react-start";
import type { Lang, Media, SectorContent } from "@/lib/content.types";
import { localized } from "@/lib/content.types";
import type { Tables } from "@/integrations/supabase/types";
import { getSectorContent } from "@/lib/pages.functions";
import { SectionShell } from "@/components/ui/section-shell";
import { MediaImage } from "@/components/ui/media-image";

// Work combines portfolio_items with the real sector media archive.
export function Work({ section, items, sectors, counts, media, lang }: { section: Tables<"sections">; items: Tables<"portfolio_items">[]; sectors: Tables<"sectors">[]; counts: Record<string, number>; media: Record<string, Media>; lang: Lang }) {
  const [category, setCategory] = useState("All");
  const [sectorContent, setSectorContent] = useState<SectorContent | null>(null);
  const [activeSector, setActiveSector] = useState("");
  const [pending, startTransition] = useTransition();
  const fetchSector = useServerFn(getSectorContent);
  const filtered = category === "All" ? items : items.filter((item) => item.category === category);
  const selectSector = (slug: string) => {
    if (activeSector === slug) { setActiveSector(""); setSectorContent(null); return; }
    setActiveSector(slug);
    startTransition(async () => setSectorContent(await fetchSector({ data: { lang, slug, page: 1 } })));
  };
  const categories = ["All", "Branding", "Social Media", "Video"];
  const categoryName = (value: string) => lang === "en" ? value : ({ All: "الكل", Branding: "الهوية", "Social Media": "سوشيال ميديا", Video: "فيديو" }[value] ?? value);
  return <SectionShell id="work" eyebrow={localized(section, "eyebrow", lang)} title={localized(section, "headline", lang)} sub={localized(section, "sub", lang)}>
    <div className="mb-7 flex flex-wrap gap-2">{categories.map((item) => <button key={item} onClick={() => { setCategory(item); setActiveSector(""); setSectorContent(null); }} className={`rounded-full border px-4 py-2 text-xs transition-colors ${category === item && !activeSector ? "border-primary bg-primary text-primary-foreground" : "border-border text-muted-foreground hover:border-primary"}`}>{categoryName(item)}</button>)}</div>
    <div className="mb-12 flex flex-wrap gap-2 border-t border-border pt-6">{sectors.map((sector) => <button key={sector.id} onClick={() => selectSector(sector.slug)} className={`rounded-full px-3 py-2 text-[11px] transition-colors ${activeSector === sector.slug ? "bg-primary text-primary-foreground" : "bg-card text-muted-foreground hover:text-primary"}`}>{localized(sector, "name", lang)} <span dir="ltr">{counts[sector.id] ?? 0}</span></button>)}</div>
    {pending ? <p className="py-16 text-center text-muted-foreground">{lang === "en" ? "Opening the archive…" : "جاري فتح الأرشيف…"}</p> : null}
    <motion.div layout className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      <AnimatePresence mode="popLayout">
        {activeSector && sectorContent ? sectorContent.items.slice(0, 12).map((item) => <motion.a layout key={item.id} href={`/${lang}/work/${sectorContent.sector.slug}`} initial={{ opacity: 0, y: 25 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="group"><MediaImage media={item} lang={lang} contain className="aspect-[4/5]! rounded-xl border border-border" /><p className="mt-4 text-sm text-muted-foreground">{localized(sectorContent.sector, "name", lang)}</p></motion.a>) : filtered.map((item) => <motion.article layout key={item.id} initial={{ opacity: 0, y: 25 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.45 }} className="group">
          <MediaImage media={item.media_id ? media[item.media_id] : null} lang={lang} contain className="aspect-[4/3]! rounded-xl border border-border" />
          <div className="pt-5"><p className="eyebrow">{categoryName(item.category)}</p><h3 className="mt-2 font-display text-3xl">{localized(item, "title", lang)}</h3><p className="mt-3 text-sm leading-6 text-muted-foreground">{localized(item, "description", lang)}</p><p className="mt-3 text-[10px] uppercase tracking-[0.1em] text-primary">{localized(item, "tags", lang)}</p></div>
        </motion.article>)}
      </AnimatePresence>
    </motion.div>
  </SectionShell>;
}
