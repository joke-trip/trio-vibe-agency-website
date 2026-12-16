import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { createPublicClient, unwrapOr } from "./public-client.server";
import { parseSettings, SETTINGS_KEYS } from "./settings";
import { resolveMedia, resolvePaths } from "./media.server";
import type { MediaRow, SettingsRow } from "./content.types";
import { requestSiteUrl } from "./server-context";
import { isRemovedMedia } from "./brand-groups";
import { COLUMNS, mediaSelect } from "./columns";
import { cachedContent } from "./server-cache";
import { suppressedFallbackSlugs } from "./fallback-guard.server";

// Cleaned section copy (2026-12-13): short, Egypt+Gulf Arabic, no filler.
// Applied over DB rows so the published site reflects it immediately;
// db/seed.sql carries the same text for fresh installs.
const sectionCopy: Record<string, Record<string, string>> = {
  hero: { eyebrow_en: "Creative & Growth Agency", eyebrow_ar: "وكالة إبداع ونمو", headline_en: "You imagine. We create.", headline_ar: "أنت تتخيّل. نحن نصنع.", sub_en: "Strategy, identity, content, digital marketing, websites and apps in one system that brings customers, not just views — for brands in Egypt, Saudi Arabia and the UAE.", sub_ar: "استراتيجية وهوية ومحتوى وتسويق رقمي ومواقع وتطبيقات في نظام واحد يجلب عملاء، لا مجرد مشاهدات — لعلامات في مصر والسعودية والإمارات." },
  proof: { headline_en: "Numbers with cases behind them.", headline_ar: "أرقام لها حالات خلفها.", sub_en: "Documented campaign results.", sub_ar: "نتائج حملات موثقة." },
  work: { headline_en: "Selected work.", headline_ar: "أعمال مختارة.", sub_en: "Twenty case studies and 142 real pieces across eight sectors.", sub_ar: "عشرين دراسة حالة و142 عملًا حقيقيًا في ثمانية قطاعات." },
  capabilities: { headline_en: "What we do.", headline_ar: "ماذا نقدم؟", sub_en: "Strategy, brand, content, digital and web, run as one system.", sub_ar: "استراتيجية وعلامة ومحتوى ورقمي ومواقع، تُدار كنظام واحد." },
  process: { headline_en: "Diagnose first. Then build.", headline_ar: "نشخّص أولًا، ثم نبني.", sub_en: "Four phases, sized to your project.", sub_ar: "أربع مراحل، بحجم يناسب مشروعك." },
};

// scope "home" is the slim payload for /$lang only: the home template
// renders sections/steps/documents/sectors/covers/media and hardcodes
// its article picks and results, so services/capabilities/articles/
// categories/stats (~40 KB of serialized SSR HTML) are neither queried
// nor shipped. The services/work indexes keep the default full scope.
const input = z.object({ lang: z.enum(["en", "ar"]), scope: z.enum(["home", "full"]).optional() });

// Bucket visibility is NOT assumed: signed URLs first, public fallback
// (resolveMedia/resolvePaths). Public URLs alone broke images live when
// the buckets turned out private.

// Columns the home/work/services templates actually read. brand_slug is
// included for the removed-brand filter; if that column has not landed
// yet the query errors and we retry with the base column list,
// so a pending db/*.sql never empties the page.
const MEDIA_COLUMNS = mediaSelect;

// In-isolate cache with in-flight dedupe (server-cache.ts): home
// content changes only when the owner edits in admin, so 5-minute
// staleness trades ~17 Supabase round trips per view for one batch,
// and a cold burst shares a single load instead of stampeding SSR.
export const getHomeContent = createServerFn({ method: "GET" })
  .inputValidator(input)
  .handler(async ({ data }) =>
    cachedContent(`home|${data.scope ?? "full"}|${data.lang}|${requestSiteUrl(process.env["SITE_URL"])}`, () => loadHomeContent(data.lang, data.scope ?? "full"), undefined, { cacheIf: (v) => v.sections.length > 0 || v.stats.length > 0 }),
  );

async function loadHomeContent(lang: "en" | "ar", scope: "home" | "full") {
    const slim = scope === "home";
    // Dynamic import: the 78KB fallback catalogue is server-only and
    // must not ride in the client bundle / modulepreload list.
    const { fallbackArticles, fallbackCategories, fallbackSectors, fallbackServices, fixSectorName } = await import("./fallback-content.server");
    const data = { lang };
    const client = createPublicClient(process.env["SUPABASE_URL"]!, process.env["SUPABASE_PUBLISHABLE_KEY"]!);
    // One parallel batch (settings included; it used to block the rest).
    const [
      settings, sections, stats, capabilities, steps,
      documents, services, sectors, articles, categories,
    ] = await Promise.all([
      client.from("site_settings").select("key,value").in("key", [...SETTINGS_KEYS]).then((r) => unwrapOr(r, [])) as Promise<SettingsRow[]>,
      client.from("sections").select(COLUMNS.sections).eq("visible", true).order("sort_order").then((r) => unwrapOr(r, [])),
      slim ? Promise.resolve([]) : client.from("stats").select(COLUMNS.stats).eq("visible", true).order("sort_order").then((r) => unwrapOr(r, [])),
      slim ? Promise.resolve([]) : client.from("capabilities").select(COLUMNS.capabilities).eq("visible", true).order("sort_order").then((r) => unwrapOr(r, [])),
      client.from("process_steps").select(COLUMNS.process_steps).eq("visible", true).order("sort_order").then((r) => unwrapOr(r, [])),
      client.from("documents").select(COLUMNS.documents).eq("visible", true).order("sort_order").then((r) => unwrapOr(r, [])),
      slim ? Promise.resolve([]) : client.from("services").select(COLUMNS.services_list).eq("status", "published").eq("visible", true).order("sort_order").then((r) => unwrapOr(r, [])),
      client.from("sectors").select(COLUMNS.sectors).eq("visible", true).order("sort_order").then((r) => unwrapOr(r, [])),
      slim ? Promise.resolve([]) : client.from("articles").select(COLUMNS.articles_list).eq("status", "published").eq("visible", true).order("published_at", { ascending: false }).limit(3).then((r) => unwrapOr(r, [])),
      slim ? Promise.resolve([]) : client.from("article_categories").select(COLUMNS.article_categories).eq("visible", true).order("sort_order").then((r) => unwrapOr(r, [])),
    ]);
    // Fallback fills missing rows only; a row the owner unpublished
    // or hid in admin stays unpublished (fallback-guard.server.ts).
    const [suppressedSectors, suppressedServices, suppressedArticles] = await Promise.all([
      suppressedFallbackSlugs("sectors", fallbackSectors.map((f) => f.slug)),
      slim ? Promise.resolve(new Set<string>()) : suppressedFallbackSlugs("services", fallbackServices.map((f) => f.slug)),
      slim ? Promise.resolve(new Set<string>()) : suppressedFallbackSlugs("articles", fallbackArticles.map((f) => f.slug_en)),
    ]);
    const mergedSectors = fallbackSectors.filter((fb) => !suppressedSectors.has(fb.slug)).map((fb) => fixSectorName(sectors.find((r) => r.slug === fb.slug) ?? fb));
    const mergedServices = slim ? [] : [...services, ...fallbackServices.filter((fb) => !suppressedServices.has(fb.slug) && !services.some((r) => r.slug === fb.slug))].map((s) => ({ ...s, body_en: "", body_ar: "", seo_title_en: "", seo_title_ar: "", seo_description_en: "", seo_description_ar: "" }));
    const disciplineSlugs = new Set(["brand", "content", "performance"]);
    const mergedCapabilities = slim ? [] : [...capabilities, ...fallbackServices
      .filter((fb) => !suppressedServices.has(fb.slug) && !disciplineSlugs.has(fb.slug) && !capabilities.some((r) => r.title_en === fb.title_en))
      .map((fb) => ({ id: `fallback-cap-${fb.slug}`, discipline: fb.discipline, title_en: fb.title_en, title_ar: fb.title_ar, description_en: fb.intro_en, description_ar: fb.intro_ar, sort_order: fb.sort_order, visible: true, created_at: fb.created_at, updated_at: fb.updated_at }))];
    // List payloads never carry bodies/SEO internals into SSR HTML.
    const stripArticle = <T extends object>(row: T) => ({ ...row, body_en: "", body_ar: "", seo_title_en: "", seo_title_ar: "", seo_description_en: "", seo_description_ar: "", primary_keyword_en: null, primary_keyword_ar: null, search_intent_en: null, search_intent_ar: null });
    const mergedArticles = slim ? [] : [...articles, ...fallbackArticles.filter((fb) => !suppressedArticles.has(fb.slug_en) && !articles.some((a) => a.slug_en === fb.slug_en))].slice(0, 3).map(stripArticle);
    const mergedCategories = slim ? [] : [...categories, ...fallbackCategories.filter((c) => !categories.some((d) => d.slug === c.slug))];
    const ids = new Set<string>();
    [...sections.filter((s) => s.key !== "team"), ...mergedArticles].forEach((row) => {
      const mediaId = "media_id" in row ? row.media_id : (row as { cover_media_id?: string | null }).cover_media_id;
      if (mediaId) ids.add(mediaId);
    });
    // One media query for both needs (sector wall/covers + referenced
    // covers) instead of two; referenced ids are only known after the
    // batch above. Specific columns, with a base-columns retry if a
    // not-yet-applied db/*.sql column (brand_slug) is missing.
    const mediaFilter = ids.size ? `sector_id.not.is.null,id.in.(${[...ids].join(",")})` : "sector_id.not.is.null";
    let mediaResult = await client.from("media").select(MEDIA_COLUMNS).eq("visible", true).or(mediaFilter).order("sort_order");
    if (mediaResult.error) mediaResult = await client.from("media").select(COLUMNS.media_base).eq("visible", true).or(mediaFilter).order("sort_order") as typeof mediaResult;
    const allMedia = unwrapOr(mediaResult, []) as unknown as MediaRow[];
    const sectorMediaRaw = allMedia.filter((row) => row.sector_id);
    const mediaRows = allMedia.filter((row) => ids.has(row.id));
    const parsed = parseSettings(settings, data.lang, requestSiteUrl(process.env["SITE_URL"]));
    const sectorMedia = sectorMediaRaw.filter((row) => !isRemovedMedia(row));
    const sectorCounts: Record<string, number> = {};
    sectorMedia.forEach((row) => {
      if (row.sector_id) sectorCounts[row.sector_id] = (sectorCounts[row.sector_id] ?? 0) + 1;
    });
    // Sector covers (first real image per sector) so all 8 sectors are
    // visible. The old sectorWall duplicate set was rendered by no
    // template; shipping it cost ~9 KB of SSR HTML per page.
    const bySector = new Map<string, typeof sectorMedia>();
    sectorMedia.forEach((row) => {
      if (!row.sector_id) return;
      const list = bySector.get(row.sector_id) ?? [];
      list.push(row); bySector.set(row.sector_id, list);
    });
    const coverBySector = new Map(mergedSectors.map((sector) => [sector.id, bySector.get(sector.id)?.[0]] as const).filter(([, row]) => Boolean(row)));
    const coverRows = [...coverBySector.values()] as typeof sectorMedia;
    // Signing rounds in parallel: referenced media, brand logo/OG
    // and sector covers are independent.
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    // Documents link to the stable /downloads route below; signing
    // them here only minted expiring URLs nobody rendered.
    const [media, brandUrls, sectorSigned] = await Promise.all([
      resolveMedia(supabaseAdmin, mediaRows),
      resolvePaths(supabaseAdmin, "media", [parsed.brand.logo_path, parsed.brand.og_path]),
      resolveMedia(supabaseAdmin, coverRows),
    ]);
    const sectorCovers: Record<string, (typeof sectorSigned)[string]> = {};
    coverBySector.forEach((row, sectorId) => { if (row && sectorSigned[row.id]) sectorCovers[sectorId] = sectorSigned[row.id]!; });
    const sectorWall: never[] = [];
    const caseCovers: Record<string, never> = {};
    return {
      ...parsed,
      logoUrl: brandUrls.get(parsed.brand.logo_path) ?? "",
      ogUrl: brandUrls.get(parsed.brand.og_path) ?? "",
      sections: sections.filter((s) => s.key !== "team").map((s) => sectionCopy[s.key] ? { ...sectionCopy[s.key], ...Object.fromEntries(Object.entries(s).filter(([, v]) => v !== null && v !== "")) } : s), stats,
      // cases/portfolio/channels/pillars/tools are not rendered by any
      // home/services/work template; shipping their rows only inflated
      // SSR HTML. Fields stay (empty) for the HomeContent shape.
      cases: [], portfolio: [], capabilities: mergedCapabilities, channels: [], pillars: [], steps,
      toolGroups: [], tools: [], documents: documents.map((doc) => ({ ...doc, storage_path: "" })), services: mergedServices, sectors: mergedSectors, sectorCounts, sectorCovers, sectorWall, caseCovers, articles: mergedArticles, categories: mergedCategories, media,
      documentUrls: Object.fromEntries(documents.map((doc) => [doc.language, `/downloads/trio-vibe-content-plan-${doc.language}.pdf`])),
    };
  }
