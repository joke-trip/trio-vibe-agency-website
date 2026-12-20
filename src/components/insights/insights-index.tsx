import type { InsightsContent } from "@/lib/content.types";
import { localized } from "@/lib/content.types";
import { articlesFoundLabel } from "@/lib/url";
import { categoryAlias, fallbackCategories } from "@/lib/fallback-content";
import { ArticleCard } from "./article-card";
import { DetectiveRoleCard } from "@/components/ui/detective-role";
import { detectiveRoleById } from "@/lib/detective-system";
import { RouteLink as Link, SmartLink } from "@/components/ui/internal-link";
import { Reveal } from "@/components/ui/reveal";

export function InsightsIndex({
  content,
  categoryPage = false,
}: {
  content: InsightsContent;
  categoryPage?: boolean;
}) {
  const { lang, categories, articles, media, total, page, query, category } = content;
  const ar = lang === "ar";
  const categoryTitle = categories.find((item) => item.slug === category);
  // Show the canonical category name even when a legacy/generic DB row
  // ("Articles" / "المقالات") carries the slug.
  const labelFor = (item: (typeof categories)[number]) => {
    const canonical = fallbackCategories.find(
      (c) => c.slug === (categoryAlias[item.slug] ?? item.slug),
    );
    return canonical ? localized(canonical, "title", lang) : localized(item, "title", lang);
  };
  // Category H1 says "articles" so it never duplicates the matching
  // service page H1 (SEO / Brand Identity / الهوية البصرية pairs).
  const pages = Math.max(1, Math.ceil(total / 9));
  const grid = content.featured
    ? articles.filter((item) => item.id !== content.featured?.id)
    : articles;
  const hasFilter = Boolean(query || category);
  const href = (nextPage: number) => {
    const params = new URLSearchParams();
    if (query) params.set("q", query);
    if (category && !categoryPage) params.set("category", category);
    if (nextPage > 1) params.set("page", String(nextPage));
    return `${categoryPage ? `/${lang}/insights/category/${category}` : `/${lang}/insights`}${params.size ? `?${params}` : ""}`;
  };
  const clearHref =
    categoryPage && category ? `/${lang}/insights/category/${category}` : `/${lang}/insights`;
  return (
    <main className="container-site pb-16 pt-[6.5rem] sm:pb-20 md:pt-32">
      <div className="grid items-center gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:gap-10">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <p className="tag-outline min-h-9 px-4">
              {ar ? "Trio Vibe / المقالات" : "Trio Vibe / Articles"}
            </p>
            {total ? (
              <p className="text-sm font-semibold text-muted-foreground">
                <bdi dir="ltr" className="bidi-num text-primary">
                  {total}
                </bdi>{" "}
                {ar ? "مقال" : total === 1 ? "article" : "articles"}
              </p>
            ) : null}
          </div>
          <h1 className="type-display mt-4 max-w-6xl">
            {categoryPage && categoryTitle
              ? ar
                ? `مقالات ${labelFor(categoryTitle)}`
                : `${labelFor(categoryTitle)} articles`
              : ar
                ? "أفكار مفيدة، بلا ضجيج."
                : "Useful thinking. No marketing noise."}
          </h1>
          <p className="type-lead mt-4 max-w-3xl text-muted-foreground">
            {ar
              ? "أفكار عملية لأصحاب الشركات ومديري التسويق في مصر والسعودية والإمارات، عن قرارات لا يحلها مزيد من النشاط. كل مقال له محقق ودور ودليل وخطوة تالية."
              : "Practical thinking for owners and marketing leaders in Egypt, Saudi Arabia and the UAE, about decisions more activity alone will not solve. Every article has a detective, a role, evidence and a next step."}
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              to="/$lang/contact"
              params={{ lang }}
              className="inline-flex min-h-14 items-center justify-center rounded-full px-7 text-base font-bold btn-primary"
            >
              {ar ? "احجز تشخيص تسويقي" : "Book a marketing diagnostic"}
            </Link>
            <a
              href="#insights-search"
              className="inline-flex min-h-14 items-center justify-center rounded-full px-7 text-base font-bold btn-secondary"
            >
              {ar ? "تصفح المقالات" : "Browse articles"}
            </a>
          </div>
        </div>
        <DetectiveRoleCard role={detectiveRoleById("market-strategist")} lang={lang} compact />
      </div>
      <form
        action={`/${lang}/insights`}
        role="search"
        className="panel-surface-soft mt-10 flex flex-col gap-3 p-3 sm:flex-row sm:p-4"
      >
        <label htmlFor="insights-search" className="sr-only">
          {ar ? "ابحث في المقالات المنشورة" : "Search published articles"}
        </label>
        <input
          id="insights-search"
          type="search"
          name="q"
          defaultValue={query}
          maxLength={100}
          placeholder={ar ? "ابحث في المقالات المنشورة" : "Search published articles"}
          className="min-h-14 w-full min-w-0 flex-1 rounded-full border border-border bg-card px-6 py-3 text-base outline-none focus:border-primary"
        />
        <button
          type="submit"
          className="min-h-14 shrink-0 whitespace-nowrap rounded-full px-8 py-3 text-base font-bold btn-primary"
        >
          {ar ? "بحث" : "Search"}
        </button>
        {query ? (
          <SmartLink
            href={clearHref}
            className="inline-flex min-h-14 shrink-0 items-center justify-center whitespace-nowrap rounded-full px-7 py-3 text-base font-bold text-primary btn-secondary"
          >
            {ar ? "مسح البحث" : "Clear search"}
          </SmartLink>
        ) : null}
      </form>
      <nav
        className="mt-8 flex flex-wrap gap-2.5"
        aria-label={ar ? "تصنيفات المقالات" : "Article categories"}
      >
        <Link
          to="/$lang/insights"
          params={{ lang }}
          aria-current={!category ? "page" : undefined}
          className={`inline-flex min-h-12 min-w-11 shrink-0 items-center justify-center whitespace-nowrap rounded-full border px-5 py-2.5 text-sm font-semibold leading-[1.65] ${!category ? "btn-chip-active" : "btn-chip"}`}
        >
          {ar ? "الكل" : "All"}
        </Link>
        {categories.map((item) => (
          <Link
            key={item.id}
            to="/$lang/insights/category/$category"
            params={{ lang, category: item.slug }}
            aria-current={category === item.slug ? "page" : undefined}
            className={`inline-flex min-h-12 min-w-11 shrink-0 items-center justify-center whitespace-nowrap rounded-full border px-5 py-2.5 text-sm font-semibold leading-[1.65] ${category === item.slug ? "btn-chip-active" : "btn-chip"}`}
          >
            {labelFor(item)}
          </Link>
        ))}
      </nav>
      {hasFilter && articles.length ? (
        <p role="status" className="type-body mt-8 font-semibold text-muted-foreground">
          {ar ? (
            <>
              {articlesFoundLabel(total, lang)}
              {query ? <> عن «{query}»</> : null}
              {categoryTitle ? <> في {labelFor(categoryTitle)}</> : null}.
            </>
          ) : (
            <>
              {articlesFoundLabel(total, lang)}
              {query ? <> for “{query}”</> : null}
              {categoryTitle ? <> in {labelFor(categoryTitle)}</> : null}.
            </>
          )}
        </p>
      ) : null}
      {content.featured ? (
        <Reveal className="mt-10">
          <ArticleCard
            article={content.featured}
            categories={categories}
            media={media}
            lang={lang}
            featured
          />
        </Reveal>
      ) : null}
      {grid.length ? (
        <div className="grid-cards mt-8 grid lg:grid-cols-2">
          {grid.map((article, index) => (
            <Reveal
              key={article.id}
              delay={Math.min(index % 3, 2) * 0.06}
              className="h-full [&>a]:h-full"
            >
              <ArticleCard article={article} categories={categories} media={media} lang={lang} />
            </Reveal>
          ))}
        </div>
      ) : articles.length ? null : (
        <div className="panel-surface-soft mt-16 p-8 text-center sm:p-12">
          <h2 className="type-title">
            {hasFilter
              ? ar
                ? "لا نتائج مطابقة."
                : "No matching articles."
              : ar
                ? "لا توجد مقالات منشورة هنا بعد."
                : "No published articles here yet."}
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-7 text-muted-foreground">
            {query ? (
              ar ? (
                <>لم نجد مقالًا عن «{query}». جرّب كلمة أقصر، أو تصفح التصنيفات التالية.</>
              ) : (
                <>Nothing matched “{query}”. Try a shorter word, or browse the categories below.</>
              )
            ) : categoryTitle ? (
              ar ? (
                <>لا مقالات منشورة في {labelFor(categoryTitle)} بعد. جرّب تصنيفًا آخر.</>
              ) : (
                <>No published articles in {labelFor(categoryTitle)} yet. Try another category.</>
              )
            ) : ar ? (
              "ستظهر المقالات الجديدة بعد المراجعة التحريرية والنشر."
            ) : (
              "New work will appear after editorial review and publishing."
            )}
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-2.5">
            {hasFilter ? (
              <Link
                to="/$lang/insights"
                params={{ lang }}
                className="inline-flex min-h-11 shrink-0 items-center whitespace-nowrap rounded-full px-6 py-2.5 text-sm font-semibold btn-primary"
              >
                {ar ? "مسح البحث والتصنيف" : "Clear search and category"}
              </Link>
            ) : null}
            {categories.map((item) => (
              <Link
                key={item.id}
                to="/$lang/insights/category/$category"
                params={{ lang, category: item.slug }}
                className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center whitespace-nowrap rounded-full px-4 py-2 text-sm leading-[1.65] text-muted-foreground btn-secondary"
              >
                {labelFor(item)}
              </Link>
            ))}
          </div>
        </div>
      )}
      {pages > 1 ? (
        <nav
          aria-label={ar ? "صفحات المقالات" : "Article pages"}
          className="mt-14 flex items-center justify-center gap-4"
        >
          {page > 1 ? (
            <SmartLink
              className="inline-flex min-h-11 items-center rounded-full px-5 py-2 btn-secondary"
              href={href(page - 1)}
            >
              {ar ? "السابق" : "Previous"}
            </SmartLink>
          ) : (
            <span
              aria-disabled="true"
              className="inline-flex min-h-11 items-center rounded-full px-5 py-2 opacity-40 btn-secondary"
            >
              {ar ? "السابق" : "Previous"}
            </span>
          )}
          <span dir="ltr">
            {page} / {pages}
          </span>
          {page < pages ? (
            <SmartLink
              className="inline-flex min-h-11 items-center rounded-full px-5 py-2 btn-secondary"
              href={href(page + 1)}
            >
              {ar ? "التالي" : "Next"}
            </SmartLink>
          ) : (
            <span
              aria-disabled="true"
              className="inline-flex min-h-11 items-center rounded-full px-5 py-2 opacity-40 btn-secondary"
            >
              {ar ? "التالي" : "Next"}
            </span>
          )}
        </nav>
      ) : null}
    </main>
  );
}
