// Topical internal linking for articles, derived only from data the
// catalogue already carries (category, detective role, slug, title,
// excerpt, keyword, cover sector) and the existing service/sector
// catalogue (slug, title, intro, discipline, role). Nothing here
// invents a topic, a market or a sector for an article: a sector or
// market is only chosen when the article's own text names it, and the
// related-article graph is scored on shared subject matter, then
// balanced so articles stop being orphans (the old rule linked every
// article to the first two in its category, leaving 25 of 59 with no
// inbound related link, rotated markets by index, and sent every
// transferred article to one of a handful of role-mapped services).

export type LinkableArticle = {
  slug: string;
  cat: string;
  role?: string | undefined;
  title_en: string;
  excerpt_en: string;
  keyword_en: string;
  cover?: string;
};

export type LinkableService = {
  slug: string;
  discipline: string;
  title_en: string;
  intro_en: string;
  role?: string | undefined;
};

export type LinkableSector = { slug: string; name_en: string; intro_en: string };

const STOPWORDS = new Set([
  "the",
  "and",
  "for",
  "with",
  "your",
  "you",
  "are",
  "how",
  "what",
  "when",
  "why",
  "that",
  "this",
  "from",
  "into",
  "not",
  "but",
  "can",
  "will",
  "one",
  "two",
  "before",
  "after",
  "without",
  "about",
  "more",
  "most",
  "than",
  "then",
  "them",
  "they",
  "their",
  "our",
  "out",
  "who",
  "does",
  "did",
  "get",
  "got",
  "make",
  "makes",
  "made",
  "way",
  "ways",
  "use",
  "using",
  "used",
  "new",
  "first",
  "really",
  "actually",
  "just",
  "like",
  "over",
  "under",
  "per",
  "via",
]);

function stem(word: string): string {
  if (word === "pricing") return "price";
  if (word.length > 4 && word.endsWith("ies")) return `${word.slice(0, -3)}y`;
  if (word.length > 5 && word.endsWith("ing")) return word.slice(0, -3);
  if (word.length > 4 && word.endsWith("ed")) return word.slice(0, -2);
  if (word.length > 3 && word.endsWith("es")) return word.slice(0, -2);
  if (word.length > 3 && word.endsWith("s")) return word.slice(0, -1);
  return word;
}

// Vocabulary equivalences already present in the catalogue's own
// titles/intros (a store article is an e-commerce subject, etc.).
const SYNONYMS: Record<string, string[]> = {
  store: ["ecommerce"],
  shop: ["ecommerce"],
  booking: ["ecommerce"],
  ordering: ["ecommerce"],
  order: ["ecommerce"],
};

export function linkTokens(text: string): Set<string> {
  const tokens = new Set<string>();
  for (const raw of text.toLowerCase().split(/[^a-z0-9]+/)) {
    if (raw.length < 3 || STOPWORDS.has(raw)) continue;
    const token = stem(raw);
    tokens.add(token);
    for (const synonym of SYNONYMS[token] ?? []) tokens.add(synonym);
  }
  return tokens;
}

function idfTable(docs: Set<string>[]): Map<string, number> {
  const df = new Map<string, number>();
  for (const doc of docs) for (const token of doc) df.set(token, (df.get(token) ?? 0) + 1);
  const idf = new Map<string, number>();
  for (const [token, count] of df) idf.set(token, Math.log(1 + docs.length / count));
  return idf;
}

function articleTokens(article: LinkableArticle): Set<string> {
  return linkTokens(
    `${article.slug} ${article.title_en} ${article.keyword_en} ${article.excerpt_en}`,
  );
}

/** Shared-subject score between two articles: same category and role,
 *  plus IDF-weighted shared slug/title/keyword/excerpt vocabulary, so a
 *  rare shared term (crm, packaging, menu) outweighs a common one
 *  (marketing, customer). */
export function articleTopicalScore(
  a: LinkableArticle,
  b: LinkableArticle,
  idf: Map<string, number>,
  tokensOf: (article: LinkableArticle) => Set<string>,
): number {
  let score = 0;
  if (a.cat === b.cat) score += 6;
  if (a.role && a.role === b.role) score += 2;
  if (a.cover && a.cover === b.cover && a.cover !== "agency-b2b") score += 2;
  const slugA = linkTokens(a.slug);
  const slugB = linkTokens(b.slug);
  let tokenScore = 0;
  for (const token of tokensOf(a)) {
    if (!tokensOf(b).has(token)) continue;
    const weight = idf.get(token) ?? 0;
    tokenScore += slugA.has(token) && slugB.has(token) ? weight * 2 : weight;
  }
  return score + Math.min(tokenScore, 14);
}

/**
 * Related articles for the whole catalogue: each article links to
 * `perArticle` others chosen by topical score, with an inbound-count
 * penalty during greedy assignment and an orphan-repair pass, so the
 * graph spreads across the catalogue instead of concentrating on the
 * first articles in each category. Deterministic: ties break by slug.
 */
export function buildRelatedArticles(
  articles: LinkableArticle[],
  perArticle = 2,
): Map<string, string[]> {
  const tokens = new Map(articles.map((a) => [a.slug, articleTokens(a)]));
  const idf = idfTable([...tokens.values()]);
  const tokensOf = (a: LinkableArticle) => tokens.get(a.slug)!;
  const score = new Map<string, number>();
  for (const a of articles)
    for (const b of articles)
      if (a.slug !== b.slug)
        score.set(`${a.slug}\0${b.slug}`, articleTopicalScore(a, b, idf, tokensOf));
  const edgeScore = (from: string, to: string) => score.get(`${from}\0${to}`) ?? 0;

  const related = new Map<string, string[]>(articles.map((a) => [a.slug, []]));
  const inbound = new Map<string, number>(articles.map((a) => [a.slug, 0]));
  const totalSlots = articles.length * perArticle;
  for (let assigned = 0; assigned < totalSlots; assigned += 1) {
    let best: { from: string; to: string; value: number } | null = null;
    for (const a of articles) {
      const chosen = related.get(a.slug)!;
      if (chosen.length >= perArticle) continue;
      for (const b of articles) {
        if (b.slug === a.slug || chosen.includes(b.slug)) continue;
        // Inbound penalty: an article nobody links to yet is worth
        // more than a third link to an already-linked one, unless the
        // topical gap is large.
        const value = edgeScore(a.slug, b.slug) - (inbound.get(b.slug) ?? 0) * 5;
        if (
          !best ||
          value > best.value ||
          (value === best.value && `${a.slug}\0${b.slug}` < `${best.from}\0${best.to}`)
        )
          best = { from: a.slug, to: b.slug, value };
      }
    }
    if (!best) break;
    related.get(best.from)!.push(best.to);
    inbound.set(best.to, (inbound.get(best.to) ?? 0) + 1);
  }

  // Orphan repair: swap the weakest existing edge (whose target keeps
  // at least one other inbound link) for the best-scoring edge into
  // each still-unlinked article.
  for (const orphan of articles) {
    if ((inbound.get(orphan.slug) ?? 0) > 0) continue;
    let best: { from: string; replaced: string; gain: number } | null = null;
    for (const a of articles) {
      if (a.slug === orphan.slug || related.get(a.slug)!.includes(orphan.slug)) continue;
      for (const replaced of related.get(a.slug)!) {
        if ((inbound.get(replaced) ?? 0) < 2) continue;
        const gain = edgeScore(a.slug, orphan.slug) - edgeScore(a.slug, replaced);
        if (!best || gain > best.gain) best = { from: a.slug, replaced, gain };
      }
    }
    if (!best) continue;
    const list = related.get(best.from)!;
    list[list.indexOf(best.replaced)] = orphan.slug;
    inbound.set(best.replaced, (inbound.get(best.replaced) ?? 0) - 1);
    inbound.set(orphan.slug, 1);
  }
  return related;
}

const CATEGORY_DISCIPLINE: Record<string, string[]> = {
  "brand-identity": ["Brand"],
  "performance-media-buying": ["Performance", "Content"],
  seo: ["Content", "Web"],
  "ai-marketing": ["Content"],
  "e-marketing-tips": ["Strategy"],
};

// Discipline landing pages: a specific sub-service is the better
// destination when the article's subject matches one.
const GENERIC_SERVICES = new Set(["brand", "content", "performance", "strategy", "websites-apps"]);

/** Best-matching existing service for an article, scored on shared
 *  vocabulary with the service slug/title/intro, the article's
 *  category discipline, and the detective role the service already
 *  carries in the catalogue. */
export function bestServiceForArticle(
  article: LinkableArticle,
  services: LinkableService[],
): string {
  const articleText = articleTokens(article);
  const articleSlugTokens = linkTokens(article.slug);
  const strongText = linkTokens(`${article.slug} ${article.title_en} ${article.keyword_en}`);
  const serviceTokens = services.map((s) => linkTokens(`${s.slug} ${s.title_en} ${s.intro_en}`));
  const idf = idfTable(serviceTokens);
  let bestSlug = services[0]?.slug ?? "";
  let bestScore = -Infinity;
  services.forEach((service, i) => {
    let score = GENERIC_SERVICES.has(service.slug) ? -4 : 0;
    if (article.role && service.role === article.role) score += 2;
    if ((CATEGORY_DISCIPLINE[article.cat] ?? []).includes(service.discipline)) score += 2;
    if (article.cat === "seo" && service.slug.includes("seo")) score += 6;
    // An article about hiring/working with an agency belongs to the
    // outsourced-team service, the catalogue's agency-engagement offer.
    if (
      service.slug === "outsourced-marketing-team" &&
      /\bagency\b/.test(`${article.slug.replace(/-/g, " ")} ${article.title_en}`.toLowerCase())
    )
      score += 5;
    const slugTokens = linkTokens(service.slug);
    if (slugTokens.size && [...slugTokens].every((t) => articleText.has(t))) score += 6;
    // Service slug/title vocabulary is the subject signal; the intro
    // line is supporting evidence only, weighted well below it.
    const titleTokens = linkTokens(`${service.slug} ${service.title_en}`);
    for (const token of titleTokens) {
      if (articleSlugTokens.has(token)) score += (idf.get(token) ?? 0) * 3;
      else if (strongText.has(token)) score += (idf.get(token) ?? 0) * 2;
      else if (articleText.has(token)) score += (idf.get(token) ?? 0) * 0.5;
    }
    for (const token of serviceTokens[i]!)
      if (!titleTokens.has(token) && articleText.has(token)) score += (idf.get(token) ?? 0) * 0.4;
    if (score > bestScore || (score === bestScore && service.slug < bestSlug)) {
      bestScore = score;
      bestSlug = service.slug;
    }
  });
  return bestSlug;
}

// A sector is only assigned when the article's own slug/title/excerpt
// names that sector's subject; otherwise the caller's fallback stands.
const SECTOR_TERMS: Record<string, string[]> = {
  construction: ["construction", "contractor", "building project"],
  "beauty-aesthetics": ["beauty", "aesthetic", "salon"],
  "medical-clinics": ["clinic", "medical", "patient", "doctor"],
  "products-ecommerce": ["ecommerce", "e-commerce", "online store", "product page", "checkout"],
  automotive: ["automotive", "car buyer", "test drive"],
  "agency-b2b": ["b2b", "selling to companies"],
  "business-management": ["training programme", "management training"],
  "nonprofit-charity": ["charity", "nonprofit", "non-profit", "donor", "donation"],
};

export function sectorForArticle(
  article: LinkableArticle,
  sectors: LinkableSector[],
  fallback: string,
): string {
  const text =
    `${article.slug.replace(/-/g, " ")} ${article.title_en} ${article.excerpt_en}`.toLowerCase();
  let best = fallback;
  let bestHits = 0;
  for (const sector of sectors) {
    const hits = (SECTOR_TERMS[sector.slug] ?? []).filter((term) => text.includes(term)).length;
    if (hits > bestHits) {
      bestHits = hits;
      best = sector.slug;
    }
  }
  return best;
}

/** Market only from an explicit mention in the article itself; the
 *  fallback (the agency's home market) stands otherwise — never a
 *  rotation by catalogue position. */
export function marketForArticle(article: LinkableArticle, fallback: string): string {
  const text =
    `${article.slug.replace(/-/g, " ")} ${article.title_en} ${article.excerpt_en}`.toLowerCase();
  if (/\b(saudi|riyadh|jeddah)\b/.test(text)) return "saudi-arabia";
  if (/\b(uae|emirates|dubai|abu dhabi)\b/.test(text)) return "uae";
  if (/\b(egypt|egyptian|cairo)\b/.test(text)) return "egypt";
  return fallback;
}

/** Articles that belong on a service page: those whose related-service
 *  link is this service first, then the most topical remaining ones
 *  against the service's own title/intro — not the catalogue's first
 *  two for every service. */
export function articleSlugsForService(
  service: LinkableService,
  articles: LinkableArticle[],
  serviceOf: (slug: string) => string | undefined,
  limit = 2,
): string[] {
  const serviceText = linkTokens(`${service.slug} ${service.title_en} ${service.intro_en}`);
  const tokens = new Map(articles.map((a) => [a.slug, articleTokens(a)]));
  const idf = idfTable([...tokens.values()]);
  return articles
    .map((a) => {
      let score = serviceOf(a.slug) === service.slug ? 100 : 0;
      for (const token of tokens.get(a.slug)!)
        if (serviceText.has(token)) score += idf.get(token) ?? 0;
      return { slug: a.slug, score };
    })
    .sort((x, y) => y.score - x.score || (x.slug < y.slug ? -1 : 1))
    .slice(0, limit)
    .map((x) => x.slug);
}

/** Articles that belong on a sector page: those linked to the sector
 *  (explicit subject or cover sector), most topical first. */
export function articleSlugsForSector(
  sectorSlug: string,
  articles: LinkableArticle[],
  sectorOf: (slug: string) => string | undefined,
  limit = 2,
): string[] {
  return articles
    .filter((a) => sectorOf(a.slug) === sectorSlug || a.cover === sectorSlug)
    .map((a) => a.slug)
    .slice(0, limit);
}
