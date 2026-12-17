import { createServerFn } from "@tanstack/react-start";
import { validateLangInput } from "./input-validators";
import { createPublicClient, loadPublicSettings, unwrapOr } from "./public-client.server";
import { parseSettings } from "./settings";
import { publicPaths } from "./media.server";
import { requestSiteUrl } from "./server-context";
import { cachedContent } from "./server-cache";

// In-isolate resolved-value cache (server-cache.ts), 30-minute
// TTL: shell settings/sectors/logo change only when the owner edits in
// admin. Errors fall back to code defaults and are not cached as hits
// beyond the same window the edge already serves.
export const getShellContent = createServerFn({ method: "GET" })
  .inputValidator(validateLangInput)
  .handler(async ({ data }) => {
    try {
      return await cachedContent(
        `shell|${data.lang}|${requestSiteUrl(process.env["SITE_URL"])}`,
        () => loadShellContent(data.lang),
      );
    } catch {
      // Degraded fallback is served but never cached, so recovery is
      // visible on the next request instead of after the TTL.
      const { fallbackSectors } = await import("./fallback-content.server");
      const parsed = parseSettings([], data.lang, requestSiteUrl(process.env["SITE_URL"]));
      return {
        ...parsed,
        sectors: fallbackSectors.map((sector) => ({
          slug: sector.slug,
          name_en: sector.name_en,
          name_ar: sector.name_ar,
        })),
        logoUrl: "",
        ogUrl: "",
      };
    }
  });

async function loadShellContent(lang: "en" | "ar") {
  const { fallbackSectors, fixSectorName } = await import("./fallback-content.server");
  const data = { lang };
  const client = createPublicClient(
    process.env["SUPABASE_URL"]!,
    process.env["SUPABASE_PUBLISHABLE_KEY"]!,
  );
  const [settings, sectors] = await Promise.all([
    loadPublicSettings(),
    client
      .from("sectors")
      .select("slug,name_en,name_ar")
      .eq("visible", true)
      .order("sort_order")
      .limit(32)
      .then((r) => unwrapOr(r, [])),
  ]);
  const parsed = parseSettings(settings, data.lang, requestSiteUrl(process.env["SITE_URL"]));
  // Public media lives in R2 behind media.triovibe.agency, so the
  // URLs are pure string building (media.server publicPaths).
  // This used to dynamically import the service-role client module
  // and pass it to resolvePaths, which for the "media" bucket
  // returns publicPaths without ever touching the admin client —
  // a wasted module load on every cold-isolate shell render, the
  // exact MISS path behind the intermittent 1102s.
  const signed = publicPaths("media", [parsed.brand.logo_path, parsed.brand.og_path]);
  return {
    ...parsed,
    // Header/footer only read slug + name; full sector rows (intro/SEO
    // in both languages) rode along on every page.
    sectors: (sectors.length ? sectors : fallbackSectors).map((sector) => {
      const fixed = fixSectorName(sector);
      return { slug: fixed.slug, name_en: fixed.name_en, name_ar: fixed.name_ar };
    }),
    logoUrl: signed.get(parsed.brand.logo_path) ?? "",
    ogUrl: signed.get(parsed.brand.og_path) ?? "",
  };
}
