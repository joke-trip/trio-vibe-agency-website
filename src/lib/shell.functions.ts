import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { createPublicClient, unwrapOr } from "./public-client.server";
import { parseSettings } from "./settings";
import { resolvePaths } from "./media.server";
import type { SettingsRow } from "./content.types";
import { requestSiteUrl } from "./server-context";
import { fallbackSectors, fixSectorName } from "./fallback-content";

// Short in-isolate cache, same 60s trade as home content: shell
// settings/sectors/logo change only when the owner edits in admin, so
// repeat views inside a minute skip the settings+sectors queries and
// the logo signing round trip. Errors are never cached. Signed logo
// URLs live 7200s, far beyond the 60s cache window.
const SHELL_CACHE_TTL_MS = 60_000;
const shellCache = new Map<string, { at: number; value: Awaited<ReturnType<typeof loadShellContent>> }>();

export const getShellContent = createServerFn({ method: "GET" })
  .inputValidator(z.object({ lang: z.enum(["en", "ar"]) }))
  .handler(async ({ data }) => {
    const key = `${data.lang}|${requestSiteUrl(process.env["SITE_URL"])}`;
    const hit = shellCache.get(key);
    if (hit && Date.now() - hit.at < SHELL_CACHE_TTL_MS) return hit.value;
    let value;
    try { value = await loadShellContent(data.lang); }
    catch { const parsed = parseSettings([], data.lang, requestSiteUrl(process.env["SITE_URL"])); value = { ...parsed, sectors: fallbackSectors, logoUrl: "", ogUrl: "" }; }
    shellCache.set(key, { at: Date.now(), value });
    return value;
  });

async function loadShellContent(lang: "en" | "ar") {
    const data = { lang };
    const client = createPublicClient(process.env["SUPABASE_URL"]!, process.env["SUPABASE_PUBLISHABLE_KEY"]!);
    const [settings, sectors] = await Promise.all([
      client.from("site_settings").select("key,value").then((r) => unwrapOr(r, [])) as Promise<SettingsRow[]>,
      client.from("sectors").select("slug,name_en,name_ar").eq("visible", true).order("sort_order").then((r) => unwrapOr(r, [])),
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
}
