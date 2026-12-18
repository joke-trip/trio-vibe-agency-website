import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowUpRight, Pause, Play } from "lucide-react";
import useEmblaCarousel from "embla-carousel-react";
import AutoScroll from "embla-carousel-auto-scroll";
import { usePluginPlayback, usePrefersReducedMotion } from "@/components/ui/embla-slider";
import { RouteLink as Link } from "@/components/ui/internal-link";
import type { Lang, Media } from "@/lib/content.types";
import { localized } from "@/lib/content.types";
import type { Tables } from "@/integrations/supabase/types";
import { SectionShell } from "@/components/ui/section-shell";
import { MediaImage } from "@/components/ui/media-image";
import { brandForMedia } from "@/lib/brand-groups";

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
  wall = [],
  lang,
  eyebrow,
}: {
  sectors: Tables<"sectors">[];
  counts: Record<string, number>;
  covers: Record<string, Media>;
  wall?: Media[];
  lang: Lang;
  eyebrow: string;
}) {
  const ar = lang === "ar";
  const total = sectors.reduce((sum, sector) => sum + (counts[sector.id] ?? 0), 0);
  const [userPaused, setUserPaused] = useState(false);
  const [touchPaused, setTouchPaused] = useState(false);
  const [hoverPaused, setHoverPaused] = useState(false);
  const [inView, setInView] = useState(false);
  const wallRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setUserPaused(false);
    setTouchPaused(false);
    setHoverPaused(false);
  }, [lang]);

  // Transform-only motion that runs only while the wall is on screen.
  useEffect(() => {
    const el = wallRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => setInView(entries.some((entry) => entry.isIntersecting)),
      { threshold: 0.08 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const paused = userPaused || touchPaused || hoverPaused || !inView;
  const reduced = usePrefersReducedMotion();

  // Cards stay grouped by sector (and, from the server selection, by
  // company inside the sector). Sectors are snake-assigned by image
  // count so both rows carry a balanced archive weight, four each.
  const imagesFor = (sector: Tables<"sectors">): (Media | null)[] => {
    const rows = wall.filter((row) => row.sector_id === sector.id);
    // A sector never disappears: cover, then a branded placeholder card.
    return rows.length ? rows : [covers[sector.id] ?? null];
  };
  // Balanced by company count (11 vs 11): construction/medical/
  // automotive/agency against beauty/products/business/nonprofit.
  const rowSlugs = [
    ["construction", "medical-clinics", "automotive", "agency-b2b"],
    ["beauty-aesthetics", "products-ecommerce", "business-management", "nonprofit-charity"],
  ];
  const rowSectors: Tables<"sectors">[][] = rowSlugs.map((slugs) =>
    slugs
      .map((slug) => sectors.find((sector) => sector.slug === slug))
      .filter((sector): sector is Tables<"sectors"> => Boolean(sector)),
  );
  for (const sector of sectors) {
    if (!rowSectors.flat().includes(sector))
      rowSectors[rowSectors[0]!.length <= rowSectors[1]!.length ? 0 : 1]!.push(sector);
  }

  const rowCards = rowSectors.map((row) =>
    row.flatMap((sector) => imagesFor(sector).map((media) => ({ sector, media }))),
  );

  return (
    <SectionShell
      density="compact"
      id="sectors"
      className="scroll-mt-28 overflow-hidden"
      eyebrow={eyebrow}
      title={ar ? "أعمالنا حسب القطاع." : "Our work, by sector."}
      sub={
        ar
          ? `${total} ${imageWord(total, ar)} من أعمالنا الفعلية في ${sectors.length} ${sectorWord(sectors.length, ar)}. اختار قطاعك وشوف الأعمال مباشرة.`
          : `${total} ${imageWord(total, ar)} of our actual work across ${sectors.length} ${sectorWord(sectors.length, ar)}. Pick yours and see the work directly.`
      }
      action={
        <button
          type="button"
          onClick={() => {
            if (userPaused || touchPaused || hoverPaused) {
              setUserPaused(false);
              setTouchPaused(false);
              setHoverPaused(false);
            } else setUserPaused(true);
          }}
          aria-pressed={userPaused || touchPaused || hoverPaused}
          className="inline-flex min-h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-full px-4 py-2 text-sm font-bold btn-secondary"
        >
          {userPaused || touchPaused || hoverPaused ? (
            <Play aria-hidden className="size-4" />
          ) : (
            <Pause aria-hidden className="size-4" />
          )}
          {userPaused || touchPaused || hoverPaused
            ? ar
              ? "تشغيل القطاعات"
              : "Play sectors"
            : ar
              ? "إيقاف القطاعات"
              : "Pause sectors"}
        </button>
      }
    >
      <div
        ref={wallRef}
        className="sector-wall-bleed space-y-3 overflow-hidden py-2 sm:space-y-4"
        onMouseEnter={() => setHoverPaused(true)}
        onMouseLeave={() => setHoverPaused(false)}
        onFocus={() => setHoverPaused(true)}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node)) setHoverPaused(false);
        }}
        onTouchStart={() => setTouchPaused(true)}
      >
        {rowCards.map((cards, rowIndex) =>
          cards.length ? (
            <SectorRow
              key={rowIndex}
              cards={cards}
              rowIndex={rowIndex}
              counts={counts}
              lang={lang}
              paused={paused}
              reduced={reduced}
            />
          ) : null,
        )}
      </div>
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

type SectorCard = { sector: Tables<"sectors">; media: Media | null };

// One portrait row of the sectors wall: an Embla loop with the
// AutoScroll plugin, row 0 travelling forward (content moves left)
// and row 1 backward, replacing the old CSS keyframe rows. The track
// stays LTR in both languages (see .sector-wall-bleed in styles.css:
// an RTL-anchored w-max row slid out of the section and emptied);
// overlay text inside each card follows the language. Cards are
// duplicated (2 copies when the row is long, 4 when short) as
// individual slides so the loop always covers the viewport, with
// duplicates aria-hidden/inert as before. Drag/swipe works, focus
// pauses via the parent and Embla scrolls the focused card into
// view, and reduced motion means no autoscroll at all.
function SectorRow({
  cards,
  rowIndex,
  counts,
  lang,
  paused,
  reduced,
}: {
  cards: SectorCard[];
  rowIndex: number;
  counts: Record<string, number>;
  lang: Lang;
  paused: boolean;
  reduced: boolean;
}) {
  const ar = lang === "ar";
  const options = useMemo(
    () => ({
      loop: true,
      dragFree: true,
      align: "start" as const,
      direction: "ltr" as const,
      containScroll: false as const,
    }),
    [],
  );
  const plugins = useMemo(
    () => [
      AutoScroll({
        direction: rowIndex === 0 ? ("forward" as const) : ("backward" as const),
        // ~44-47px/s, matching the old 88s mobile / 132s desktop
        // per-group keyframe pace (speed is px per animation frame).
        speed: 0.75,
        startDelay: 0,
        playOnInit: false,
        stopOnInteraction: false,
        stopOnMouseEnter: false,
        stopOnFocusIn: false,
      }),
    ],
    [rowIndex],
  );
  const [emblaRef, emblaApi] = useEmblaCarousel(options, plugins);
  usePluginPlayback(emblaApi, "autoScroll", !paused && !reduced);

  return (
    <div
      ref={emblaRef}
      dir="ltr"
      className={`sector-wall-row sector-wall-row-${rowIndex === 0 ? "forward" : "reverse"} embla-viewport`}
    >
      <div className="embla-container">
        {Array.from({ length: cards.length >= 16 ? 2 : 4 }, (_, copy) =>
          cards.map(({ sector, media }, cardIndex) => {
            const duplicate = copy > 0;
            const sectorName = localized(sector, "name", lang);
            const brand = media ? brandForMedia(media, sector.slug) : null;
            const company = brand ? (ar ? brand.name_ar : brand.name_en) : "";
            const count = counts[sector.id] ?? 0;
            return (
              <Link
                key={`${sector.id}-${media?.id ?? "placeholder"}-${copy}-${cardIndex}`}
                to="/$lang/work/$sector"
                params={{ lang, sector: sector.slug }}
                {...(brand ? { hash: `brand-${brand.slug}` } : {})}
                aria-hidden={duplicate || undefined}
                tabIndex={
                  duplicate || cardIndex !== cards.findIndex((c) => c.sector.id === sector.id)
                    ? -1
                    : undefined
                }
                {...(duplicate ? ({ inert: true } as Record<string, unknown>) : {})}
                aria-label={
                  ar
                    ? `أعمال ${sectorName}${company ? ` — ${company}` : ""}`
                    : `${sectorName} work${company ? ` — ${company}` : ""}`
                }
                className="sector-wall-card embla-slide group relative me-3 block h-[12.3125rem] w-[9.25rem] shrink-0 overflow-hidden rounded-[1.25rem] border border-white/10 shadow-[0_18px_36px_-20px_rgb(0_0_0/0.9)] max-[380px]:h-[11.3125rem] max-[380px]:w-[8.5rem] sm:me-4 sm:h-[14.6875rem] sm:w-44 lg:h-80 lg:w-60"
              >
                <MediaImage
                  media={media}
                  lang={lang}
                  eager
                  ratio="portrait"
                  aspectRatio="3 / 4"
                  sizes="(max-width: 640px) 148px, (max-width: 1024px) 176px, 240px"
                  altOverride=""
                  className="absolute inset-0 h-full"
                  imageClassName="transition-transform duration-500 ease-out group-hover:scale-105"
                />
                <span
                  aria-hidden
                  className="absolute inset-0 bg-[linear-gradient(180deg,rgb(0_0_0/0.16),transparent_34%,rgb(0_0_0/0.42)_58%,rgb(0_0_0/0.94)_84%)]"
                />
                <span className="absolute end-2.5 top-2.5 grid size-9 place-items-center rounded-full border border-primary/40 bg-black/55">
                  <ArrowUpRight className="size-4 text-primary transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5" />
                </span>
                <span
                  className="absolute inset-x-0 bottom-0 block bg-[linear-gradient(180deg,transparent,rgb(0_0_0/0.88)_34%,rgb(0_0_0/0.96))] p-3 pt-7 text-start [text-shadow:0_1px_8px_rgb(0_0_0/0.9)]"
                  dir={ar ? "rtl" : "ltr"}
                >
                  {company ? (
                    <span className="line-clamp-3 block text-[13px] font-semibold leading-4 text-primary [overflow-wrap:anywhere]">
                      <bdi>{company}</bdi>
                    </span>
                  ) : null}
                  <span className="line-clamp-2 block text-lg font-bold leading-6 text-white [overflow-wrap:anywhere] [word-break:normal] sm:text-xl sm:leading-7">
                    <bdi>{sectorName}</bdi>
                  </span>
                  <span className="mt-1 flex items-center gap-1 text-[13px] font-semibold text-primary">
                    <bdi dir="ltr" className="bidi-num">
                      {count}
                    </bdi>{" "}
                    <span>{imageWord(count, ar)}</span>
                  </span>
                </span>
              </Link>
            );
          }),
        )}
      </div>
    </div>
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
