import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { getSectorContent } from "@/lib/pages.functions";
import type { Media } from "@/lib/content.types";
import { cleanLegacyArabic, localized } from "@/lib/content.types";
import { sectorDetail } from "@/lib/fallback-content";
import { marketTitle, pageHead, jsonLd } from "@/components/seo/meta";
import { MediaImage } from "@/components/ui/media-image";
import { Cta } from "@/components/ui/cta";
import { Reveal } from "@/components/ui/reveal";
import { slugFor } from "@/lib/url";
import { SectorStrip } from "@/components/sections/sectors";
import { Lightbox } from "@/components/ui/lightbox";
import { Link } from "@tanstack/react-router";

export const Route = createFileRoute("/$lang/work/$sector")({
  loader: ({ params }) => getSectorContent({ data: { lang: params.lang as "en" | "ar", slug: params.sector, page: 1 } }),
  head: ({ params, loaderData }) => {
    const lang = params.lang as "en" | "ar";
    const name = loaderData ? localized(loaderData.sector, "name", lang) : "Work";
    const title = loaderData ? marketTitle(localized(loaderData.sector, "seo_title", lang) || (lang === "ar" ? `تسويق وتصميم ${name} — Trio Vibe` : `${name} Marketing & Design Work — Trio Vibe`), lang) : "Sector work — Trio Vibe";
    const description = loaderData ? localized(loaderData.sector, "seo_description", lang) || localized(loaderData.sector, "intro", lang) : "Trio Vibe work archive.";
    const head = pageHead({ lang, siteUrl: loaderData?.siteUrl ?? "", path: `/${lang}/work/${params.sector}`, title, description });
    return { ...head, scripts: [jsonLd({ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
      { "@type": "ListItem", position: 1, name: "Trio Vibe", item: `${loaderData?.siteUrl ?? ""}/${lang}` },
      { "@type": "ListItem", position: 2, name: lang === "en" ? "Work" : "الأعمال", item: `${loaderData?.siteUrl ?? ""}/${lang}/work` },
      { "@type": "ListItem", position: 3, name },
    ] })] };
  },
  component: SectorRoute,
});
function SectorRoute() {
  const initial = Route.useLoaderData();
  const { lang, sector } = initial;
  const ar = lang === "ar";
  const [items, setItems] = useState<Media[]>(initial.items);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [lightbox, setLightbox] = useState<number | null>(null);
  // Switching sector reuses this component: reset gallery state to the new
  // sector immediately (previously the old gallery stayed on screen).
  useEffect(() => { setItems(initial.items); setPage(1); setLightbox(null); }, [initial.sector.slug, initial.items]);
  const openLightbox = async (index: number) => {
    setLightbox(index);
    // Load every remaining page so the counter shows the real total.
    let loaded = items; let p = page;
    while (loaded.length < initial.total) {
      const next = await fetchMore({ data: { lang, slug: sector.slug, page: p + 1 } });
      if (!next.items.length) break;
      loaded = [...loaded, ...next.items]; p = next.page;
    }
    if (loaded.length !== items.length) { setItems(loaded); setPage(p); }
  };
  const fetchMore = useServerFn(getSectorContent);
  const more = async () => { setLoading(true); try { const next = await fetchMore({ data: { lang, slug: sector.slug, page: page + 1 } }); setItems((current) => [...current, ...next.items]); setPage(next.page); } finally { setLoading(false); } };
  const sectorName = localized(sector, "name", lang);
  const caption = (item: Media, index: number) => {
    const raw = (ar ? cleanLegacyArabic(item.alt_ar ?? "") : item.alt_en ?? "")
      .replace(/\s*من أرشيف أعمال Trio Vibe$/, "")
      .replace(/\s*from the Trio Vibe work archive$/, "")
      .trim();
    // Bulk rows with empty alt still need a real caption and button name.
    return raw && !/تصميم \d+ في مجال|design \d+ from/.test(raw) ? raw : (ar ? `عمل تصميم لقطاع ${sectorName} من أرشيف Trio Vibe — صورة ${index + 1}` : `Design work for ${sectorName} from the Trio Vibe archive — image ${index + 1}`);
  };
  const detail = sectorDetail[sector.slug];
  const others = initial.sectors.filter((item) => item.slug !== sector.slug);
  return <main className="container-site pb-16 pt-28 md:pt-32">
    <nav aria-label={ar ? "مسار التنقل" : "Breadcrumb"} className="mb-6 flex flex-wrap gap-2 text-sm text-muted-foreground">
      <Link to="/$lang" params={{ lang }} className="inline-flex min-h-11 items-center hover:text-primary">Trio Vibe</Link><span aria-hidden>/</span>
      <Link to="/$lang/work" params={{ lang }} className="inline-flex min-h-11 items-center hover:text-primary">{ar ? "الأعمال" : "Work"}</Link><span aria-hidden>/</span>
      <span aria-current="page" className="text-primary">{localized(sector, "name", lang)}</span>
    </nav>
    <SectorStrip sectors={initial.sectors} counts={initial.sectorCounts} lang={lang} activeSlug={sector.slug} />
    <p className="eyebrow mt-10">{ar ? "أرشيف أعمال حقيقي" : "Real work archive"}</p>
    <h1 className="mt-4 max-w-5xl font-display text-[clamp(2rem,5vw,3.2rem)] font-bold leading-tight">{localized(sector, "name", lang)}</h1>
    <p className="mt-5 max-w-2xl text-lg leading-8 text-muted-foreground">{localized(sector, "intro", lang)}</p>
    <p className="mt-4 text-base font-semibold text-primary"><span className="bidi-num">{initial.total}</span> {ar ? "صورة من أعمالنا في هذا القطاع" : "images of our work in this sector"}</p>
    {detail ? <section className="mt-10 grid gap-6 rounded-2xl border border-border bg-card p-7 md:grid-cols-[1.1fr_0.9fr] md:p-9">
      <div><h2 className="font-display text-[clamp(1.4rem,2.8vw,2rem)] font-bold">{ar ? `كيف نعمل مع ${sectorName}؟` : `How we work with ${sectorName}`}</h2>
      <p className="mt-4 leading-8 text-muted-foreground">{ar ? detail.focus_ar : detail.focus_en}</p>
      <p className="mt-4 text-sm leading-7 text-muted-foreground">{ar ? <>النطاقات المنشورة: الانطلاق <span dir="ltr" className="bidi-num">250–800 دولار للمشروع</span>، النمو <span dir="ltr" className="bidi-num">400–1,200 دولار شهريًا</span>، الشريك <span dir="ltr" className="bidi-num">1,000–3,000 دولار شهريًا</span>. السعر والمدة النهائيان يُثبتان في العرض المكتوب.</> : <>Published ranges: Launch <span dir="ltr" className="bidi-num">$250–800/project</span>, Growth <span dir="ltr" className="bidi-num">$400–1,200/mo</span>, Partner <span dir="ltr" className="bidi-num">$1,000–3,000/mo</span>. Final price and timeline are fixed in the written proposal.</>}</p></div>
      <ul className="grid content-start gap-3">{(ar ? detail.points_ar : detail.points_en).map((point) => <li key={point} className="flex gap-3 leading-7 text-muted-foreground"><span aria-hidden className="mt-3 size-1.5 shrink-0 rounded-full bg-primary" />{point}</li>)}</ul>
    </section> : null}
    <div className="mt-10 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3">
      {items.map((item, index) => (
        <Reveal key={item.id} delay={(index % 6) * 0.04}>
          <button type="button" onClick={() => void openLightbox(index)} aria-label={caption(item, index)} className="group block w-full text-start">
            <MediaImage media={item} lang={lang} altFallback={caption(item, index)} contain className="aspect-[4/5]! rounded-xl border border-border" sizes="(max-width: 640px) 50vw, 33vw" />
            <p className="mt-2 line-clamp-2 text-sm leading-6 text-muted-foreground">{caption(item, index)}</p>
          </button>
        </Reveal>
      ))}
      {loading ? Array.from({ length: 6 }).map((_, i) => <div key={`sk-${i}`} className="skeleton aspect-[4/5] rounded-xl" role="status" aria-label={ar ? "جارٍ تحميل المزيد" : "Loading more"} />) : null}
    </div>
    {items.length < initial.total ? (
      <div className="mt-12 text-center">
        <button onClick={more} disabled={loading} className="min-h-12 rounded-full border border-primary px-7 py-3 font-semibold text-primary transition-colors hover:bg-primary hover:text-primary-foreground disabled:opacity-50">
          {loading ? (ar ? "جارٍ التحميل…" : "Loading…") : ar ? <>عرض المزيد — تبقى <span className="bidi-num">{initial.total - items.length}</span> صورة</> : <>Show more — <span className="bidi-num">{initial.total - items.length}</span> images left</>}
        </button>
      </div>
    ) : null}
    <Lightbox items={items} total={initial.total} index={lightbox} lang={lang} onClose={() => setLightbox(null)} onIndex={setLightbox} />
    <aside className="mt-14 border-t border-border pt-10">
      <h2 className="font-display text-[clamp(1.5rem,3vw,2.2rem)] font-bold">{ar ? "قطاعات أخرى" : "Other sectors"}</h2>
      <div className="mt-6 flex flex-wrap gap-2.5">
        {others.map((item) => (
          <Link key={item.id} to="/$lang/work/$sector" params={{ lang, sector: item.slug }} className="flex min-h-11 items-center gap-1.5 rounded-full border border-border bg-card px-4 py-2 text-sm font-medium transition-colors hover:border-primary hover:text-primary">
            {localized(item, "name", lang)}<span className="bidi-num text-xs text-primary">{initial.sectorCounts[item.id] ?? 0}</span>
          </Link>
        ))}
      </div>
      <h2 className="mt-14 font-display text-[clamp(1.5rem,3vw,2.2rem)] font-bold">{ar ? "خدمات مرتبطة" : "Related services"}</h2>
      <div className="mt-6 flex flex-wrap gap-3">{initial.services.filter((service) => !["brand", "content", "performance"].includes(service.slug)).slice(0, 6).map((service) => <Cta key={service.id} href={`/${lang}/services/${service.slug}`} secondary>{localized(service, "title", lang)}</Cta>)}</div>
      {initial.articles.length ? <div className="mt-10 grid gap-4 md:grid-cols-2">{initial.articles.map((article) => <a key={article.id} href={`/${lang}/insights/${slugFor(article, lang)}`} className="rounded-xl border border-border p-5 hover:border-primary">{localized(article, "title", lang)}</a>)}</div> : null}
      <div className="relative mt-16 overflow-hidden rounded-3xl border border-primary/30 bg-card px-6 py-10 text-center sm:px-10">
        <div aria-hidden className="hero-glow" />
        <h2 className="relative font-display text-[clamp(1.6rem,4vw,2.4rem)] font-bold">{ar ? "هل تبني علامة في هذا القطاع؟" : "Building a brand in this sector?"}</h2>
        <p className="relative mx-auto mt-4 max-w-xl text-base leading-8 text-muted-foreground">{ar ? "احكِ لنا عن مشروعك في ثلاث خطوات قصيرة، وسنرد عليك بخطوة تالية واضحة." : "Tell us about your project in three short steps, and we will reply with a clear next step."}</p>
        <div className="relative mt-7"><Cta href={`/${lang}/contact`}>{ar ? "ابدأ مشروعك" : "Start a project"}</Cta></div>
      </div>
    </aside>
  </main>;
}
