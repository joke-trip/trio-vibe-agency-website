import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { createPublicClient, unwrapOr } from "./public-client.server";
import { parseSettings } from "./settings";
import { resolveMedia, resolvePaths } from "./media.server";
import type { MediaRow, SettingsRow } from "./content.types";
import { requestSiteUrl } from "./server-context";
import { isRemovedMedia } from "./brand-groups";
import { fallbackArticles, fallbackCategories, fallbackSectors, fallbackServices, fixSectorName } from "./fallback-content";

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

const input = z.object({ lang: z.enum(["en", "ar"]) });

// Bucket visibility is NOT assumed: signed URLs first, public fallback
// (resolveMedia/resolvePaths). Public URLs alone broke images live when
// the buckets turned out private.

// Columns the home/work/services templates actually read. brand_slug is
// included for the removed-brand filter; if that column has not landed
// yet the query errors and we retry with select("*") (fallback below),
// so a pending db/*.sql never empties the page.
const MEDIA_COLUMNS = "id,sector_id,storage_path,optimized_paths,alt_en,alt_ar,width,height,section,sort_order,visible,focal_x,focal_y,brand_slug";

// Short in-isolate cache: home content changes only when the owner edits
// in admin, so 60s staleness trades ~17 Supabase round trips per view
// for one batch a minute. Errors are never cached; fallback merging
// below still runs on every cache miss exactly as before.
const HOME_CACHE_TTL_MS = 60_000;
const homeCache = new Map<string, { at: number; value: Awaited<ReturnType<typeof loadHomeContent>> }>();

export const getHomeContent = createServerFn({ method: "GET" })
  .inputValidator(input)
  .handler(async ({ data }) => {
    const key = `${data.lang}|${requestSiteUrl(process.env["SITE_URL"])}`;
    const hit = homeCache.get(key);
    if (hit && Date.now() - hit.at < HOME_CACHE_TTL_MS) return hit.value;
    const value = await loadHomeContent(data.lang);
    homeCache.set(key, { at: Date.now(), value });
    return value;
  });

async function loadHomeContent(lang: "en" | "ar") {
    const data = { lang };
    const client = createPublicClient(process.env["SUPABASE_URL"]!, process.env["SUPABASE_PUBLISHABLE_KEY"]!);
    // One parallel batch (settings included; it used to block the rest).
    const [
      settings, sections, stats, cases, portfolio, capabilities, channels, pillars, steps,
      toolGroups, tools, documents, services, sectors, articles, categories,
    ] = await Promise.all([
      client.from("site_settings").select("key,value").then((r) => unwrapOr(r, [])) as Promise<SettingsRow[]>,
      client.from("sections").select("*").eq("visible", true).order("sort_order").then((r) => unwrapOr(r, [])),
      client.from("stats").select("*").eq("visible", true).order("sort_order").then((r) => unwrapOr(r, [])),
      client.from("cases").select("*").eq("visible", true).order("sort_order").then((r) => unwrapOr(r, [])),
      client.from("portfolio_items").select("*").eq("visible", true).order("sort_order").then((r) => unwrapOr(r, [])),
      client.from("capabilities").select("*").eq("visible", true).order("sort_order").then((r) => unwrapOr(r, [])),
      client.from("channels").select("*").eq("visible", true).order("sort_order").then((r) => unwrapOr(r, [])),
      client.from("pillars").select("*").eq("visible", true).order("sort_order").then((r) => unwrapOr(r, [])),
      client.from("process_steps").select("*").eq("visible", true).order("sort_order").then((r) => unwrapOr(r, [])),
      client.from("tool_groups").select("*").eq("visible", true).order("sort_order").then((r) => unwrapOr(r, [])),
      client.from("tools").select("*").eq("visible", true).order("sort_order").then((r) => unwrapOr(r, [])),
      client.from("documents").select("*").eq("visible", true).order("sort_order").then((r) => unwrapOr(r, [])),
      client.from("services").select("*").eq("status", "published").eq("visible", true).order("sort_order").then((r) => unwrapOr(r, [])),
      client.from("sectors").select("*").eq("visible", true).order("sort_order").then((r) => unwrapOr(r, [])),
      client.from("articles").select("*").eq("status", "published").eq("visible", true).order("published_at", { ascending: false }).limit(3).then((r) => unwrapOr(r, [])),
      client.from("article_categories").select("*").eq("visible", true).order("sort_order").then((r) => unwrapOr(r, [])),
    ]);
    const mergedSectors = fallbackSectors.map((fb) => fixSectorName(sectors.find((r) => r.slug === fb.slug) ?? fb));
    const mergedServices = [...services, ...fallbackServices.filter((fb) => !services.some((r) => r.slug === fb.slug))];
    const disciplineSlugs = new Set(["brand", "content", "performance"]);
    const mergedCapabilities = [...capabilities, ...fallbackServices
      .filter((fb) => !disciplineSlugs.has(fb.slug) && !capabilities.some((r) => r.title_en === fb.title_en))
      .map((fb) => ({ id: `fallback-cap-${fb.slug}`, discipline: fb.discipline, title_en: fb.title_en, title_ar: fb.title_ar, description_en: fb.intro_en, description_ar: fb.intro_ar, sort_order: fb.sort_order, visible: true, created_at: fb.created_at, updated_at: fb.updated_at }))];
    const mergedArticles = [...articles, ...fallbackArticles.filter((fb) => !articles.some((a) => a.slug_en === fb.slug_en))].slice(0, 3);
    const mergedCategories = [...categories, ...fallbackCategories.filter((c) => !categories.some((d) => d.slug === c.slug))];
    const ids = new Set<string>();
    [...sections.filter((s) => s.key !== "team"), ...cases, ...portfolio, ...mergedArticles].forEach((row) => {
      const mediaId = "media_id" in row ? row.media_id : row.cover_media_id;
      if (mediaId) ids.add(mediaId);
    });
    // One media query for both needs (sector wall/covers + referenced
    // covers) instead of two; referenced ids are only known after the
    // batch above. Specific columns, with a select("*") retry if a
    // not-yet-applied db/*.sql column (brand_slug) is missing.
    const mediaFilter = ids.size ? `sector_id.not.is.null,id.in.(${[...ids].join(",")})` : "sector_id.not.is.null";
    let mediaResult = await client.from("media").select(MEDIA_COLUMNS).eq("visible", true).or(mediaFilter).order("sort_order");
    if (mediaResult.error) mediaResult = await client.from("media").select("*").eq("visible", true).or(mediaFilter).order("sort_order") as typeof mediaResult;
    const allMedia = unwrapOr(mediaResult, []) as unknown as MediaRow[];
    const sectorMediaRaw = allMedia.filter((row) => row.sector_id);
    const mediaRows = allMedia.filter((row) => ids.has(row.id));
    const parsed = parseSettings(settings, data.lang, requestSiteUrl(process.env["SITE_URL"]));
    const sectorMedia = sectorMediaRaw.filter((row) => !isRemovedMedia(row));
    const sectorCounts: Record<string, number> = {};
    sectorMedia.forEach((row) => {
      if (row.sector_id) sectorCounts[row.sector_id] = (sectorCounts[row.sector_id] ?? 0) + 1;
    });
    // Sector covers (first real image per sector) + a diverse creative wall
    // (two images per sector, interleaved) so all 8 sectors are visible.
    const bySector = new Map<string, typeof sectorMedia>();
    sectorMedia.forEach((row) => {
      if (!row.sector_id) return;
      const list = bySector.get(row.sector_id) ?? [];
      list.push(row); bySector.set(row.sector_id, list);
    });
    const coverBySector = new Map(mergedSectors.map((sector) => [sector.id, bySector.get(sector.id)?.[0]] as const).filter(([, row]) => Boolean(row)));
    const coverRows = [...coverBySector.values()] as typeof sectorMedia;
    const wallRows: typeof sectorMedia = [];
    mergedSectors.forEach((sector) => { const list = bySector.get(sector.id) ?? []; const row = list[1] ?? list[0]; if (row) wallRows.push(row); });
    // All four signing rounds in parallel: referenced media, brand
    // logo/OG, documents and sector covers/wall are independent.
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const [media, brandUrls, documentSigned, sectorSigned] = await Promise.all([
      resolveMedia(supabaseAdmin, mediaRows),
      resolvePaths(supabaseAdmin, "media", [parsed.brand.logo_path, parsed.brand.og_path]),
      resolvePaths(supabaseAdmin, "documents", documents.map((doc) => doc.storage_path)),
      resolveMedia(supabaseAdmin, [...coverRows, ...wallRows]),
    ]);
    const sectorCovers: Record<string, (typeof sectorSigned)[string]> = {};
    coverBySector.forEach((row, sectorId) => { if (row && sectorSigned[row.id]) sectorCovers[sectorId] = sectorSigned[row.id]!; });
    const sectorWall = wallRows.map((row) => sectorSigned[row.id]).filter(Boolean);
    const caseCovers: Record<string, never> = {};
    return {
      ...parsed,
      logoUrl: brandUrls.get(parsed.brand.logo_path) ?? "",
      ogUrl: brandUrls.get(parsed.brand.og_path) ?? "",
      sections: sections.filter((s) => s.key !== "team").map((s) => sectionCopy[s.key] ? { ...sectionCopy[s.key], ...Object.fromEntries(Object.entries(s).filter(([, v]) => v !== null && v !== "")) } : s), stats, cases: [], portfolio, capabilities: mergedCapabilities, channels, pillars, steps,
      toolGroups, tools, documents, services: mergedServices, sectors: mergedSectors, sectorCounts, sectorCovers, sectorWall, caseCovers, articles: mergedArticles, categories: mergedCategories, media,
      documentUrls: Object.fromEntries(documents.map((doc) => [doc.language, `/downloads/trio-vibe-content-plan-${doc.language}.pdf`])),
    };
  }
