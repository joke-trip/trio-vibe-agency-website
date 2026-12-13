import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { useServerFn } from "@tanstack/react-start";
import type { Lang, Media, SectorContent } from "@/lib/content.types";
import { cleanLegacyArabic, imagesWord, localized } from "@/lib/content.types";
import type { Tables } from "@/integrations/supabase/types";
import { getSectorContent } from "@/lib/pages.functions";
import { MediaImage } from "@/components/ui/media-image";
import { Lightbox } from "@/components/ui/lightbox";
import { BrandLogo } from "@/components/ui/brand-logo";
import { brandForMedia, brandsForSector } from "@/lib/brand-groups";
import { caseProfiles, serviceLabels } from "@/lib/portfolio-content";

// Unified portfolio (owner decision 2026-12-13): ONE box, not cases on
// top and a separate archive below. Sector tabs sit on top; under the
// active sector, in the same place: its documented case(s), its
// companies (logo + name), and its images grouped by company.
// Case → sector mapping comes from caseProfiles.archiveSector, so a case
// always appears inside its own sector next to that sector's companies.
export function PortfolioUnified({ sectors, counts, cases, caseCovers, media, lang }: {
  sectors: Tables<"sectors">[];
  counts: Record<string, number>;
  cases: Tables<"cases">[];
  caseCovers: Record<string, Media>;
  media: Record<string, Media>;
  lang: Lang;
}) {
  const ar = lang === "ar";
  const casesBySector = useMemo(() => {
    const map = new Map<string, Tables<"cases">[]>();
    for (const item of cases) {
      const slug = caseProfiles[item.slug]?.archiveSector;
      if (!slug) continue;
      map.set(slug, [...(map.get(slug) ?? []), item]);
    }
    return map;
  }, [cases]);
  const defaultSector = sectors.find((s) => casesBySector.has(s.slug))?.slug ?? sectors[0]?.slug ?? "";
  const [activeSector, setActiveSector] = useState(defaultSector);
  const [brandFilter, setBrandFilter] = useState("");
  const [lightbox, setLightbox] = useState<number | null>(null);
  const [cache, setCache] = useState<Record<string, SectorContent>>({});
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const fetchSector = useServerFn(getSectorContent);
  const requestRef = useRef(0);

  const load = useCallback(async (slug: string) => {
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
  }, [fetchSector, lang]);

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
      setBrandFilter("");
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
    setBrandFilter("");
    setLightbox(null);
    window.history.replaceState(null, "", `#sector-${slug}`);
    if (!cache[slug]) void load(slug);
  };

  const sector = sectors.find((s) => s.slug === activeSector);
  const content = cache[activeSector];
  const items = content?.items ?? [];
  const sectorCases = casesBySector.get(activeSector) ?? [];
  const groups = brandsForSector(activeSector)
    .map((brand) => ({ brand, items: items.filter((item) => brandForMedia(item, activeSector)?.slug === brand.slug) }))
    .filter((group) => group.items.length);
  const ungrouped = items.filter((item) => !brandForMedia(item, activeSector));
  const visibleGroups = brandFilter ? groups.filter((g) => g.brand.slug === brandFilter) : groups;
  const visibleItems = [...visibleGroups.flatMap((g) => g.items), ...(brandFilter ? [] : ungrouped)];
  const openLightbox = (item: Media) => setLightbox(Math.max(0, visibleItems.findIndex((e) => e.id === item.id)));
  const sectorName = sector ? localized(sector, "name", lang) : "";
  const total = content?.total ?? (sector ? counts[sector.id] ?? 0 : 0);

  const caption = (item: Media, index: number) => {
    const raw = (ar ? cleanLegacyArabic(item.alt_ar ?? "") : item.alt_en ?? "")
      .replace(/\s*من أرشيف أعمال Trio Vibe$/, "")
      .replace(/\s*from the Trio Vibe work archive$/, "")
      .trim();
    const brand = brandForMedia(item, activeSector);
    const brandName = brand ? (ar ? brand.name_ar : brand.name_en) : "";
    if (raw && !/تصميم \d+ في مجال|design \d+ from/.test(raw)) return brandName && !raw.includes(brandName) ? `${brandName} — ${raw}` : raw;
    return ar
      ? `${brandName ? `${brandName} — ` : ""}عمل تصميم لقطاع ${sectorName} — صورة ${index + 1}`
      : `${brandName ? `${brandName} — ` : ""}Design work for ${sectorName} — image ${index + 1}`;
  };

  const chipRow = "filter-scroll no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0";

  return (
    <div className="rounded-3xl border border-border bg-card/40 p-4 sm:p-8">
      {/* Sector tabs on top — everything for the sector lives below. */}
      <p className="mb-3 flex items-baseline justify-between gap-3 text-xs font-semibold uppercase ltr:tracking-[0.14em] text-muted-foreground">
        <span>{ar ? "القطاع" : "Sector"}</span>
        <span className="normal-case ltr:tracking-normal sm:hidden">{ar ? "مرّر للمزيد ←" : "Swipe for more →"}</span>
      </p>
      <div className={chipRow} role="tablist" aria-label={ar ? "قطاعات Portfolio" : "Portfolio sectors"}>
        {sectors.map((s) => {
          const active = s.slug === activeSector;
          const hasCase = casesBySector.has(s.slug);
          return (
            <button
              key={s.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => selectSector(s.slug)}
              className={`min-h-11 shrink-0 snap-start whitespace-nowrap rounded-full border px-4 py-2 text-sm transition-colors ${active ? "border-primary bg-primary font-semibold text-primary-foreground" : "border-border text-muted-foreground hover:border-primary hover:text-primary"}`}
            >
              {localized(s, "name", lang)}
              <span className="bidi-num ms-2 text-xs opacity-80">{counts[s.id] ?? 0}</span>
              {hasCase ? <span className={`ms-2 rounded-full px-2 py-0.5 text-[11px] font-semibold ${active ? "bg-primary-foreground/20" : "bg-primary/15 text-primary"}`}>{ar ? "حالة موثقة" : "Documented case"}</span> : null}
            </button>
          );
        })}
      </div>

      {sector ? (
        <div className="mt-8 border-t border-border pt-7">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="font-display text-2xl font-bold sm:text-3xl">{sectorName}</h2>
              <p className="mt-2 max-w-2xl leading-7 text-muted-foreground">{localized(sector, "intro", lang)}</p>
              <p className="mt-2 text-sm font-semibold text-primary">
                <span className="bidi-num">{total}</span> {imagesWord(total, lang)}
                {groups.length ? <> · <span className="bidi-num">{groups.length}</span> {ar ? "شركة" : "companies"}</> : null}
                {sectorCases.length ? <> · <span className="bidi-num">{sectorCases.length}</span> {ar ? "حالة موثقة" : "documented case(s)"}</> : null}
              </p>
            </div>
            <a href={`/${lang}/work/${sector.slug}`} className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-primary px-4 py-2 text-xs font-semibold text-primary transition-colors hover:bg-primary hover:text-primary-foreground">
              {ar ? "صفحة القطاع كاملة" : "Full sector page"}
              <ArrowUpRight className="size-4 rtl:-scale-x-100" />
            </a>
          </div>

          {/* Documented case(s) of this sector, in the same box. */}
          {sectorCases.length ? (
            <div className="mt-7 grid gap-4 sm:grid-cols-2 sm:gap-6">
              {sectorCases.map((item) => {
                const profile = caseProfiles[item.slug];
                return (
                  <a key={item.id} id={`case-${item.slug}`} href={`/${lang}/work/case/${item.slug}`} className="spotlight card-lift group flex scroll-mt-28 flex-col overflow-hidden rounded-2xl border border-primary/40 bg-card">
                    <div className="relative overflow-hidden border-b border-border">
                      <MediaImage media={caseCovers[item.slug] ?? (item.media_id ? media[item.media_id] : null)} lang={lang} altOverride={ar ? `صورة أرشيف قطاع، ليست تصميم العميل نفسه — ${localized(item, "title", lang)}` : `Sector-archive image, not the client creative — ${localized(item, "title", lang)}`} className="aspect-[16/9]!" sizes="(max-width: 640px) 100vw, 50vw" />
                      <span aria-hidden className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                      <span className="absolute bottom-3 start-3 max-w-[88%] rounded-2xl bg-black/70 px-3 py-1.5 font-display text-sm font-bold leading-snug text-primary backdrop-blur sm:text-base" dir="auto"><bdi>{localized(item, "metric", lang)}</bdi></span>
                      <span className="absolute end-3 top-3 rounded-full bg-black/60 px-2.5 py-1 text-xs font-semibold text-white/95 backdrop-blur">{ar ? "حالة موثقة" : "Documented case"}</span>
                    </div>
                    <div className="flex flex-1 flex-col p-5 sm:p-6">
                      {profile ? (
                        <ul className="flex flex-wrap gap-1.5" aria-label={ar ? "الخدمة" : "Service"}>
                          {profile.services.map((key) => <li key={key} className="rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground">{ar ? serviceLabels[key]!.ar : serviceLabels[key]!.en}</li>)}
                        </ul>
                      ) : null}
                      <h3 className="mt-3 flex items-start justify-between gap-2 font-display text-xl font-bold [unicode-bidi:plaintext]">{localized(item, "title", lang)}<ArrowUpRight className="mt-1 size-5 shrink-0 text-primary transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 rtl:-scale-x-100" /></h3>
                      {profile ? (
                        <dl className="mt-3 space-y-2 text-[15px] leading-7">
                          <div><dt className="inline font-semibold text-foreground">{ar ? "عملنا إيه: " : "What we did: "}</dt><dd className="inline text-muted-foreground">{ar ? profile.did_ar : profile.did_en}</dd></div>
                          <div><dt className="inline font-semibold text-foreground">{ar ? "حققنا إيه: " : "What it achieved: "}</dt><dd className="inline font-medium text-primary">{ar ? profile.achieved_ar : profile.achieved_en}</dd></div>
                        </dl>
                      ) : <p className="mt-3 text-base leading-8 text-muted-foreground [unicode-bidi:plaintext]">{localized(item, "description", lang)}</p>}
                      <p className="mt-auto pt-4 text-sm font-semibold text-primary">{ar ? "افتح الحالة كاملة: التحدي والاستراتيجية والتنفيذ ←" : "Open the full case: challenge, strategy, execution →"}</p>
                    </div>
                  </a>
                );
              })}
            </div>
          ) : null}

          {/* Companies of this sector + their images, grouped. */}
          {loading && !content ? (
            <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3" role="status" aria-label={ar ? "جارٍ تحميل صور القطاع" : "Loading sector images"}>
              {Array.from({ length: 6 }).map((_, i) => <div key={i} className="skeleton aspect-[4/5] rounded-xl" />)}
            </div>
          ) : failed && !content ? (
            <div className="mt-8 rounded-2xl border border-border p-8 text-center">
              <p className="text-muted-foreground">{ar ? "تعذر تحميل صور هذا القطاع الآن." : "This sector's images could not load right now."}</p>
              <button type="button" onClick={() => void load(activeSector)} className="mt-4 inline-flex min-h-11 items-center rounded-full border border-primary px-5 text-sm font-semibold text-primary">{ar ? "حاول مرة أخرى" : "Try again"}</button>
            </div>
          ) : (
            <>
              {groups.length ? (
                <div className="mt-9">
                  <p className="mb-3 text-xs font-semibold uppercase ltr:tracking-[0.14em] text-muted-foreground">{ar ? "شركات القطاع" : "Companies in this sector"}</p>
                  <div className={chipRow} role="group" aria-label={ar ? "فلترة حسب الشركة" : "Filter by company"}>
                    <button type="button" aria-pressed={!brandFilter} onClick={() => setBrandFilter("")} className={`min-h-11 shrink-0 whitespace-nowrap rounded-full border px-4 py-2 text-xs font-semibold transition-colors ${!brandFilter ? "border-primary bg-primary text-primary-foreground" : "border-border text-muted-foreground hover:border-primary"}`}>{ar ? "كل الشركات" : "All companies"} · <span className="bidi-num">{items.length}</span></button>
                    {groups.map(({ brand, items: brandItems }) => (
                      <button key={brand.slug} type="button" aria-pressed={brandFilter === brand.slug} onClick={() => setBrandFilter(brandFilter === brand.slug ? "" : brand.slug)} className={`flex min-h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-full border py-1.5 pe-4 ps-1.5 text-xs font-semibold transition-colors ${brandFilter === brand.slug ? "border-primary bg-primary text-primary-foreground" : "border-border text-muted-foreground hover:border-primary"}`}>
                        <BrandLogo brand={brand} lang={lang} size="sm" />
                        <span dir="auto">{ar ? brand.name_ar : brand.name_en}</span>
                        <span className="bidi-num opacity-80">{brandItems.length}</span>
                      </button>
                    ))}
                  </div>
                </div>
              ) : null}

              {visibleGroups.map(({ brand, items: brandItems }) => (
                <section key={brand.slug} id={`brand-${brand.slug}`} className="mt-10 scroll-mt-28">
                  <div className="flex flex-wrap items-center gap-4 border-b border-border pb-4">
                    <BrandLogo brand={brand} lang={lang} />
                    <div>
                      <h3 className="font-display text-xl font-bold sm:text-2xl" dir="auto">{ar ? brand.name_ar : brand.name_en}</h3>
                      <p className="mt-1 text-sm text-muted-foreground"><span className="bidi-num">{brandItems.length}</span> {imagesWord(brandItems.length, lang)} {ar ? "من أعمالنا لهذه الشركة" : "of our work for this company"}</p>
                    </div>
                  </div>
                  <div className="mt-5 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3">
                    {brandItems.map((item, index) => (
                      <button key={item.id} type="button" onClick={() => openLightbox(item)} aria-label={caption(item, index)} className="group min-w-0 text-start">
                        <MediaImage media={item} lang={lang} altFallback={caption(item, index)} contain className="aspect-[4/5]! rounded-xl border border-border" sizes="(max-width: 640px) 50vw, 33vw" />
                        <p className="mt-2 line-clamp-2 text-xs leading-5 text-muted-foreground sm:text-sm sm:leading-6">{caption(item, index)}</p>
                      </button>
                    ))}
                  </div>
                </section>
              ))}

              {!brandFilter && ungrouped.length ? (
                <section className="mt-10">
                  <h3 className="border-b border-border pb-4 font-display text-xl font-bold sm:text-2xl">{ar ? "أعمال أخرى في القطاع" : "More work in this sector"}</h3>
                  <div className="mt-5 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3">
                    {ungrouped.map((item, index) => (
                      <button key={item.id} type="button" onClick={() => openLightbox(item)} aria-label={caption(item, index)} className="group min-w-0 text-start">
                        <MediaImage media={item} lang={lang} altFallback={caption(item, index)} contain className="aspect-[4/5]! rounded-xl border border-border" sizes="(max-width: 640px) 50vw, 33vw" />
                        <p className="mt-2 line-clamp-2 text-xs leading-5 text-muted-foreground sm:text-sm sm:leading-6">{caption(item, index)}</p>
                      </button>
                    ))}
                  </div>
                </section>
              ) : null}

              {content && !items.length ? (
                <p className="mt-8 text-muted-foreground">{ar ? "لا صور منشورة في هذا القطاع بعد." : "No published images in this sector yet."}</p>
              ) : null}
            </>
          )}
        </div>
      ) : null}

      <Lightbox items={visibleItems} total={visibleItems.length} index={lightbox} lang={lang} onClose={() => setLightbox(null)} onIndex={setLightbox} />

      <div className="mt-10 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-primary/30 bg-card p-4 sm:p-6">
        <p className="max-w-xl text-base leading-7 text-muted-foreground">{ar ? "وجدت قطاعك؟ أخبرنا عن مشروعك." : "Found your sector? Tell us about your project."}</p>
        <a href={`/${lang}/contact`} className="inline-flex min-h-12 items-center rounded-full bg-primary px-6 font-semibold text-primary-foreground">{ar ? "ابدأ مشروعك" : "Start a project"}</a>
      </div>
    </div>
  );
}
