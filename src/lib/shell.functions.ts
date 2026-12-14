import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { createPublicClient, unwrap } from "./public-client.server";
import { parseSettings } from "./settings";
import { resolvePaths } from "./media.server";
import type { SettingsRow } from "./content.types";
import { requestSiteUrl } from "./server-context";
import { fallbackSectors, fixSectorName } from "./fallback-content";

export const getShellContent = createServerFn({ method: "GET" })
  .inputValidator(z.object({ lang: z.enum(["en", "ar"]) }))
  .handler(async ({ data }) => {
    const client = createPublicClient(process.env["SUPABASE_URL"]!, process.env["SUPABASE_PUBLISHABLE_KEY"]!);
    const [settings, sectors] = await Promise.all([
      client.from("site_settings").select("key,value").then(unwrap) as Promise<SettingsRow[]>,
      client.from("sectors").select("slug,name_en,name_ar").eq("visible", true).order("sort_order").then(unwrap),
    ]);
    const parsed = parseSettings(settings, data.lang, requestSiteUrl(process.env["SITE_URL"]));
    // Bucket visibility is NOT assumed: signed first, public fallback.
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const signed = await resolvePaths(supabaseAdmin, "media", [parsed.brand.logo_path, parsed.brand.og_path]);
    return {
      ...parsed,
      sectors: (sectors.length ? sectors : fallbackSectors).map((sector) => fixSectorName(sector)),
      logoUrl: signed.get(parsed.brand.logo_path) ?? "",
      ogUrl: signed.get(parsed.brand.og_path) ?? "",
    };
  });
