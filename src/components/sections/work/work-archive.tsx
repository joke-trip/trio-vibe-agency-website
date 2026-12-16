import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArrowUpRight, Search, X } from "lucide-react";
import { useServerFn } from "@tanstack/react-start";
import type { Lang, Media, SectorContent } from "@/lib/content.types";
import { cleanLegacyArabic, localized } from "@/lib/content.types";
import type { Tables } from "@/integrations/supabase/types";
import { getSectorContent } from "@/lib/pages.functions";
import { MediaImage } from "@/components/ui/media-image";
import { Lightbox } from "@/components/ui/lightbox";
import { RouteLink as Link } from "@/components/ui/internal-link";
import { brandForMedia } from "@/lib/brand-groups";
import { ogClientLogos } from "@/lib/og-client-logos";

// Visual archive (simplification 2026-12-16): one calm section after the
// case grid holding both the sector image archive and the client logos.
// One filter only — the sector — plus one search box (normalised Arabic)
// that narrows the companies' images and the logo wall together. The
// former company chips, per-company cards, "this company only" buttons
// and show-more pagination are gone: every image of the active sector is
// visible at its natural aspect (no letterbox bars, no crop, no reveal
// opacity), captioned with its company and sector, and the lightbox
// still walks the current filter. Sector stays in the URL hash
// (#sector-<slug>) so existing deep links keep working.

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
const companyWord = (n: number, ar: boolean) =>
  countedWord(n, ar, {
    one: "شركة",
    two: "شركة",
    few: "شركات",
    many: "شركةً",
    other: "شركة",
    enOne: "company",
    enMany: "companies",
  });
const logoWord = (n: number, ar: boolean) =>
  countedWord(n, ar, {
    one: "شعار",
    two: "شعار",
    few: "شعارات",
    many: "شعارًا",
    other: "شعار",
    enOne: "logo",
    enMany: "logos",
  });

/** Forgiving match for archive search: case, Latin accents, Arabic
 * diacritics/tatweel and common spelling variants (إ/ا، ة/ه، ى/ي، ؤ/و،
 * ئ/ي) and Arabic-Indic digits should not hide a company or a logo. */
function normalizeSearch(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[ً-ٰٟـ]/g, "")
    .replace(/[إأآٱ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي")
    .replace(/ؤ/g, "و")
    .replace(/ئ/g, "ي")
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x660))
    .trim();
}

// Visible logo caption from the published alt text: company name and
// its sector ("Pistachio logo, oriental & western sweets client of
// Trio Vibe: …" / "شعار صيّب، عميل Trio Vibe في مجال منظفات…: …").
function logoCaption(logo: (typeof ogClientLogos)[number], ar: boolean) {
  if (ar) {
    const name = logo.alt_ar.match(/^شعار\s+([^،:]+)/)?.[1]?.trim() || logo.name_en;
    const sector = logo.alt_ar.match(/في مجال\s+(.+?)(?::|$)/)?.[1]?.trim() ?? "";
    return { name, sector };
  }
  const sector = logo.alt_en.match(/logo,\s+(.+?)\s+client of Trio Vibe/)?.[1]?.trim() ?? "";
  return { name: logo.name_en, sector };
}

export function WorkArchive({
  sectors,
  counts,
  lang,
}: {
  sectors: Tables<"sectors">[];
  counts: Record<string, number>;
  lang: Lang;
}) {
  const ar = lang === "ar";
  const defaultSector = sectors[0]?.slug ?? "";
  const [activeSector, setActiveSector] = useState(defaultSector);
  const [query, setQuery] = useState("");
  const [lightbox, setLightbox] = useState<number | null>(null);
  const [cache, setCache] = useState<Record<string, SectorContent>>({});
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const fetchSector = useServerFn(getSectorContent);
  const requestRef = useRef(0);

  const load = useCallback(
    async (slug: string) => {
      if (!slug) return;
      const request = ++requestRef.current;
      setLoading(true);
      setFailed(false);
      try {
        const data = await fetchSector({ data: { lang, slug, page: 1 } });
        if (request !== requestRef.current) return;
        if (data) setCache((prev) => ({ ...prev, [slug]: data }));
        else setFailed(true);
      } catch {
        if (request === requestRef.current) setFailed(true);
      } finally {
        if (request === requestRef.current) setLoading(false);
      }
    },
    [fetchSector, lang],
  );

  // Load the default sector on mount; honour #sector-<slug> deep links,
  // including hash changes while staying on the page.
  useEffect(() => {
    const fromHash = () => {
      const hash = window.location.hash.replace("#sector-", "");
      return sectors.some((s) => s.slug === hash) ? hash : "";
    };
    const initial = fromHash() || defaultSector;
    setActiveSector(initial);
    void load(initial);
    const onHash = () => {
      const slug = fromHash();
      if (!slug) return;
      setActiveSector(slug);
      setQuery("");
      setLightbox(null);
      void load(slug);
    };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const selectSector = (slug: string) => {
    if (slug === activeSector) return;
    setActiveSector(slug);
    setQuery("");
    setLightbox(null);
    window.history.replaceState(null, "", `#sector-${slug}`);
    if (!cache[slug]) void load(slug);
  };

  const sector = sectors.find((s) => s.slug === activeSector);
  const content = cache[activeSector];
  const items = useMemo(() => content?.items ?? [], [content]);
  const normalizedQuery = normalizeSearch(query);
  const searching = normalizedQuery.length > 0;

  // Company per image, resolved once; search matches the company name
  // (Arabic or English) so a company's images stay together in the grid.
  const companyOf = useCallback((item: Media) => brandForMedia(item, activeSector), [activeSector]);
  const companies = useMemo(() => {
    const seen = new Map<string, string>();
    for (const item of items) {
      const brand = companyOf(item);
      if (brand) seen.set(brand.slug, ar ? brand.name_ar : brand.name_en);
    }
    return seen;
  }, [items, companyOf, ar]);

  const visibleItems = useMemo(() => {
    if (!searching) return items;
    return items.filter((item) => {
      const brand = companyOf(item);
      if (!brand) return false;
      return [brand.name_ar, brand.name_en, brand.slug].some((name) =>
        normalizeSearch(name).includes(normalizedQuery),
      );
    });
  }, [items, searching, normalizedQuery, companyOf]);

  const visibleLogos = useMemo(() => {
    if (!searching) return ogClientLogos;
    return ogClientLogos.filter((logo) =>
      [logo.name_en, logo.alt_ar, logo.alt_en].some((name) =>
        normalizeSearch(name).includes(normalizedQuery),
      ),
    );
  }, [searching, normalizedQuery]);

  const caption = (item: Media, index: number) => {
    const brand = companyOf(item);
    const brandName = brand ? (ar ? brand.name_ar : brand.name_en) : "";
    const raw = (ar ? cleanLegacyArabic(item.alt_ar ?? "") : (item.alt_en ?? ""))
      .replace(/\s*من أرشيف أعمال Trio Vibe$/, "")
      .replace(/\s*from the Trio Vibe work archive$/, "")
      .trim();
    if (raw && !/تصميم \d+ في مجال|design \d+ from/.test(raw))
      return brandName && !raw.includes(brandName) ? `${brandName} — ${raw}` : raw;
    const sectorName = sector ? localized(sector, "name", lang) : "";
    return (
      [brandName, sectorName].filter(Boolean).join(" · ") ||
      (ar ? `صورة ${index + 1}` : `Image ${index + 1}`)
    );
  };

  const openLightbox = (item: Media) =>
    setLightbox(
      Math.max(
        0,
        visibleItems.findIndex((e) => e.id === item.id),
      ),
    );

  const total = content?.total ?? (sector ? (counts[sector.id] ?? 0) : 0);
  const nothingFound =
    searching && content && visibleItems.length === 0 && visibleLogos.length === 0;

  const chipClass = (active: boolean) =>
    `inline-flex min-h-11 items-center gap-2 whitespace-nowrap rounded-full border px-4 py-2 text-sm leading-[1.65] transition-colors motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
      active
        ? "border-primary bg-primary font-semibold text-primary-foreground"
        : "border-primary/40 bg-black font-medium text-foreground hover:border-primary"
    }`;

  return (
    <div>
      {/* The one filter: sector, with its image count on each chip. */}
      <div
        className="flex flex-wrap gap-2"
        role="group"
        aria-label={ar ? "فلترة الأرشيف حسب القطاع" : "Filter the archive by sector"}
      >
        {sectors.map((s) => {
          const active = s.slug === activeSector;
          return (
            <button
              key={s.id}
              type="button"
              aria-pressed={active}
              onClick={() => selectSector(s.slug)}
              className={chipClass(active)}
            >
              <bdi>{localized(s, "name", lang)}</bdi>
              <bdi dir="ltr" className="bidi-num text-xs opacity-80">
                {counts[s.id] ?? 0}
              </bdi>{" "}
              <span className="sr-only">{imageWord(counts[s.id] ?? 0, ar)}</span>
            </button>
          );
        })}
      </div>

      {/* One search for companies and logos, normalised Arabic. */}
      <div className="relative mt-4 max-w-xl">
        <Search
          className="pointer-events-none absolute start-4 top-1/2 size-5 -translate-y-1/2 text-muted-foreground"
          aria-hidden
        />
        <label htmlFor="work-archive-search" className="sr-only">
          {ar ? "ابحث باسم الشركة" : "Search by company name"}
        </label>
        <input
          id="work-archive-search"
          type="search"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setLightbox(null);
          }}
          placeholder={ar ? "ابحث باسم الشركة…" : "Search by company name…"}
          autoComplete="off"
          className="min-h-12 w-full rounded-full border border-border bg-card ps-12 pe-12 text-base text-foreground outline-none transition-colors focus:border-primary motion-reduce:transition-none"
        />
        {query ? (
          <button
            type="button"
            onClick={() => setQuery("")}
            aria-label={ar ? "مسح البحث" : "Clear search"}
            className="absolute end-1.5 top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-full border border-primary/50 bg-black text-primary transition-colors hover:border-primary motion-reduce:transition-none"
          >
            <X className="size-5" aria-hidden />
          </button>
        ) : null}
      </div>

      {/* Count once: "31 images · 5 companies" — the old line repeated
          the total ("Showing 31 of 31 … · 68 logos") and read as wrong.
          While searching it becomes "Showing X of Y images". */}
      <p className="mt-3 text-sm text-muted-foreground" role="status" aria-live="polite">
        {searching ? (
          ar ? (
            <>
              عرض{" "}
              <span className="bidi-num font-semibold text-foreground">{visibleItems.length}</span>{" "}
              من <span className="bidi-num font-semibold text-foreground">{total}</span>{" "}
              {imageWord(total, ar)}
            </>
          ) : (
            <>
              Showing{" "}
              <span className="bidi-num font-semibold text-foreground">{visibleItems.length}</span>{" "}
              of <span className="bidi-num font-semibold text-foreground">{total}</span> images
            </>
          )
        ) : (
          <>
            <span className="bidi-num font-semibold text-foreground">{total}</span>{" "}
            {imageWord(total, ar)}
            {companies.size ? (
              <>
                {" "}
                · <span className="bidi-num font-semibold text-foreground">
                  {companies.size}
                </span>{" "}
                {companyWord(companies.size, ar)}
              </>
            ) : null}
          </>
        )}
      </p>

      {loading && !content ? (
        <div
          className="mt-5 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3"
          role="status"
          aria-label={ar ? "جارٍ تحميل صور القطاع" : "Loading sector images"}
        >
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="skeleton aspect-[4/3] rounded-xl" />
          ))}
        </div>
      ) : failed && !content ? (
        <div className="mt-5 rounded-2xl border border-border p-8 text-center">
          <p className="text-muted-foreground">
            {ar
              ? "تعذر تحميل صور هذا القطاع الآن."
              : "This sector's images could not load right now."}
          </p>
          <button
            type="button"
            onClick={() => void load(activeSector)}
            className="mt-4 inline-flex min-h-11 items-center rounded-full px-5 text-sm font-semibold btn-secondary"
          >
            {ar ? "حاول مرة أخرى" : "Try again"}
          </button>
        </div>
      ) : (
        <>
          {visibleItems.length ? (
            <ul
              key={activeSector}
              className="mt-5 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3"
            >
              {visibleItems.map((item, index) => (
                <li
                  key={item.id}
                  className={`work-card-in min-w-0 ${
                    index === visibleItems.length - 1 && visibleItems.length % 2 === 1
                      ? "col-span-2 mx-auto w-[calc((100%-0.75rem)/2)] sm:w-[calc((100%-1.25rem)/2)] lg:col-span-1 lg:mx-0 lg:w-auto"
                      : ""
                  } ${
                    index === visibleItems.length - 1 && visibleItems.length % 3 === 1
                      ? "lg:col-start-2"
                      : ""
                  }`}
                  style={{ "--work-delay": `${Math.min(index, 11) * 45}ms` } as React.CSSProperties}
                >
                  <button
                    type="button"
                    onClick={() => openLightbox(item)}
                    aria-label={caption(item, index)}
                    className="group flex h-full w-full flex-col overflow-hidden rounded-2xl border border-primary/25 bg-black text-start transition-[border-color,transform] duration-300 hover:-translate-y-1 hover:border-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary motion-reduce:transition-none motion-reduce:hover:translate-y-0"
                  >
                    <MediaImage
                      media={item}
                      lang={lang}
                      altFallback={caption(item, index)}
                      ratio="classic"
                      contain
                      className="bg-black"
                      sizes="(max-width: 640px) 50vw, 33vw"
                    />
                    <span className="line-clamp-2 block px-3 py-2.5 text-xs font-medium leading-5 text-foreground sm:px-4 sm:text-sm sm:leading-6">
                      {caption(item, index)}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          ) : null}

          {content && !items.length ? (
            <p className="mt-5 text-muted-foreground">
              {ar ? "لا صور منشورة في هذا القطاع بعد." : "No published images in this sector yet."}
            </p>
          ) : null}

          {nothingFound ? (
            <div className="mt-5 rounded-2xl border border-border p-8 text-center">
              <p className="text-muted-foreground">
                {ar
                  ? "لا شركة أو شعار بهذا الاسم في هذا القطاع."
                  : "No company or logo with that name in this sector."}
              </p>
              <button
                type="button"
                onClick={() => setQuery("")}
                className="mt-4 inline-flex min-h-11 items-center rounded-full px-5 text-sm font-semibold btn-secondary"
              >
                {ar ? "إظهار الكل" : "Show everything"}
              </button>
            </div>
          ) : null}
        </>
      )}

      {/* Client logos, same section, same search. Each logo carries its
          company name and sector in visible text; the light plate is
          only so dark marks stay legible, framed by the black card. */}
      {visibleLogos.length ? (
        <div className="mt-10 border-t border-primary/25 pt-6">
          <h3 className="font-display text-lg font-bold text-foreground">
            {ar ? "شركات أخرى عملنا معها" : "More businesses we have worked with"}{" "}
            <span className="text-sm font-semibold text-primary">
              <span className="bidi-num">{visibleLogos.length}</span>{" "}
              {logoWord(visibleLogos.length, ar)}
            </span>
          </h3>
          <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {visibleLogos.map((logo) => {
              const { name, sector: logoSector } = logoCaption(logo, ar);
              return (
                <li key={logo.src} className="rounded-xl border border-primary/25 bg-black p-3 transition-[border-color,transform] duration-300 hover:-translate-y-0.5 hover:border-primary motion-reduce:transition-none motion-reduce:hover:translate-y-0">
                  <span className="flex h-16 items-center justify-center rounded-lg bg-[#f4f4f5] p-2 sm:h-20">
                    <img
                      src={logo.src}
                      alt={ar ? logo.alt_ar : logo.alt_en}
                      width={logo.w}
                      height={logo.h}
                      loading="lazy"
                      decoding="async"
                      fetchPriority="low"
                      className="max-h-full w-auto max-w-full object-contain"
                    />
                  </span>
                  <span className="mt-2 block truncate text-sm font-semibold text-foreground">
                    <bdi>{name}</bdi>
                  </span>
                  {logoSector ? (
                    <span className="block truncate text-xs leading-5 text-primary">
                      <bdi>{logoSector}</bdi>
                    </span>
                  ) : null}
                </li>
              );
            })}
          </ul>
        </div>
      ) : null}

      <Lightbox
        items={visibleItems}
        total={visibleItems.length}
        index={lightbox}
        lang={lang}
        onClose={() => setLightbox(null)}
        onIndex={setLightbox}
      />

      <div className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-6">
        <p className="max-w-xl leading-7 text-muted-foreground">
          {ar ? "وجدت قطاعك؟ قول لنا عن مشروعك." : "Found your sector? Tell us about your project."}
        </p>
        <Link
          to="/$lang/contact"
          params={{ lang }}
          className="inline-flex min-h-12 items-center gap-1.5 rounded-full px-6 font-semibold btn-primary"
        >
          {ar ? "ابدأ مشروعك" : "Start a project"}
          <ArrowUpRight aria-hidden className="size-4 rtl:-scale-x-100" />
        </Link>
      </div>
    </div>
  );
}
