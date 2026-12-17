import type { Lang } from "./content.types";

/**
 * Article body repair + reading time + SEO title.
 *
 * The 48 transferred long-form articles (src/lib/og-article-bodies.server.ts)
 * arrived as HTML flattened into markdown-like text:
 *  - section headings lost their markup and are glued to the following
 *    paragraph ("Why isn't there a ready figure?If you ask…"),
 *  - the in-body "Part 1 of 3" mini table of contents lists the real
 *    section titles, which is what lets us restore those headings
 *    without inventing any,
 *  - tables collapsed into one paragraph of glued cells whose rows start
 *    with a bold label ("**Fixed-price project**Defined scope…"),
 *  - numbered lists flattened to "*1***Ad budget:** …" (the triple
 *    asterisk is what rendered as literal "**" on the live page),
 *  - source navigation chrome ("Continue with<Title>*↓*20<Title>…").
 *
 * normalizeArticleBody repairs those shapes deterministically and returns
 * plain markdown. It never emits raw HTML, so the route can keep rendering
 * through react-markdown (which does not render raw HTML by default) —
 * no dangerouslySetInnerHTML anywhere.
 */

const escapeRegExp = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Camel-case brand names that must not be split by the glued-word repair.
const CAMEL_KEEP = new Set([
  "WhatsApp",
  "YouTube",
  "LinkedIn",
  "PowerPoint",
  "WordPress",
  "JavaScript",
  "TypeScript",
  "TikTok",
  "ChatGPT",
  "OpenAI",
  "MacBook",
  "PlayStation",
  "AirPods",
  "FaceTime",
  "PageSpeed",
]);

function extractSectionTitles(text: string): { text: string; titles: string[] } {
  const titles: string[] = [];
  const lines = text.split("\n");
  const out: string[] = [];
  const isList = (line: string) => /^\s*-\s+/.test(line);
  const listText = (line: string) => line.replace(/^\s*-\s+/, "").trim();

  for (let i = 0; i < lines.length; i++) {
    const line = (lines[i] ?? "").trim();
    const isPartLine = /^(Part \d+ of \d+|المحطة \d+ من \d+)$/.test(line);
    const isMapLine = /^(خريطة المقال|Article map|Article guide)$/.test(line);
    // Glued duplicate part title left by the transition chrome:
    // "The five-step checkThe five-step check" followed by its list.
    let gluedPart: string | null = null;
    if (line.length >= 6 && line.length % 2 === 0) {
      const half = line.slice(0, line.length / 2);
      if (half + half === line) gluedPart = half;
    }
    // Bare part title repeated as the first item of its own list.
    let barePart = false;
    if (
      !isPartLine &&
      !isMapLine &&
      line &&
      line.length <= 70 &&
      !line.startsWith("#") &&
      !line.startsWith("-") &&
      !line.startsWith("*") &&
      !/[.!؟?]$/.test(line)
    ) {
      let j = i + 1;
      while (j < lines.length && !(lines[j] ?? "").trim()) j++;
      if (j < lines.length && isList(lines[j] ?? "") && listText(lines[j] ?? "") === line)
        barePart = true;
    }

    if (isPartLine || isMapLine || gluedPart || barePart) {
      const items: string[] = [];
      let partTitle: string | null = gluedPart ?? (barePart ? line : null);
      let j = i + 1;
      // Optional part-title line (not a list item) after a Part/map line.
      let k = j;
      while (k < lines.length && !(lines[k] ?? "").trim()) k++;
      if (
        (isPartLine || isMapLine) &&
        k < lines.length &&
        !isList(lines[k] ?? "") &&
        (lines[k] ?? "").trim().length <= 80 &&
        !(lines[k] ?? "").trim().startsWith("#")
      ) {
        partTitle = (lines[k] ?? "").trim();
        j = k + 1;
      }
      while (j < lines.length) {
        const current = lines[j] ?? "";
        if (!current.trim()) {
          j++;
          continue;
        }
        if (isList(current)) {
          items.push(listText(current));
          j++;
          continue;
        }
        break;
      }
      if (items.length >= 1) {
        if (partTitle) titles.push(partTitle);
        for (const item of items) {
          if (isMapLine) {
            // Map items look like "- 1**Part title***First section*".
            for (const match of item.matchAll(/\*\*([^*]+)\*\*/g))
              titles.push((match[1] ?? "").trim());
            for (const match of item.matchAll(/(?<!\*)\*([^*]+)\*(?!\*)/g))
              titles.push((match[1] ?? "").trim());
          } else {
            titles.push(item.replace(/[*_`]/g, "").trim());
          }
        }
        i = j - 1;
        out.push("");
        continue;
      }
    }
    out.push(lines[i] ?? "");
  }
  return { text: out.join("\n"), titles };
}

export function normalizeArticleBody(raw: string, lang: Lang): string {
  // The transferred bodies end with a templated "Keep investigating"
  // tail whose links were assigned mechanically. The article route now
  // renders a topical Keep-exploring aside (article-links.ts), so the
  // stale in-body tail is dropped instead of duplicating it.
  raw = raw.replace(/\n#{1,3}\s*(Keep investigating|كمّل التحقيق|كمل التحقيق)[\s\S]*$/i, "");
  let text = raw
    .replace(/\r\n?/g, "\n")
    .replace(/\\n/g, "\n")
    // Escaped or spaced markdown links from the CMS rendered literally as
    // [خدماتنا](/ar/services); unescape so they become real links.
    .replace(/\\([[\]()#*_`])/g, "$1")
    .replace(/\[([^\]]+)\]\s+\(([^)\s]+)\)/g, "[$1]($2)")
    // Headings glued to the previous sentence (legacy collapsed bodies).
    .replace(/([^\n#])\s*(#{2,3})\s+/g, "$1\n\n$2 ")
    .replace(/^\s*(#{2,3})\s*/gm, "$1 ");

  // Source part-transition chrome, e.g.
  // "Continue withThe check*↓* ********Part 2 of 3**Article guidePart 2 of 3"
  // and its Arabic twin. The real Part block follows it and is handled below.
  text = text
    .replace(
      /\s*Continue with(.+?)\*↓\*\s*\*{4,}Part \d+ of \d+\*\*Article guidePart \d+ of \d+/g,
      "\n\n",
    )
    .replace(/\s*نكمّل الرحلة(.+?)\*↓\*\*{4,}\d+ من \d+ · \1\*\*الخريطةالمحطة \d+ من \d+/g, "\n\n");

  const extracted = extractSectionTitles(text);
  text = extracted.text;
  const titles = [...new Set(extracted.titles.filter((title) => title.length >= 3))].sort(
    (a, b) => b.length - a.length,
  );

  // Section markers left by the source navigation:
  // "[Continue with]Objections we hear*↓*20Objections we hear**«…»**"
  for (const title of titles) {
    const pattern = new RegExp(
      `(?:Continue with|نكمّل مع|نكمّل الرحلة)?\\s*${escapeRegExp(title)}\\*↓\\*\\*?\\d+\\s*${escapeRegExp(title)}`,
      "g",
    );
    text = text.replace(pattern, `\n\n## ${title}\n\n`);
  }
  // Same marker with a title the mini-TOC did not list: the title is
  // repeated on both sides of the marker, so capture it from the text.
  text = text.replace(/([^\n]{8,80})\*↓\*\*?\d+\1/g, "\n\n## $1\n\n");
  text = text.replace(/\*↓\*\*?\d*/g, "\n\n");
  // "…للتوضيح ****أساسيات.**" — a closing and an opening delimiter glued
  // into four asterisks.
  text = text.replace(/(\S)\s*\*\*\*\*(?=[\p{L}])/gu, "$1** **");

  // Promote section titles glued to the start of their paragraph.
  text = text
    .split(/\n\n+/)
    .map((para) => {
      const trimmed = para.trimStart();
      if (trimmed.startsWith("#") || trimmed.startsWith("- ") || trimmed.startsWith(">"))
        return para;
      for (const title of titles) {
        if (!trimmed.startsWith(title)) continue;
        const rest = trimmed.slice(title.length);
        if (!rest.trim()) return `## ${title}`;
        if (/^[\p{L}\p{N}*«"“(]/u.test(rest)) return `## ${title}\n\n${rest.trimStart()}`;
        if (/^\s+/.test(rest) && rest.trim().length > 40)
          return `## ${title}\n\n${rest.trimStart()}`;
      }
      return para;
    })
    .join("\n\n");

  // Flattened numbered sequences inside one paragraph become a real list:
  // "Common mistakes *1***Comparing…** *2***Asking…** You'll…"
  text = text
    .split(/\n\n+/)
    .map((para) => {
      const trimmed = para.trim();
      if (trimmed.startsWith("- ") || trimmed.startsWith("#")) return para;
      const markers = [...trimmed.matchAll(/\*\d+\*\*\*/g)];
      if (markers.length < 2) return para;
      const first = markers[0]?.index ?? 0;
      const intro = trimmed.slice(0, first).trim();
      const items = trimmed
        .slice(first)
        .split(/(?=\*\d+\*\*\*)/)
        .map((item) => item.trim())
        .filter(Boolean);
      return [intro, items.map((item) => `- ${item}`).join("\n")].filter(Boolean).join("\n\n");
    })
    .join("\n\n");

  // "*1***Ad budget:**" -> "**1. Ad budget:**"; "- *1*text" -> "- **1.** text".
  text = text.replace(/\*(\d+)\*\*\*/g, "**$1. ").replace(/^- \*(\d+)\*(?!\*)\s*/gm, "- **$1.** ");

  // A numbered item must not render with a bullet AND its number
  // ("• 1. …", 2,040 lines across the transferred bodies). Convert the
  // flattened "- **1.** text" / "- **1. Label:** text" shapes to a real
  // ordered list, keeping the source numbering and the bold label.
  text = text.replace(
    /^- \*\*(\d+)[.)]\s*(.*?)\*\*\s*(.*)$/gm,
    (_match, num: string, label: string, rest: string) =>
      label.trim() ? `${num}. **${label.trim()}** ${rest}`.trimEnd() : `${num}. ${rest}`,
  );

  // Decision-table header chrome flattened into an intro line
  // ("WhatRecognise itEvidenceFirststepHow we will know Trio Vibe").
  text = text
    .split(/\n\n+/)
    .filter((para) => {
      const trimmed = para.trim();
      return !(
        /Firststep|أولخطوة/.test(trimmed) &&
        /Trio Vibe$/.test(trimmed) &&
        trimmed.length < 220
      );
    })
    .join("\n\n");

  // Flattened tables: one paragraph whose rows start with a bold label
  // glued to its cells. The cell boundaries inside a row were lost in the
  // source, so each row becomes label + details rather than invented
  // columns. Dialogue ("**Customer:** …") is excluded by the colon rule.
  text = text
    .split(/\n\n+/)
    .map((para) => {
      const trimmed = para.trim();
      if (trimmed.includes("\n") || !trimmed.startsWith("**")) return para;
      const labelPattern = /(?:^|\s)\*\*([^\s*][^*\n]{0,46}?)\s*\*\*(?=[\p{L}«"“(])/gu;
      const matches = [...trimmed.matchAll(labelPattern)].filter(
        (match) => !/[.:;!?؟]$/.test((match[1] ?? "").trim()) && !(match[1] ?? "").includes(". "),
      );
      if (matches.length < 3 || (matches[0]?.index ?? 1) > 0) return para;
      const rows = matches.map((match, index) => {
        const start = (match.index ?? 0) + match[0].length;
        const end =
          index + 1 < matches.length
            ? (matches[index + 1]?.index ?? trimmed.length)
            : trimmed.length;
        return [(match[1] ?? "").trim(), trimmed.slice(start, end).trim()] as const;
      });
      if (rows.some((row) => !row[1])) return para;
      const head = lang === "ar" ? "| العنصر | التفاصيل |" : "| Item | Details |";
      const escapeCell = (cell: string) => cell.replace(/\|/g, "\\|");
      return [
        head,
        "| --- | --- |",
        ...rows.map(([label, details]) => `| **${escapeCell(label)}** | ${escapeCell(details)} |`),
      ].join("\n");
    })
    .join("\n\n");

  // Drop "**" delimiters that cannot pair up (flattened example intros
  // like "**Here is the same enquiry…" lost their closing delimiter, and
  // a stray opener would otherwise render literally or swallow the rest
  // of the paragraph). Approximate CommonMark flanking: a delimiter can
  // open when followed by a non-space, and close when preceded by one.
  // Unmatched delimiters are removed; the words themselves stay.
  // Emphasis cannot cross a paragraph boundary, so pair per paragraph.
  text = text
    .split(/\n\n+/)
    .map((para) =>
      para
        .split(/(`[^`]*`)/g)
        .map((segment, index) => {
          if (index % 2 === 1) return segment; // code span: leave untouched
          const tokens = [...segment.matchAll(/\*\*/g)];
          if (!tokens.length) return segment;
          const keep = new Set<number>();
          const openStack: number[] = [];
          tokens.forEach((token, tokenIndex) => {
            const at = token.index ?? 0;
            const before = at > 0 ? (segment[at - 1] ?? "") : "";
            const after = segment[at + 2] ?? "";
            const canOpen = after !== "" && !/\s/.test(after);
            const canClose = before !== "" && !/\s/.test(before);
            if (canClose && openStack.length) {
              keep.add(openStack.pop() ?? -1);
              keep.add(tokenIndex);
            } else if (canOpen) {
              openStack.push(tokenIndex);
            }
          });
          let result = "";
          let cursor = 0;
          tokens.forEach((token, tokenIndex) => {
            const at = token.index ?? 0;
            result += segment.slice(cursor, at);
            if (keep.has(tokenIndex)) result += "**";
            cursor = at + 2;
          });
          return result + segment.slice(cursor);
        })
        .join(""),
    )
    .join("\n\n");

  // Same for single "*": flattened table captions lost their closing
  // italic delimiter ("…مكتوبة.*الجدول ده…"). List markers and paired
  // italics (book titles) stay.
  text = text
    .split(/\n\n+/)
    .map((para) => {
      const tokens = [...para.matchAll(/(?<!\*)\*(?!\*)/g)];
      if (!tokens.length) return para;
      const keep = new Set<number>();
      const openStack: number[] = [];
      tokens.forEach((token, tokenIndex) => {
        const at = token.index ?? 0;
        const before = at > 0 ? (para[at - 1] ?? "") : "";
        const after = para[at + 1] ?? "";
        const lineStart = para.slice(para.lastIndexOf("\n", at - 1) + 1, at);
        if (/^\s*$/.test(lineStart) && after === " ") {
          keep.add(tokenIndex);
          return;
        }
        const canOpen = after !== "" && !/\s/.test(after);
        const canClose = before !== "" && !/\s/.test(before);
        if (canClose && openStack.length) {
          keep.add(openStack.pop() ?? -1);
          keep.add(tokenIndex);
        } else if (canOpen) {
          openStack.push(tokenIndex);
        }
      });
      let result = "";
      let cursor = 0;
      tokens.forEach((token, tokenIndex) => {
        const at = token.index ?? 0;
        result += para.slice(cursor, at);
        if (keep.has(tokenIndex)) result += "*";
        cursor = at + 1;
      });
      return result + para.slice(cursor);
    })
    .join("\n\n");

  // Un-glue words outside link destinations and URLs.
  const protectedParts: string[] = [];
  text = text.replace(/\]\([^)]*\)|https?:\/\/\S+/g, (match) => {
    protectedParts.push(match);
    return `\u0000${protectedParts.length - 1}\u0000`;
  });
  text = text
    // "**Label**Glued" -> "**Label** Glued" (content may not start/end with
    // a space, so a closing "**" is never mistaken for an opener).
    .replace(/(\*\*[^\s*][^*\n]*[^\s*]\*\*|\*\*[^\s*]\*\*)(?=[\p{L}])/gu, "$1 ")
    // "word**Bold**" -> "word **Bold**"
    .replace(/([\p{L}])(?=\*\*[\p{L}«"“])/gu, "$1 ")
    // "question?Next" / "سؤال؟التالي"
    .replace(/([؟?])(?=[\p{L}])/gu, "$1 ")
    // "durationWork" -> "duration Work" (brand names above stay intact).
    .replace(/\b([A-Za-z]*[a-z]{2,})([A-Z][a-z]{2,})\b/g, (match, head: string, tail: string) =>
      CAMEL_KEEP.has(match) ? match : `${head} ${tail}`,
    )
    .replace(/\*\*\*/g, "** ");
  text = text.replace(
    /\u0000(\d+)\u0000/g,
    (_, index: string) => protectedParts[Number(index)] ?? "",
  );

  if (lang === "en") {
    // English copy uses English quotation marks, not the Arabic «…»
    // the transferred bodies carried over (16 articles), and a count
    // glued to its noun ("11pages") gets its space back.
    text = text
      .replace(/«\s*/g, "\u201c")
      .replace(/\s*»/g, "\u201d")
      .replace(
        /(\d)(pages?|steps?|days?|weeks?|months?|years?|questions?|items?|articles?|services?|clients?|projects?|images?|videos?|posts?|campaigns?|brands?|markets?|sectors?|plans?|options?|reasons?|mistakes?|signs?|ways?|tips?|rules?|points?|hours?|minutes?|seconds?)\b/g,
        "$1 $2",
      );
  }

  return text.replace(/\n{3,}/g, "\n\n").trim();
}

/**
 * Reading-time formula, declared once and used for the article page, the
 * article cards and the list query so the three can never disagree:
 *   minutes = ceil(words in the normalized body / words-per-minute)
 * Arabic words carry more morphology per word, so the Arabic rate is the
 * lower of the two. The two language versions of an article genuinely
 * differ in length, so their minutes differ too — that is the body, not
 * a placeholder.
 */
export const READING_WORDS_PER_MINUTE: Record<Lang, number> = { en: 200, ar: 180 };

export function countArticleWords(markdown: string): number {
  const plain = markdown
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/<[^>]+>/g, " ")
    .replace(/[#>*_`|~-]+/g, " ");
  return plain.split(/\s+/).filter((word) => /[\p{L}\p{N}]/u.test(word)).length;
}

export function readingMinutes(markdown: string, lang: Lang): number {
  return Math.max(1, Math.ceil(countArticleWords(markdown) / READING_WORDS_PER_MINUTE[lang]));
}

// articleSeoTitle lives in seo-text.ts (route head imports it from the
// entry bundle; this module is component-only) and is re-exported here
// for existing callers.
export { articleSeoTitle } from "./seo-text";
