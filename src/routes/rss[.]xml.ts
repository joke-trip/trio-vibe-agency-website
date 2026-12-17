import { createFileRoute } from "@tanstack/react-router";
import { createPublicClient, unwrap } from "@/lib/public-client.server";
import { localized } from "@/lib/content.types";
import { parseSettings, SETTINGS_KEYS } from "@/lib/settings";
import { cachedContent } from "@/lib/server-cache";
import { fallbackArticles } from "@/lib/fallback-content";
import { configuredSiteUrl, isIndexableSiteUrl } from "@/lib/site-url";
import { suppressedFallbackSlugs } from "@/lib/fallback-guard.server";

function xml(value: string) {
  return value.replace(
    /[<>&"']/g,
    (char) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;", "'": "&apos;" })[char]!,
  );
}

const CACHE = "public, max-age=0, must-revalidate";

// One language per feed: /rss.xml is English, /rss.xml?lang=ar is
// Arabic. The old feed interleaved both languages, so every article
// appeared twice and readers could not subscribe to one language.
export const Route = createFileRoute("/rss.xml")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const lang = new URL(request.url).searchParams.get("lang") === "ar" ? "ar" : "en";
        // Pre-domain: no feed items pointing at the temporary host.
        if (!isIndexableSiteUrl(configuredSiteUrl(process.env["SITE_URL"]))) {
          return new Response(
            `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>Trio Vibe</title><link>/${lang}/insights</link><description>Articles</description><language>${lang}</language></channel></rss>`,
            {
              headers: {
                "content-type": "application/rss+xml; charset=utf-8",
                "cache-control": CACHE,
              },
            },
          );
        }
        const origin = configuredSiteUrl(process.env["SITE_URL"]);
        const body = await cachedContent(
          `rss-body|${lang}|${origin}`,
          () => buildRssBody(lang, origin),
          undefined,
          { cacheIf: (value) => value.includes("<item>") },
        );
        return new Response(body, {
          headers: { "content-type": "application/rss+xml; charset=utf-8", "cache-control": CACHE },
        });
      },
    },
  },
});

async function buildRssBody(lang: "en" | "ar", origin: string): Promise<string> {
  const client = createPublicClient(
    process.env["SUPABASE_URL"]!,
    process.env["SUPABASE_PUBLISHABLE_KEY"]!,
  );
  const now = new Date();
  const safe = async <T>(p: PromiseLike<T>): Promise<T | []> => {
    try {
      return await p;
    } catch {
      return [];
    }
  };
  const guardPromise = suppressedFallbackSlugs(
    "articles",
    fallbackArticles.map((a) => a.slug_en),
  );
  const [settingsRows, dbArticles] = await Promise.all([
    safe(
      client
        .from("site_settings")
        .select("key,value,created_at,updated_at")
        .in("key", [...SETTINGS_KEYS])
        .limit(SETTINGS_KEYS.length)
        .then(unwrap),
    ),
    safe(
      client
        .from("articles")
        .select("slug_en,slug_ar,title_en,title_ar,excerpt_en,excerpt_ar,published_at,updated_at")
        .eq("status", "published")
        .eq("visible", true)
        .not("published_at", "is", null)
        .lte("published_at", now.toISOString())
        .order("published_at", { ascending: false })
        .limit(50)
        .then(unwrap),
    ),
  ]);
  const suppressed = await guardPromise;
  const articles = [
    ...dbArticles,
    ...fallbackArticles.filter(
      (a) => !suppressed.has(a.slug_en) && !dbArticles.some((d) => d.slug_en === a.slug_en),
    ),
  ];
  const { seo } = parseSettings(settingsRows, lang, origin);
  // Belt and braces: never emit null, future or unparseable pubDates.
  const published = articles
    .filter((article) => {
      if (!article.published_at) return false;
      const date = new Date(article.published_at);
      return !Number.isNaN(date.getTime()) && date.getTime() <= now.getTime();
    })
    .sort((a, b) => Date.parse(b.published_at!) - Date.parse(a.published_at!))
    .slice(0, 50);
  const items = published
    .flatMap((article) => {
      const slug = lang === "ar" ? article.slug_ar : article.slug_en;
      const title = localized(article, "title", lang);
      if (!slug || !title) return [];
      const link = `${origin}/${lang}/insights/${encodeURIComponent(slug)}`;
      return [
        `<item><title>${xml(title)}</title><link>${xml(link)}</link><guid isPermaLink="true">${xml(link)}</guid><description>${xml(localized(article, "excerpt", lang))}</description><pubDate>${new Date(article.published_at!).toUTCString()}</pubDate></item>`,
      ];
    })
    .join("");
  // lastBuildDate is the newest item's date, not render time: a
  // per-render timestamp changed the feed body (and its ETag) on
  // every request, so revalidation could never answer 304.
  const lastBuild = published[0]
    ? new Date(published[0].published_at!).toUTCString()
    : now.toUTCString();
  const self = `${origin}/rss.xml${lang === "ar" ? "?lang=ar" : ""}`;
  const channelTitle = lang === "ar" ? seo.title_ar : seo.title_en;
  const channelDescription = lang === "ar" ? seo.description_ar : seo.description_en;
  return `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>${xml(channelTitle)}</title><link>${xml(`${origin}/${lang}/insights`)}</link><description>${xml(channelDescription)}</description><language>${lang}</language><atom:link href="${xml(self)}" rel="self" type="application/rss+xml"/><lastBuildDate>${lastBuild}</lastBuildDate>${items}</channel></rss>`;
}
