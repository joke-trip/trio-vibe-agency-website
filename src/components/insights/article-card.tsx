import type { Lang, Media } from "@/lib/content.types";
import { localSrcSet } from "@/lib/responsive-image";
import { localized } from "@/lib/content.types";
import type { Tables } from "@/integrations/supabase/types";
import { formatDate, readingTimeLabel, slugFor } from "@/lib/url";
import { normalizeArticleBody, readingMinutes } from "@/lib/article-body";
import { MediaImage } from "@/components/ui/media-image";
import { articleBrandCover } from "@/lib/article-brand-cover";
import {
  articleCategoryOverride,
  categoryAlias,
  fallbackArticles,
  fallbackCategories,
} from "@/lib/fallback-content";
import { ogArticleSeeds } from "@/lib/og-articles";
import { detectiveRoleById, detectiveRoleForCategory } from "@/lib/detective-system";
import { DetectiveRoleBadge } from "@/components/ui/detective-role";
import { ArrowUpRight } from "lucide-react";
import { RouteLink as Link } from "@/components/ui/internal-link";

export function ArticleCard({
  article,
  categories,
  media,
  lang,
  featured = false,
}: {
  article: Tables<"articles"> & { reading_minutes_en?: number; reading_minutes_ar?: number };
  categories: Tables<"article_categories">[];
  media: Record<string, Media>;
  lang: Lang;
  featured?: boolean;
}) {
  const category = categories.find((item) => item.id === article.category_id);
  const local = fallbackArticles.find((item) => item.slug_en === article.slug_en);
  // Reading minutes come from the list query, computed server-side from
  // the actual full body in this language (see insights.functions.ts and
  // the declared formula in lib/article-body.ts), so the card matches
  // the article page. The local-body fallback only covers rows that
  // arrive without the computed field.
  const minutes =
    (lang === "ar" ? article.reading_minutes_ar : article.reading_minutes_en) ??
    readingMinutes(
      normalizeArticleBody(
        local ? localized(local, "body", lang) : localized(article, "body", lang),
        lang,
      ),
      lang,
    );
  // A generic DB category ("Articles" / "المقالات") or a mismatched id must
  // not hide the article's real category: fall back to its canonical one.
  const canonicalSlug =
    articleCategoryOverride[article.slug_en] ??
    (category ? (categoryAlias[category.slug] ?? category.slug) : undefined);
  const canonical =
    fallbackCategories.find((item) => item.slug === canonicalSlug) ??
    (local ? fallbackCategories.find((item) => item.id === local.category_id) : undefined);
  const categoryLabel = canonical
    ? localized(canonical, "title", lang)
    : category &&
        !["articles", "المقالات"].includes(localized(category, "title", lang).trim().toLowerCase())
      ? localized(category, "title", lang)
      : lang === "ar"
        ? "المقالات"
        : "Articles";
  const cover = article.cover_media_id ? media[article.cover_media_id] : undefined;
  const ogSeed = ogArticleSeeds.find((item) => item.slug === article.slug_en);
  const role = ogSeed
    ? detectiveRoleById(ogSeed.role)
    : detectiveRoleForCategory(category?.slug ?? "");
  return (
    <Link
      to="/$lang/insights/$slug"
      params={{ lang, slug: slugFor(article, lang) }}
      className={`card-lift group relative block h-full min-h-11 overflow-hidden focus-visible:outline-2 focus-visible:outline-primary card-surface transition-colors hover:border-primary motion-reduce:transition-none motion-reduce:hover:translate-y-0 ${featured ? "grid md:grid-cols-2" : "flex flex-col"}`}
    >
      {articleBrandCover[article.slug_en] ? (
        <div className={`overflow-hidden ${featured ? "min-h-72" : "aspect-video"}`}>
          <img
            src={articleBrandCover[article.slug_en]}
            srcSet={localSrcSet(articleBrandCover[article.slug_en]!)}
            sizes={featured ? "(max-width: 768px) 100vw, 720px" : "(max-width: 768px) 100vw, 640px"}
            fetchPriority="low"
            alt={
              lang === "ar"
                ? `غلاف مقال: ${article.title_ar}`
                : `Article cover: ${article.title_en}`
            }
            width={1200}
            height={675}
            loading="lazy"
            decoding="async"
            className="h-full w-full bg-[radial-gradient(circle_at_50%_35%,oklch(72.3%_0.181_48.5/0.22),transparent_62%)] object-contain object-center p-1 transition-transform duration-500 group-hover:scale-[1.02] motion-reduce:transition-none motion-reduce:group-hover:scale-100 sm:p-2"
          />
        </div>
      ) : cover ? (
        <MediaImage
          media={cover}
          lang={lang}
          textSafe
          aspectRatio={featured ? null : "16 / 9"}
          className={featured ? "h-full min-h-72" : ""}
        />
      ) : (
        <div
          className={`grid place-items-center bg-[radial-gradient(circle_at_30%_30%,oklch(72.3%_0.181_48.5/0.25),transparent_65%)] p-8 ${featured ? "min-h-72" : "aspect-video"}`}
        >
          <span className="type-title text-primary">Trio Vibe</span>
        </div>
      )}
      <span className="absolute start-3 top-3 z-10 max-w-[calc(100%-1.5rem)]">
        <DetectiveRoleBadge role={role} lang={lang} />
      </span>
      <div className="flex flex-1 flex-col p-5 sm:p-7 md:p-8">
        <div className="flex flex-wrap gap-3 text-sm uppercase tracking-[0.12em] rtl:tracking-normal rtl:normal-case text-primary">
          <span className="tag-outline min-h-8 [unicode-bidi:plaintext]">{categoryLabel}</span>
          <span className="text-muted-foreground">
            <bdi>{readingTimeLabel(minutes, lang)}</bdi>
          </span>
        </div>
        <h2 className={`mt-4 ${featured ? "type-display" : "type-title"}`}>
          {localized(article, "title", lang)}
        </h2>
        <p className="type-body mb-6 mt-4 line-clamp-3 text-muted-foreground">
          {localized(article, "excerpt", lang)}
        </p>
        <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-border/70 pt-5 text-sm text-muted-foreground">
          <span className="inline-flex min-h-11 items-center gap-2 text-base font-bold text-primary">
            {lang === "ar" ? "قراءة المقال" : "Read the article"}
            <ArrowUpRight aria-hidden className="size-4 rtl:-scale-x-100" />
          </span>
          {article.published_at ? (
            <time dateTime={article.published_at}>
              <bdi>{formatDate(article.published_at, lang)}</bdi>
            </time>
          ) : null}
        </div>
      </div>
    </Link>
  );
}
