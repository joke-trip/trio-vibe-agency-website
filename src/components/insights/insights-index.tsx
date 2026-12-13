import type { InsightsContent } from "@/lib/content.types";
import { localized } from "@/lib/content.types";
import { ArticleCard } from "./article-card";

export function InsightsIndex({ content, categoryPage = false }: { content: InsightsContent; categoryPage?: boolean }) {
  const { lang, categories, articles, authors, media, total, page, query, category } = content;
  const categoryTitle = categories.find((item) => item.slug === category);
  const pages = Math.max(1, Math.ceil(total / 6));
  const grid = content.featured ? articles.filter((item) => item.id !== content.featured?.id) : articles;
  const href = (nextPage: number) => {
    const params = new URLSearchParams();
    if (query) params.set("q", query);
    if (category && !categoryPage) params.set("category", category);
    if (nextPage > 1) params.set("page", String(nextPage));
    return `${categoryPage ? `/${lang}/insights/category/${category}` : `/${lang}/insights`}${params.size ? `?${params}` : ""}`;
  };
  return <main className="container-site pb-16 pt-28 md:pt-32">
    <p className="eyebrow">{lang === "ar" ? "Trio Vibe / الرؤى" : "Trio Vibe / Insights"}</p><h1 className="mt-5 max-w-5xl font-display text-[clamp(1.9rem,4.2vw,3rem)] leading-none">{categoryPage && categoryTitle ? localized(categoryTitle, "title", lang) : lang === "en" ? "Insights for brands that want to grow." : "رؤى للعلامات التي تريد النمو."}</h1><p className="mt-7 max-w-2xl leading-8 text-muted-foreground">{lang === "en" ? "Marketing news, new tools and practical e-marketing guidance — reviewed and written for our market." : "أخبار التسويق والأدوات الجديدة وإرشادات عملية — بمراجعة وكتابة تناسب سوقنا."}</p>
    <form action={`/${lang}/insights`} className="mt-12 flex flex-col gap-3 sm:flex-row"><input type="search" name="q" defaultValue={query} maxLength={100} placeholder={lang === "en" ? "Search published insights" : "ابحث في الرؤى المنشورة"} className="w-full rounded-full border border-border bg-card px-5 py-3 text-sm outline-none focus:border-primary" /><button className="rounded-full bg-primary px-7 py-3 text-sm text-primary-foreground">{lang === "en" ? "Search" : "بحث"}</button></form>
    <nav className="mt-8 flex flex-wrap gap-2" aria-label={lang === "en" ? "Article categories" : "تصنيفات المقالات"}><a href={`/${lang}/insights`} className={`rounded-full border px-4 py-2 text-xs ${!category ? "border-primary text-primary" : "border-border text-muted-foreground"}`}>{lang === "en" ? "All" : "الكل"}</a>{categories.map((item) => <a key={item.id} href={`/${lang}/insights/category/${item.slug}`} className={`rounded-full border px-4 py-2 text-xs ${category === item.slug ? "border-primary text-primary" : "border-border text-muted-foreground"}`}>{localized(item, "title", lang)}</a>)}</nav>
    {content.featured ? <div className="mt-10"><ArticleCard article={content.featured} categories={categories} authors={authors} media={media} lang={lang} featured /></div> : null}
    {grid.length ? <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">{grid.map((article) => <ArticleCard key={article.id} article={article} categories={categories} authors={authors} media={media} lang={lang} />)}</div> : <div className="mt-16 rounded-2xl border border-border p-10 text-center"><h2 className="font-display text-3xl">{lang === "en" ? "No published articles here yet." : "لا توجد مقالات منشورة هنا بعد."}</h2><p className="mt-3 text-sm text-muted-foreground">{lang === "en" ? "New work will appear after editorial review and publishing." : "ستظهر المقالات الجديدة بعد المراجعة التحريرية والنشر."}</p></div>}
    {pages > 1 ? <nav className="mt-12 flex items-center justify-center gap-4"><a className={`rounded-full border border-border px-5 py-2 ${page <= 1 ? "pointer-events-none opacity-40" : ""}`} href={href(page - 1)}>{lang === "en" ? "Previous" : "السابق"}</a><span dir="ltr">{page} / {pages}</span><a className={`rounded-full border border-border px-5 py-2 ${page >= pages ? "pointer-events-none opacity-40" : ""}`} href={href(page + 1)}>{lang === "en" ? "Next" : "التالي"}</a></nav> : null}
  </main>;
}
