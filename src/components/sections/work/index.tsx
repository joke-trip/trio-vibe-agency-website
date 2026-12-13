import { ArrowUpRight } from "lucide-react";
import type { Lang, Media } from "@/lib/content.types";
import { localized } from "@/lib/content.types";
import type { Tables } from "@/integrations/supabase/types";
import { SectionShell } from "@/components/ui/section-shell";
import { MediaImage } from "@/components/ui/media-image";
import { caseProfiles } from "@/lib/portfolio-content";

// Home case-study strip only. The full portfolio page is the unified
// sector box in portfolio-unified.tsx (sector → cases + companies + images).
export function Work({ section, items, media, lang, cases = [], caseCovers = {} }: { section: Tables<"sections">; items: Tables<"portfolio_items">[]; media: Record<string, Media>; lang: Lang; cases?: Tables<"cases">[]; caseCovers?: Record<string, Media> }) {
  const ar = lang === "ar";
  // Home variant: the 4 documented cases only (owner decision 2026-12-13:
  // no undocumented selected-work cards). Case covers are
  // real archive images matched to each case's field (stored case
  // creatives belong to other brands), under a dark gradient so the
  // documented metric stays readable.
  return <SectionShell id="work" eyebrow={localized(section, "eyebrow", lang)} title={localized(section, "headline", lang)} sub={ar ? "أربع حالات موثقة بالاسم والرقم. اضغط أي حالة لقراءة القصة كاملة." : "Four cases documented by name and number. Open any case for the full story."}>
    <div className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-3">
      {cases.slice(0, 4).map((item, caseIndex) => <a key={item.id} href={`/${lang}/work/case/${item.slug}`} className="spotlight card-lift group flex flex-col overflow-hidden rounded-2xl border border-border bg-card">
        <div className="relative overflow-hidden border-b border-border">
          <MediaImage media={caseCovers[item.slug] ?? (item.media_id ? media[item.media_id] : undefined) ?? (items[caseIndex]?.media_id ? media[items[caseIndex]!.media_id!] : null)} lang={lang} altOverride={ar ? `صورة أرشيف قطاع، ليست تصميم العميل نفسه — ${localized(item, "title", lang)}` : `Sector-archive image, not the client creative — ${localized(item, "title", lang)}`} className="aspect-[4/3]!" sizes="(max-width: 640px) 50vw, (max-width: 1024px) 50vw, 33vw" />
          <span aria-hidden className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
          <span className="absolute bottom-3 start-3 max-w-[88%] rounded-2xl bg-black/70 px-3 py-1.5 font-display text-sm font-bold leading-snug text-primary backdrop-blur sm:text-base" dir="auto"><bdi>{localized(item, "metric", lang)}</bdi></span>
          <span className="absolute end-3 top-3 rounded-full bg-black/60 px-2.5 py-1 text-xs font-semibold text-white/95 backdrop-blur">{ar ? "أرشيف قطاع — ليست تصميم العميل نفسه" : "Sector archive — not client creative"}</span>
        </div>
        <div className="flex flex-1 flex-col p-3.5 sm:p-6">
          <h3 className="flex items-start justify-between gap-2 font-display text-base font-bold sm:text-xl [unicode-bidi:plaintext]">{localized(item, "title", lang)}<ArrowUpRight className="size-5 shrink-0 text-primary transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 rtl:-scale-x-100" /></h3>
          {caseProfiles[item.slug] ? <div className="mt-2.5 space-y-1.5 text-sm leading-6 sm:text-[15px]">
            <p><span className="font-semibold text-primary">{ar ? "عملنا: " : "We did: "}</span><span className="text-muted-foreground">{ar ? caseProfiles[item.slug]!.did_ar : caseProfiles[item.slug]!.did_en}</span></p>
            <p><span className="font-semibold text-primary">{ar ? "حققنا: " : "Result: "}</span><span className="text-muted-foreground">{ar ? caseProfiles[item.slug]!.achieved_ar : caseProfiles[item.slug]!.achieved_en}</span></p>
          </div> : <p className="mt-2 line-clamp-3 text-sm leading-6 text-muted-foreground [unicode-bidi:plaintext]">{localized(item, "description", lang)}</p>}
        </div>
      </a>)}
    </div>
    <div className="mt-8 text-center"><a href={`/${lang}/work`} className="inline-flex min-h-12 items-center gap-2 rounded-full border border-primary px-6 text-sm font-semibold text-primary transition-colors hover:bg-primary hover:text-primary-foreground">{ar ? "افتح Portfolio كاملًا" : "Open the full portfolio"}<ArrowUpRight className="size-4 rtl:-scale-x-100" /></a></div>
  </SectionShell>;
}
