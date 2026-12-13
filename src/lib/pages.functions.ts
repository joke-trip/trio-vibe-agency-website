import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { createPublicClient, unwrap } from "./public-client.server";
import { parseSettings } from "./settings";
import { signMedia, signPaths } from "./media.server";
import { requestSiteUrl } from "./server-context";
import type { Tables } from "@/integrations/supabase/types";

const lang = z.enum(["en", "ar"]);
async function shell(client: ReturnType<typeof createPublicClient>, language: "en" | "ar") {
  const settings = unwrap(await client.from("site_settings").select("*"));
  const parsed = parseSettings(settings, language, requestSiteUrl(process.env["SITE_URL"]));
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const urls = await signPaths(supabaseAdmin, "media", [parsed.brand.logo_path, parsed.brand.og_path]);
  return { parsed, urls, admin: supabaseAdmin };
}

export const getSectorContent = createServerFn({ method: "GET" })
  .inputValidator(z.object({ lang, slug: z.string().regex(/^[a-z0-9-]+$/), page: z.number().int().min(1).max(100).default(1) }))
  .handler(async ({ data }) => {
    const client = createPublicClient(process.env["SUPABASE_URL"]!, process.env["SUPABASE_PUBLISHABLE_KEY"]!);
    const { parsed, urls, admin } = await shell(client, data.lang);
    const sector = unwrap(await client.from("sectors").select("*").eq("slug", data.slug).single()) as Tables<"sectors">;
    const from = (data.page - 1) * 24;
    const [mediaResult, services, links, allSectors, sectorMedia] = await Promise.all([
      client.from("media").select("*", { count: "exact" }).eq("sector_id", sector.id).eq("visible", true).order("sort_order").range(from, from + 23),
      client.from("services").select("*").eq("status", "published").eq("visible", true).order("sort_order").then(unwrap),
      client.from("article_sectors").select("article_id").eq("sector_id", sector.id).then(unwrap),
      client.from("sectors").select("*").eq("visible", true).order("sort_order").then(unwrap),
      client.from("media").select("sector_id").eq("visible", true).not("sector_id", "is", null).then(unwrap),
    ]);
    const sectorCounts: Record<string, number> = {};
    sectorMedia.forEach((row) => { if (row.sector_id) sectorCounts[row.sector_id] = (sectorCounts[row.sector_id] ?? 0) + 1; });
    const rows = unwrap(mediaResult);
    const articleIds = links.map((link) => link.article_id);
    const articles = articleIds.length
      ? unwrap(await client.from("articles").select("*").eq("status", "published").eq("visible", true).in("id", articleIds).limit(6))
      : [];
    const signedMedia = await signMedia(admin, rows);
    return {
      ...parsed, logoUrl: urls.get(parsed.brand.logo_path) ?? "", ogUrl: urls.get(parsed.brand.og_path) ?? "",
      sector, sectors: allSectors, sectorCounts, items: rows.map((row) => signedMedia[row.id]!), total: mediaResult.count ?? 0,
      page: data.page, services, articles,
    };
  });

export const getServiceContent = createServerFn({ method: "GET" })
  .inputValidator(z.object({ lang, slug: z.string().regex(/^[a-z0-9-]+$/) }))
  .handler(async ({ data }) => {
    const client = createPublicClient(process.env["SUPABASE_URL"]!, process.env["SUPABASE_PUBLISHABLE_KEY"]!);
    const { parsed, urls, admin } = await shell(client, data.lang);
    const service = unwrap(await client.from("services").select("*").eq("slug", data.slug).single()) as Tables<"services">;
    const [capabilities, steps, sectors, faqs, links] = await Promise.all([
      client.from("capabilities").select("*").eq("discipline", service.discipline).eq("visible", true).order("sort_order").then(unwrap),
      client.from("process_steps").select("*").eq("visible", true).order("sort_order").then(unwrap),
      client.from("sectors").select("*").eq("visible", true).order("sort_order").then(unwrap),
      client.from("faqs").select("*").eq("service_id", service.id).eq("visible", true).order("sort_order").then(unwrap),
      client.from("article_services").select("article_id").eq("service_id", service.id).then(unwrap),
    ]);
    const ids = links.map((link) => link.article_id);
    const articles = ids.length
      ? unwrap(await client.from("articles").select("*").eq("status", "published").eq("visible", true).in("id", ids).limit(6))
      : [];
    const mediaRows = unwrap(await client.from("media").select("*").in("section", ["hero", "positioning"]));
    const media = await signMedia(admin, mediaRows);
    return {
      ...parsed, logoUrl: urls.get(parsed.brand.logo_path) ?? "", ogUrl: urls.get(parsed.brand.og_path) ?? "",
      service, capabilities, steps, sectors, articles, faqs, media,
    };
  });

export const getContactContent = createServerFn({ method: "GET" })
  .inputValidator(z.object({ lang }))
  .handler(async ({ data }) => {
    const client = createPublicClient(process.env["SUPABASE_URL"]!, process.env["SUPABASE_PUBLISHABLE_KEY"]!);
    const { parsed, urls } = await shell(client, data.lang);
    const [sections, capabilities, founders] = await Promise.all([
      client.from("sections").select("*").eq("key", "contact").eq("visible", true).then(unwrap),
      client.from("capabilities").select("*").eq("visible", true).order("sort_order").then(unwrap),
      client.from("founders").select("*").eq("visible", true).order("sort_order").then(unwrap),
    ]);
    return { ...parsed, logoUrl: urls.get(parsed.brand.logo_path) ?? "", ogUrl: urls.get(parsed.brand.og_path) ?? "", sections, capabilities, founders };
  });
