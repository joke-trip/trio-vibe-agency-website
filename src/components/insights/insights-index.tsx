import type { InsightsContent } from "@/lib/content.types";
import { localized } from "@/lib/content.types";
import { articlesFoundLabel } from "@/lib/url";
import { ArticleCard } from "./article-card";
import { BrandCharacter } from "@/components/ui/brand-character";

export function InsightsIndex({ content, categoryPage = false }: { content: InsightsContent; categoryPage?: boolean }) {
  const { lang, categories, articles, authors, media, total, page, query, category } = content;
  const ar = lang === "ar";
  const categoryTitle = categories.find((item) => item.slug === category);
  const pages = Math.max(1, Math.ceil(total / 12));
  const grid = content.featured ? articles.filter((item) => item.id !== content.featured?.id) : articles;
  const hasFilter = Boolean(query || category);
  const href = (nextPage: number) => {
    const params = new URLSearchParams();
    if (query) params.set("q", query);
    if (category && !categoryPage) params.set("category", category);
    if (nextPage > 1) params.set("page", String(nextPage));
    return `${categoryPage ? `/${lang}/insights/category/${category}` : `/${lang}/insights`}${params.size ? `?${params}` : ""}`;
  };
  const clearHref = categoryPage && category ? `/${lang}/insights/category/${category}` : `/${lang}/insights`;
  return <main className="container-site pb-16 pt-28 md:pt-32">
    <div className="relative"><BrandCharacter src="/brand/evidence-board.svg" className="pointer-events-none absolute -top-10 end-0 hidden w-52 opacity-90 lg:block xl:w-64" /><p className="eyebrow">{ar ? "Trio Vibe / المقالات" : "Trio Vibe / Articles"}</p>
    <h1 className="mt-5 max-w-5xl font-display text-[clamp(1.9rem,4.2vw,3rem)] leading-none">{categoryPage && categoryTitle ? localized(categoryTitle, "title", lang) : ar ? "مقالات تسويق عملية لعلامات مصر والسعودية والإمارات." : "Practical marketing articles for brands in Egypt, Saudi Arabia and the UAE."}</h1>
    <p className="mt-7 max-w-2xl leading-8 text-muted-foreground">{ar ? "مقالات أصلية عملية في التسويق وتحسين محركات البحث واستخدام الذكاء الاصطناعي، بمصادر موثوقة ونصائح تطبقها مباشرة." : "Original, practical articles on marketing, SEO and using AI, with trusted sources and steps you can apply directly."}</p></div>
    <form action={`/${lang}/insights`} role="search" className="mt-12 flex flex-col gap-3 sm:flex-row">
      <label htmlFor="insights-search" className="sr-only">{ar ? "ابحث في المقالات المنشورة" : "Search published articles"}</label>
      <input id="insights-search" type="search" name="q" defaultValue={query} maxLength={100} placeholder={ar ? "ابحث في المقالات المنشورة" : "Search published articles"} className="min-h-12 w-full rounded-full border border-border bg-card px-5 py-3 text-sm outline-none focus:border-primary" />
      <button type="submit" className="min-h-12 rounded-full bg-primary px-7 py-3 text-sm font-semibold text-primary-foreground">{ar ? "بحث" : "Search"}</button>
      {query ? <a href={clearHref} className="inline-flex min-h-12 items-center justify-center rounded-full border border-border px-6 py-3 text-sm text-muted-foreground transition-colors hover:border-primary hover:text-primary">{ar ? "مسح البحث" : "Clear search"}</a> : null}
    </form>
    <nav className="mt-8 flex flex-wrap gap-2" aria-label={ar ? "تصنيفات المقالات" : "Article categories"}>
      <a href={`/${lang}/insights`} aria-current={!category ? "page" : undefined} className={`inline-flex min-h-11 items-center rounded-full border px-4 py-2 text-xs ${!category ? "border-primary text-primary" : "border-border text-muted-foreground"}`}>{ar ? "الكل" : "All"}</a>
      {categories.map((item) => <a key={item.id} href={`/${lang}/insights/category/${item.slug}`} aria-current={category === item.slug ? "page" : undefined} className={`inline-flex min-h-11 items-center rounded-full border px-4 py-2 text-xs ${category === item.slug ? "border-primary text-primary" : "border-border text-muted-foreground"}`}>{localized(item, "title", lang)}</a>)}
    </nav>
    {hasFilter && articles.length ? <p role="status" className="mt-8 text-sm text-muted-foreground">{ar ? <>{articlesFoundLabel(total, lang)}{query ? <> عن «{query}»</> : null}{categoryTitle ? <> في {localized(categoryTitle, "title", lang)}</> : null}.</> : <>{articlesFoundLabel(total, lang)}{query ? <> for “{query}”</> : null}{categoryTitle ? <> in {localized(categoryTitle, "title", lang)}</> : null}.</>}</p> : null}
    {content.featured ? <div className="mt-10"><ArticleCard article={content.featured} categories={categories} authors={authors} media={media} lang={lang} featured /></div> : null}
    {grid.length ? <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">{grid.map((article) => <ArticleCard key={article.id} article={article} categories={categories} authors={authors} media={media} lang={lang} />)}</div>
    : articles.length ? null
    : <div className="mt-16 rounded-2xl border border-border p-10 text-center">
        <h2 className="font-display text-3xl">{hasFilter ? (ar ? "لا نتائج مطابقة." : "No matching articles.") : (ar ? "لا توجد مقالات منشورة هنا بعد." : "No published articles here yet.")}</h2>
        <p className="mx-auto mt-3 max-w-xl text-sm leading-7 text-muted-foreground">{query ? (ar ? <>لم نجد مقالًا عن «{query}». جرّب كلمة أقصر، أو تصفح التصنيفات التالية.</> : <>Nothing matched “{query}”. Try a shorter word, or browse the categories below.</>) : categoryTitle ? (ar ? <>لا مقالات منشورة في {localized(categoryTitle, "title", lang)} بعد. جرّب تصنيفًا آخر.</> : <>No published articles in {localized(categoryTitle, "title", lang)} yet. Try another category.</>) : (ar ? "ستظهر المقالات الجديدة بعد المراجعة التحريرية والنشر." : "New work will appear after editorial review and publishing.")}</p>
        <div className="mt-7 flex flex-wrap items-center justify-center gap-2.5">
          {hasFilter ? <a href={`/${lang}/insights`} className="inline-flex min-h-11 items-center rounded-full bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground">{ar ? "مسح البحث والتصنيف" : "Clear search and category"}</a> : null}
          {categories.map((item) => <a key={item.id} href={`/${lang}/insights/category/${item.slug}`} className="inline-flex min-h-11 items-center rounded-full border border-border px-4 py-2 text-xs text-muted-foreground transition-colors hover:border-primary hover:text-primary">{localized(item, "title", lang)}</a>)}
        </div>
      </div>}
    {pages > 1 ? <nav aria-label={ar ? "صفحات المقالات" : "Article pages"} className="mt-12 flex items-center justify-center gap-4">
      {page > 1 ? <a className="inline-flex min-h-11 items-center rounded-full border border-border px-5 py-2" href={href(page - 1)}>{ar ? "السابق" : "Previous"}</a> : <span aria-disabled="true" className="inline-flex min-h-11 items-center rounded-full border border-border px-5 py-2 opacity-40">{ar ? "السابق" : "Previous"}</span>}
      <span dir="ltr">{page} / {pages}</span>
      {page < pages ? <a className="inline-flex min-h-11 items-center rounded-full border border-border px-5 py-2" href={href(page + 1)}>{ar ? "التالي" : "Next"}</a> : <span aria-disabled="true" className="inline-flex min-h-11 items-center rounded-full border border-border px-5 py-2 opacity-40">{ar ? "التالي" : "Next"}</span>}
    </nav> : null}
  </main>;
}
