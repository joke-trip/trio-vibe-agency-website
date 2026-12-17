import { createFileRoute, notFound, redirect } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { getSectorContent } from "@/lib/pages.functions";
import type { Media } from "@/lib/content.types";
import { cleanLegacyArabic, localized } from "@/lib/content.types";
import { sectorDetail } from "@/lib/fallback-content";
import { sectorAlias } from "@/lib/route-aliases";
import { marketTitle, pageHead, jsonLd, pickOgImage } from "@/components/seo/meta";
import { MediaImage } from "@/components/ui/media-image";
import { Cta } from "@/components/ui/cta";
import { Reveal } from "@/components/ui/reveal";
import { slugFor } from "@/lib/url";
import { SectorStrip } from "@/components/sections/sectors";
import { Lightbox } from "@/components/ui/lightbox";
import { brandForMedia, brandsForSector } from "@/lib/brand-groups";
import { BrandLogo } from "@/components/ui/brand-logo";
import { Link } from "@tanstack/react-router";
import { fitMetaDescription } from "@/lib/seo-text";

export const Route = createFileRoute("/$lang/work/$sector")({
  loader: async ({ params }) => {
    const canonical = sectorAlias[params.sector];
    if (canonical && canonical !== params.sector)
      throw redirect({
        to: "/$lang/work/$sector",
        params: { lang: params.lang, sector: canonical },
        replace: true,
        code: 301,
      });
    const data = await getSectorContent({
      data: { lang: params.lang as "en" | "ar", slug: params.sector, page: 1 },
    });
    if (!data) throw notFound();
    return data;
  },
  head: ({ params, loaderData }) => {
    const lang = params.lang as "en" | "ar";
    const name = loaderData ? localized(loaderData.sector, "name", lang) : "Work";
    const title = loaderData
      ? marketTitle(
          localized(loaderData.sector, "seo_title", lang) ||
            (lang === "ar"
              ? `تسويق وتصميم ${name} — Trio Vibe`
              : `${name} Marketing & Design Work — Trio Vibe`),
          lang,
        )
      : "Sector work — Trio Vibe";
    const description = loaderData
      ? fitMetaDescription(
          localized(loaderData.sector, "seo_description", lang) ||
            localized(loaderData.sector, "intro", lang),
          lang,
          localized(loaderData.sector, "intro", lang),
        )
      : "Trio Vibe work archive.";
    // Sector share image: its first real work image (WebP derivative
    // when the stored original is an SVG wrapper), generic OG last.
    const image = pickOgImage([
      ...(loaderData?.items ?? []).flatMap((item) => [item.webpSrcSet?.split(" ")[0], item.src]),
    ]);
    const head = pageHead({
      lang,
      siteUrl: loaderData?.siteUrl ?? "",
      path: `/${lang}/work/${params.sector}`,
      title,
      description,
      ...(image ? { image } : {}),
    });
    return {
      ...head,
      scripts: [
        jsonLd({
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            {
              "@type": "ListItem",
              position: 1,
              name: "Trio Vibe",
              item: `${loaderData?.siteUrl ?? ""}/${lang}`,
            },
            {
              "@type": "ListItem",
              position: 2,
              name: lang === "en" ? "Portfolio" : "معرض الأعمال",
              item: `${loaderData?.siteUrl ?? ""}/${lang}/work`,
            },
            { "@type": "ListItem", position: 3, name },
          ],
        }),
      ],
    };
  },
  component: SectorRoute,
});

// Arabic counted nouns via CLDR plural categories (same pattern as
// src/lib/url.ts): 1 صورة، 2 صورة، 3-10 صور، 11-99 صورةً، 100+ صورة.
const arPlural = new Intl.PluralRules("ar");
function imageWord(count: number, ar: boolean) {
  if (!ar) return count === 1 ? "image" : "images";
  switch (arPlural.select(count)) {
    case "one":
      return "صورة";
    case "two":
      return "صورة";
    case "few":
      return "صور";
    case "many":
      return "صورةً";
    default:
      return "صورة";
  }
}

function SectorRoute() {
  const initial = Route.useLoaderData();
  const { lang, sector } = initial;
  const ar = lang === "ar";
  const items = initial.items;
  const [brandFilter, setBrandFilter] = useState("");
  const hashBrandRef = useRef("");
  const [lightbox, setLightbox] = useState<number | null>(null);
  // Switching sector reuses this component: reset filter/lightbox, and
  // honour a #brand-<slug> deep link from the work page.
  useEffect(() => {
    setLightbox(null);
    const hash = window.location.hash.replace("#brand-", "");
    hashBrandRef.current = brandsForSector(initial.sector.slug).some((b) => b.slug === hash)
      ? hash
      : "";
    setBrandFilter(hashBrandRef.current);
  }, [initial.sector.slug]);
  // A #brand-<slug> deep link must land on that company's section, not
  // wherever the router's initial hash scroll left the page (OSG
  // landed on the CTA/footer: the hash scroll ran before the brand
  // filter re-laid-out the page). Re-scroll after the filter commits,
  // and once more after images settle the layout.
  useEffect(() => {
    if (!brandFilter || brandFilter !== hashBrandRef.current) return;
    const target = document.getElementById(`brand-${brandFilter}`);
    if (!target) return;
    const scroll = () => target.scrollIntoView({ block: "start", behavior: "auto" });
    const raf = requestAnimationFrame(scroll);
    const timer = window.setTimeout(scroll, 450);
    const cancel = () => window.clearTimeout(timer);
    window.addEventListener("wheel", cancel, { once: true, passive: true });
    window.addEventListener("touchmove", cancel, { once: true, passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(timer);
      window.removeEventListener("wheel", cancel);
      window.removeEventListener("touchmove", cancel);
    };
  }, [brandFilter]);
  // Group the archive by company/logo; ungrouped work stays visible last.
  const groups = brandsForSector(sector.slug)
    .map((brand) => ({
      brand,
      items: items.filter((item) => brandForMedia(item, sector.slug)?.slug === brand.slug),
    }))
    .filter((group) => group.items.length);
  const ungrouped = items.filter((item) => !brandForMedia(item, sector.slug));
  const visibleGroups = brandFilter
    ? groups.filter((group) => group.brand.slug === brandFilter)
    : groups;
  const visibleItems = [
    ...visibleGroups.flatMap((group) => group.items),
    ...(brandFilter ? [] : ungrouped),
  ];
  const openLightbox = (item: Media) =>
    setLightbox(
      Math.max(
        0,
        visibleItems.findIndex((entry) => entry.id === item.id),
      ),
    );
  const sectorName = localized(sector, "name", lang);
  const caption = (item: Media, index: number) => {
    const raw = (ar ? cleanLegacyArabic(item.alt_ar ?? "") : (item.alt_en ?? ""))
      .replace(/\s*من أرشيف أعمال Trio Vibe$/, "")
      .replace(/\s*from the Trio Vibe work archive$/, "")
      .trim();
    // Bulk rows with empty alt still need a real caption and button name.
    const brand = brandForMedia(item, sector.slug);
    const brandName = brand ? (ar ? brand.name_ar : brand.name_en) : "";
    if (raw && !/تصميم \d+ في مجال|design \d+ from/.test(raw))
      return brandName && !raw.includes(brandName) ? `${brandName} — ${raw}` : raw;
    return ar
      ? `${brandName ? `${brandName} — ` : ""}عمل تصميم — صورة ${index + 1}`
      : `${brandName ? `${brandName} — ` : ""}Design work — image ${index + 1}`;
  };
  const detail = sectorDetail[sector.slug];
  const others = initial.sectors.filter((item) => item.slug !== sector.slug);
  return (
    <main className="container-site pb-16 page-top">
      <nav
        aria-label={ar ? "مسار التنقل" : "Breadcrumb"}
        className="mb-6 flex flex-wrap gap-2 text-sm text-muted-foreground"
      >
        <Link
          to="/$lang"
          params={{ lang }}
          className="inline-flex min-h-11 min-w-11 items-center justify-center hover:text-primary"
        >
          Trio Vibe
        </Link>
        <span aria-hidden>/</span>
        <Link
          to="/$lang/work"
          params={{ lang }}
          className="inline-flex min-h-11 min-w-11 items-center justify-center hover:text-primary"
        >
          {ar ? "معرض الأعمال" : "Portfolio"}
        </Link>
        <span aria-hidden>/</span>
        <span aria-current="page" className="text-primary">
          {localized(sector, "name", lang)}
        </span>
      </nav>
      <SectorStrip
        sectors={initial.sectors}
        counts={initial.sectorCounts}
        lang={lang}
        activeSlug={sector.slug}
      />
      <p className="eyebrow mt-10">{ar ? "أرشيف أعمال حقيقي" : "Real work archive"}</p>
      <h1 className="type-display mt-4 max-w-5xl">{localized(sector, "name", lang)}</h1>
      <p className="mt-5 max-w-2xl text-lg leading-8 text-muted-foreground">
        {localized(sector, "intro", lang)}
      </p>
      <p className="mt-4 text-base font-semibold text-primary">
        <bdi dir="ltr" className="bidi-num">
          {initial.total}
        </bdi>{" "}
        <span>{imageWord(initial.total, ar)}</span>{" "}
        <span>{ar ? "من أعمالنا في هذا القطاع" : "of our work in this sector"}</span>
      </p>
      {detail ? (
        <section className="mt-10 grid gap-6 card-surface p-7 md:grid-cols-[1.1fr_0.9fr] md:p-9">
          <div>
            <h2 className="type-title">
              {ar ? `كيف نعمل مع ${sectorName}؟` : `How we work with ${sectorName}`}
            </h2>
            <p className="mt-4 leading-8 text-muted-foreground">
              {ar ? detail.focus_ar : detail.focus_en}
            </p>
            <p className="mt-4 text-sm leading-7 text-muted-foreground">
              {ar ? (
                <>
                  النطاقات المنشورة: الانطلاق{" "}
                  <bdi dir="ltr" className="bidi-num">
                    $250–$800
                  </bdi>{" "}
                  دولار للمشروع، النمو{" "}
                  <bdi dir="ltr" className="bidi-num">
                    $400–$1,200
                  </bdi>{" "}
                  دولار شهريًا، الشريك{" "}
                  <bdi dir="ltr" className="bidi-num">
                    $1,000–$3,000
                  </bdi>{" "}
                  دولار شهريًا. السعر والمدة النهائيان يُثبتان في العرض المكتوب.
                </>
              ) : (
                <>
                  Published ranges: Launch{" "}
                  <bdi dir="ltr" className="bidi-num">
                    $250–$800
                  </bdi>{" "}
                  per project, Growth{" "}
                  <bdi dir="ltr" className="bidi-num">
                    $400–$1,200
                  </bdi>{" "}
                  per month, Partner{" "}
                  <bdi dir="ltr" className="bidi-num">
                    $1,000–$3,000
                  </bdi>{" "}
                  per month. Final price and timeline are fixed in the written proposal.
                </>
              )}
            </p>
          </div>
          <ul className="grid content-start gap-4">
            {(ar ? detail.points_ar : detail.points_en).map((point) => (
              <li key={point} className="flex gap-3 leading-7 text-muted-foreground">
                <span aria-hidden className="mt-3 size-1.5 shrink-0 rounded-full bg-primary" />
                {point}
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      {groups.length ? (
        <div className="mt-10">
          <p className="mb-3 text-[13px] font-semibold uppercase ltr:tracking-[0.14em] text-muted-foreground">
            {ar ? "تصفح حسب الشركة" : "Browse by company"}
          </p>
          <div
            className="filter-scroll no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0"
            role="group"
            aria-label={ar ? "فلترة حسب الشركة" : "Filter by company"}
          >
            <button
              type="button"
              aria-pressed={!brandFilter}
              onClick={() => setBrandFilter("")}
              className={`min-h-11 shrink-0 whitespace-nowrap rounded-full border px-4 py-2 text-sm font-semibold transition-colors ${!brandFilter ? "btn-chip-active" : "btn-chip"}`}
            >
              <bdi>{ar ? "كل الشركات" : "All companies"}</bdi> <span aria-hidden>·</span>{" "}
              <bdi dir="ltr" className="bidi-num">
                {items.length}
              </bdi>{" "}
              <span className="sr-only">{imageWord(items.length, ar)}</span>
            </button>
            {groups.map(({ brand, items: brandItems }) => (
              <button
                key={brand.slug}
                type="button"
                aria-pressed={brandFilter === brand.slug}
                onClick={() => setBrandFilter(brandFilter === brand.slug ? "" : brand.slug)}
                className={`flex min-h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-full border py-1.5 pe-4 ps-1.5 text-sm font-semibold transition-colors ${brandFilter === brand.slug ? "btn-chip-active" : "btn-chip"}`}
              >
                <BrandLogo brand={brand} items={brandItems} lang={lang} size="xs" />
                <bdi dir="auto">{ar ? brand.name_ar : brand.name_en}</bdi>
                <bdi dir="ltr" className="bidi-num opacity-80">
                  {brandItems.length}
                </bdi>{" "}
                <span className="sr-only">{imageWord(brandItems.length, ar)}</span>
              </button>
            ))}
          </div>
        </div>
      ) : null}
      {visibleGroups.map(({ brand, items: brandItems }) => (
        <section key={brand.slug} id={`brand-${brand.slug}`} className="mt-12 scroll-mt-28">
          <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-3 gap-y-2 border-b border-border pb-4 sm:flex sm:flex-wrap sm:">
            <BrandLogo brand={brand} items={brandItems} lang={lang} size="sm" />
            <div className="min-w-0">
              <h2 className="type-title" dir="auto">
                <bdi>{ar ? brand.name_ar : brand.name_en}</bdi>
              </h2>
              <p className="mt-1 text-sm leading-6 text-muted-foreground">
                <bdi dir="ltr" className="bidi-num">
                  {brandItems.length}
                </bdi>{" "}
                <span>{imageWord(brandItems.length, ar)}</span>{" "}
                <span>{ar ? "من أعمالنا" : "of our work"}</span>
              </p>
            </div>
          </div>
          <div className="grid-cards mt-6 grid grid-cols-2 lg:grid-cols-3">
            {brandItems.map((item, index) => (
              <Reveal key={item.id} delay={(index % 4) * 0.06}>
                <button
                  type="button"
                  onClick={() => openLightbox(item)}
                  aria-label={caption(item, index)}
                  className="group block w-full text-start"
                >
                  <MediaImage
                    media={item}
                    lang={lang}
                    altFallback={caption(item, index)}
                    contain
                    className="aspect-[4/3]! rounded-xl border border-border"
                    sizes="(max-width: 640px) 50vw, 33vw"
                  />
                  <p className="mt-2 line-clamp-2 text-sm leading-6 text-muted-foreground">
                    {caption(item, index)}
                  </p>
                </button>
              </Reveal>
            ))}
          </div>
        </section>
      ))}
      {!brandFilter && ungrouped.length ? (
        <section className="mt-12 scroll-mt-28">
          <h2 className="border-b border-border pb-4 type-title">
            {ar ? "أعمال أخرى في القطاع" : "More work in this sector"}
          </h2>
          <div className="grid-cards mt-6 grid grid-cols-2 lg:grid-cols-3">
            {ungrouped.map((item, index) => (
              <Reveal key={item.id} delay={(index % 4) * 0.06}>
                <button
                  type="button"
                  onClick={() => openLightbox(item)}
                  aria-label={caption(item, index)}
                  className="group block w-full text-start"
                >
                  <MediaImage
                    media={item}
                    lang={lang}
                    altFallback={caption(item, index)}
                    contain
                    className="aspect-[4/3]! rounded-xl border border-border"
                    sizes="(max-width: 640px) 50vw, 33vw"
                  />
                  <p className="mt-2 line-clamp-2 text-sm leading-6 text-muted-foreground">
                    {caption(item, index)}
                  </p>
                </button>
              </Reveal>
            ))}
          </div>
        </section>
      ) : null}
      <Lightbox
        items={visibleItems}
        total={visibleItems.length}
        index={lightbox}
        lang={lang}
        onClose={() => setLightbox(null)}
        onIndex={setLightbox}
      />
      <aside className="mt-14 border-t border-border pt-10">
        <h2 className="type-title">{ar ? "قطاعات أخرى" : "Other sectors"}</h2>
        <div className="mt-6 flex flex-wrap gap-2.5">
          {others.map((item) => (
            <Link
              key={item.id}
              to="/$lang/work/$sector"
              params={{ lang, sector: item.slug }}
              className="flex min-h-11 items-center gap-2.5 rounded-full bg-card px-4 py-2 text-sm font-medium btn-secondary"
            >
              <bdi>{localized(item, "name", lang)}</bdi>
              <bdi dir="ltr" className="bidi-num text-xs text-primary">
                {initial.sectorCounts[item.id] ?? 0}
              </bdi>{" "}
              <span className="sr-only">{imageWord(initial.sectorCounts[item.id] ?? 0, ar)}</span>
            </Link>
          ))}
        </div>
        <h2 className="mt-14 type-title">{ar ? "خدمات مرتبطة" : "Related services"}</h2>
        <div className="mt-6 flex flex-wrap gap-3">
          {initial.services
            .filter((service) => !["brand", "content", "performance"].includes(service.slug))
            .slice(0, 6)
            .map((service) => (
              <Cta key={service.id} href={`/${lang}/services/${service.slug}`} secondary>
                {localized(service, "title", lang)}
              </Cta>
            ))}
        </div>
        {initial.articles.length ? (
          <div className="grid-cards mt-10 grid md:grid-cols-2">
            {initial.articles.map((article) => (
              <Link
                key={article.id}
                to="/$lang/insights/$slug"
                params={{ lang, slug: slugFor(article, lang) }}
                className="rounded-xl border border-border p-5 hover:border-primary"
              >
                {localized(article, "title", lang)}
              </Link>
            ))}
          </div>
        ) : null}
        <div className="relative mt-16 overflow-hidden panel-accent px-6 py-10 text-center sm:px-10">
          <div aria-hidden className="hero-glow" />
          <h2 className="relative type-title">
            {ar ? "تعمل في هذا القطاع؟" : "Working in this sector?"}
          </h2>
          <p className="relative mx-auto mt-4 max-w-xl text-base leading-8 text-muted-foreground">
            {ar
              ? "قول لنا عن مشروعك، ونرد خلال يوم عمل واحد."
              : "Tell us about your project. We reply within one business day."}
          </p>
          <div className="relative mt-7">
            <Cta href={`/${lang}/contact`}>{ar ? "ابدأ مشروعك" : "Start a project"}</Cta>
          </div>
        </div>
      </aside>
    </main>
  );
}
