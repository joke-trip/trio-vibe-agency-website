import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { createPublicClient, unwrap } from "./public-client.server";
import { parseSettings } from "./settings";
import { signMedia, signPaths } from "./media.server";
import { requestSiteUrl } from "./server-context";
import { isRemovedMedia } from "./brand-groups";
import { fallbackArticles, fallbackCategories, fallbackSectors, fallbackServices, fixSectorName } from "./fallback-content";
import { loadClientLogos, loadTestimonials } from "./work-content";

// Fallback section copy (2026-12-13): short, Egypt+Gulf Arabic, no filler.
// Used only to fill a field the database row leaves empty. The database wins
// whenever it has text, so a headline edited in /admin always reaches the
// site. db/seed.sql carries the same text for fresh installs.
const sectionCopy: Record<string, Record<string, string>> = {
  hero: { eyebrow_en: "Creative & Growth Agency", eyebrow_ar: "وكالة إبداع ونمو", headline_en: "You imagine. We create.", headline_ar: "أنت تتخيّل. نحن نصنع.", sub_en: "Strategy, identity, content, digital marketing, websites and apps in one system that brings customers, not just views — for brands in Egypt, Saudi Arabia and the UAE.", sub_ar: "استراتيجية وهوية ومحتوى وتسويق رقمي ومواقع وتطبيقات في نظام واحد يجلب عملاء، لا مجرد مشاهدات — لعلامات في مصر والسعودية والإمارات." },
  proof: { headline_en: "Numbers with cases behind them.", headline_ar: "أرقام لها حالات خلفها.", sub_en: "Documented campaign results.", sub_ar: "نتائج حملات موثقة." },
  work: { headline_en: "Selected work.", headline_ar: "أعمال مختارة.", sub_en: "Twenty case studies and 142 real pieces across eight sectors.", sub_ar: "عشرين دراسة حالة و142 عملًا حقيقيًا في ثمانية قطاعات." },
  capabilities: { headline_en: "What we do.", headline_ar: "ماذا نقدم؟", sub_en: "Strategy, brand, content, digital and web, run as one system.", sub_ar: "استراتيجية وعلامة ومحتوى ورقمي ومواقع، تُدار كنظام واحد." },
  process: { headline_en: "Diagnose first. Then build.", headline_ar: "نشخّص أولًا، ثم نبني.", sub_en: "Four phases, sized to your project.", sub_ar: "أربع مراحل، بحجم يناسب مشروعك." },
};

const input = z.object({ lang: z.enum(["en", "ar"]) });

export const getHomeContent = createServerFn({ method: "GET" })
  .inputValidator(input)
  .handler(async ({ data }) => {
    const client = createPublicClient(process.env["SUPABASE_URL"]!, process.env["SUPABASE_PUBLISHABLE_KEY"]!);
    const settings = unwrap(await client.from("site_settings").select("*"));
    const [
      sections, stats, cases, portfolio, capabilities, channels, pillars, steps,
      toolGroups, tools, documents, services, sectors, sectorMediaRaw, articles, categories,
    ] = await Promise.all([
      client.from("sections").select("*").eq("visible", true).order("sort_order").then(unwrap),
      client.from("stats").select("*").eq("visible", true).order("sort_order").then(unwrap),
      client.from("cases").select("*").eq("visible", true).order("sort_order").then(unwrap),
      client.from("portfolio_items").select("*").eq("visible", true).order("sort_order").then(unwrap),
      client.from("capabilities").select("*").eq("visible", true).order("sort_order").then(unwrap),
      client.from("channels").select("*").eq("visible", true).order("sort_order").then(unwrap),
      client.from("pillars").select("*").eq("visible", true).order("sort_order").then(unwrap),
      client.from("process_steps").select("*").eq("visible", true).order("sort_order").then(unwrap),
      client.from("tool_groups").select("*").eq("visible", true).order("sort_order").then(unwrap),
      client.from("tools").select("*").eq("visible", true).order("sort_order").then(unwrap),
      client.from("documents").select("*").eq("visible", true).order("sort_order").then(unwrap),
      client.from("services").select("*").eq("status", "published").eq("visible", true).order("sort_order").then(unwrap),
      client.from("sectors").select("*").eq("visible", true).order("sort_order").then(unwrap),
      client.from("media").select("*").eq("visible", true).not("sector_id", "is", null).order("sort_order").then(unwrap),
      client.from("articles").select("*").eq("status", "published").eq("visible", true).order("published_at", { ascending: false }).limit(3).then(unwrap),
      client.from("article_categories").select("*").eq("visible", true).order("sort_order").then(unwrap),
    ]);
    const sectorMedia = sectorMediaRaw.filter((row) => !isRemovedMedia(row));
    const mergedSectors = fallbackSectors.map((fb) => fixSectorName(sectors.find((r) => r.slug === fb.slug) ?? fb));
    const mergedServices = [...services, ...fallbackServices.filter((fb) => !services.some((r) => r.slug === fb.slug))];
    const disciplineSlugs = new Set(["brand", "content", "performance"]);
    const mergedCapabilities = [...capabilities, ...fallbackServices
      .filter((fb) => !disciplineSlugs.has(fb.slug) && !capabilities.some((r) => r.title_en === fb.title_en))
      .map((fb) => ({ id: `fallback-cap-${fb.slug}`, discipline: fb.discipline, title_en: fb.title_en, title_ar: fb.title_ar, description_en: fb.intro_en, description_ar: fb.intro_ar, sort_order: fb.sort_order, visible: true, created_at: fb.created_at, updated_at: fb.updated_at }))];
    // Database articles first; the code list only fills what the database lacks.
    const mergedArticles = [...articles, ...fallbackArticles.filter((fb) => !articles.some((a) => a.slug_en === fb.slug_en))].slice(0, 3);
    const mergedCategories = [...categories, ...fallbackCategories.filter((c) => !categories.some((d) => d.slug === c.slug))];
    // Phase B tables, with the built-in copy as the fallback when empty.
    const [testimonials, clientLogos] = await Promise.all([loadTestimonials(client), loadClientLogos(client)]);
    const ids = new Set<string>();
    [...sections.filter((s) => s.key !== "team"), ...cases, ...portfolio, ...mergedArticles].forEach((row) => {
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
    mergedSectors.forEach((sector) => { const list = bySector.get(sector.id) ?? []; const row = list[1] ?? list[0]; if (row) wallRows.push(row); });
    const sectorSigned = await signMedia(supabaseAdmin, [...coverRows, ...wallRows]);
    const sectorCovers: Record<string, (typeof sectorSigned)[string]> = {};
    mergedSectors.forEach((sector, i) => { const row = coverRows[i]; if (row && sectorSigned[row.id]) sectorCovers[sector.id] = sectorSigned[row.id]!; });
    const sectorWall = wallRows.map((row) => sectorSigned[row.id]).filter(Boolean);
    const caseCovers: Record<string, never> = {};
    return {
      ...parsed,
      logoUrl: brandUrls.get(parsed.brand.logo_path) ?? "",
      ogUrl: brandUrls.get(parsed.brand.og_path) ?? "",
      sections: sections.filter((s) => s.key !== "team").map((s) => {
        const fallback = sectionCopy[s.key];
        if (!fallback) return s;
        const merged: Record<string, unknown> = { ...s };
        for (const [field, text] of Object.entries(fallback)) {
          const current = merged[field];
          if (typeof current !== "string" || current.trim() === "") merged[field] = text;
        }
        return merged as unknown as typeof s;
      }), stats, cases: [], portfolio, capabilities: mergedCapabilities, channels, pillars, steps,
      testimonials, clientLogos,
      toolGroups, tools, documents, services: mergedServices, sectors: mergedSectors, sectorCounts, sectorCovers, sectorWall, caseCovers, articles: mergedArticles, categories: mergedCategories, media,
      documentUrls: Object.fromEntries(documents.map((doc) => [doc.language, documentSigned.get(doc.storage_path) ?? ""])),
    };
  });
