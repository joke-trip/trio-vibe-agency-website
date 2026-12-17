import { createServerFn } from "@tanstack/react-start";
import { validateSeoPathInput } from "./input-validators";
import { cachedContent } from "./server-cache";
import { createPublicClient, loadPublicSettings, unwrapOr } from "./public-client.server";
import { fallbackArticles } from "./fallback-content";
import { suppressedFallbackSlugs } from "./fallback-guard.server";

export { SHORT_REDIRECTS } from "./short-redirects";
import { SHORT_REDIRECTS, languageRedirect } from "./short-redirects";

export const getRedirect = createServerFn({ method: "GET" })
  .inputValidator(validateSeoPathInput)
  .handler(async ({ data }) => {
    const staticMatch =
      SHORT_REDIRECTS[data.path.replace(/\/$/, "") || "/"] ?? languageRedirect(data.path);
    if (staticMatch) return { new_path: staticMatch, status_code: 301 };
    // Cached (incl. negative) so crawler 404 probes don't each hit
    // PostgREST; bounded map in server-cache caps key growth.
    return cachedContent(`redirect|${data.path}`, async () => {
      try {
        const client = createPublicClient(
          process.env["SUPABASE_URL"]!,
          process.env["SUPABASE_PUBLISHABLE_KEY"]!,
        );
        const result = await client
          .from("redirects")
          .select("new_path,status_code")
          .eq("old_path", data.path)
          .eq("visible", true)
          .maybeSingle();
        if (!result.error && result.data) return result.data;
      } catch {
        /* static short redirects must survive a DB outage */
      }
      return null;
    });
  });

export const getSitemapContent = createServerFn({ method: "GET" }).handler(async () =>
  cachedContent("sitemap", loadSitemapContent),
);

async function loadSitemapContent() {
  const client = createPublicClient(
    process.env["SUPABASE_URL"]!,
    process.env["SUPABASE_PUBLISHABLE_KEY"]!,
  );
  const guardPromise = suppressedFallbackSlugs(
    "articles",
    fallbackArticles.map((a) => a.slug_en),
  );
  const [sections, services, sectors, articles] = await Promise.all([
    client
      .from("sections")
      .select("key,updated_at")
      .eq("visible", true)
      .then((r) => unwrapOr(r, [])),
    client
      .from("services")
      .select("slug,updated_at")
      .eq("status", "published")
      .eq("visible", true)
      .then((r) => unwrapOr(r, [])),
    client
      .from("sectors")
      .select("slug,updated_at")
      .eq("visible", true)
      .then((r) => unwrapOr(r, [])),
    client
      .from("articles")
      .select("slug_en,slug_ar,updated_at,published_at")
      .eq("status", "published")
      .eq("visible", true)
      .lte("published_at", new Date().toISOString())
      .then((r) => unwrapOr(r, [])),
  ]);
  // The 48 long-form articles live in fallback-content with no verified
  // publish date; a published_at filter alone drops them from the
  // sitemap. Merge them with both language slugs (no invented dates:
  // published_at stays null, updated_at is the fallback row's own).
  const suppressed = await guardPromise;
  const merged = [
    ...articles,
    ...fallbackArticles
      .filter((a) => !suppressed.has(a.slug_en) && !articles.some((d) => d.slug_en === a.slug_en))
      .map((a) => ({
        slug_en: a.slug_en,
        slug_ar: a.slug_ar,
        updated_at: a.updated_at,
        published_at: a.published_at,
      })),
  ];
  return { sections, services, sectors, articles: merged };
}

export const getRssContent = createServerFn({ method: "GET" }).handler(async () =>
  cachedContent("rss", loadRssContent),
);

async function loadRssContent() {
  const client = createPublicClient(
    process.env["SUPABASE_URL"]!,
    process.env["SUPABASE_PUBLISHABLE_KEY"]!,
  );
  const guardPromise = suppressedFallbackSlugs(
    "articles",
    fallbackArticles.map((a) => a.slug_en),
  );
  const [settings, articles] = await Promise.all([
    loadPublicSettings(),
    client
      .from("articles")
      .select("slug_en,slug_ar,title_en,title_ar,excerpt_en,excerpt_ar,published_at,updated_at")
      .eq("status", "published")
      .eq("visible", true)
      .not("published_at", "is", null)
      .lte("published_at", new Date().toISOString())
      .order("published_at", { ascending: false })
      .limit(50)
      .then((r) => unwrapOr(r, [])),
  ]);
  // RSS needs a real pubDate, so undated long-form articles stay out
  // rather than getting an invented date; dated fallback articles merge
  // in and the feed is newest-first across both sources.
  const suppressed = await guardPromise;
  const merged = [
    ...articles,
    ...fallbackArticles.filter(
      (a) =>
        a.published_at &&
        !suppressed.has(a.slug_en) &&
        !articles.some((d) => d.slug_en === a.slug_en),
    ),
  ]
    .sort((a, b) => Date.parse(b.published_at ?? "") - Date.parse(a.published_at ?? ""))
    .slice(0, 50);
  return { settings, articles: merged };
}
