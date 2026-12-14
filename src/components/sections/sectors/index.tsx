import { ArrowUpRight } from "lucide-react";
import { Link } from "@tanstack/react-router";
import type { Lang, Media } from "@/lib/content.types";
import { imagesWord, localized } from "@/lib/content.types";
import type { Tables } from "@/integrations/supabase/types";
import { SectionShell } from "@/components/ui/section-shell";
import { MediaImage } from "@/components/ui/media-image";
import { Stagger, StaggerItem } from "@/components/ui/reveal";

// The real work sectors from the database, visible and one click away:
// cover image from the sector's own archive, real image count, direct link
// to the sector page. No hidden archive behind filters, and no sector is
// promised here that has no browsable archive behind it (real estate has
// case work elsewhere on the site but no sector archive, so it is not
// listed or implied in this section). The sector count in the copy comes
// from the data itself, never a hardcoded number that can drift.
export function Sectors({ sectors, counts, covers, lang, eyebrow }: {
  sectors: Tables<"sectors">[];
  counts: Record<string, number>;
  covers: Record<string, Media>;
  lang: Lang;
  eyebrow: string;
}) {
  const ar = lang === "ar";
  const total = sectors.reduce((sum, sector) => sum + (counts[sector.id] ?? 0), 0);
  return (
    <SectionShell
      id="sectors"
      eyebrow={eyebrow}
      title={ar ? "أعمالنا حسب القطاع." : "Our work, by sector."}
      sub={ar
        ? `${total} ${imagesWord(total, lang)} من أعمالنا الفعلية في ${sectors.length} قطاعات. اختار قطاعك وشوف الأعمال مباشرة.`
        : `${total} ${imagesWord(total, lang)} of our actual work across ${sectors.length} sectors. Pick yours and see the work directly.`}
    >
      <Stagger className="flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-px-4 px-1 pb-3 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-4">
        {sectors.map((sector) => (
          <StaggerItem key={sector.id} className="w-40 shrink-0 snap-start sm:w-auto">
            <Link
              to="/$lang/work/$sector"
              params={{ lang, sector: sector.slug }}
              className="spotlight card-lift group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card"
              aria-label={ar
                ? `أعمال ${localized(sector, "name", lang)} — ${counts[sector.id] ?? 0} ${imagesWord(counts[sector.id] ?? 0, lang)}`
                : `${localized(sector, "name", lang)} work — ${counts[sector.id] ?? 0} ${imagesWord(counts[sector.id] ?? 0, lang)}`}
            >
              {covers[sector.id] ? <div className="relative">
                <MediaImage media={covers[sector.id]} lang={lang} className="aspect-[16/10]! border-b border-border" sizes="(max-width: 640px) 50vw, 25vw" />
                <span className="absolute bottom-2.5 start-2.5 rounded-full bg-black/65 px-2.5 py-1 text-xs font-semibold text-white backdrop-blur-sm">
                  <span className="bidi-num">{counts[sector.id] ?? 0}</span> {imagesWord(counts[sector.id] ?? 0, lang)}
                </span>
              </div> : null}
              <div className="flex flex-1 items-start justify-between gap-2 p-3 sm:p-4">
                <h3 className="min-h-[3.5rem] font-display text-base font-bold leading-snug sm:min-h-0 sm:text-lg">{localized(sector, "name", lang)}</h3>
                <ArrowUpRight className="size-5 shrink-0 text-primary transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 rtl:-scale-x-100" />
              </div>
            </Link>
          </StaggerItem>
        ))}
      </Stagger>
      <p className="mt-6 text-base text-muted-foreground">{ar ? "قطاعك غير موجود هنا؟" : "Your sector not listed?"} <a href={`/${lang}/contact`} className="inline-flex min-h-11 items-center px-1 font-semibold text-primary underline">{ar ? "قول لنا عنه ونبدأ من هناك" : "Tell us about it and we start there"}</a></p>
    </SectionShell>
  );
}

// Horizontal sector strip for /work and sector pages: every sector one tap
// away, active sector highlighted, counts from real data.
export function SectorStrip({ sectors, counts, lang, activeSlug }: {
  sectors: Tables<"sectors">[];
  counts: Record<string, number>;
  lang: Lang;
  activeSlug?: string | undefined;
}) {
  const ar = lang === "ar";
  return (
    <nav aria-label={ar ? "قطاعات الأعمال" : "Work sectors"} className="filter-scroll no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
      <Link
        to="/$lang/work"
        params={{ lang }}
        aria-current={!activeSlug ? "page" : undefined}
        className={`flex min-h-11 shrink-0 snap-start items-center whitespace-nowrap rounded-full border px-4 py-2 text-sm font-medium transition-colors ${!activeSlug ? "btn-chip-active" : "btn-chip"}`}
      >
        {ar ? "كل الأعمال" : "All work"}
      </Link>
      {sectors.map((sector) => (
        <Link
          key={sector.id}
          to="/$lang/work/$sector"
          params={{ lang, sector: sector.slug }}
          aria-current={activeSlug === sector.slug ? "page" : undefined}
          className={`flex min-h-11 shrink-0 snap-start items-center gap-2.5 whitespace-nowrap rounded-full border px-4 py-2 text-sm font-medium transition-colors ${activeSlug === sector.slug ? "btn-chip-active" : "btn-chip"}`}
        >
          {localized(sector, "name", lang)}{" "}
          <span className="bidi-num text-xs opacity-80">{counts[sector.id] ?? 0}</span>
        </Link>
      ))}
    </nav>
  );
}
