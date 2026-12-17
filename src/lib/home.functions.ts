import { createServerFn } from "@tanstack/react-start";
import { validateHomeInput, type HomeScope } from "./input-validators";
import { createPublicClient, loadPublicSettings, unwrapOr } from "./public-client.server";
import { parseSettings } from "./settings";
import { resolveMedia, resolvePaths } from "./media.server";
import type { Media, MediaRow } from "./content.types";
import { requestSiteUrl } from "./server-context";
import { BRAND_GROUPS, isRemovedMedia, MEDIA_BRAND } from "./brand-groups";
import { COLUMNS, mediaSelect } from "./columns";
import { cachedContent } from "./server-cache";
import { suppressedFallbackSlugs } from "./fallback-guard.server";

// Cleaned section copy (2026-12-13): short, Egypt+Gulf Arabic, no filler.
// Applied over DB rows so the published site reflects it immediately;
// db/seed.sql carries the same text for fresh installs.
const sectionCopy: Record<string, Record<string, string>> = {
  hero: {
    eyebrow_en: "Creative & Growth Agency",
    eyebrow_ar: "وكالة إبداع ونمو",
    headline_en: "You imagine. We create.",
    headline_ar: "أنت تتخيّل. نحن نصنع.",
    sub_en:
      "Strategy, identity, content, digital marketing, websites and apps in one system that brings customers, not just views — for brands in Egypt, Saudi Arabia and the UAE.",
    sub_ar:
      "استراتيجية وهوية ومحتوى وتسويق رقمي ومواقع وتطبيقات في نظام واحد يجلب عملاء، لا مجرد مشاهدات — لعلامات في مصر والسعودية والإمارات.",
  },
  proof: {
    headline_en: "Numbers with cases behind them.",
    headline_ar: "أرقام لها حالات خلفها.",
    sub_en: "Documented campaign results.",
    sub_ar: "نتائج حملات موثقة.",
  },
  work: {
    headline_en: "Selected work.",
    headline_ar: "أعمال مختارة.",
    sub_en: "Twenty case studies and 142 real pieces across eight sectors.",
    sub_ar: "عشرين دراسة حالة و142 عملًا حقيقيًا في ثمانية قطاعات.",
  },
  capabilities: {
    headline_en: "What we do.",
    headline_ar: "ماذا نقدم؟",
    sub_en: "Strategy, brand, content, digital and web, run as one system.",
    sub_ar: "استراتيجية وعلامة ومحتوى ورقمي ومواقع، تُدار كنظام واحد.",
  },
  process: {
    headline_en: "Diagnose first. Then build.",
    headline_ar: "نشخّص أولًا، ثم نبني.",
    sub_en: "Four phases, sized to your project.",
    sub_ar: "أربع مراحل، بحجم يناسب مشروعك.",
  },
};

// Scopes are per-template payloads, not one shared dump:
//  - "home" (/$lang): sections hero/proof/process/downloads, documents,
//    sectors + counts + covers, referenced media. The template hardcodes
//    its article picks, results and process phases, so services/
//    capabilities/articles/categories/stats/process_steps are neither
//    queried nor shipped.
//  - "work" (/$lang/work): sectors + counts only (the archive fetches
//    its own images); no sections/documents/covers.
//  - "services" (/$lang/services): settings only — the index renders
//    code content and reads lang/siteUrl from the loader.
//  - "full": legacy superset, kept for any caller that still wants it.
// Every query names its columns and carries an explicit row limit, so
// no home-path read can grow into a full-table egress surprise as the
// admin adds rows.
type Scope = HomeScope;

const HOME_SECTION_KEYS = ["hero", "proof", "process", "downloads"] as const;
// Columns the home template actually reads (eyebrow/headline/sub +
// media_id); body_* and timestamps were egress + SSR weight only.
const HOME_SECTION_COLUMNS =
  "id,key,eyebrow_en,eyebrow_ar,headline_en,headline_ar,sub_en,sub_ar,media_id,sort_order,visible";
// Home/work sector cards read id/slug/name only; intro/SEO copy in
// both languages belongs to the sector page (pages.functions.ts).
const SECTOR_CARD_COLUMNS = "id,slug,name_en,name_ar,sort_order,visible";
// Compact downloads on home read id/language; the full document card
// (title/description/page_count) lives on its own surfaces.
const HOME_DOCUMENT_COLUMNS = "id,language,sort_order,visible";

// Bucket visibility is NOT assumed: signed URLs first, public fallback
// (resolveMedia/resolvePaths). Public URLs alone broke images live when
// the buckets turned out private.

// Columns the templates actually read. brand_slug is included for the
// removed-brand filter; if that column has not landed yet the query
// errors and we retry with the base column list, so a pending db/*.sql
// never empties the page.
const MEDIA_COLUMNS = mediaSelect;
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

type PublicClient = ReturnType<typeof createPublicClient>;

// The base-column retry exists for a pending migration (missing
// column). Retrying after a timeout/abort only doubles the wait and
// was part of the >8s splash on iPhone, so retry schema errors only.
function isColumnError(error: { code?: string; message?: string } | null): boolean {
  if (!error) return false;
  return error.code === "42703" || /column/i.test(error.message ?? "");
}

type SectorIndexRow = {
  id: string;
  sector_id: string | null;
  storage_path: string;
  brand_slug?: string | null;
  sort_order?: number | null;
  width?: number | null;
  height?: number | null;
};

/** Sector counts + wall index from narrow rows only. The old query
 *  pulled every sector media row with optimized_paths JSON just to
 *  count them; this index is also how the wall picks its images, so
 *  the full-column fetch afterwards is bounded to the picked ids. */
async function loadSectorIndex(client: PublicClient): Promise<{
  counts: Record<string, number>;
  rows: SectorIndexRow[];
}> {
  const query = (columns: string) =>
    client
      .from("media")
      .select(columns as "sector_id,storage_path")
      .eq("visible", true)
      .not("sector_id", "is", null)
      .limit(1000);
  let result = await query("id,sector_id,storage_path,brand_slug,sort_order,width,height");
  if (isColumnError(result.error))
    result = await query("id,sector_id,storage_path,sort_order,width,height");
  const rows = (unwrapOr(result, []) as unknown as SectorIndexRow[]).filter(
    (row) => row.sector_id && !isRemovedMedia(row),
  );
  const counts: Record<string, number> = {};
  for (const row of rows) counts[row.sector_id!] = (counts[row.sector_id!] ?? 0) + 1;
  return { counts, rows };
}

/** Sector wall: two images per company, grouped contiguously
 *  company-by-company inside each sector (all 22 companies, cap 43),
 *  picked from the narrow index; only the picked ids are fetched with
 *  full columns. The first wall image doubles as the sector cover. */
async function loadSectorWall(
  client: PublicClient,
  indexRows: SectorIndexRow[],
  sectorSlugById: Map<string, string>,
): Promise<MediaRow[]> {
  const byBrand = new Map<string, SectorIndexRow[]>();
  for (const row of indexRows) {
    const brand = row.brand_slug || MEDIA_BRAND[row.storage_path];
    if (!brand) continue;
    byBrand.set(brand, [...(byBrand.get(brand) ?? []), row]);
  }
  const score = (row: SectorIndexRow) =>
    row.width && row.height ? Math.abs(Math.log(row.width / row.height / 0.75)) : 9;
  const pickedIds: string[] = [];
  const orderedBrands = [
    ...BRAND_GROUPS.map((group) => group.slug),
    ...[...byBrand.keys()].filter((slug) => !BRAND_GROUPS.some((g) => g.slug === slug)),
  ];
  for (const slug of orderedBrands) {
    const list = [...(byBrand.get(slug) ?? [])].sort(
      (a, b) => score(a) - score(b) || (a.sort_order ?? 0) - (b.sort_order ?? 0),
    );
    if (!list.length) continue;
    // Best portrait fit plus a mid-archive second image for variety.
    const picks = [list[0]!, list[Math.floor(list.length / 2)]!].filter(
      (row, index, all) => all.findIndex((r) => r.id === row.id) === index,
    );
    for (const row of picks) {
      if (sectorSlugById.has(row.sector_id!)) pickedIds.push(row.id);
    }
    if (pickedIds.length >= 48) break;
  }
  const ids = pickedIds.slice(0, 48).filter((id) => UUID_RE.test(id));
  if (!ids.length) return [];
  const query = (columns: typeof MEDIA_COLUMNS) =>
    client.from("media").select(columns).eq("visible", true).in("id", ids).limit(ids.length);
  let result = await query(MEDIA_COLUMNS);
  if (isColumnError(result.error)) result = (await query(COLUMNS.media_base)) as typeof result;
  const fetched = unwrapOr(result, []) as unknown as MediaRow[];
  const order = new Map(ids.map((id, index) => [id, index]));
  return fetched
    .filter((row) => !isRemovedMedia(row))
    .sort((a, b) => (order.get(a.id) ?? 0) - (order.get(b.id) ?? 0));
}

/** Media rows referenced by id (section/article covers): bounded by
 *  the id list itself. */
async function loadReferencedMedia(client: PublicClient, ids: string[]): Promise<MediaRow[]> {
  const uuidIds = ids.filter((id) => UUID_RE.test(id));
  if (!uuidIds.length) return [];
  const query = (columns: typeof MEDIA_COLUMNS) =>
    client
      .from("media")
      .select(columns)
      .eq("visible", true)
      .in("id", uuidIds)
      .limit(uuidIds.length);
  let result = await query(MEDIA_COLUMNS);
  if (isColumnError(result.error)) result = (await query(COLUMNS.media_base)) as typeof result;
  return unwrapOr(result, []) as unknown as MediaRow[];
}

/** Shipped media keeps only what MediaImage reads; storage_path is
 *  already inside src/srcSets and timestamps/brand fields are admin
 *  data that inflated every SSR payload. */
function slimMedia(media: Record<string, Media>, keepBrand = false): Record<string, Media> {
  return Object.fromEntries(
    Object.entries(media).map(([id, row]) => [
      id,
      {
        ...row,
        storage_path: keepBrand ? row.storage_path : "",
        created_at: "",
        updated_at: "",
        optimized_paths: {},
        brand_slug: keepBrand ? (row as Media & { brand_slug?: string | null }).brand_slug : null,
        brand_name_en: keepBrand
          ? (row as Media & { brand_name_en?: string | null }).brand_name_en
          : null,
        brand_name_ar: keepBrand
          ? (row as Media & { brand_name_ar?: string | null }).brand_name_ar
          : null,
        brand_logo_crop: null,
      } as Media,
    ]),
  );
}

// In-isolate cache (server-cache.ts): content changes only when the
// owner edits in admin, so 15-minute staleness trades a Supabase
// fan-out per view for one batch per window. cacheIf refuses to pin a
// degraded (DB-down fallback) payload for the full TTL; what counts as
// degraded depends on the scope's own load-bearing rows.
// Overall deadline for the home loader. Each Supabase fetch is capped
// at 2.5s, but the loader chains several sequential phases, so a slow
// origin could hold the request past 8s and surface the root error
// screen (iPhone EN, 2026-12-17). Past the deadline we serve the
// code fallback catalogue instead of hanging; the degraded payload is
// never cached (cacheIf below), so recovery shows on the next request.
const HOME_LOAD_DEADLINE_MS = 3_500;

async function fallbackHomeContent(lang: "en" | "ar", scope: Scope) {
  const { fallbackArticles, fallbackCategories, fallbackSectors, fallbackServices, fixSectorName } =
    await import("./fallback-content.server");
  const parsed = parseSettings([], lang, requestSiteUrl(process.env["SITE_URL"]));
  const sections = HOME_SECTION_KEYS.map((key, index) => ({
    id: `fallback-section-${key}`,
    key,
    eyebrow_en: sectionCopy[key]?.["eyebrow_en"] ?? "",
    eyebrow_ar: sectionCopy[key]?.["eyebrow_ar"] ?? "",
    headline_en: sectionCopy[key]?.["headline_en"] ?? "",
    headline_ar: sectionCopy[key]?.["headline_ar"] ?? "",
    sub_en: sectionCopy[key]?.["sub_en"] ?? "",
    sub_ar: sectionCopy[key]?.["sub_ar"] ?? "",
    body_en: "",
    body_ar: "",
    media_id: null,
    sort_order: index,
    visible: true,
    created_at: "",
    updated_at: "",
  }));
  return {
    ...parsed,
    logoUrl: "",
    ogUrl: "",
    sections: scope === "home" || scope === "full" ? sections : [],
    stats: [],
    cases: [],
    portfolio: [],
    capabilities: [],
    channels: [],
    pillars: [],
    steps: [],
    toolGroups: [],
    tools: [],
    documents: [],
    documentUrls: {
      ar: "/downloads/trio-vibe-content-plan-ar.pdf",
      en: "/downloads/trio-vibe-content-plan-en.pdf",
    },
    services: scope === "full" ? fallbackServices : [],
    sectors: scope === "services" ? [] : fallbackSectors.map(fixSectorName),
    sectorCounts: {},
    sectorCovers: {},
    sectorWall: [],
    caseCovers: {},
    articles: scope === "full" ? fallbackArticles.slice(0, 3) : [],
    categories: scope === "full" ? fallbackCategories : [],
    media: {},
  };
}

export const getHomeContent = createServerFn({ method: "GET" })
  .inputValidator(validateHomeInput)
  .handler(async ({ data }) => {
    const scope: Scope = data.scope ?? "full";
    const load = () =>
      Promise.race([
        loadHomeContent(data.lang, scope),
        new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error("home-load-deadline")), HOME_LOAD_DEADLINE_MS),
        ),
      ]).catch(() => fallbackHomeContent(data.lang, scope));
    return cachedContent(
      `home|${scope}|${data.lang}|${requestSiteUrl(process.env["SITE_URL"])}`,
      load,
      undefined,
      {
        cacheIf: (v) =>
          scope === "services"
            ? Boolean(v.contact.email || v.contact.whatsapp || v.logoUrl)
            : scope === "work"
              ? v.sectors.length > 0 && Object.keys(v.sectorCounts).length > 0
              : Boolean(v.logoUrl) && (v.sections.length > 0 || v.stats.length > 0),
      },
    );
  });

async function loadHomeContent(lang: "en" | "ar", scope: Scope) {
  const home = scope === "home";
  const full = scope === "full";
  const needsSections = home || full;
  const needsSectors = scope !== "services";
  const needsDocuments = home || full;
  // Dynamic import: the 78KB fallback catalogue is server-only and
  // must not ride in the client bundle / modulepreload list.
  const { fallbackArticles, fallbackCategories, fallbackSectors, fallbackServices, fixSectorName } =
    await import("./fallback-content.server");
  const data = { lang };
  const client = createPublicClient(
    process.env["SUPABASE_URL"]!,
    process.env["SUPABASE_PUBLISHABLE_KEY"]!,
  );
  const empty = Promise.resolve([]);
  // Fallback guard is independent of the batch below; starting it
  // now removes one sequential Supabase phase from every cold load.
  const guardPromise = Promise.all([
    needsSectors
      ? suppressedFallbackSlugs(
          "sectors",
          fallbackSectors.map((f) => f.slug),
        )
      : Promise.resolve(new Set<string>()),
    full
      ? suppressedFallbackSlugs(
          "services",
          fallbackServices.map((f) => f.slug),
        )
      : Promise.resolve(new Set<string>()),
    full
      ? suppressedFallbackSlugs(
          "articles",
          fallbackArticles.map((a) => a.slug_en),
        )
      : Promise.resolve(new Set<string>()),
  ]);
  // One parallel batch (settings included; it used to block the rest).
  // process_steps is deliberately absent: the Process template renders
  // its hardcoded PHASES and ignores the steps prop, so the query was
  // pure egress on every cold home load.
  const [
    settings,
    sections,
    stats,
    capabilities,
    documents,
    services,
    sectors,
    articles,
    categories,
  ] = await Promise.all([
    loadPublicSettings(),
    !needsSections
      ? empty
      : home
        ? client
            .from("sections")
            .select(HOME_SECTION_COLUMNS as typeof COLUMNS.sections)
            .eq("visible", true)
            .in("key", [...HOME_SECTION_KEYS])
            .order("sort_order")
            .limit(HOME_SECTION_KEYS.length)
            .then((r) => unwrapOr(r, []))
        : client
            .from("sections")
            .select(COLUMNS.sections)
            .eq("visible", true)
            .order("sort_order")
            .limit(32)
            .then((r) => unwrapOr(r, [])),
    full
      ? client
          .from("stats")
          .select(COLUMNS.stats)
          .eq("visible", true)
          .order("sort_order")
          .limit(32)
          .then((r) => unwrapOr(r, []))
      : empty,
    full
      ? client
          .from("capabilities")
          .select(COLUMNS.capabilities)
          .eq("visible", true)
          .order("sort_order")
          .limit(128)
          .then((r) => unwrapOr(r, []))
      : empty,
    !needsDocuments
      ? empty
      : home
        ? client
            .from("documents")
            .select(HOME_DOCUMENT_COLUMNS as typeof COLUMNS.documents)
            .eq("visible", true)
            .order("sort_order")
            .limit(8)
            .then((r) => unwrapOr(r, []))
        : client
            .from("documents")
            .select(COLUMNS.documents)
            .eq("visible", true)
            .order("sort_order")
            .limit(8)
            .then((r) => unwrapOr(r, [])),
    full
      ? client
          .from("services")
          .select(COLUMNS.services_list)
          .eq("status", "published")
          .eq("visible", true)
          .order("sort_order")
          .limit(128)
          .then((r) => unwrapOr(r, []))
      : empty,
    !needsSectors
      ? empty
      : full
        ? client
            .from("sectors")
            .select(COLUMNS.sectors)
            .eq("visible", true)
            .order("sort_order")
            .limit(32)
            .then((r) => unwrapOr(r, []))
        : client
            .from("sectors")
            .select(SECTOR_CARD_COLUMNS as typeof COLUMNS.sectors)
            .eq("visible", true)
            .order("sort_order")
            .limit(32)
            .then((r) => unwrapOr(r, [])),
    full
      ? client
          .from("articles")
          .select(COLUMNS.articles_list)
          .eq("status", "published")
          .eq("visible", true)
          .order("published_at", { ascending: false })
          .limit(3)
          .then((r) => unwrapOr(r, []))
      : empty,
    full
      ? client
          .from("article_categories")
          .select(COLUMNS.article_categories)
          .eq("visible", true)
          .order("sort_order")
          .limit(64)
          .then((r) => unwrapOr(r, []))
      : empty,
  ]);
  // Fallback fills missing rows only; a row the owner unpublished
  // or hid in admin stays unpublished (fallback-guard.server.ts).
  const [suppressedSectors, suppressedServices, suppressedArticles] = await guardPromise;
  const mergedSectorsRaw = needsSectors
    ? fallbackSectors
        .filter((fb) => !suppressedSectors.has(fb.slug))
        .map((fb) => fixSectorName(sectors.find((r) => r.slug === fb.slug) ?? fb))
    : [];
  // Card scopes ship name/slug only; fallback rows carry intro/SEO
  // copy that would otherwise ride into home/work SSR HTML.
  const mergedSectors = full
    ? mergedSectorsRaw
    : mergedSectorsRaw.map((s) => ({
        ...s,
        intro_en: "",
        intro_ar: "",
        seo_title_en: "",
        seo_title_ar: "",
        seo_description_en: "",
        seo_description_ar: "",
        created_at: "",
        updated_at: "",
      }));
  const mergedServices = full
    ? [
        ...services,
        ...fallbackServices.filter(
          (fb) => !suppressedServices.has(fb.slug) && !services.some((r) => r.slug === fb.slug),
        ),
      ].map((s) => ({
        ...s,
        body_en: "",
        body_ar: "",
        seo_title_en: "",
        seo_title_ar: "",
        seo_description_en: "",
        seo_description_ar: "",
      }))
    : [];
  const disciplineSlugs = new Set(["brand", "content", "performance"]);
  const mergedCapabilities = full
    ? [
        ...capabilities,
        ...fallbackServices
          .filter(
            (fb) =>
              !suppressedServices.has(fb.slug) &&
              !disciplineSlugs.has(fb.slug) &&
              !capabilities.some((r) => r.title_en === fb.title_en),
          )
          .map((fb) => ({
            id: `fallback-cap-${fb.slug}`,
            discipline: fb.discipline,
            title_en: fb.title_en,
            title_ar: fb.title_ar,
            description_en: fb.intro_en,
            description_ar: fb.intro_ar,
            sort_order: fb.sort_order,
            visible: true,
            created_at: fb.created_at,
            updated_at: fb.updated_at,
          })),
      ]
    : [];
  // List payloads never carry bodies/SEO internals into SSR HTML.
  const stripArticle = <T extends object>(row: T) => ({
    ...row,
    body_en: "",
    body_ar: "",
    seo_title_en: "",
    seo_title_ar: "",
    seo_description_en: "",
    seo_description_ar: "",
    primary_keyword_en: null,
    primary_keyword_ar: null,
    search_intent_en: null,
    search_intent_ar: null,
  });
  const mergedArticles = full
    ? [
        ...articles,
        ...fallbackArticles.filter(
          (fb) =>
            !suppressedArticles.has(fb.slug_en) && !articles.some((a) => a.slug_en === fb.slug_en),
        ),
      ]
        .slice(0, 3)
        .map(stripArticle)
    : [];
  const mergedCategories = full
    ? [
        ...categories,
        ...fallbackCategories.filter((c) => !categories.some((d) => d.slug === c.slug)),
      ]
    : [];
  const ids = new Set<string>();
  [...sections.filter((s) => s.key !== "team"), ...mergedArticles].forEach((row) => {
    const mediaId =
      "media_id" in row ? row.media_id : (row as { cover_media_id?: string | null }).cover_media_id;
    if (mediaId) ids.add(mediaId);
  });
  const parsed = parseSettings(settings, data.lang, requestSiteUrl(process.env["SITE_URL"]));
  // Media in three bounded pieces (counts / covers / referenced),
  // all parallel; "work" needs counts only, "services" none.
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const [sectorIndex, mediaRows, brandUrls] = await Promise.all([
    needsSectors
      ? loadSectorIndex(client)
      : Promise.resolve({ counts: {} as Record<string, number>, rows: [] as SectorIndexRow[] }),
    home || full ? loadReferencedMedia(client, [...ids]) : Promise.resolve([] as MediaRow[]),
    // Documents link to the stable /downloads route below; signing
    // them here only minted expiring URLs nobody rendered.
    resolvePaths(supabaseAdmin, "media", [parsed.brand.logo_path, parsed.brand.og_path]),
  ]);
  const sectorCounts = sectorIndex.counts;
  const coverRows =
    home || full
      ? await loadSectorWall(
          client,
          sectorIndex.rows,
          new Map(mergedSectorsRaw.map((s) => [s.id, s.slug])),
        )
      : [];
  const [media, sectorSigned] = await Promise.all([
    resolveMedia(supabaseAdmin, mediaRows),
    resolveMedia(supabaseAdmin, coverRows),
  ]);
  const sectorCovers: Record<string, Media> = {};
  const sectorWall: Media[] = [];
  for (const row of coverRows) {
    const signed = sectorSigned[row.id];
    if (!row.sector_id || !signed) continue;
    sectorWall.push(signed);
    sectorCovers[row.sector_id] ??= signed;
  }
  const caseCovers: Record<string, never> = {};
  return {
    ...parsed,
    logoUrl: brandUrls.get(parsed.brand.logo_path) ?? "",
    ogUrl: brandUrls.get(parsed.brand.og_path) ?? "",
    sections: sections
      .filter((s) => s.key !== "team")
      .map((s) => {
        const merged = sectionCopy[s.key]
          ? {
              ...sectionCopy[s.key],
              ...Object.fromEntries(Object.entries(s).filter(([, v]) => v !== null && v !== "")),
            }
          : s;
        // Home sections were selected without body/timestamps; keep the
        // shape explicit instead of shipping undefined fields.
        return home
          ? {
              ...merged,
              body_en: merged.body_en ?? "",
              body_ar: merged.body_ar ?? "",
              created_at: merged.created_at ?? "",
              updated_at: merged.updated_at ?? "",
            }
          : merged;
      }),
    stats,
    // cases/portfolio/channels/pillars/tools/steps are not rendered by
    // any home/services/work template; shipping their rows only
    // inflated SSR HTML. Fields stay (empty) for the HomeContent shape.
    cases: [],
    portfolio: [],
    capabilities: mergedCapabilities,
    channels: [],
    pillars: [],
    steps: [],
    toolGroups: [],
    tools: [],
    documents: documents.map((doc) =>
      home
        ? {
            ...doc,
            title_en: "",
            title_ar: "",
            description_en: "",
            description_ar: "",
            file_size: null,
            page_count: null,
            storage_path: "",
            created_at: "",
            updated_at: "",
          }
        : { ...doc, storage_path: "" },
    ),
    services: mergedServices,
    sectors: mergedSectors,
    sectorCounts,
    sectorCovers: slimMedia(sectorCovers),
    sectorWall: Object.values(
      slimMedia(Object.fromEntries(sectorWall.map((row) => [row.id, row])), true),
    ),
    caseCovers,
    articles: mergedArticles,
    categories: mergedCategories,
    media: slimMedia(media),
    documentUrls: Object.fromEntries(
      documents.map((doc) => [
        doc.language,
        `/downloads/trio-vibe-content-plan-${doc.language}.pdf`,
      ]),
    ),
  };
}
