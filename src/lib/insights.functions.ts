import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { createPublicClient, unwrap } from "./public-client.server";
import { parseSettings } from "./settings";
import { signMedia, signPaths } from "./media.server";
import { requestSiteUrl } from "./server-context";
import type { Tables } from "@/integrations/supabase/types";
import { fallbackArticles, fallbackCategories, fallbackSectors, fallbackServices } from "./fallback-content";

const lang = z.enum(["en", "ar"]);
async function context(client: ReturnType<typeof createPublicClient>, language: "en" | "ar") {
  const settings = unwrap(await client.from("site_settings").select("*"));
  const parsed = parseSettings(settings, language, requestSiteUrl(process.env["SITE_URL"]));
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const urls = await signPaths(supabaseAdmin, "media", [parsed.brand.logo_path, parsed.brand.og_path]);
  return { parsed, urls, admin: supabaseAdmin };
}

export const getInsights = createServerFn({ method: "GET" })
  .inputValidator(z.object({ lang, query: z.string().max(100).default(""), category: z.string().max(80).default(""), page: z.number().int().min(1).max(1000).default(1) }))
  .handler(async ({ data }) => {
    const client = createPublicClient(process.env["SUPABASE_URL"]!, process.env["SUPABASE_PUBLISHABLE_KEY"]!);
    const { parsed, urls, admin } = await context(client, data.lang);
    const dbCategories = unwrap(await client.from("article_categories").select("*").eq("visible", true).order("sort_order"));
    const categories = [...dbCategories, ...fallbackCategories.filter((c) => !dbCategories.some((d) => d.slug === c.slug))];
    const categoryId = data.category ? categories.find((item) => item.slug === data.category)?.id : undefined;
    let query = client.from("articles").select("*", { count: "exact" }).eq("status", "published").eq("visible", true);
    if (categoryId) query = query.eq("category_id", categoryId);
    if (data.query) {
      const safe = data.query.replace(/[%,]/g, " ");
      query = query.or(`title_en.ilike.%${safe}%,title_ar.ilike.%${safe}%,excerpt_en.ilike.%${safe}%,excerpt_ar.ilike.%${safe}%`);
    }
    const result = await query.order("published_at", { ascending: false }).range((data.page - 1) * 6, data.page * 6 - 1);
    const dbArticles = unwrap(result);
    const local = fallbackArticles.filter((a) =>
      !dbArticles.some((d) => d.slug_en === a.slug_en) &&
      (!categoryId || a.category_id === categoryId || categories.find((c) => c.id === categoryId)?.slug === fallbackCategories.find((c) => c.id === a.category_id)?.slug) &&
      (!data.query || `${a.title_en} ${a.title_ar} ${a.excerpt_en} ${a.excerpt_ar}`.toLowerCase().includes(data.query.toLowerCase())));
    const articles = [...dbArticles, ...local].slice(0, 6);
    const featured = data.page === 1 && !data.query && !data.category
      ? articles.find((item) => item.featured) ?? articles[0] ?? null
      : null;
    const authorIds = [...new Set(articles.map((item) => item.author_id).filter((id): id is string => Boolean(id)))];
    const mediaIds = [...new Set(articles.map((item) => item.cover_media_id).filter((id): id is string => Boolean(id)))];
    const authors = authorIds.length ? unwrap(await client.from("founders").select("*").in("id", authorIds)) : [];
    const mediaRows = mediaIds.length ? unwrap(await client.from("media").select("*").in("id", mediaIds)) : [];
    const media = await signMedia(admin, mediaRows);
    return {
      ...parsed, logoUrl: urls.get(parsed.brand.logo_path) ?? "", ogUrl: urls.get(parsed.brand.og_path) ?? "",
      articles, featured, categories, authors, media, total: Math.max(result.count ?? 0, articles.length),
      page: data.page, query: data.query, category: data.category,
    };
  });

export const getArticle = createServerFn({ method: "GET" })
  .inputValidator(z.object({ lang, slug: z.string().min(1).max(180) }))
  .handler(async ({ data }) => {
    const client = createPublicClient(process.env["SUPABASE_URL"]!, process.env["SUPABASE_PUBLISHABLE_KEY"]!);
    const { parsed, urls, admin } = await context(client, data.lang);
    const articleResult = await client.from("articles").select("*").eq(data.lang === "ar" ? "slug_ar" : "slug_en", data.slug).maybeSingle();
    if (articleResult.error) throw new Error("Published content is temporarily unavailable.");
    const localArticle = !articleResult.data ? fallbackArticles.find((a) => a.slug_en === data.slug || a.slug_ar === data.slug) : undefined;
    if (!articleResult.data && !localArticle) return null;
    const article: Tables<"articles"> = (articleResult.data ?? localArticle)!;
    const [categories, authors, serviceLinks, sectorLinks, relatedLinks, documents, downloadSections] = await Promise.all([
      client.from("article_categories").select("*").then((r) => (r.error ? [] : r.data ?? [])),
      client.from("founders").select("*").then((r) => (r.error ? [] : r.data ?? [])),
      client.from("article_services").select("service_id").eq("article_id", article.id).then((r) => (r.error ? [] : r.data ?? [])),
      client.from("article_sectors").select("sector_id").eq("article_id", article.id).then((r) => (r.error ? [] : r.data ?? [])),
      client.from("article_related").select("related_article_id").eq("article_id", article.id).then((r) => (r.error ? [] : r.data ?? [])),
      client.from("documents").select("*").eq("visible", true).order("sort_order").then((r) => (r.error ? [] : r.data ?? [])),
      client.from("sections").select("*").eq("key", "downloads").eq("visible", true).then((r) => (r.error ? [] : r.data ?? [])),
    ]);
    const serviceIds = serviceLinks.map((link) => link.service_id);
    const sectorIds = sectorLinks.map((link) => link.sector_id);
    const relatedIds = relatedLinks.map((link) => link.related_article_id);
    const [services, sectors, related] = await Promise.all([
      serviceIds.length ? client.from("services").select("*").in("id", serviceIds).then((r) => (r.error ? [] : r.data ?? [])) : [],
      sectorIds.length ? client.from("sectors").select("*").in("id", sectorIds).then((r) => (r.error ? [] : r.data ?? [])) : [],
      relatedIds.length ? client.from("articles").select("*").eq("status", "published").in("id", relatedIds).then((r) => (r.error ? [] : r.data ?? [])) : [],
    ]);
    const mediaRows = article.cover_media_id ? unwrap(await client.from("media").select("*").eq("id", article.cover_media_id)) : [];
    const media = await signMedia(admin, mediaRows);
    const documentSigned = await signPaths(admin, "documents", documents.map((doc) => doc.storage_path));
    return {
      ...parsed, logoUrl: urls.get(parsed.brand.logo_path) ?? "", ogUrl: urls.get(parsed.brand.og_path) ?? "",
      article,
      category: categories.find((item) => item.id === article.category_id) ?? null,
      author: authors.find((item) => item.id === article.author_id) ?? null,
      cover: article.cover_media_id ? media[article.cover_media_id] ?? null : null,
      services: services.length ? services : fallbackServices.slice(0, 3),
      sectors: sectors.length ? sectors : fallbackSectors.slice(0, 3),
      related: related.length ? related : fallbackArticles.filter((a) => a.slug_en !== article.slug_en).slice(0, 2),
      documents, downloadSection: downloadSections[0] ?? null,
      documentUrls: Object.fromEntries(documents.map((doc) => [doc.language, documentSigned.get(doc.storage_path) ?? ""])),
    };
  });
