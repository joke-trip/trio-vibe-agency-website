import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { useState, useTransition } from "react";
import { useServerFn } from "@tanstack/react-start";
import type { Lang, Media, SectorContent } from "@/lib/content.types";
import { imagesWord, localized } from "@/lib/content.types";
import type { Tables } from "@/integrations/supabase/types";
import { getSectorContent } from "@/lib/pages.functions";
import { SectionShell } from "@/components/ui/section-shell";
import { MediaImage } from "@/components/ui/media-image";
import { Lightbox } from "@/components/ui/lightbox";
import { Link } from "@tanstack/react-router";
import { BRAND_GROUPS, brandForMedia } from "@/lib/brand-groups";

// Work combines portfolio_items with the real sector media archive.
// Type filters and sector filters are two visually separate, labelled rows;
// on mobile each row scrolls horizontally (filter-scroll + no-scrollbar).
export function Work({ section, items, sectors, counts, media, lang, compact = false, cases = [], caseCovers = {}, headingLevel = 2 }: { section: Tables<"sections">; items: Tables<"portfolio_items">[]; sectors: Tables<"sectors">[]; counts: Record<string, number>; media: Record<string, Media>; lang: Lang; compact?: boolean; cases?: Tables<"cases">[]; caseCovers?: Record<string, Media>; headingLevel?: 1 | 2 }) {
  const [category, setCategory] = useState("All");
  const [sectorContent, setSectorContent] = useState<SectorContent | null>(null);
  const [activeSector, setActiveSector] = useState("");
  const [pending, startTransition] = useTransition();
  const [lightbox, setLightbox] = useState<number | null>(null);
  const fetchSector = useServerFn(getSectorContent);
  const filtered = category === "All" ? items : items.filter((item) => item.category === category);
  const selectSector = (slug: string) => {
    if (activeSector === slug) { setActiveSector(""); setSectorContent(null); return; }
    setActiveSector(slug);
    setSectorContent(null); setLightbox(null);
    startTransition(async () => {
      const first = await fetchSector({ data: { lang, slug, page: 1 } });
      // Fetch remaining pages so lightbox counts/navigates the whole sector.
      let all = first.items; let p = 1;
      while (all.length < first.total && p < 10) {
        const next = await fetchSector({ data: { lang, slug, page: p + 1 } });
        if (!next.items.length) break;
        all = [...all, ...next.items]; p = next.page;
      }
      setSectorContent({ ...first, items: all });
    });
  };
  const categories = ["All", "Branding", "Social Media", "Video"];
  const categoryName = (value: string) => lang === "en" ? value : ({ All: "الكل", Branding: "الهوية", "Social Media": "سوشيال ميديا", Video: "فيديو" }[value] ?? value);
  const ar = lang === "ar";
  const wordFor = (n: number) => imagesWord(n, lang);
  // Per-image caption from its own alt text (never a generic sector label),
  // with the archive suffix trimmed for display.
  const caption = (item: Media) => {
    const raw = (ar ? item.alt_ar : item.alt_en)
      .replace(/\s*من أرشيف أعمال Trio Vibe$/, "")
      .replace(/\s*from the Trio Vibe work archive$/, "");
    const brand = activeSector ? brandForMedia(item, activeSector) : null;
    const brandName = brand ? (ar ? brand.name_ar : brand.name_en) : "";
    return brandName && !raw.includes(brandName) ? `${brandName} — ${raw}` : raw;
  };
  const sectorTotal = sectorContent ? (sectorContent.total || counts[sectorContent.sector.id] || sectorContent.items.length) : 0;
  // Home variant: exactly 6 selected works total (4 documented cases +
  // 2 portfolio pieces), every card clickable to /work. Case covers are
  // real archive images matched to each case's field (stored case
  // creatives belong to other brands), under a dark gradient so the
  // documented metric stays readable.
  if (compact) return <SectionShell id="work" eyebrow={localized(section, "eyebrow", lang)} title={localized(section, "headline", lang)} sub={ar ? "6 أعمال مختارة: 4 حالات موثقة بالأرقام + عملان من البورتفوليو." : "6 selected works: 4 documented cases with numbers, plus 2 portfolio pieces."}>
    <div className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-3">
      {cases.slice(0, 4).map((item, caseIndex) => <a key={item.id} href={`/${lang}/work/case/${item.slug}`} className="spotlight card-lift group flex flex-col overflow-hidden rounded-2xl border border-border bg-card">
        <div className="relative overflow-hidden border-b border-border">
          <MediaImage media={caseCovers[item.slug] ?? (item.media_id ? media[item.media_id] : undefined) ?? (items[caseIndex]?.media_id ? media[items[caseIndex]!.media_id!] : null)} lang={lang} altOverride={ar ? `صورة أرشيف قطاع، ليست كريتيف العميل — ${localized(item, "title", lang)}` : `Sector-archive image, not the client creative — ${localized(item, "title", lang)}`} className="aspect-[4/3]!" sizes="(max-width: 640px) 50vw, (max-width: 1024px) 50vw, 33vw" />
          <span aria-hidden className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
          <span className="absolute bottom-3 start-3 max-w-[88%] rounded-2xl bg-black/70 px-3 py-1.5 font-display text-sm font-bold leading-snug text-primary backdrop-blur sm:text-base" dir="auto"><bdi>{localized(item, "metric", lang)}</bdi></span>
          <span className="absolute end-3 top-3 rounded-full bg-black/60 px-2.5 py-1 text-xs font-semibold text-white/95 backdrop-blur">{ar ? "أرشيف قطاع — ليست كريتيف العميل" : "Sector archive — not client creative"}</span>
        </div>
        <div className="flex flex-1 flex-col p-3.5 sm:p-6">
          <h3 className="flex items-start justify-between gap-2 font-display text-base font-bold sm:text-xl [unicode-bidi:plaintext]">{localized(item, "title", lang)}<ArrowUpRight className="size-5 shrink-0 text-primary transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 rtl:-scale-x-100" /></h3>
          <p className="mt-2 line-clamp-3 text-sm leading-6 sm:mt-2.5 sm:text-base sm:leading-7 text-muted-foreground [unicode-bidi:plaintext]">{localized(item, "description", lang)}</p>
        </div>
      </a>)}
      {items.slice(0, Math.max(0, 6 - Math.min(cases.length, 4))).map((item) => <a key={item.id} href={`/${lang}/work#work-${item.id}`} className="spotlight card-lift group flex flex-col overflow-hidden rounded-2xl border border-border bg-card">
        <MediaImage media={item.media_id ? media[item.media_id] : null} lang={lang} contain className="aspect-[4/3]! border-b border-border" sizes="(max-width: 640px) 50vw, (max-width: 1024px) 50vw, 33vw" />
        <div className="flex flex-1 flex-col p-3.5 sm:p-6">
          <p className="eyebrow">{categoryName(item.category)}</p>
          <h3 className="mt-2 flex items-start justify-between gap-2 font-display text-base font-bold sm:text-xl [unicode-bidi:plaintext]">{localized(item, "title", lang)}<ArrowUpRight className="size-5 shrink-0 text-primary transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 rtl:-scale-x-100" /></h3>
          <p className="mt-2 line-clamp-3 text-sm leading-6 sm:mt-2.5 sm:text-base sm:leading-7 text-muted-foreground [unicode-bidi:plaintext]">{localized(item, "description", lang)}</p>
        </div>
      </a>)}
    </div>
    <div className="mt-8 text-center"><a href={`/${lang}/work`} className="inline-flex min-h-12 items-center gap-2 rounded-full border border-primary px-6 text-sm font-semibold text-primary transition-colors hover:bg-primary hover:text-primary-foreground">{ar ? "كل الأعمال بالقطاعات" : "All work by sector"}<ArrowUpRight className="size-4 rtl:-scale-x-100" /></a></div>
  </SectionShell>;
  const chipRow = "filter-scroll no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0";
  return <SectionShell id="work" level={headingLevel} eyebrow={localized(section, "eyebrow", lang)} title={localized(section, "headline", lang)} sub={localized(section, "sub", lang)}>
    <p className="mb-3 text-[11px] font-semibold uppercase ltr:tracking-[0.14em] text-muted-foreground">{ar ? "نوع العمل" : "Work type"}</p>
    <div className={chipRow} role="group" aria-label={ar ? "فلترة حسب نوع العمل" : "Filter by work type"}>
      {categories.map((item) => <button key={item} aria-pressed={category === item} onClick={() => setCategory(item)} className={`min-h-11 shrink-0 snap-start whitespace-nowrap rounded-full border px-4 py-2 text-xs transition-colors ${category === item ? "border-primary bg-primary text-primary-foreground" : "border-border text-muted-foreground hover:border-primary"}`}>{categoryName(item)}</button>)}
    </div>
    <div className="mt-7 border-t border-border pt-6">
      <p className="mb-3 flex items-baseline justify-between gap-3 text-[11px] font-semibold uppercase ltr:tracking-[0.14em] text-muted-foreground">
        <span>{ar ? "القطاع" : "Sector"}</span>
        <span className="normal-case ltr:tracking-normal sm:hidden">{ar ? "مرّر للمزيد ←" : "Swipe for more →"}</span>
      </p>
      <div className={chipRow} role="group" aria-label={ar ? "فلترة حسب القطاع" : "Filter by sector"}>
        {sectors.map((sector) => <button key={sector.id} aria-pressed={activeSector === sector.slug} onClick={() => selectSector(sector.slug)} className={`shrink-0 snap-start whitespace-nowrap min-h-11 rounded-full px-3 py-2 text-xs transition-colors ${activeSector === sector.slug ? "bg-primary text-primary-foreground" : "bg-card text-muted-foreground hover:text-primary"}`}>{localized(sector, "name", lang)} · <span className="bidi-num">{counts[sector.id] ?? 0}</span> {wordFor(counts[sector.id] ?? 0)}</button>)}
      </div>
      <p className="mb-3 mt-6 text-[11px] font-semibold uppercase ltr:tracking-[0.14em] text-muted-foreground">{ar ? "أو تصفح حسب الشركة" : "Or browse by company"}</p>
      <div className={chipRow} role="group" aria-label={ar ? "تصفح حسب الشركة" : "Browse by company"}>
        {BRAND_GROUPS.map((brand) => (
          <a key={brand.slug} href={`/${lang}/work/${brand.sectorSlug}#brand-${brand.slug}`} className="inline-flex min-h-11 shrink-0 items-center whitespace-nowrap rounded-full bg-card px-4 py-2 text-xs font-medium text-muted-foreground transition-colors hover:text-primary">
            <span dir="auto">{ar ? brand.name_ar : brand.name_en}</span>
          </a>
        ))}
      </div>
    </div>
    {pending ? <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-3" role="status" aria-label={ar ? "جارٍ تحميل الصور" : "Loading images"}>{Array.from({ length: 6 }).map((_, i) => <div key={i} className="skeleton aspect-[4/5] rounded-xl" />)}</div> : null}
    {activeSector && sectorContent && !pending ? (
      <div className="mt-8 mb-5 flex flex-wrap items-center justify-between gap-3">
        <h3 className="font-display text-2xl sm:text-3xl">{localized(sectorContent.sector, "name", lang)} · <span className="bidi-num">{sectorTotal}</span> {wordFor(sectorTotal)}</h3>
        <a href={`/${lang}/work/${sectorContent.sector.slug}`} className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-primary px-4 py-2 text-xs font-semibold text-primary transition-colors hover:bg-primary hover:text-primary-foreground">
          {ar ? <>عرض كل <span className="bidi-num">{sectorTotal}</span> صورة</> : <>View all <span className="bidi-num">{sectorTotal}</span> images</>}
          <ArrowUpRight className="size-4 rtl:-scale-x-100" />
        </a>
      </div>
    ) : <div className="mt-8" />}
    {activeSector || category !== "All" ? (
      <div className="mt-6 flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
        <span>{ar ? "الفلاتر النشطة:" : "Active filters:"}</span>
        {activeSector && sectorContent ? <span className="rounded-full bg-card px-3 py-1.5 text-xs">{localized(sectorContent.sector, "name", lang)}</span> : null}
        {category !== "All" ? <span className="rounded-full bg-card px-3 py-1.5 text-xs">{categoryName(category)}</span> : null}
        <button type="button" onClick={() => { setCategory("All"); setActiveSector(""); setSectorContent(null); }} className="inline-flex min-h-11 items-center rounded-full border border-border px-4 text-xs font-semibold transition-colors hover:border-primary hover:text-primary">{ar ? "مسح الفلاتر" : "Clear filters"}</button>
      </div>
    ) : null}
    {activeSector && sectorContent ? (
      <motion.div key={`sector-${activeSector}`} className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-3">
        {sectorContent.items.slice(0, 12).map((item, itemIndex) => <motion.button type="button" layout key={item.id} onClick={() => setLightbox(itemIndex)} aria-label={caption(item)} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="group min-w-0 text-start"><MediaImage media={item} lang={lang} contain className="aspect-[4/5]! rounded-xl border border-border" sizes="(max-width: 640px) 50vw, (max-width: 1024px) 50vw, 33vw" /><p className="mt-2 line-clamp-2 text-[11px] leading-5 text-muted-foreground sm:mt-3 sm:text-sm">{caption(item)}</p></motion.button>)}
      </motion.div>
    ) : null}
    {category !== "All" || !activeSector ? (
      <>
        {activeSector ? <h3 className="mb-5 mt-12 font-display text-2xl sm:text-3xl">{ar ? `أعمال ${categoryName(category)}` : `${categoryName(category)} work`}</h3> : null}
        {filtered.length ? (
          <motion.div key={`type-${category}`} className={`${activeSector ? "" : "mt-2"} grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-3`}>
            <AnimatePresence mode="wait">
              {filtered.map((item) => <motion.article layout id={`work-${item.id}`} key={item.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.4 }} className="group min-w-0 scroll-mt-28">
                <MediaImage media={item.media_id ? media[item.media_id] : null} lang={lang} contain className="aspect-[4/3]! rounded-xl border border-border" sizes="(max-width: 640px) 50vw, (max-width: 1024px) 50vw, 33vw" />
                <div className="pt-3 sm:pt-5"><p className="eyebrow">{categoryName(item.category)}</p><h3 className="mt-1.5 font-display text-lg leading-snug sm:mt-2 sm:text-3xl">{localized(item, "title", lang)}</h3>{localized(item, "description", lang) ? <p className="mt-2 line-clamp-3 text-xs leading-5 text-muted-foreground sm:mt-3 sm:text-sm sm:leading-6">{localized(item, "description", lang)}</p> : null}{localized(item, "tags", lang) ? <p className="mt-2 text-[9px] uppercase ltr:tracking-[0.1em] text-primary sm:mt-3 sm:text-[10px]">{localized(item, "tags", lang)}</p> : null}</div>
              </motion.article>)}
            </AnimatePresence>
          </motion.div>
        ) : <p className="rounded-2xl border border-border p-8 text-center text-muted-foreground">{ar ? "لا أعمال من هذا النوع بعد — جرّب نوعًا آخر أو تصفح القطاعات." : "No work of this type yet — try another type or browse the sectors."}</p>}
      </>
    ) : null}
    {activeSector && sectorContent ? <Lightbox items={sectorContent.items} total={sectorTotal} index={lightbox} lang={lang} onClose={() => setLightbox(null)} onIndex={setLightbox} /> : null}
    {activeSector && sectorContent && sectorTotal > 12 ? (
      <div className="mt-8 text-center">
        <a href={`/${lang}/work/${sectorContent.sector.slug}`} className="inline-flex min-h-12 items-center gap-2 rounded-full bg-primary px-6 text-xs font-semibold text-primary-foreground transition-transform hover:-translate-y-0.5">
          {ar ? <>عرض كل <span className="bidi-num">{sectorTotal}</span> صورة في {localized(sectorContent.sector, "name", lang)}</> : <>View all <span className="bidi-num">{sectorTotal}</span> {localized(sectorContent.sector, "name", lang)} images</>}
          <ArrowUpRight className="size-4 rtl:-scale-x-100" />
        </a>
      </div>
    ) : null}
    <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-primary/30 bg-card p-4 sm:mt-10 sm:p-6">
      <p className="max-w-xl text-base leading-7 text-muted-foreground">{ar ? "رأيت قطاعك؟ أخبرنا أين تقف علامتك اليوم، ونرد خلال يوم عمل واحد بالخطوة التالية." : "Seen your sector? Tell us where your brand stands today and we reply within one business day with the next step."}</p>
      <a href={`/${lang}/contact`} className="inline-flex min-h-12 items-center rounded-full bg-primary px-6 font-semibold text-primary-foreground">{ar ? "ابدأ مشروعك" : "Start a project"}</a>
    </div>
  </SectionShell>;
}
