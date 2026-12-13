import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { createPublicClient, unwrap } from "./public-client.server";
import { parseSettings } from "./settings";
import { signMedia, signPaths } from "./media.server";
import { requestSiteUrl } from "./server-context";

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
      client.from("media").select("sector_id").eq("visible", true).not("sector_id", "is", null).then(unwrap),
      client.from("articles").select("*").eq("status", "published").eq("visible", true).order("published_at", { ascending: false }).limit(3).then(unwrap),
      client.from("article_categories").select("*").eq("visible", true).order("sort_order").then(unwrap),
    ]);
    const ids = new Set<string>();
    [...sections, ...cases, ...portfolio, ...founders, ...articles].forEach((row) => {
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
    return {
      ...parsed,
      logoUrl: brandUrls.get(parsed.brand.logo_path) ?? "",
      ogUrl: brandUrls.get(parsed.brand.og_path) ?? "",
      sections, stats, cases, portfolio, capabilities, channels, pillars, steps, founders,
      toolGroups, tools, documents, services, sectors, sectorCounts, articles, categories, media,
      documentUrls: Object.fromEntries(documents.map((doc) => [doc.language, documentSigned.get(doc.storage_path) ?? ""])),
    };
  });
