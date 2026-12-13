import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { getSectorContent } from "@/lib/pages.functions";
import type { Media } from "@/lib/content.types";
import { localized } from "@/lib/content.types";
import { pageHead, jsonLd } from "@/components/seo/meta";
import { MediaImage } from "@/components/ui/media-image";
import { Cta } from "@/components/ui/cta";
import { Reveal } from "@/components/ui/reveal";
import { slugFor } from "@/lib/url";

export const Route = createFileRoute("/$lang/work/$sector")({
  loader: ({ params }) => getSectorContent({ data: { lang: params.lang as "en" | "ar", slug: params.sector, page: 1 } }),
  head: ({ params, loaderData }) => {
    const lang = params.lang as "en" | "ar";
    const name = loaderData ? localized(loaderData.sector, "name", lang) : "Work";
    const title = loaderData ? localized(loaderData.sector, "seo_title", lang) || name : "Sector work — Trio Vibe";
    const description = loaderData ? localized(loaderData.sector, "seo_description", lang) : "Trio Vibe work archive.";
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
  const [items, setItems] = useState<Media[]>(initial.items);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const fetchMore = useServerFn(getSectorContent);
  const more = async () => { setLoading(true); const next = await fetchMore({ data: { lang, slug: sector.slug, page: page + 1 } }); setItems((current) => [...current, ...next.items]); setPage(next.page); setLoading(false); };
  return <main className="container-site pb-28 pt-36 md:pt-44">
    <nav aria-label="Breadcrumb" className="mb-8 flex gap-2 text-xs text-muted-foreground"><a href={`/${lang}`}>Trio Vibe</a><span>/</span><a href={`/${lang}/work`}>{lang === "en" ? "Work" : "الأعمال"}</a><span>/</span><span>{localized(sector, "name", lang)}</span></nav>
    <p className="eyebrow">{lang === "en" ? "Real work archive" : "أرشيف أعمال حقيقي"}</p><h1 className="mt-5 max-w-5xl font-display text-[clamp(1.9rem,4.2vw,3rem)] leading-none">{localized(sector, "name", lang)}</h1><p className="mt-7 max-w-2xl leading-8 text-muted-foreground">{localized(sector, "intro", lang)}</p><p className="mt-5 text-sm text-primary" dir="ltr">{initial.total} {lang === "en" ? "images" : "صورة"}</p>
    <div className="mt-16 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{items.map((item, index) => <Reveal key={item.id} delay={(index % 6) * 0.04}><MediaImage media={item} lang={lang} contain className="rounded-xl border border-border" sizes="(max-width: 768px) 100vw, 33vw" /></Reveal>)}</div>
    {items.length < initial.total ? <div className="mt-12 text-center"><button onClick={more} disabled={loading} className="rounded-full border border-primary px-7 py-3 text-primary disabled:opacity-50">{loading ? "…" : lang === "en" ? "Reveal more work" : "عرض المزيد"}</button></div> : null}
    <aside className="mt-24 border-t border-border pt-12"><h2 className="font-display text-[clamp(1.4rem,2.8vw,2.1rem)] font-bold">{lang === "en" ? "Related services" : "خدمات مرتبطة"}</h2><div className="mt-6 flex flex-wrap gap-3">{initial.services.map((service) => <Cta key={service.id} href={`/${lang}/services/${service.slug}`} secondary>{localized(service, "title", lang)}</Cta>)}</div>{initial.articles.length ? <div className="mt-10 grid gap-4 md:grid-cols-2">{initial.articles.map((article) => <a key={article.id} href={`/${lang}/insights/${slugFor(article, lang)}`} className="rounded-xl border border-border p-5 hover:border-primary">{localized(article, "title", lang)}</a>)}</div> : null}</aside>
  </main>;
}
