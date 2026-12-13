import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { useState, useTransition } from "react";
import { useServerFn } from "@tanstack/react-start";
import type { Lang, Media, SectorContent } from "@/lib/content.types";
import { localized } from "@/lib/content.types";
import type { Tables } from "@/integrations/supabase/types";
import { getSectorContent } from "@/lib/pages.functions";
import { SectionShell } from "@/components/ui/section-shell";
import { MediaImage } from "@/components/ui/media-image";

// Work combines portfolio_items with the real sector media archive.
// Type filters and sector filters are two visually separate, labelled rows;
// on mobile each row scrolls horizontally (filter-scroll + no-scrollbar).
export function Work({ section, items, sectors, counts, media, lang, compact = false, cases = [] }: { section: Tables<"sections">; items: Tables<"portfolio_items">[]; sectors: Tables<"sectors">[]; counts: Record<string, number>; media: Record<string, Media>; lang: Lang; compact?: boolean; cases?: Tables<"cases">[] }) {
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
  const ar = lang === "ar";
  const imagesWord = ar ? "صورة" : "images";
  // Per-image caption from its own alt text (never a generic sector label),
  // with the archive suffix trimmed for display.
  const caption = (item: Media) => (ar ? item.alt_ar : item.alt_en)
    .replace(/\s*من أرشيف أعمال Trio Vibe$/, "")
    .replace(/\s*from the Trio Vibe work archive$/, "");
  const sectorTotal = sectorContent ? (sectorContent.total || counts[sectorContent.sector.id] || sectorContent.items.length) : 0;
  // Home variant: 6 selected works + documented cases with their numbers,
  // no filters. The full filterable archive stays on /work.
  if (compact) return <SectionShell id="work" eyebrow={localized(section, "eyebrow", lang)} title={localized(section, "headline", lang)}>
    {cases.length ? <div className="mb-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{cases.map((item) => <article key={item.id} className="spotlight overflow-hidden rounded-2xl border border-border bg-card">
      <MediaImage media={item.media_id ? media[item.media_id] : null} lang={lang} contain className="aspect-[16/10]! border-b border-border" sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw" />
      <div className="p-5"><p className="eyebrow">{localized(item, "category", lang)}</p><h3 className="mt-2 font-display text-xl font-bold [unicode-bidi:plaintext]">{localized(item, "title", lang)}</h3><p className="mt-3 border-t border-border pt-3 font-display text-lg font-bold text-primary [unicode-bidi:plaintext]">{localized(item, "metric", lang)}</p></div>
    </article>)}</div> : null}
    <div className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-3">
      {items.slice(0, 6).map((item) => <article key={item.id} className="group min-w-0">
        <MediaImage media={item.media_id ? media[item.media_id] : null} lang={lang} contain className="aspect-[4/3]! rounded-xl border border-border" sizes="(max-width: 640px) 50vw, (max-width: 1024px) 50vw, 33vw" />
        <div className="pt-3 sm:pt-5"><p className="eyebrow">{categoryName(item.category)}</p><h3 className="mt-1.5 font-display text-lg leading-snug [unicode-bidi:plaintext] sm:mt-2 sm:text-2xl">{localized(item, "title", lang)}</h3></div>
      </article>)}
    </div>
    <div className="mt-10 text-center"><a href={`/${lang}/work`} className="inline-flex min-h-12 items-center gap-2 rounded-full border border-primary px-6 text-sm font-semibold text-primary transition-colors hover:bg-primary hover:text-primary-foreground">{ar ? "كل الأعمال بالقطاعات" : "All work by sector"}<ArrowUpRight className="size-4 rtl:-scale-x-100" /></a></div>
  </SectionShell>;
  const chipRow = "filter-scroll no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0";
  return <SectionShell id="work" eyebrow={localized(section, "eyebrow", lang)} title={localized(section, "headline", lang)} sub={localized(section, "sub", lang)}>
    <p className="mb-3 text-[11px] font-semibold uppercase ltr:tracking-[0.14em] text-muted-foreground">{ar ? "نوع العمل" : "Work type"}</p>
    <div className={chipRow} role="group" aria-label={ar ? "فلترة حسب نوع العمل" : "Filter by work type"}>
      {categories.map((item) => <button key={item} aria-pressed={category === item && !activeSector} onClick={() => { setCategory(item); setActiveSector(""); setSectorContent(null); }} className={`shrink-0 snap-start whitespace-nowrap rounded-full border px-4 py-2 text-xs transition-colors ${category === item && !activeSector ? "border-primary bg-primary text-primary-foreground" : "border-border text-muted-foreground hover:border-primary"}`}>{categoryName(item)}</button>)}
    </div>
    <div className="mt-7 border-t border-border pt-6">
      <p className="mb-3 flex items-baseline justify-between gap-3 text-[11px] font-semibold uppercase ltr:tracking-[0.14em] text-muted-foreground">
        <span>{ar ? "القطاع" : "Sector"}</span>
        <span className="normal-case ltr:tracking-normal sm:hidden">{ar ? "مرّر للمزيد ←" : "Swipe for more →"}</span>
      </p>
      <div className={chipRow} role="group" aria-label={ar ? "فلترة حسب القطاع" : "Filter by sector"}>
        {sectors.map((sector) => <button key={sector.id} aria-pressed={activeSector === sector.slug} onClick={() => selectSector(sector.slug)} className={`shrink-0 snap-start whitespace-nowrap rounded-full px-3 py-2 text-[11px] transition-colors ${activeSector === sector.slug ? "bg-primary text-primary-foreground" : "bg-card text-muted-foreground hover:text-primary"}`}>{localized(sector, "name", lang)} · <span className="bidi-num">{counts[sector.id] ?? 0}</span> {imagesWord}</button>)}
      </div>
    </div>
    {pending ? <p className="py-10 text-center text-muted-foreground">{ar ? "جاري فتح الأرشيف…" : "Opening the archive…"}</p> : null}
    {activeSector && sectorContent && !pending ? (
      <div className="mt-8 mb-5 flex flex-wrap items-center justify-between gap-3">
        <h3 className="font-display text-2xl sm:text-3xl">{localized(sectorContent.sector, "name", lang)} · <span className="bidi-num">{sectorTotal}</span> {imagesWord}</h3>
        <a href={`/${lang}/work/${sectorContent.sector.slug}`} className="inline-flex items-center gap-1.5 rounded-full border border-primary px-4 py-2 text-xs font-semibold text-primary transition-colors hover:bg-primary hover:text-primary-foreground">
          {ar ? <>عرض كل <span className="bidi-num">{sectorTotal}</span> صورة</> : <>View all <span className="bidi-num">{sectorTotal}</span> images</>}
          <ArrowUpRight className="size-4 rtl:-scale-x-100" />
        </a>
      </div>
    ) : <div className="mt-8" />}
    <motion.div layout className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-3">
      <AnimatePresence mode="popLayout">
        {activeSector && sectorContent ? sectorContent.items.slice(0, 12).map((item) => <motion.a layout key={item.id} href={`/${lang}/work/${sectorContent.sector.slug}`} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="group min-w-0"><MediaImage media={item} lang={lang} contain className="aspect-[4/5]! rounded-xl border border-border" sizes="(max-width: 640px) 50vw, (max-width: 1024px) 50vw, 33vw" /><p className="mt-2 line-clamp-2 text-[11px] leading-5 text-muted-foreground sm:mt-3 sm:text-sm">{caption(item)}</p></motion.a>) : filtered.map((item) => <motion.article layout key={item.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.4 }} className="group min-w-0">
          <MediaImage media={item.media_id ? media[item.media_id] : null} lang={lang} contain className="aspect-[4/3]! rounded-xl border border-border" sizes="(max-width: 640px) 50vw, (max-width: 1024px) 50vw, 33vw" />
          <div className="pt-3 sm:pt-5"><p className="eyebrow">{categoryName(item.category)}</p><h3 className="mt-1.5 font-display text-lg leading-snug sm:mt-2 sm:text-3xl">{localized(item, "title", lang)}</h3><p className="mt-2 line-clamp-3 text-xs leading-5 text-muted-foreground sm:mt-3 sm:text-sm sm:leading-6">{localized(item, "description", lang)}</p><p className="mt-2 text-[9px] uppercase ltr:tracking-[0.1em] text-primary sm:mt-3 sm:text-[10px]">{localized(item, "tags", lang)}</p></div>
        </motion.article>)}
      </AnimatePresence>
    </motion.div>
    {activeSector && sectorContent && sectorTotal > 12 ? (
      <div className="mt-8 text-center">
        <a href={`/${lang}/work/${sectorContent.sector.slug}`} className="inline-flex min-h-12 items-center gap-2 rounded-full bg-primary px-6 text-xs font-semibold text-primary-foreground transition-transform hover:-translate-y-0.5">
          {ar ? <>عرض كل <span className="bidi-num">{sectorTotal}</span> صورة في {localized(sectorContent.sector, "name", lang)}</> : <>View all <span className="bidi-num">{sectorTotal}</span> {localized(sectorContent.sector, "name", lang)} images</>}
          <ArrowUpRight className="size-4 rtl:-scale-x-100" />
        </a>
      </div>
    ) : null}
  </SectionShell>;
}
