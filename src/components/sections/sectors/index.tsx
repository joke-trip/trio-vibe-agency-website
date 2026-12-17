import { ArrowUpRight } from "lucide-react";
import { RouteLink as Link } from "@/components/ui/internal-link";
import type { Lang, Media } from "@/lib/content.types";
import { localized } from "@/lib/content.types";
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

// Arabic counted nouns via CLDR plural categories (same pattern as
// src/lib/url.ts): 1 صورة، 2 صورة، 3-10 صور، 11-99 صورةً، 100+ صورة.
const arPlural = new Intl.PluralRules("ar");
function countedWord(
  count: number,
  ar: boolean,
  forms: {
    one: string;
    two: string;
    few: string;
    many: string;
    other: string;
    enOne: string;
    enMany: string;
  },
) {
  if (!ar) return count === 1 ? forms.enOne : forms.enMany;
  return forms[arPlural.select(count) as "one" | "two" | "few" | "many" | "other"] ?? forms.other;
}
const imageWord = (n: number, ar: boolean) =>
  countedWord(n, ar, {
    one: "صورة",
    two: "صورة",
    few: "صور",
    many: "صورةً",
    other: "صورة",
    enOne: "image",
    enMany: "images",
  });

const sectorWord = (n: number, ar: boolean) =>
  countedWord(n, ar, {
    one: "قطاع",
    two: "قطاع",
    few: "قطاعات",
    many: "قطاعًا",
    other: "قطاع",
    enOne: "sector",
    enMany: "sectors",
  });

export function Sectors({
  sectors,
  counts,
  covers,
  lang,
  eyebrow,
}: {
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
      density="compact"
      id="sectors"
      className="scroll-mt-28"
      eyebrow={eyebrow}
      title={ar ? "أعمالنا حسب القطاع." : "Our work, by sector."}
      sub={
        ar
          ? `${total} ${imageWord(total, ar)} من أعمالنا الفعلية في ${sectors.length} ${sectorWord(sectors.length, ar)}. اختار قطاعك وشوف الأعمال مباشرة.`
          : `${total} ${imageWord(total, ar)} of our actual work across ${sectors.length} ${sectorWord(sectors.length, ar)}. Pick yours and see the work directly.`
      }
    >
      <Stagger className="flex snap-x snap-mandatory overflow-x-auto scroll-px-4 px-1 pb-3 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-4 gap-3 sm:gap-4">
        {sectors.map((sector) => (
          <StaggerItem key={sector.id} className="w-56 shrink-0 snap-start sm:w-auto">
            <Link
              to="/$lang/work/$sector"
              params={{ lang, sector: sector.slug }}
              className="spotlight card-lift group flex h-full flex-col overflow-hidden card-surface"
            >
              {covers[sector.id] ? (
                <div className="relative">
                  <MediaImage
                    media={covers[sector.id]}
                    lang={lang}
                    textSafe
                    className="aspect-[4/3]! border-b border-border"
                    sizes="(max-width: 640px) 50vw, 25vw"
                  />
                  <span className="absolute end-2.5 top-2.5 grid size-9 place-items-center rounded-full border border-primary/30 bg-black/55 backdrop-blur-sm">
                    <ArrowUpRight className="size-4 text-primary transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5" />
                  </span>
                  <span className="absolute bottom-2.5 start-2.5 rounded-full bg-black/65 px-2.5 py-1 text-[13px] font-semibold text-white backdrop-blur-sm">
                    <bdi dir="ltr" className="bidi-num">
                      {counts[sector.id] ?? 0}
                    </bdi>{" "}
                    <span>{imageWord(counts[sector.id] ?? 0, ar)}</span>
                  </span>
                </div>
              ) : (
                <div className="relative grid aspect-[4/3] place-items-center border-b border-border bg-[radial-gradient(circle_at_50%_40%,oklch(72.3%_0.181_48.5/0.28),transparent_65%)] gap-4">
                  <span className="type-card-title text-primary">
                    <bdi dir="ltr" className="bidi-num">
                      {counts[sector.id] ?? 0}
                    </bdi>
                  </span>
                  <span className="absolute end-2.5 top-2.5 grid size-9 place-items-center rounded-full border border-primary/30 bg-black/55">
                    <ArrowUpRight className="size-4 text-primary transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5" />
                  </span>
                  <span className="absolute bottom-2.5 start-2.5 rounded-full bg-black/65 px-2.5 py-1 text-[13px] font-semibold text-white">
                    <bdi dir="ltr" className="bidi-num">
                      {counts[sector.id] ?? 0}
                    </bdi>{" "}
                    {imageWord(counts[sector.id] ?? 0, ar)}
                  </span>
                </div>
              )}
              <div className="flex flex-1 items-start p-2.5 sm:p-4">
                <h3 className="type-card-title min-h-[3.5rem] min-w-0 flex-1 [overflow-wrap:normal] [word-break:normal] sm:min-h-0">
                  <bdi>{localized(sector, "name", lang)}</bdi>
                </h3>
              </div>
            </Link>
          </StaggerItem>
        ))}
      </Stagger>
      <p className="mt-6 text-base text-muted-foreground">
        {ar ? "قطاعك غير موجود هنا؟" : "Your sector not listed?"}{" "}
        <Link
          to="/$lang/contact"
          params={{ lang }}
          className="inline-flex min-h-11 items-center px-1 font-semibold text-primary underline"
        >
          {ar ? "قول لنا عنه ونبدأ من هناك" : "Tell us about it and we start there"}
        </Link>
      </p>
    </SectionShell>
  );
}

// Horizontal sector strip for /work and sector pages: every sector one tap
// away, active sector highlighted, counts from real data.
export function SectorStrip({
  sectors,
  counts,
  lang,
  activeSlug,
}: {
  sectors: Tables<"sectors">[];
  counts: Record<string, number>;
  lang: Lang;
  activeSlug?: string | undefined;
}) {
  const ar = lang === "ar";
  return (
    <nav
      aria-label={ar ? "قطاعات الأعمال" : "Work sectors"}
      className="filter-scroll no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0"
    >
      <Link
        to="/$lang/work"
        params={{ lang }}
        aria-current={!activeSlug ? "page" : undefined}
        className={`flex min-h-11 shrink-0 snap-start items-center whitespace-nowrap rounded-full border px-4 py-2 text-sm font-medium transition-colors ${!activeSlug ? "btn-chip-active" : "btn-chip"}`}
      >
        <bdi>{ar ? "كل الأعمال" : "All work"}</bdi>
      </Link>
      {sectors.map((sector) => (
        <Link
          key={sector.id}
          to="/$lang/work/$sector"
          params={{ lang, sector: sector.slug }}
          aria-current={activeSlug === sector.slug ? "page" : undefined}
          className={`flex min-h-11 shrink-0 snap-start items-center gap-2.5 whitespace-nowrap rounded-full border px-4 py-2 text-sm font-medium transition-colors ${activeSlug === sector.slug ? "btn-chip-active" : "btn-chip"}`}
        >
          <bdi>{localized(sector, "name", lang)}</bdi>
          <bdi dir="ltr" className="bidi-num text-[13px] opacity-80">
            {counts[sector.id] ?? 0}
          </bdi>{" "}
          <span className="sr-only">{imageWord(counts[sector.id] ?? 0, ar)}</span>
        </Link>
      ))}
    </nav>
  );
}
