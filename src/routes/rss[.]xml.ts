import { createFileRoute } from "@tanstack/react-router";
import { createPublicClient, unwrap } from "@/lib/public-client.server";
import { localized } from "@/lib/content.types";
import { parseSettings } from "@/lib/settings";
import { fallbackArticles } from "@/lib/fallback-content";
import { configuredSiteUrl, isIndexableSiteUrl } from "@/lib/site-url";

function xml(value: string) { return value.replace(/[<>&"']/g, (char) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;", "'": "&apos;" })[char]!); }

export const Route = createFileRoute("/rss.xml")({
  server: { handlers: { GET: async () => {
    // Pre-domain: no feed items pointing at the temporary host.
    if (!isIndexableSiteUrl(configuredSiteUrl(process.env["SITE_URL"]))) {
      return new Response(`<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>Trio Vibe</title><link>/en/insights</link><description>Articles</description></channel></rss>`, { headers: { "content-type": "application/rss+xml; charset=utf-8", "cache-control": "public, max-age=300" } });
    }
    const client = createPublicClient(process.env["SUPABASE_URL"]!, process.env["SUPABASE_PUBLISHABLE_KEY"]!);
    const now = new Date();
    const safe = async <T,>(p: PromiseLike<T>): Promise<T | []> => { try { return await p; } catch { return []; } };
    const [settingsRows, dbArticles] = await Promise.all([
      safe(client.from("site_settings").select("*").then(unwrap)),
      safe(client.from("articles").select("*").eq("status", "published").eq("visible", true)
        .not("published_at", "is", null).lte("published_at", now.toISOString())
        .order("published_at", { ascending: false }).limit(50).then(unwrap)),
    ]);
    const articles = [...dbArticles, ...fallbackArticles.filter((a) => !dbArticles.some((d) => d.slug_en === a.slug_en))];
    const origin = configuredSiteUrl(process.env["SITE_URL"]);
    const { seo } = parseSettings(settingsRows, "en", origin);
    // Belt and braces: never emit null, future or unparseable pubDates.
    const published = articles.filter((article) => {
      if (!article.published_at) return false;
      const date = new Date(article.published_at);
      return !Number.isNaN(date.getTime()) && date.getTime() <= now.getTime();
    });
    const items = published.flatMap((article) => (["en", "ar"] as const).flatMap((lang) => {
      const slug = lang === "ar" ? article.slug_ar : article.slug_en;
      const title = localized(article, "title", lang);
      if (!slug || !title) return [];
      const link = `${origin}/${lang}/insights/${slug}`;
      return [`<item><title>${xml(title)}</title><link>${xml(link)}</link><guid isPermaLink="true">${xml(link)}</guid><description>${xml(localized(article, "excerpt", lang))}</description><pubDate>${new Date(article.published_at!).toUTCString()}</pubDate><language>${lang}</language></item>`];
    })).join("");
    return new Response(`<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>${xml(seo.title_en)}</title><link>${xml(`${origin}/en/insights`)}</link><description>${xml(seo.description_en)}</description><lastBuildDate>${now.toUTCString()}</lastBuildDate>${items}</channel></rss>`, { headers: { "content-type": "application/rss+xml; charset=utf-8", "cache-control": "public, max-age=300" } });
  } } },
});
