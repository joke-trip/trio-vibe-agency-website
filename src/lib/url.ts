import type { Lang } from "./content.types";

export function switchLanguagePath(pathname: string, target: Lang) {
  const parts = pathname.split("/");
  if (parts[1] === "en" || parts[1] === "ar") parts[1] = target;
  else parts.splice(1, 0, target);
  return parts.join("/") || `/${target}`;
}

export function slugFor(row: { slug_en: string; slug_ar: string }, lang: Lang) {
  return lang === "ar" ? row.slug_ar : row.slug_en;
}

export function readingTime(markdown: string) {
  const words = markdown.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
}

export function headingId(title: string) {
  return title.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-+|-+$/g, "") || "section";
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
  const entries = acceptLanguage.split(",").map((part) => {
    const [tag, ...params] = part.trim().split(";");
    const quality = params.map((param) => /^q=([0-9.]+)$/.exec(param.trim())?.[1]).find(Boolean);
    return { tag: (tag ?? "").toLowerCase(), quality: quality ? Number(quality) : 1 };
  }).filter((entry) => entry.tag && entry.quality > 0).sort((a, b) => b.quality - a.quality);
  for (const entry of entries) {
    if (entry.tag === "ar" || entry.tag.startsWith("ar-")) return "ar";
    if (entry.tag === "en" || entry.tag.startsWith("en-")) return "en";
  }
  return "ar";
}

// Arabic counted-noun grammar: 1 دقيقة، 2 دقيقتان، 3–10 دقائق، 11+ دقيقة.
// "2 دقائق" and "وجدنا 1 مقالًا" were the visible tells.
export function readingTimeLabel(minutes: number, lang: Lang) {
  if (lang === "en") return `${minutes} min read`;
  if (minutes === 1) return "دقيقة قراءة واحدة";
  if (minutes === 2) return "دقيقتا قراءة";
  if (minutes <= 10) return `${minutes} دقائق قراءة`;
  return `${minutes} دقيقة قراءة`;
}
export function articlesFoundLabel(total: number, lang: Lang) {
  if (lang === "en") return `${total} article${total === 1 ? "" : "s"} found`;
  if (total === 1) return "وجدنا مقالًا واحدًا";
  if (total === 2) return "وجدنا مقالين";
  if (total <= 10) return `وجدنا ${total} مقالات`;
  return `وجدنا ${total} مقالًا`;
}
// Arabic month names with Western digits (the site's numeral style),
// bidi-isolated by callers via <bdi> where inline with RTL text.
export function formatDate(iso: string, lang: Lang) {
  return new Intl.DateTimeFormat(lang === "ar" ? "ar-EG-u-nu-latn" : "en-GB", { day: "numeric", month: "short", year: "numeric" }).format(new Date(iso));
}
