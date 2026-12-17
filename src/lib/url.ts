import type { Lang } from "./content.types";

export function switchLanguagePath(pathname: string, target: Lang) {
  const parts = pathname.split("/");
  if (parts[1] === "en" || parts[1] === "ar") parts[1] = target;
  else parts.splice(1, 0, target);
  return parts.join("/") || `/${target}`;
}

const ARTICLE_SLUG_ALIASES: Record<string, string> = {
  // The Arabic DB row carries this shortened slug while the canonical
  // article body/route uses the full slug; linking the short form 404s.
  "online-booking-vs-platform": "online-booking-ordering-own-or-platform",
};

export function slugFor(row: { slug_en: string; slug_ar: string }, lang: Lang) {
  const slug = lang === "ar" ? row.slug_ar : row.slug_en;
  return ARTICLE_SLUG_ALIASES[slug] ?? slug;
}

export function readingTime(markdown: string) {
  const words = markdown.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
}

export function headingId(title: string) {
  return (
    title
      .toLowerCase()
      .replace(/[^\p{L}\p{N}]+/gu, "-")
      .replace(/^-+|-+$/g, "") || "section"
  );
}
export function headings(markdown: string) {
  const seen = new Map<string, number>();
  return markdown.split("\n").flatMap((line) => {
    const match = /^(##|###)\s+(.+)$/.exec(line.trim());
    if (!match?.[1] || !match[2]) return [];
    // Plain text only: a heading written as a markdown link must not show
    // its literal [text](url) syntax in the table of contents.
    const title = match[2]
      .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
      .replace(/[*_`#]/g, "")
      .trim();
    if (!title) return [];
    const base = headingId(title);
    const count = (seen.get(base) ?? 0) + 1;
    seen.set(base, count);
    return [{ level: match[1].length, title, id: count > 1 ? `${base}-${count}` : base }];
  });
}

export function preferredLanguage(acceptLanguage: string | null | undefined): Lang {
  if (!acceptLanguage) return "ar";
  const entries = acceptLanguage
    .split(",")
    .map((part) => {
      const [tag, ...params] = part.trim().split(";");
      const quality = params.map((param) => /^q=([0-9.]+)$/.exec(param.trim())?.[1]).find(Boolean);
      return { tag: (tag ?? "").toLowerCase(), quality: quality ? Number(quality) : 1 };
    })
    .filter((entry) => entry.tag && entry.quality > 0)
    .sort((a, b) => b.quality - a.quality);
  for (const entry of entries) {
    if (entry.tag === "ar" || entry.tag.startsWith("ar-")) return "ar";
    if (entry.tag === "en" || entry.tag.startsWith("en-")) return "en";
  }
  return "ar";
}

// Arabic counted-noun grammar via CLDR plural categories, so every
// range is right, not just 1/2/3-10/11+: 1 دقيقة، 2 دقيقتان،
// 3-10 (and 103-110) دقائق، 11-99 دقيقةً, 100+ دقيقة. "2 دقائق" and
// "وجدنا 100 مقالًا" were the visible tells.
const arabicPlural = new Intl.PluralRules("ar");
export function formatNumber(value: number, lang: Lang) {
  return new Intl.NumberFormat(lang === "ar" ? "ar-EG-u-nu-latn" : "en-GB").format(value);
}
export function readingTimeLabel(minutes: number, lang: Lang) {
  if (lang === "en") return `${formatNumber(minutes, lang)} min read`;
  switch (arabicPlural.select(minutes)) {
    case "one":
      return "دقيقة قراءة واحدة";
    case "two":
      return "دقيقتا قراءة";
    case "few":
      return `${formatNumber(minutes, lang)} دقائق قراءة`;
    default:
      return `${formatNumber(minutes, lang)} دقيقة قراءة`;
  }
}
export function articlesFoundLabel(total: number, lang: Lang) {
  if (lang === "en") return `${formatNumber(total, lang)} article${total === 1 ? "" : "s"} found`;
  switch (arabicPlural.select(total)) {
    case "zero":
      return "لم نجد مقالات";
    case "one":
      return "وجدنا مقالًا واحدًا";
    case "two":
      return "وجدنا مقالين";
    case "few":
      return `وجدنا ${formatNumber(total, lang)} مقالات`;
    case "many":
      return `وجدنا ${formatNumber(total, lang)} مقالًا`;
    default:
      return `وجدنا ${formatNumber(total, lang)} مقال`;
  }
}
// Arabic month names with Western digits (the site's numeral style),
// bidi-isolated by callers via <bdi> where inline with RTL text.
export function formatDate(iso: string, lang: Lang) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat(lang === "ar" ? "ar-EG-u-nu-latn" : "en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}
