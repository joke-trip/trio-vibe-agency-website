import { createServerFn } from "@tanstack/react-start";
import { validateInsightsListInput, validateInsightsSlugInput } from "./input-validators";
import { createPublicClient, loadPublicSettings, unwrapOr } from "./public-client.server";
import { parseSettings } from "./settings";
import { resolveMedia, resolvePaths } from "./media.server";
import { requestSiteUrl } from "./server-context";
import type { Tables } from "@/integrations/supabase/types";
import { isRemovedMedia } from "./brand-groups";
import {
  articleCoverSector,
  articleLinks,
  categoryAlias,
  fallbackArticles,
  fallbackCategories,
  fallbackSectors,
  fallbackServices,
  UNPUBLISHED_FALLBACK_SLUGS,
} from "./fallback-content";
import { ogArticleMeta } from "./og-article-meta.server";
import { normalizeArticleBody, readingMinutes } from "./article-body";
import { COLUMNS, mediaSelect } from "./columns";
import { cachedContent } from "./server-cache";
import { fillGaps, preferDbBody } from "./content-merge";
import { fallbackDbState, suppressedFallbackSlugs } from "./fallback-guard.server";

// Stable public download URLs; signed URLs minted per article page
// expired, bloated HTML and fragmented the edge cache.
const downloadUrls = (documents: { language: string }[]) =>
  Object.fromEntries(
    documents.map((doc) => [doc.language, `/downloads/trio-vibe-content-plan-${doc.language}.pdf`]),
  );
const publicDocuments = <T extends { storage_path: string }>(documents: T[]): T[] =>
  documents.map((doc) => ({ ...doc, storage_path: "" }));

async function context(client: ReturnType<typeof createPublicClient>, language: "en" | "ar") {
  void client;
  const settings = await loadPublicSettings();
  const parsed = parseSettings(settings, language, requestSiteUrl(process.env["SITE_URL"]));
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const urls = await resolvePaths(supabaseAdmin, "media", [
    parsed.brand.logo_path,
    parsed.brand.og_path,
  ]);
  return { parsed, urls, admin: supabaseAdmin };
}

// Real sector-archive cover for articles without one (never a placeholder).
async function attachSectorCovers(
  client: ReturnType<typeof createPublicClient>,
  admin: Awaited<ReturnType<typeof context>>["admin"],
  articles: Tables<"articles">[],
  media: Record<string, import("./content.types").Media>,
) {
  const need = articles.filter((a) => !a.cover_media_id && articleCoverSector[a.slug_en]);
  if (!need.length) return;
  const slugs = [...new Set(need.map((a) => articleCoverSector[a.slug_en]!))];
  const sectors = await client
    .from("sectors")
    .select("id,slug")
    .in("slug", slugs)
    .then((r) => (r.error ? [] : (r.data ?? [])));
  // Each sector's cover lookup + signing in parallel, not one by one.
  await Promise.all(
    sectors.map(async (sector) => {
      const mediaQuery = (columns: typeof COLUMNS.media_base) =>
        client
          .from("media")
          .select(columns)
          .eq("sector_id", sector.id)
          .eq("visible", true)
          .order("sort_order")
          .limit(8);
      const rows = await mediaQuery(mediaSelect)
        .then(async (r) => (r.error ? mediaQuery(COLUMNS.media_base) : r))
        .then((r) =>
          r.error ? [] : (r.data ?? []).filter((row) => !isRemovedMedia(row)).slice(0, 1),
        );
      if (!rows.length) return;
      const signed = await resolveMedia(admin, rows);
      need
        .filter((a) => articleCoverSector[a.slug_en] === sector.slug)
        .forEach((a) => {
          a.cover_media_id = rows[0]!.id;
          Object.assign(media, signed);
        });
    }),
  );
}
export const getInsights = createServerFn({ method: "GET" })
  .inputValidator(validateInsightsListInput)
  .handler(async ({ data }) =>
    cachedContent(
      `insights|${data.lang}|${data.category}|${data.query}|${data.page}|${requestSiteUrl(process.env["SITE_URL"])}`,
      () => loadInsights(data),
    ),
  );

async function loadInsights(data: {
  lang: "en" | "ar";
  query: string;
  category: string;
  page: number;
}) {
  const client = createPublicClient(
    process.env["SUPABASE_URL"]!,
    process.env["SUPABASE_PUBLISHABLE_KEY"]!,
  );
  const guardPromise = suppressedFallbackSlugs(
    "articles",
    fallbackArticles.map((a) => a.slug_en),
  );
  // Settings, categories and the guard are independent: one phase,
  // not three sequential round-trips on a cold MISS.
  const [{ parsed, urls, admin }, dbCategories] = await Promise.all([
    context(client, data.lang),
    client
      .from("article_categories")
      .select(COLUMNS.article_categories)
      .eq("visible", true)
      .order("sort_order")
      .then((r) => unwrapOr(r, [])),
  ]);
  // Rename legacy slugs (brand12/performance2026) to canonical names and
  // dedupe, so one category never appears twice under two labels.
  const normalized = dbCategories
    .map((c) => {
      const canonical = categoryAlias[c.slug] ?? c.slug;
      const fb = fallbackCategories.find((x) => x.slug === canonical);
      return fb ? { ...c, slug: canonical, title_en: fb.title_en, title_ar: fb.title_ar } : c;
    })
    .filter((c, i, all) => all.findIndex((x) => x.slug === c.slug) === i);
  const categories = [
    ...normalized,
    ...fallbackCategories.filter((c) => !normalized.some((d) => d.slug === c.slug)),
  ];
  const categoryId = data.category
    ? categories.find((item) => item.slug === data.category)?.id
    : undefined;
  if (data.category && !categoryId) return null;
  // Fallback-only categories (seo, ai-marketing) carry local ids like
  // "fallback-cat-seo". Sending one to the uuid category_id column makes
  // Postgres reject the query and the whole category page 500s, so only
  // real DB category ids filter the DB query; fallback articles below
  // are matched by slug instead.
  const dbCategoryId =
    categoryId && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(categoryId)
      ? categoryId
      : undefined;
  let query = client
    .from("articles")
    .select(COLUMNS.articles_list)
    .eq("status", "published")
    .eq("visible", true)
    .or(`published_at.is.null,published_at.lte.${new Date().toISOString()}`);
  if (dbCategoryId) query = query.eq("category_id", dbCategoryId);
  if (data.query) {
    const safe = data.query.replace(/[%_,()\\]/g, " ").trim();
    query = query.or(
      `title_en.ilike.%${safe}%,title_ar.ilike.%${safe}%,excerpt_en.ilike.%${safe}%,excerpt_ar.ilike.%${safe}%`,
    );
  }
  // Fetch every published row, then merge with the local fallback
  // articles and paginate the merged list — paginating the DB query
  // first hid fallback articles behind a total that never counted them.
  const result = await query.order("published_at", { ascending: false }).limit(100);
  // A fallback-only category has no DB rows of its own; unfiltered DB
  // articles must not leak into it.
  const dbArticles = data.category && !dbCategoryId ? [] : unwrapOr(result, []);
  const suppressedArticles = await guardPromise;
  const local = fallbackArticles.filter(
    (a) =>
      !suppressedArticles.has(a.slug_en) &&
      !dbArticles.some((d) => d.slug_en === a.slug_en) &&
      (!categoryId ||
        a.category_id === categoryId ||
        categories.find((c) => c.id === categoryId)?.slug ===
          fallbackCategories.find((c) => c.id === a.category_id)?.slug) &&
      (!data.query ||
        `${a.title_en} ${a.title_ar} ${a.excerpt_en} ${a.excerpt_ar}`
          .toLowerCase()
          .includes(data.query.toLowerCase())),
  );
  const deepen = (row: Tables<"articles">) =>
    fillGaps(
      row as unknown as Record<string, unknown>,
      fallbackArticles.find((a) => a.slug_en === row.slug_en) as unknown as
        Record<string, unknown> | undefined,
      [
        "title_ar",
        "title_en",
        "excerpt_ar",
        "excerpt_en",
        "seo_title_ar",
        "seo_title_en",
        "seo_description_ar",
        "seo_description_en",
      ],
    ) as unknown as Tables<"articles">;
  // Deepest first: the 48 transferred long-form articles carry no
  // verified publish date, so date ordering buried them behind the 11
  // short dated pieces. Rank by real body length (precomputed in
  // og-article-meta.server.ts so list pages never parse the ~1.9MB
  // of body text), newest first only as a tiebreak.
  const depth = (row: Tables<"articles">) => {
    const meta = ogArticleMeta[row.slug_en];
    return meta ? meta.depth : (row.body_en?.length ?? 0) + (row.body_ar?.length ?? 0);
  };
  const merged = (
    [
      ...dbArticles.map((row) =>
        deepen({ ...row, body_ar: "", body_en: "" } as unknown as Tables<"articles">),
      ),
      ...local,
    ] as Tables<"articles">[]
  ).sort(
    (a, b) =>
      depth(b) - depth(a) ||
      Date.parse(b.published_at ?? b.created_at) - Date.parse(a.published_at ?? a.created_at),
  );
  const PAGE_SIZE = 9;
  const totalPages = Math.max(1, Math.ceil(merged.length / PAGE_SIZE));
  // page=99 used to render an empty 200 (soft 404). Out-of-range
  // pages are a real 404; page 1 of an empty result stays a page.
  if (data.page > totalPages) return null;
  // Reading minutes are computed here, from the actual full body in
  // each language with the declared formula in article-body.ts, before
  // bodies are stripped from the list payload. The card therefore shows
  // exactly what the article page shows — no hardcoded minute table.
  const articles = merged.slice((data.page - 1) * PAGE_SIZE, data.page * PAGE_SIZE).map((a) => {
    const meta = ogArticleMeta[a.slug_en];
    return {
      ...a,
      body_ar: "",
      body_en: "",
      reading_minutes_en:
        meta?.minutesEn ??
        readingMinutes(normalizeArticleBody(a.body_en ?? a.excerpt_en ?? "", "en"), "en"),
      reading_minutes_ar:
        meta?.minutesAr ??
        readingMinutes(normalizeArticleBody(a.body_ar ?? a.excerpt_ar ?? "", "ar"), "ar"),
    };
  });
  const usedCategorySlugs = new Set(
    [...dbArticles, ...fallbackArticles]
      .map((a) => fallbackCategories.find((c) => c.id === a.category_id)?.slug)
      .filter(Boolean),
  );
  const visibleCategories = categories.filter(
    (c) => usedCategorySlugs.has(c.slug) || articles.some((a) => a.category_id === c.id),
  );
  // Featured is the deepest article, not the featured flag: that flag
  // sits on a short seed article and would headline the thin piece.
  const featured =
    data.page === 1 && !data.query && !data.category
      ? (articles.find((item) => item.featured && ogArticleMeta[item.slug_en]) ??
        articles[0] ??
        null)
      : null;
  // Covers are local generated WebP files now: no media query, no
  // signing round-trip, no sector-archive lookup per article.
  const media: Record<string, import("./content.types").Media> = {};
  void admin;
  return {
    ...parsed,
    logoUrl: urls.get(parsed.brand.logo_path) ?? "",
    ogUrl: urls.get(parsed.brand.og_path) ?? "",
    articles,
    featured,
    categories: visibleCategories,
    media,
    total: merged.length,
    totalPages,
    page: data.page,
    query: data.query,
    category: data.category,
  };
}

export const getArticle = createServerFn({ method: "GET" })
  .inputValidator(validateInsightsSlugInput)
  .handler(async ({ data }) =>
    cachedContent(
      `article|${data.lang}|${data.slug}|${requestSiteUrl(process.env["SITE_URL"])}`,
      () => loadArticle(data),
    ),
  );

async function loadArticle(data: { lang: "en" | "ar"; slug: string }) {
  // Dynamic import: the ~1.9MB of transferred body text is its own
  // chunk, parsed only by article pages — never by the insights
  // list (which ranks/labels from og-article-meta.server.ts).
  const { ogArticleBodies } = await import("./og-article-bodies.server");
  const client = createPublicClient(
    process.env["SUPABASE_URL"]!,
    process.env["SUPABASE_PUBLISHABLE_KEY"]!,
  );
  const contextPromise = context(client, data.lang);
  // Fast path: the 11 published articles live in fallback-content with
  // local generated covers. Serving them without the chain of DB link
  // queries is what stops article pages hanging for seconds.
  const fast = fallbackArticles.find((a) => a.slug_en === data.slug || a.slug_ar === data.slug);
  // A DB row (published or not) always wins over the code copy:
  // published rows go through the DB path below so admin edits show,
  // unpublished/hidden rows 404 instead of resurrecting fallback.
  const fastState = fast ? await fallbackDbState("articles", [fast.slug_en]) : null;
  const { parsed, urls, admin } = await contextPromise;
  if (fast && fastState?.suppressed.has(fast.slug_en)) return null;
  // Code-unpublished seeds (UNPUBLISHED_FALLBACK_SLUGS) stay 404
  // even if their DB row is deleted; publishing means a published
  // DB row (present below) plus removing the slug from that set.
  if (fast && UNPUBLISHED_FALLBACK_SLUGS.has(fast.slug_en) && !fastState?.present.has(fast.slug_en))
    return null;
  if (fast && !fastState?.present.has(fast.slug_en)) {
    const [documents, downloadSections] = await Promise.all([
      client
        .from("documents")
        .select(COLUMNS.documents)
        .eq("visible", true)
        .order("sort_order")
        .then((r) => (r.error ? [] : (r.data ?? []))),
      client
        .from("sections")
        .select(COLUMNS.sections)
        .eq("key", "downloads")
        .eq("visible", true)
        .then((r) => (r.error ? [] : (r.data ?? []))),
    ]);
    return {
      ...parsed,
      logoUrl: urls.get(parsed.brand.logo_path) ?? "",
      ogUrl: urls.get(parsed.brand.og_path) ?? "",
      article: ogArticleBodies[fast.slug_en]
        ? {
            ...fast,
            body_en: ogArticleBodies[fast.slug_en]!.en,
            body_ar: ogArticleBodies[fast.slug_en]!.ar,
          }
        : fast,
      category: fallbackCategories.find((item) => item.id === fast.category_id) ?? null,
      cover: null,
      services: fallbackServices
        .filter((s) => s.slug === articleLinks[fast.slug_en]?.service)
        .map((s) => ({ ...s, body_en: "", body_ar: "" })),
      sectors: fallbackSectors.filter(
        (s) => s.slug === (articleLinks[fast.slug_en]?.sector ?? articleCoverSector[fast.slug_en]),
      ),
      related: (articleLinks[fast.slug_en]?.related ?? [])
        .filter((slug) => !UNPUBLISHED_FALLBACK_SLUGS.has(slug))
        .map((slug) => fallbackArticles.find((a) => a.slug_en === slug))
        .filter((a): a is NonNullable<typeof a> => Boolean(a))
        .map((a) => ({ ...a, body_en: "", body_ar: "" })),
      relatedMedia: {} as Record<string, import("./content.types").Media>,
      documents: publicDocuments(documents),
      downloadSection: downloadSections[0] ?? null,
      documentUrls: downloadUrls(documents),
    };
  }
  // Look the slug up in both languages: the header language switcher
  // only swaps the /en|/ar prefix, so /ar/insights/<slug_en> must find
  // the article (the route then redirects to the canonical slug for
  // the language) instead of 404ing when slug_ar differs from slug_en.
  const bySlug = (column: "slug_en" | "slug_ar") =>
    client
      .from("articles")
      .select(COLUMNS.articles_full)
      .eq(column, data.slug)
      .eq("status", "published")
      .eq("visible", true)
      .or(`published_at.is.null,published_at.lte.${new Date().toISOString()}`)
      .maybeSingle();
  let articleResult = await bySlug(data.lang === "ar" ? "slug_ar" : "slug_en");
  if (!articleResult.data && !articleResult.error) {
    articleResult = await bySlug(data.lang === "ar" ? "slug_en" : "slug_ar");
  }
  // A DB error must not 500 an article the code catalogue can serve:
  // fall through to the fallback copy below (suppression and
  // code-unpublished checks still apply). Only when no fallback
  // exists does the error propagate, so server-cache/edge
  // stale-if-error can answer instead of a blank or invented page.
  if (articleResult.error) {
    const candidate = fallbackArticles.find(
      (a) => a.slug_en === data.slug || a.slug_ar === data.slug,
    );
    if (!candidate || UNPUBLISHED_FALLBACK_SLUGS.has(candidate.slug_en)) {
      throw new Error("Published content is temporarily unavailable.");
    }
    console.error("[content] article query failed, serving fallback:", articleResult.error.message);
  }
  const localCandidate = !articleResult.data
    ? fallbackArticles.find((a) => a.slug_en === data.slug || a.slug_ar === data.slug)
    : undefined;
  const localArticle =
    localCandidate &&
    !UNPUBLISHED_FALLBACK_SLUGS.has(localCandidate.slug_en) &&
    !(await suppressedFallbackSlugs("articles", [localCandidate.slug_en])).has(
      localCandidate.slug_en,
    )
      ? localCandidate
      : undefined;
  if (!articleResult.data && !localArticle) return null;
  const rawArticle: Tables<"articles"> = (articleResult.data ?? localArticle)!;
  const fbMatch = fallbackArticles.find((a) => a.slug_en === rawArticle.slug_en);
  const deepened: Tables<"articles"> = fbMatch
    ? (fillGaps(
        rawArticle as unknown as Record<string, unknown>,
        fbMatch as unknown as Record<string, unknown>,
        [
          "title_ar",
          "title_en",
          "excerpt_ar",
          "excerpt_en",
          "seo_title_ar",
          "seo_title_en",
          "seo_description_ar",
          "seo_description_en",
        ],
      ) as unknown as Tables<"articles">)
    : rawArticle;
  // Transferred long-form articles keep their full body even on the DB
  // path; the fallback seed body is only a short stand-in.
  const fullBody = ogArticleBodies[deepened.slug_en];
  const article: Tables<"articles"> = {
    ...deepened,
    body_en: preferDbBody(deepened.body_en, fullBody?.en ?? fbMatch?.body_en),
    body_ar: preferDbBody(deepened.body_ar, fullBody?.ar ?? fbMatch?.body_ar),
  };
  const [categories, serviceLinks, sectorLinks, relatedLinks, documents, downloadSections] =
    await Promise.all([
      client
        .from("article_categories")
        .select(COLUMNS.article_categories)
        .eq("visible", true)
        .then((r) => (r.error ? [] : (r.data ?? []))),
      client
        .from("article_services")
        .select("service_id")
        .eq("article_id", article.id)
        .then((r) => (r.error ? [] : (r.data ?? []))),
      client
        .from("article_sectors")
        .select("sector_id")
        .eq("article_id", article.id)
        .then((r) => (r.error ? [] : (r.data ?? []))),
      client
        .from("article_related")
        .select("related_article_id")
        .eq("article_id", article.id)
        .then((r) => (r.error ? [] : (r.data ?? []))),
      client
        .from("documents")
        .select(COLUMNS.documents)
        .eq("visible", true)
        .order("sort_order")
        .then((r) => (r.error ? [] : (r.data ?? []))),
      client
        .from("sections")
        .select(COLUMNS.sections)
        .eq("key", "downloads")
        .eq("visible", true)
        .then((r) => (r.error ? [] : (r.data ?? []))),
    ]);
  const serviceIds = serviceLinks.map((link) => link.service_id);
  const sectorIds = sectorLinks.map((link) => link.sector_id);
  const relatedIds = relatedLinks.map((link) => link.related_article_id);
  const [services, sectors, related] = await Promise.all([
    serviceIds.length
      ? client
          .from("services")
          .select(COLUMNS.services_list)
          .eq("status", "published")
          .eq("visible", true)
          .in("id", serviceIds)
          .then((r) => (r.error ? [] : (r.data ?? [])))
      : [],
    sectorIds.length
      ? client
          .from("sectors")
          .select(COLUMNS.sectors)
          .eq("visible", true)
          .in("id", sectorIds)
          .then((r) => (r.error ? [] : (r.data ?? [])))
      : [],
    relatedIds.length
      ? client
          .from("articles")
          .select(COLUMNS.articles_list)
          .eq("status", "published")
          .eq("visible", true)
          .or(`published_at.is.null,published_at.lte.${new Date().toISOString()}`)
          .in("id", relatedIds)
          .then((r) => (r.error ? [] : (r.data ?? [])))
      : [],
  ]);
  // Fallback related articles come from the topical link graph
  // (category/role/shared vocabulary, inbound-balanced), never the
  // catalogue's first two.
  const relatedList = (
    related.length
      ? related
      : (articleLinks[article.slug_en]?.related ?? [])
          .filter((slug) => !UNPUBLISHED_FALLBACK_SLUGS.has(slug))
          .map((slug) => fallbackArticles.find((a) => a.slug_en === slug))
          .filter((a): a is NonNullable<typeof a> => Boolean(a))
  ).filter((a, i, all) => all.findIndex((x) => x.title_en === a.title_en) === i);
  const relatedCoverIds = [
    ...new Set(relatedList.map((a) => a.cover_media_id).filter((id): id is string => Boolean(id))),
  ];
  // Cover media, document signing and related-cover media are
  // independent rounds: run them in parallel, then fill any missing
  // covers from sector archives (also in parallel).
  const [media, relatedMedia] = await Promise.all([
    article.cover_media_id
      ? client
          .from("media")
          .select(mediaSelect)
          .eq("id", article.cover_media_id)
          .then(async (r) =>
            unwrapOr(
              r.error
                ? await client
                    .from("media")
                    .select(COLUMNS.media_base)
                    .eq("id", article.cover_media_id!)
                : r,
              [],
            ),
          )
          .then((rows) => resolveMedia(admin, rows))
      : Promise.resolve({} as Record<string, import("./content.types").Media>),
    relatedCoverIds.length
      ? client
          .from("media")
          .select(mediaSelect)
          .in("id", relatedCoverIds)
          .then(async (r) =>
            unwrapOr(
              r.error
                ? await client.from("media").select(COLUMNS.media_base).in("id", relatedCoverIds)
                : r,
              [],
            ),
          )
          .then((rows) => resolveMedia(admin, rows))
      : Promise.resolve({} as Record<string, import("./content.types").Media>),
  ]);
  const relatedPublic = relatedList.map((a) => ({
    ...a,
    body_en: "",
    body_ar: "",
  })) as Tables<"articles">[];
  await Promise.all([
    article.cover_media_id
      ? Promise.resolve()
      : attachSectorCovers(client, admin, [article], media),
    attachSectorCovers(client, admin, relatedPublic, relatedMedia),
  ]);
  return {
    ...parsed,
    logoUrl: urls.get(parsed.brand.logo_path) ?? "",
    ogUrl: urls.get(parsed.brand.og_path) ?? "",
    article,
    category:
      (() => {
        const found = categories.find((item) => item.id === article.category_id);
        const canonical = found ? categoryAlias[found.slug] : undefined;
        const fb = canonical ? fallbackCategories.find((x) => x.slug === canonical) : undefined;
        return found && fb
          ? { ...found, slug: canonical!, title_en: fb.title_en, title_ar: fb.title_ar }
          : found;
      })() ??
      fallbackCategories.find((item) => item.id === article.category_id) ??
      (fbMatch
        ? (fallbackCategories.find((item) => item.id === fbMatch.category_id) ?? null)
        : null),
    cover: article.cover_media_id ? (media[article.cover_media_id] ?? null) : null,
    services: (services.length
      ? services
      : fallbackServices.filter((s) => s.slug === articleLinks[article.slug_en]?.service)
    ).map((s) => ({ ...s, body_en: "", body_ar: "" })),
    sectors: sectors.length
      ? sectors
      : fallbackSectors.filter(
          (s) =>
            s.slug ===
            (articleLinks[article.slug_en]?.sector ?? articleCoverSector[article.slug_en]),
        ),
    related: relatedPublic,
    relatedMedia,
    documents: publicDocuments(documents),
    downloadSection: downloadSections[0] ?? null,
    documentUrls: downloadUrls(documents),
  };
}
