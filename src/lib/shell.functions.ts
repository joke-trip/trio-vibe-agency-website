import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { createPublicClient, unwrapOr } from "./public-client.server";
import { parseSettings, SETTINGS_KEYS } from "./settings";
import { resolvePaths } from "./media.server";
import type { SettingsRow } from "./content.types";
import { requestSiteUrl } from "./server-context";
import { cachedContent } from "./server-cache";

// In-isolate cache with in-flight dedupe (server-cache.ts), 5-minute
// TTL: shell settings/sectors/logo change only when the owner edits in
// admin. Errors fall back to code defaults and are not cached as hits
// beyond the same window the edge already serves.
export const getShellContent = createServerFn({ method: "GET" })
  .inputValidator(z.object({ lang: z.enum(["en", "ar"]) }))
  .handler(async ({ data }) => {
    try {
      return await cachedContent(`shell|${data.lang}|${requestSiteUrl(process.env["SITE_URL"])}`, () => loadShellContent(data.lang));
    } catch {
      // Degraded fallback is served but never cached, so recovery is
      // visible on the next request instead of after the TTL.
      const { fallbackSectors } = await import("./fallback-content.server");
      const parsed = parseSettings([], data.lang, requestSiteUrl(process.env["SITE_URL"]));
      return { ...parsed, sectors: fallbackSectors.map((sector) => ({ slug: sector.slug, name_en: sector.name_en, name_ar: sector.name_ar })), logoUrl: "", ogUrl: "" };
    }
  });

async function loadShellContent(lang: "en" | "ar") {
    const { fallbackSectors, fixSectorName } = await import("./fallback-content.server");
    const data = { lang };
    const client = createPublicClient(process.env["SUPABASE_URL"]!, process.env["SUPABASE_PUBLISHABLE_KEY"]!);
    const [settings, sectors] = await Promise.all([
      client.from("site_settings").select("key,value").in("key", [...SETTINGS_KEYS]).limit(SETTINGS_KEYS.length).then((r) => unwrapOr(r, [])) as Promise<SettingsRow[]>,
      client.from("sectors").select("slug,name_en,name_ar").eq("visible", true).order("sort_order").limit(32).then((r) => unwrapOr(r, [])),
    ]);
    const parsed = parseSettings(settings, data.lang, requestSiteUrl(process.env["SITE_URL"]));
    // Bucket visibility is NOT assumed: signed first, public fallback.
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const signed = await resolvePaths(supabaseAdmin, "media", [parsed.brand.logo_path, parsed.brand.og_path]);
    return {
      ...parsed,
      // Header/footer only read slug + name; full sector rows (intro/SEO
      // in both languages) rode along on every page.
      sectors: (sectors.length ? sectors : fallbackSectors).map((sector) => { const fixed = fixSectorName(sector); return { slug: fixed.slug, name_en: fixed.name_en, name_ar: fixed.name_ar }; }),
      logoUrl: signed.get(parsed.brand.logo_path) ?? "",
      ogUrl: signed.get(parsed.brand.og_path) ?? "",
    };
}
