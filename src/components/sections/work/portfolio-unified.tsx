import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArrowUpRight, ChevronDown, Search, X } from "lucide-react";
import { useServerFn } from "@tanstack/react-start";
import type { Lang, Media, SectorContent } from "@/lib/content.types";
import { cleanLegacyArabic, localized } from "@/lib/content.types";
import type { Tables } from "@/integrations/supabase/types";
import { getSectorContent } from "@/lib/pages.functions";
import { MediaImage } from "@/components/ui/media-image";
import { Lightbox } from "@/components/ui/lightbox";
import { RouteLink as Link } from "@/components/ui/internal-link";
import { BrandLogo } from "@/components/ui/brand-logo";
import { brandForMedia, brandsForSector, type BrandGroup } from "@/lib/brand-groups";

// Portfolio by sector (owner decision 2026-12-14): sector tabs on top;
// under the active sector, its companies (logo + name) as clear cards
// with their images grouped inside. The four former documented cases
// are removed from this display entirely — no case cards, no
// "documented case" badge, no case counter. `cases`, `caseCovers` and
// `media` stay in the props type for caller compatibility and are
// intentionally not rendered.
//
// Finding a company is meant to be one step: search by name (Arabic or
// English) or tap a company chip, with a live results counter. Images
// reveal progressively per company (first page, then "show more") so
// the page never opens as one exhausting wall; the lightbox still
// walks every image of the current filter, exactly as before.

// Arabic counted nouns via CLDR plural categories (same pattern as
// src/lib/url.ts): 1 صورة، 2 صورة، 3-10 صور، 11-99 صورةً، 100+ صورة.
const arPlural = new Intl.PluralRules("ar");
function countedWord(count: number, ar: boolean, forms: { one: string; two: string; few: string; many: string; other: string; enOne: string; enMany: string }) {
  if (!ar) return count === 1 ? forms.enOne : forms.enMany;
  return forms[arPlural.select(count) as "one" | "two" | "few" | "many" | "other"] ?? forms.other;
}
const imageWord = (n: number, ar: boolean) =>
  countedWord(n, ar, { one: "صورة", two: "صورة", few: "صور", many: "صورةً", other: "صورة", enOne: "image", enMany: "images" });

const companyWord = (n: number, ar: boolean) =>
  countedWord(n, ar, { one: "شركة", two: "شركة", few: "شركات", many: "شركةً", other: "شركة", enOne: "company", enMany: "companies" });

const PAGE_SIZE = 6;
const UNGROUPED_KEY = "__ungrouped";

type CompanyGroup = { brand: BrandGroup; items: Media[] };

/** Forgiving match for company search: case, Latin accents and common
 * Arabic spelling variants (إ/ا، ة/ه، ى/ي) should not hide a company. */
function normalizeSearch(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[ً-ٰٟـ]/g, "")
    .replace(/[إأآ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي")
    .replace(/ؤ/g, "و")
    .replace(/ئ/g, "ي")
    .trim();
}

export function PortfolioUnified({
  sectors,
  counts,
  lang,
}: {
  sectors: Tables<"sectors">[];
  counts: Record<string, number>;
  cases: Tables<"cases">[];
  caseCovers: Record<string, Media>;
  media: Record<string, Media>;
  lang: Lang;
}) {
  const ar = lang === "ar";
  const defaultSector = sectors[0]?.slug ?? "";
  const [activeSector, setActiveSector] = useState(defaultSector);
  const [brandFilter, setBrandFilter] = useState("");
  const [query, setQuery] = useState("");
  const [shownByGroup, setShownByGroup] = useState<Record<string, number>>({});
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

  const resetFilters = useCallback(() => {
    setBrandFilter("");
    setQuery("");
    setShownByGroup({});
    setLightbox(null);
  }, []);

  // Load the default sector on mount; honour #sector-<slug> deep links,
  // including hash changes while staying on the page. Other anchors
  // (#portfolio-sectors, #case-studies) are left to the browser.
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
      resetFilters();
      void load(slug);
    };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const selectSector = (slug: string) => {
    if (slug === activeSector) return;
    setActiveSector(slug);
    resetFilters();
    window.history.replaceState(null, "", `#sector-${slug}`);
    if (!cache[slug]) void load(slug);
  };

  const sector = sectors.find((s) => s.slug === activeSector);
  const content = cache[activeSector];
  const items = useMemo(() => content?.items ?? [], [content]);

  // Group by the company each image actually belongs to (known groups
  // first, in their established order; admin-added brands after, in
  // appearance order) so no grouped image can silently disappear.
  const { groups, ungrouped } = useMemo(() => {
    const bySlug = new Map<string, CompanyGroup>();
    const rest: Media[] = [];
    for (const item of items) {
      const brand = brandForMedia(item, activeSector);
      if (!brand) {
        rest.push(item);
        continue;
      }
      const group = bySlug.get(brand.slug);
      if (group) group.items.push(item);
      else bySlug.set(brand.slug, { brand, items: [item] });
    }
    const knownOrder = new Map(
      brandsForSector(activeSector).map((brand, index) => [brand.slug, index]),
    );
    const sorted = [...bySlug.values()].sort(
      (a, b) =>
        (knownOrder.get(a.brand.slug) ?? Number.MAX_SAFE_INTEGER) -
        (knownOrder.get(b.brand.slug) ?? Number.MAX_SAFE_INTEGER),
    );
    return { groups: sorted, ungrouped: rest };
  }, [items, activeSector]);

  const normalizedQuery = normalizeSearch(query);
  const searchedGroups = normalizedQuery
    ? groups.filter(({ brand }) =>
        [brand.name_ar, brand.name_en, brand.slug].some((name) =>
          normalizeSearch(name).includes(normalizedQuery),
        ),
      )
    : groups;
  const visibleGroups = brandFilter
    ? searchedGroups.filter((g) => g.brand.slug === brandFilter)
    : searchedGroups;
  const showUngrouped = !brandFilter && !normalizedQuery && ungrouped.length > 0;
  const filteredItems = [
    ...visibleGroups.flatMap((g) => g.items),
    ...(showUngrouped ? ungrouped : []),
  ];
  const shownCount = (key: string, length: number) =>
    Math.min(shownByGroup[key] ?? PAGE_SIZE, length);
  const shownImages =
    visibleGroups.reduce((sum, g) => sum + shownCount(g.brand.slug, g.items.length), 0) +
    (showUngrouped ? shownCount(UNGROUPED_KEY, ungrouped.length) : 0);
  const openLightbox = (item: Media) =>
    setLightbox(
      Math.max(
        0,
        filteredItems.findIndex((e) => e.id === item.id),
      ),
    );
  const sectorName = sector ? localized(sector, "name", lang) : "";
  const total = content?.total ?? (sector ? (counts[sector.id] ?? 0) : 0);
  const filtering = Boolean(brandFilter || normalizedQuery);

  const applyQuery = (value: string) => {
    setQuery(value);
    setBrandFilter("");
    setShownByGroup({});
    setLightbox(null);
  };
  const applyBrandFilter = (slug: string) => {
    setBrandFilter(slug);
    setQuery("");
    setShownByGroup({});
    setLightbox(null);
  };
  const showMore = (key: string, length: number) =>
    setShownByGroup((prev) => ({
      ...prev,
      [key]: Math.min((prev[key] ?? PAGE_SIZE) + PAGE_SIZE, length),
    }));
  const showLess = (key: string) => setShownByGroup((prev) => ({ ...prev, [key]: PAGE_SIZE }));

  const caption = (item: Media, index: number) => {
    const raw = (ar ? cleanLegacyArabic(item.alt_ar ?? "") : (item.alt_en ?? ""))
      .replace(/\s*من أرشيف أعمال Trio Vibe$/, "")
      .replace(/\s*from the Trio Vibe work archive$/, "")
      .trim();
    const brand = brandForMedia(item, activeSector);
    const brandName = brand ? (ar ? brand.name_ar : brand.name_en) : "";
    if (raw && !/تصميم \d+ في مجال|design \d+ from/.test(raw))
      return brandName && !raw.includes(brandName) ? `${brandName} — ${raw}` : raw;
    return ar
      ? `${brandName ? `${brandName} — ` : ""}عمل تصميم — صورة ${index + 1}`
      : `${brandName ? `${brandName} — ` : ""}Design work — image ${index + 1}`;
  };

  const chipRow =
    "filter-scroll no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0";
  const chipClass = (active: boolean) =>
    `inline-flex min-h-11 shrink-0 snap-start items-center gap-2 whitespace-nowrap rounded-full border px-4 py-2 text-sm leading-[1.65] transition-colors ${active ? "border-primary bg-primary font-semibold text-primary-foreground" : "btn-chip"}`;

  const imageGrid = (groupItems: Media[], key: string, moreLabel: string) => {
    const shown = shownCount(key, groupItems.length);
    const remaining = groupItems.length - shown;
    return (
      <>
        <div className="mt-5 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3">
          {groupItems.slice(0, shown).map((item, index) => (
            <button
              key={item.id}
              type="button"
              onClick={() => openLightbox(item)}
              aria-label={caption(item, index)}
              className="group min-w-0 text-start"
            >
              <MediaImage
                media={item}
                lang={lang}
                altFallback={caption(item, index)}
                contain
                className="aspect-[4/3]! rounded-xl border border-border"
                sizes="(max-width: 640px) 50vw, 33vw"
              />
              <p className="mt-2 line-clamp-2 text-xs leading-5 text-muted-foreground sm:text-sm sm:leading-6">
                {caption(item, index)}
              </p>
            </button>
          ))}
        </div>
        {groupItems.length > PAGE_SIZE ? (
          <div className="mt-6 flex justify-center">
            {remaining > 0 ? (
              <button
                type="button"
                aria-expanded={shown > PAGE_SIZE}
                onClick={() => showMore(key, groupItems.length)}
                className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full px-6 text-sm font-semibold sm:w-auto btn-secondary"
              >
                {moreLabel}
                <span className="inline-flex items-baseline gap-1 text-xs opacity-80">
                  <span aria-hidden>(</span>
                  {ar ? <span>متبقي</span> : null}
                  <bdi dir="ltr" className="bidi-num">{remaining}</bdi>
                  <span>{ar ? imageWord(remaining, ar) : "left"}</span>
                  <span aria-hidden>)</span>
                </span>
                <ChevronDown className="size-4" aria-hidden />
              </button>
            ) : (
              <button
                type="button"
                aria-expanded
                onClick={() => showLess(key)}
                className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full px-6 text-sm font-semibold text-muted-foreground sm:w-auto btn-secondary"
              >
                {ar ? "عرض أقل" : "Show less"}
                <ChevronDown className="size-4 rotate-180" aria-hidden />
              </button>
            )}
          </div>
        ) : null}
      </>
    );
  };

  return (
    <div className="rounded-3xl border border-border bg-card/40 p-4 sm:p-8">
      {/* Sector tabs on top — everything for the sector lives below. */}
      <p className="mb-3 flex items-baseline justify-between gap-3 text-xs font-semibold uppercase ltr:tracking-[0.14em] text-muted-foreground">
        <span>{ar ? "القطاع" : "Sector"}</span>
        <span className="normal-case ltr:tracking-normal sm:hidden">
          {ar ? "مرّر للمزيد ←" : "Swipe for more →"}
        </span>
      </p>
      <div
        className={chipRow}
        role="tablist"
        aria-label={ar ? "قطاعات معرض الأعمال" : "Portfolio sectors"}
      >
        {sectors.map((s) => {
          const active = s.slug === activeSector;
          return (
            <button
              key={s.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => selectSector(s.slug)}
              className={chipClass(active)}
            >
              <bdi>{localized(s, "name", lang)}</bdi>
              <bdi dir="ltr" className="bidi-num text-xs opacity-80">{counts[s.id] ?? 0}</bdi>
              {" "}<span className="sr-only">{imageWord(counts[s.id] ?? 0, ar)}</span>
            </button>
          );
        })}
      </div>

      {sector ? (
        <div className="mt-8 border-t border-border pt-7">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="font-display text-2xl font-bold sm:text-3xl">{sectorName}</h2>
              <p className="mt-2 max-w-2xl leading-7 text-muted-foreground">
                {localized(sector, "intro", lang)}
              </p>
              <p className="mt-2 text-sm font-semibold text-primary">
                <bdi dir="ltr" className="bidi-num">{total}</bdi>{" "}
                <span>{imageWord(total, ar)}</span>
                {groups.length ? (
                  <>
                    {" "}
                    <span aria-hidden>·</span>{" "}
                    <bdi dir="ltr" className="bidi-num">{groups.length}</bdi>{" "}
                    <span>{companyWord(groups.length, ar)}</span>
                  </>
                ) : null}
              </p>
            </div>
            <Link
              to="/$lang/work/$sector"
              params={{ lang, sector: sector.slug }}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold btn-secondary"
            >
              {ar ? "صفحة القطاع كاملة" : "Full sector page"}
              <ArrowUpRight className="size-4 rtl:-scale-x-100" />
            </Link>
          </div>

          {/* Companies of this sector + their images, grouped. */}
          {loading && !content ? (
            <div
              className="mt-8 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3"
              role="status"
              aria-label={ar ? "جارٍ تحميل صور القطاع" : "Loading sector images"}
            >
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="skeleton aspect-[4/3] rounded-xl" />
              ))}
            </div>
          ) : failed && !content ? (
            <div className="mt-8 rounded-2xl border border-border p-8 text-center">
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
              {groups.length ? (
                <div className="mt-9">
                  <p className="mb-3 text-xs font-semibold uppercase ltr:tracking-[0.14em] text-muted-foreground">
                    {ar ? "شركات القطاع" : "Companies in this sector"}
                  </p>
                  <div className="relative">
                    <Search
                      className="pointer-events-none absolute start-4 top-1/2 size-5 -translate-y-1/2 text-muted-foreground"
                      aria-hidden
                    />
                    <label htmlFor="portfolio-company-search" className="sr-only">
                      {ar ? "ابحث باسم الشركة" : "Search by company name"}
                    </label>
                    <input
                      id="portfolio-company-search"
                      type="search"
                      value={query}
                      onChange={(event) => applyQuery(event.target.value)}
                      placeholder={ar ? "ابحث باسم الشركة…" : "Search by company name…"}
                      autoComplete="off"
                      className="min-h-12 w-full rounded-full border border-border bg-card ps-12 pe-12 text-base text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-primary"
                    />
                    {query ? (
                      <button
                        type="button"
                        onClick={() => applyQuery("")}
                        aria-label={ar ? "مسح البحث" : "Clear search"}
                        className="absolute end-1.5 top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-full border border-primary/50 bg-black/80 text-primary transition-colors hover:border-primary hover:bg-black"
                      >
                        <X className="size-5" aria-hidden />
                      </button>
                    ) : null}
                  </div>
                  <div
                    className={`${chipRow} mt-3`}
                    role="group"
                    aria-label={ar ? "فلترة حسب الشركة" : "Filter by company"}
                  >
                    <button
                      type="button"
                      aria-pressed={!filtering}
                      onClick={() => applyBrandFilter("")}
                      className={`${chipClass(!filtering)} text-xs font-semibold`}
                    >
                      <bdi>{ar ? "كل الشركات" : "All companies"}</bdi>
                      <span aria-hidden>·</span>
                      <bdi dir="ltr" className="bidi-num">{items.length}</bdi>
                      {" "}<span className="sr-only">{imageWord(items.length, ar)}</span>
                    </button>
                    {groups.map(({ brand, items: brandItems }) => (
                      <button
                        key={brand.slug}
                        type="button"
                        aria-pressed={brandFilter === brand.slug}
                        onClick={() =>
                          applyBrandFilter(brandFilter === brand.slug ? "" : brand.slug)
                        }
                        className={`${chipClass(brandFilter === brand.slug)} text-xs font-semibold`}
                      >
                        <bdi dir="auto">{ar ? brand.name_ar : brand.name_en}</bdi>
                        <bdi dir="ltr" className="bidi-num opacity-80">{brandItems.length}</bdi>
                        {" "}<span className="sr-only">{imageWord(brandItems.length, ar)}</span>
                      </button>
                    ))}
                  </div>
                  <p
                    className="mt-3 text-sm text-muted-foreground"
                    role="status"
                    aria-live="polite"
                  >
                    {ar ? (
                      <>
                        عرض{" "}
                        <span className="bidi-num font-semibold text-foreground">
                          {shownImages}
                        </span>{" "}
                        من{" "}
                        <span className="bidi-num font-semibold text-foreground">
                          {filteredItems.length}
                        </span>{" "}
                        من الصور ·{" "}
                        <span className="bidi-num font-semibold text-foreground">
                          {visibleGroups.length}
                        </span>{" "}
                        من{" "}
                        <span className="bidi-num font-semibold text-foreground">
                          {groups.length}
                        </span>{" "}
                        {companyWord(groups.length, ar)}
                      </>
                    ) : (
                      <>
                        Showing{" "}
                        <span className="bidi-num font-semibold text-foreground">
                          {shownImages}
                        </span>{" "}
                        of{" "}
                        <span className="bidi-num font-semibold text-foreground">
                          {filteredItems.length}
                        </span>{" "}
                        images ·{" "}
                        <span className="bidi-num font-semibold text-foreground">
                          {visibleGroups.length}
                        </span>{" "}
                        of{" "}
                        <span className="bidi-num font-semibold text-foreground">
                          {groups.length}
                        </span>{" "}
                        companies
                      </>
                    )}
                  </p>
                </div>
              ) : null}

              {visibleGroups.map(({ brand, items: brandItems }) => {
                const brandName = ar ? brand.name_ar : brand.name_en;
                const onlyThis = brandFilter === brand.slug;
                return (
                  <section
                    key={brand.slug}
                    id={`brand-${brand.slug}`}
                    aria-label={brandName}
                    className="mt-6 scroll-mt-40 rounded-3xl border border-border bg-card/60 p-4 sm:mt-8 sm:p-6"
                  >
                    <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-3 gap-y-3 border-b border-border pb-4 sm:flex sm:flex-wrap sm:gap-x-4">
                      <span className="flex shrink-0 items-center justify-center">
                        <BrandLogo brand={brand} lang={lang} size="sm" />
                      </span>
                      <div className="min-w-0 text-start sm:flex-1">
                        <h3
                          className="font-display text-xl font-bold leading-snug sm:text-2xl"
                          dir="auto"
                        >
                          <bdi>{brandName}</bdi>
                        </h3>
                        <p className="mt-1 text-sm leading-6 text-muted-foreground">
                          <bdi dir="ltr" className="bidi-num">{brandItems.length}</bdi>{" "}
                          <span>{imageWord(brandItems.length, ar)}</span>{" "}
                          <span>{ar ? "من أعمالنا" : "of our work"}</span>
                        </p>
                      </div>
                      <button
                        type="button"
                        aria-pressed={onlyThis}
                        onClick={() => applyBrandFilter(onlyThis ? "" : brand.slug)}
                        className="col-span-2 inline-flex min-h-11 w-full items-center justify-center rounded-full px-4 text-xs font-semibold text-muted-foreground sm:col-auto sm:w-auto btn-secondary"
                      >
                        {onlyThis
                          ? ar
                            ? "إظهار كل الشركات"
                            : "Show all companies"
                          : ar
                            ? "هذه الشركة فقط"
                            : "This company only"}
                      </button>
                    </div>
                    {imageGrid(
                      brandItems,
                      brand.slug,
                      ar ? `عرض المزيد من صور ${brandName}` : `Show more ${brandName} images`,
                    )}
                  </section>
                );
              })}

              {showUngrouped ? (
                <section
                  aria-label={ar ? "أعمال أخرى في القطاع" : "More work in this sector"}
                  className="mt-6 scroll-mt-40 rounded-3xl border border-border bg-card/60 p-4 sm:mt-8 sm:p-6"
                >
                  <h3 className="border-b border-border pb-4 font-display text-xl font-bold sm:text-2xl">
                    {ar ? "أعمال أخرى في القطاع" : "More work in this sector"}
                  </h3>
                  {imageGrid(
                    ungrouped,
                    UNGROUPED_KEY,
                    ar ? "عرض المزيد من الصور" : "Show more images",
                  )}
                </section>
              ) : null}

              {content && items.length > 0 && !visibleGroups.length && !showUngrouped ? (
                <div className="mt-8 rounded-2xl border border-border p-8 text-center">
                  <p className="text-muted-foreground">
                    {ar
                      ? "لا شركة بهذا الاسم في هذا القطاع."
                      : "No company with that name in this sector."}
                  </p>
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="mt-4 inline-flex min-h-11 items-center rounded-full px-5 text-sm font-semibold btn-secondary"
                  >
                    {ar ? "إظهار كل الشركات" : "Show all companies"}
                  </button>
                </div>
              ) : null}

              {content && !items.length ? (
                <p className="mt-8 text-muted-foreground">
                  {ar
                    ? "لا صور منشورة في هذا القطاع بعد."
                    : "No published images in this sector yet."}
                </p>
              ) : null}
            </>
          )}
        </div>
      ) : null}

      <Lightbox
        items={filteredItems}
        total={filteredItems.length}
        index={lightbox}
        lang={lang}
        onClose={() => setLightbox(null)}
        onIndex={setLightbox}
      />

      <div className="mt-10 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-primary/30 bg-card p-4 sm:p-6">
        <p className="max-w-xl text-base leading-7 text-muted-foreground">
          {ar ? "وجدت قطاعك؟ قول لنا عن مشروعك." : "Found your sector? Tell us about your project."}
        </p>
        <Link
          to="/$lang/contact"
          params={{ lang }}
          className="inline-flex min-h-12 items-center rounded-full px-6 font-semibold btn-primary"
        >
          {ar ? "ابدأ مشروعك" : "Start a project"}
        </Link>
      </div>
    </div>
  );
}
