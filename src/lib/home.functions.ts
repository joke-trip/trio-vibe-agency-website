import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { createPublicClient, unwrap } from "./public-client.server";
import { parseSettings } from "./settings";
import { signMedia, signPaths } from "./media.server";
import { requestSiteUrl } from "./server-context";
import { fallbackArticles, fallbackCategories, fallbackSectors, fallbackServices, fixSectorName } from "./fallback-content";

const input = z.object({ lang: z.enum(["en", "ar"]) });

export const getHomeContent = createServerFn({ method: "GET" })
  .inputValidator(input)
  .handler(async ({ data }) => {
    const client = createPublicClient(process.env["SUPABASE_URL"]!, process.env["SUPABASE_PUBLISHABLE_KEY"]!);
    const settings = unwrap(await client.from("site_settings").select("*"));
    const [
      sections, stats, cases, portfolio, capabilities, channels, pillars, steps,
      founders, toolGroups, tools, documents, services, sectors, sectorMedia, articles, categories,
    ] = await Promise.all([
      client.from("sections").select("*").eq("visible", true).order("sort_order").then(unwrap),
      client.from("stats").select("*").eq("visible", true).order("sort_order").then(unwrap),
      client.from("cases").select("*").eq("visible", true).order("sort_order").then(unwrap),
      client.from("portfolio_items").select("*").eq("visible", true).order("sort_order").then(unwrap),
      client.from("capabilities").select("*").eq("visible", true).order("sort_order").then(unwrap),
      client.from("channels").select("*").eq("visible", true).order("sort_order").then(unwrap),
      client.from("pillars").select("*").eq("visible", true).order("sort_order").then(unwrap),
      client.from("process_steps").select("*").eq("visible", true).order("sort_order").then(unwrap),
      client.from("founders").select("*").eq("visible", true).order("sort_order").then(unwrap),
      client.from("tool_groups").select("*").eq("visible", true).order("sort_order").then(unwrap),
      client.from("tools").select("*").eq("visible", true).order("sort_order").then(unwrap),
      client.from("documents").select("*").eq("visible", true).order("sort_order").then(unwrap),
      client.from("services").select("*").eq("status", "published").eq("visible", true).order("sort_order").then(unwrap),
      client.from("sectors").select("*").eq("visible", true).order("sort_order").then(unwrap),
      client.from("media").select("*").eq("visible", true).not("sector_id", "is", null).order("sort_order").then(unwrap),
      client.from("articles").select("*").eq("status", "published").eq("visible", true).order("published_at", { ascending: false }).limit(3).then(unwrap),
      client.from("article_categories").select("*").eq("visible", true).order("sort_order").then(unwrap),
    ]);
    const mergedSectors = fallbackSectors.map((fb) => fixSectorName(sectors.find((r) => r.slug === fb.slug) ?? fb));
    const mergedServices = [...services, ...fallbackServices.filter((fb) => !services.some((r) => r.slug === fb.slug))];
    const mergedArticles = articles.length ? articles : fallbackArticles.slice(0, 3);
    const mergedCategories = [...categories, ...fallbackCategories.filter((c) => !categories.some((d) => d.slug === c.slug))];
    const ids = new Set<string>();
    [...sections, ...cases, ...portfolio, ...founders, ...mergedArticles].forEach((row) => {
      const mediaId = "media_id" in row ? row.media_id : row.cover_media_id;
      if (mediaId) ids.add(mediaId);
    });
    const mediaRows = ids.size ? unwrap(await client.from("media").select("*").in("id", [...ids])) : [];
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const media = await signMedia(supabaseAdmin, mediaRows);
    const parsed = parseSettings(settings, data.lang, requestSiteUrl(process.env["SITE_URL"]));
    const brandUrls = await signPaths(supabaseAdmin, "media", [parsed.brand.logo_path, parsed.brand.og_path]);
    const documentSigned = await signPaths(supabaseAdmin, "documents", documents.map((doc) => doc.storage_path));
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
    const coverRows = mergedSectors.map((sector) => bySector.get(sector.id)?.[0]).filter(Boolean) as typeof sectorMedia;
    const wallRows: typeof sectorMedia = [];
    for (let round = 0; round < 2; round++)
      mergedSectors.forEach((sector) => { const row = bySector.get(sector.id)?.[round]; if (row) wallRows.push(row); });
    const sectorSigned = await signMedia(supabaseAdmin, [...coverRows, ...wallRows]);
    const sectorCovers: Record<string, (typeof sectorSigned)[string]> = {};
    mergedSectors.forEach((sector, i) => { const row = coverRows[i]; if (row && sectorSigned[row.id]) sectorCovers[sector.id] = sectorSigned[row.id]!; });
    const sectorWall = wallRows.map((row) => sectorSigned[row.id]).filter(Boolean);
    // Case covers: real archive images matched to each case's field (the
    // stored case creatives belong to other brands, so they are not shown
    // as if they were the client's own work).
    const caseCoverSpec: Record<string, [string, number]> = {
      "reflection-point": ["agency-b2b", 2],
      "beauty-select": ["beauty-aesthetics", 2],
      luxury: ["products-ecommerce", 2],
      khadija: ["products-ecommerce", 3],
    };
    const caseCoverRows = cases.map((c) => {
      const spec = caseCoverSpec[c.slug];
      if (!spec) return undefined;
      const sector = mergedSectors.find((x) => x.slug === spec[0]);
      const list = sector ? bySector.get(sector.id) ?? [] : [];
      return list[spec[1]] ?? list[0];
    }).filter(Boolean) as typeof sectorMedia;
    const caseSigned = await signMedia(supabaseAdmin, caseCoverRows);
    const caseCovers: Record<string, (typeof caseSigned)[string]> = {};
    cases.forEach((c, i) => { const row = caseCoverRows[i]; if (row && caseSigned[row.id]) caseCovers[c.slug] = caseSigned[row.id]!; });
    return {
      ...parsed,
      logoUrl: brandUrls.get(parsed.brand.logo_path) ?? "",
      ogUrl: brandUrls.get(parsed.brand.og_path) ?? "",
      sections, stats, cases, portfolio, capabilities, channels, pillars, steps, founders,
      toolGroups, tools, documents, services: mergedServices, sectors: mergedSectors, sectorCounts, sectorCovers, sectorWall, caseCovers, articles: mergedArticles, categories: mergedCategories, media,
      documentUrls: Object.fromEntries(documents.map((doc) => [doc.language, documentSigned.get(doc.storage_path) ?? ""])),
    };
  });
