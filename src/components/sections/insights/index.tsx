import type { Lang } from "@/lib/content.types";
import { localized } from "@/lib/content.types";
import type { Tables } from "@/integrations/supabase/types";
import { formatDate, readingTime, readingTimeLabel, slugFor } from "@/lib/url";
import { SectionShell } from "@/components/ui/section-shell";
import { fallbackArticles } from "@/lib/fallback-content";
import { ogArticleReadingMinutes } from "@/lib/og-articles";
import { Reveal } from "@/components/ui/reveal";

// Home Insights stays hidden until real articles are published.
export function InsightsPreview({ section, articles, categories, lang }: { section: Tables<"sections">; articles: Tables<"articles">[]; categories: Tables<"article_categories">[]; lang: Lang }) {
  if (!articles.length) return null;
  // Deepest first, same rule as the insights index: the long-form
  // articles must not sit behind the short dated pieces. List rows may
  // have stripped bodies, so fall back to the canonical local body /
  // precomputed reading minutes for known articles.
  const depth = (article: Tables<"articles">) => ogArticleReadingMinutes[article.slug_en]?.[lang]
    ?? readingTime(localized(fallbackArticles.find((item) => item.slug_en === article.slug_en) ?? article, "body", lang));
  const ordered = [...articles].sort((a, b) => depth(b) - depth(a));
  return <SectionShell id="insights" eyebrow={localized(section, "eyebrow", lang)} title={localized(section, "headline", lang)} sub={localized(section, "sub", lang)}><div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3">{ordered.slice(0, 2).map((article, index) => <Reveal key={article.id} delay={index * 0.08}><a href={`/${lang}/insights/${slugFor(article, lang)}`} className="group block h-full rounded-2xl border border-border bg-card p-4 sm:p-7 transition-colors hover:border-primary"><p className="mt-1 text-xs text-muted-foreground">{article.published_at ? formatDate(article.published_at, lang) : ""} · {readingTimeLabel(readingTime(localized(article, "body", lang)), lang)}</p><p className="eyebrow">{localized(categories.find((item) => item.id === article.category_id) ?? {}, "title", lang) || (lang === "ar" ? "المقالات" : "Articles")} · {lang === "ar" ? "بقلم Trio Vibe" : "By Trio Vibe"}</p><h3 className="mt-3 font-display text-lg leading-tight sm:mt-5 sm:text-3xl">{localized(article, "title", lang)}</h3><p className="mt-3 line-clamp-2 sm:line-clamp-3 text-sm leading-6 sm:text-base sm:leading-8 text-muted-foreground">{localized(article, "excerpt", lang)}</p><span className="mt-5 block text-primary sm:mt-6 transition-transform group-hover:translate-x-1 rtl:group-hover:-translate-x-1">↗</span></a></Reveal>)}</div></SectionShell>;
}
