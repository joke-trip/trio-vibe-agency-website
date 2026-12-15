import type { Lang } from "./content.types";

// Meta descriptions under ~110 chars waste the snippet; over ~155 they
// truncate mid-word. fitMetaDescription pads a short stored description
// with the page's own extra text first (intro/excerpt/summary already on
// the page — nothing invented), then with the site's standing market
// line, and trims long ones on a word boundary.
const MARKET_LINE: Record<Lang, string> = {
  en: "Trio Vibe is a marketing and design agency for brands in Egypt, Saudi Arabia and the UAE.",
  ar: "Trio Vibe وكالة تسويق وتصميم لعلامات في مصر والسعودية والإمارات.",
};
const DIAGNOSTIC_LINE: Record<Lang, string> = {
  en: "Book a marketing diagnostic and we reply within one business day with the starting point and first fix.",
  ar: "احجز تشخيص تسويقي ونرد خلال يوم عمل واحد بنقطة البداية وأول إصلاح.",
};

function clean(value: string | null | undefined): string {
  return (value ?? "").replace(/\s+/g, " ").trim();
}
function trimTo(value: string, max = 155): string {
  if (value.length <= max) return value;
  return value.slice(0, max - 1).replace(/\s+\S*$/, "").replace(/[\s:،,؛;-]+$/, "") + "…";
}

export function fitMetaDescription(primary: string | null | undefined, lang: Lang, extra?: string | null): string {
  let description = clean(primary);
  const extraText = clean(extra);
  if (description.length < 110 && extraText && !description.includes(extraText)) {
    description = description ? `${description} ${extraText}` : extraText;
  }
  if (description.length < 110 && !description.includes(MARKET_LINE[lang].slice(0, 24))) {
    description = description ? `${description} ${MARKET_LINE[lang]}` : MARKET_LINE[lang];
  }
  if (description.length < 110) description = `${description} ${DIAGNOSTIC_LINE[lang]}`;
  return trimTo(description);
}

/** Pagination search param that never 500s: page=0, page=abc, page=-3
 *  and page=1.5 all fall back to page 1 instead of failing zod
 *  validation for the whole route. */
export function parsePageParam(value: unknown): number {
  const page = typeof value === "number" ? value : Number(value);
  return Number.isInteger(page) && page >= 1 && page <= 1000 ? page : 1;
}
