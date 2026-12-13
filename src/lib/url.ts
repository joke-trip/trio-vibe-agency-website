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

export function headings(markdown: string) {
  return markdown.split("\n").flatMap((line) => {
    const match = /^(##|###)\s+(.+)$/.exec(line.trim());
    if (!match?.[1] || !match[2]) return [];
    const title = match[2].replace(/[*_`]/g, "");
    const id = title.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "");
    return [{ level: match[1].length, title, id }];
  });
}
