import type { Lang } from "./content.types";

// Last date the code-resident page content changed (home copy, pricing
// ranges, privacy/terms, market and case pages — content with no DB
// row to take updated_at from). Sitemap lastmod for those pages is
// max(this, any DB date), never render time: a per-request date would
// churn the sitemap body/ETag and teach crawlers to ignore lastmod.
// Bump this when editing code-resident page content.
export const CODE_CONTENT_UPDATED_AT = "2026-12-16T23:30:00.000Z";

// Meta descriptions: aim for a complete 150–160 character snippet.
// The old logic padded short descriptions with whole extra sentences
// and then hard-trimmed the overshoot with a trailing "…", so most
// pages shipped a visibly truncated description. Now text is composed
// sentence by sentence (then clause by clause) up to the limit, and
// anything that must be cut is cut on a word boundary and closed with
// a full stop — never an ellipsis, never mid-word. Sentences carrying
// numbers (owner metrics, prices, counts) are kept ahead of plain
// filler so trimming never silently drops them.
export const META_DESCRIPTION_MAX = 160;
const META_DESCRIPTION_TARGET = 150;
// Standing filler, longest first, always added as a whole sentence:
// the variant that fits the remaining room wins, so a short excerpt
// still lands near 150 chars without a word-cut market line. Market
// variants are skipped when the page copy already names the markets,
// diagnostic variants when it already offers the diagnostic.
const FILLER_LINES: Record<Lang, { kind: "market" | "diagnostic"; text: string }[]> = {
  en: [
    {
      kind: "diagnostic",
      text: "Book a marketing diagnostic and we reply within one business day with the starting point and first fix.",
    },
    {
      kind: "market",
      text: "Trio Vibe is a marketing and design agency for brands in Egypt, Saudi Arabia and the UAE.",
    },
    { kind: "market", text: "For brands in Egypt, Saudi Arabia and the UAE, from Trio Vibe." },
    { kind: "market", text: "From Trio Vibe, for brands in Egypt, Saudi and the UAE." },
    { kind: "diagnostic", text: "Book a diagnostic; we reply within one business day." },
  ],
  ar: [
    {
      kind: "diagnostic",
      text: "احجز تشخيص تسويقي ونرد خلال يوم عمل واحد بنقطة البداية وأول إصلاح.",
    },
    { kind: "market", text: "Trio Vibe وكالة تسويق وتصميم لعلامات في مصر والسعودية والإمارات." },
    { kind: "market", text: "لعلامات في مصر والسعودية والإمارات، من Trio Vibe." },
    { kind: "diagnostic", text: "احجز تشخيص تسويقي ونرد خلال يوم عمل واحد." },
  ],
};
const DANGLING = /\s+(?:&|and|or|in|on|for|with|of|to|the|a|an|في|و|أو|مع|من|إلى|على|عن|أن)$/i;

function clean(value: string | null | undefined): string {
  // Descriptions may be composed from markdown body text; strip the
  // markup so no "#", "*" or link syntax reaches the snippet.
  return (value ?? "")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/[#>*_`~]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}
function sentences(value: string): string[] {
  return value
    .split(/(?<=[.!؟])\s+/)
    .map((part) => part.trim())
    .filter(Boolean);
}
function clauses(sentence: string): string[] {
  return sentence
    .split(/(?<=[,،;؛])\s+|\s+—\s+/)
    .map((part) => part.trim())
    .filter(Boolean);
}
function hasNumber(value: string): boolean {
  return /\d/.test(value);
}
function closeSentence(value: string): string {
  const trimmed = value
    .replace(/[\s,،;؛:—–-]+$/, "")
    .replace(DANGLING, "")
    .replace(/[\s,،;؛:—–-]+$/, "")
    .trim();
  if (!trimmed) return trimmed;
  return /[.!؟]$/.test(trimmed) ? trimmed : `${trimmed}.`;
}

/** Cut an over-long description to <= max chars without an ellipsis:
 * prefer a sentence end near the limit, then a clause end, then a
 * word boundary. The result always reads as a finished sentence. */
export function trimMetaDescription(value: string, max = META_DESCRIPTION_MAX): string {
  const text = clean(value);
  if (text.length <= max) return text;
  const window = text.slice(0, max);
  const sentenceEnd = Math.max(
    window.lastIndexOf(". "),
    window.lastIndexOf("! "),
    window.lastIndexOf("؟ "),
  );
  if (sentenceEnd >= 135) return text.slice(0, sentenceEnd + 1).trim();
  const clauseEnd = Math.max(
    window.lastIndexOf(", "),
    window.lastIndexOf("، "),
    window.lastIndexOf("; "),
    window.lastIndexOf("؛ "),
  );
  if (clauseEnd >= 145) return closeSentence(text.slice(0, clauseEnd));
  const wordEnd = window.lastIndexOf(" ");
  return closeSentence(wordEnd > 40 ? window.slice(0, wordEnd) : window);
}

export function fitMetaDescription(
  primary: string | null | undefined,
  lang: Lang,
  extra?: string | null,
): string {
  const parts: string[] = [];
  const length = () => parts.join(" ").length;
  const alreadyIn = (candidate: string) => {
    const probe = candidate.replace(/[.!؟,،;؛]+$/, "").slice(0, 48);
    return probe.length > 12 && parts.join(" ").includes(probe);
  };
  const add = (candidate: string, ceiling = META_DESCRIPTION_MAX): boolean => {
    const next = clean(candidate);
    if (!next || alreadyIn(next)) return false;
    if (length() + (parts.length ? 1 : 0) + next.length > ceiling) return false;
    parts.push(next);
    return true;
  };
  // Fill the remaining room with whole clauses of a sentence that does
  // not fit whole, so the snippet lands in the 150–160 band instead
  // of stopping short or overshooting into a hard trim.
  const addPartial = (sentence: string, ceiling = META_DESCRIPTION_MAX) => {
    for (const clause of clauses(sentence)) {
      if (alreadyIn(clause)) continue;
      if (length() >= Math.min(META_DESCRIPTION_TARGET, ceiling)) return;
      if (!add(clause, ceiling)) {
        const room = ceiling - length() - (parts.length ? 1 : 0);
        if (room >= 24) {
          const cut = trimMetaDescription(clause, room);
          if (cut.length >= 24) parts.push(cut);
        }
        return;
      }
    }
  };
  const addText = (value: string | null | undefined, allowPartial = true) => {
    const list = sentences(clean(value));
    if (!list.length) return;
    // Topic sentence first; after that, number-bearing sentences jump
    // the queue so a long source cannot push owner figures out.
    const numeric = list.slice(1).filter(hasNumber);
    const ordered = [
      list[0]!,
      ...numeric,
      ...list.slice(1).filter((sentence) => !hasNumber(sentence)),
    ];
    // Reserve room for the number-bearing sentences: a long opening
    // sentence must not fill the whole snippet before they are seen.
    const reserve = numeric.length ? numeric.join(" ").length + 1 : 0;
    ordered.forEach((sentence, index) => {
      // Primary and extra are often the same stored text (seo
      // description == excerpt): never repeat a sentence to pad.
      if (alreadyIn(sentence)) return;
      if (length() >= META_DESCRIPTION_TARGET && index > 0 && !hasNumber(sentence)) return;
      const ceiling =
        index === 0 && reserve > 0 && reserve < META_DESCRIPTION_MAX - 40
          ? META_DESCRIPTION_MAX - reserve
          : META_DESCRIPTION_MAX;
      if (!add(sentence, ceiling) && allowPartial) addPartial(sentence, ceiling);
    });
  };

  addText(primary);
  if (length() < META_DESCRIPTION_TARGET) addText(extra);
  while (length() < META_DESCRIPTION_TARGET) {
    const current = parts.join(" ");
    const filler = FILLER_LINES[lang].find(
      (line) =>
        !(line.kind === "market" && /Egypt|مصر/.test(current)) &&
        !(line.kind === "diagnostic" && /diagnostic|تشخيص/i.test(current)) &&
        !alreadyIn(line.text) &&
        length() + (parts.length ? 1 : 0) + line.text.length <= META_DESCRIPTION_MAX,
    );
    if (!filler || !add(filler.text)) break;
  }
  const description = parts.join(" ");
  return description.length > META_DESCRIPTION_MAX
    ? trimMetaDescription(description)
    : closeSentence(description);
}

/** Pagination search param that never 500s: page=0, page=abc, page=-3
 *  and page=1.5 all fall back to page 1 instead of failing zod
 *  validation for the whole route. */
export function parsePageParam(value: unknown): number {
  const page = typeof value === "number" ? value : Number(value);
  return Number.isInteger(page) && page >= 1 && page <= 1000 ? page : 1;
}

/**
 * Search title for an article. The stored fallback seo_title repeats the
 * keyword, the market list and the full title ("… | <full title> — Trio
 * Vibe", ~190 chars EN), which search results truncate mid-word. Prefer a
 * stored title only when it is already short; otherwise build one from
 * the article title: first clause when the title is long, word-boundary
 * trim as a last resort, brand suffix exactly once, no ellipsis.
 */
export function articleSeoTitle({
  seoTitle,
  title,
}: {
  seoTitle?: string | null;
  title: string;
}): string {
  const suffix = " — Trio Vibe";
  const stored = (seoTitle ?? "").trim();
  if (
    stored &&
    stored.length + (stored.includes("Trio Vibe") ? 0 : suffix.length) <= 60 &&
    !stored.includes(" | ")
  ) {
    return stored.includes("Trio Vibe") ? stored : `${stored}${suffix}`;
  }
  const clean = title.trim().replace(/\s+/g, " ");
  if (clean.length + suffix.length <= 60) return `${clean}${suffix}`;
  const clause = clean.split(/(?<=[؟?])\s+|:\s+|\s+—\s+/)[0]?.trim() ?? "";
  if (clause.length >= 12 && clause.includes(" ") && clause.length + suffix.length <= 60)
    return `${clause}${suffix}`;
  const budget = 60 - suffix.length;
  const trimmed = clean
    .slice(0, budget)
    .replace(/\s+\S*$/, "")
    .replace(/[\s:،,؛;-]+$/, "");
  return `${trimmed}${suffix}`;
}
