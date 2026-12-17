import { createFileRoute } from "@tanstack/react-router";
import { createPublicClient } from "@/lib/public-client.server";
import {
  categoryAlias,
  fallbackArticles,
  fallbackCategories,
  fallbackSectors,
  fallbackServices,
} from "@/lib/fallback-content";
import { marketSlugs } from "@/lib/master-audit-content";
import { configuredSiteUrl, isIndexableSiteUrl } from "@/lib/site-url";
import { suppressedFallbackSlugs } from "@/lib/fallback-guard.server";
import { cachedContent } from "@/lib/server-cache";
import { CODE_CONTENT_UPDATED_AT } from "@/lib/seo-text";

function escapeXml(value: string) {
  return value.replace(
    /[<>&"']/g,
    (char) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;", "'": "&apos;" })[char]!,
  );
}
function latest(rows: { updated_at: string | null }[]) {
  return rows
    .map((row) => row.updated_at)
    .filter(
      (value): value is string => typeof value === "string" && !Number.isNaN(Date.parse(value)),
    )
    .sort()
    .at(-1);
}
// lastmod floor: article/service/sector/category pages merge
// code-resident copy (og-* catalogues, fallback bodies) over DB rows,
// and that copy changed on CODE_CONTENT_UPDATED_AT even where the DB
// row's updated_at is an old seed date (194 stale lastmods,
// 2026-12-16 review). Flooring at the code date is the real source;
// bump CODE_CONTENT_UPDATED_AT when that copy changes.
// Newest real content date among the given sources; code-resident
// pages floor at CODE_CONTENT_UPDATED_AT instead of borrowing an
// unrelated table's updated_at (pricing/privacy/terms used to report
// whenever a home section was last edited, however stale that was).
function newest(...values: (string | null | undefined)[]) {
  return values
    .filter(
      (value): value is string => typeof value === "string" && !Number.isNaN(Date.parse(value)),
    )
    .sort()
    .at(-1);
}
function lastmod(value?: string | null) {
  return value && !Number.isNaN(Date.parse(value))
    ? `<lastmod>${value.slice(0, 10)}</lastmod>`
    : "";
}
// A missing/failing table must not take the whole sitemap down.
async function safe<T>(
  query: PromiseLike<{ data: T[] | null; error: { message: string } | null }>,
): Promise<T[]> {
  try {
    const { data, error } = await query;
    return error || !data ? [] : data;
  } catch {
    return [];
  }
}

type Entry = { en: string; ar: string; modified?: string | null | undefined };

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () => {
        // Pre-domain: no sitemap URLs on the temporary host.
        if (!isIndexableSiteUrl(configuredSiteUrl(process.env["SITE_URL"]))) {
          return new Response(
            `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"></urlset>`,
            {
              headers: {
                "content-type": "application/xml; charset=utf-8",
                "cache-control": "public, max-age=0, must-revalidate",
              },
            },
          );
        }
        const origin = configuredSiteUrl(process.env["SITE_URL"]);
        const body = await cachedContent(
          `sitemap-body|${origin}`,
          () => buildSitemapBody(origin),
          undefined,
          { cacheIf: (value) => value.includes("<url>") },
        );
        return new Response(body, {
          headers: {
            "content-type": "application/xml; charset=utf-8",
            "cache-control": "public, max-age=0, must-revalidate",
          },
        });
      },
    },
  },
});

async function buildSitemapBody(origin: string): Promise<string> {
  const client = createPublicClient(
    process.env["SUPABASE_URL"]!,
    process.env["SUPABASE_PUBLISHABLE_KEY"]!,
  );
  const now = new Date().toISOString();
  const guardPromise = Promise.all([
    suppressedFallbackSlugs(
      "articles",
      fallbackArticles.map((a) => a.slug_en),
    ),
    suppressedFallbackSlugs(
      "services",
      fallbackServices.map((f) => f.slug),
    ),
    suppressedFallbackSlugs(
      "sectors",
      fallbackSectors.map((f) => f.slug),
    ),
  ]);
  const [sections, services, sectors, articles, categories, portfolio] = await Promise.all([
    safe(client.from("sections").select("key,updated_at").eq("visible", true).limit(64)),
    safe(
      client
        .from("services")
        .select("slug,updated_at")
        .eq("status", "published")
        .eq("visible", true)
        .limit(256),
    ),
    safe(client.from("sectors").select("slug,updated_at").eq("visible", true).limit(64)),
    safe(
      client
        .from("articles")
        .select("slug_en,slug_ar,category_id,updated_at,published_at")
        .eq("status", "published")
        .eq("visible", true)
        .or(`published_at.is.null,published_at.lte.${now}`)
        .limit(1000),
    ),
    safe(
      client.from("article_categories").select("id,slug,updated_at").eq("visible", true).limit(128),
    ),
    safe(client.from("portfolio_items").select("updated_at").eq("visible", true).limit(1000)),
  ]);
  const published = articles.filter(
    (article) =>
      (!article.published_at || Date.parse(article.published_at) <= Date.now()) &&
      article.slug_en &&
      article.slug_ar,
  );
  const entries: Entry[] = [
    { en: "/en", ar: "/ar", modified: newest(latest(sections), CODE_CONTENT_UPDATED_AT) },
    {
      en: "/en/work",
      ar: "/ar/work",
      modified: newest(latest(portfolio), CODE_CONTENT_UPDATED_AT),
    },
    {
      en: "/en/services",
      ar: "/ar/services",
      modified: newest(latest(services), CODE_CONTENT_UPDATED_AT),
    },
    {
      en: "/en/about",
      ar: "/ar/about",
      modified: newest(latest(sections), CODE_CONTENT_UPDATED_AT),
    },
    { en: "/en/pricing", ar: "/ar/pricing", modified: CODE_CONTENT_UPDATED_AT },
    { en: "/en/privacy", ar: "/ar/privacy", modified: CODE_CONTENT_UPDATED_AT },
    { en: "/en/terms", ar: "/ar/terms", modified: CODE_CONTENT_UPDATED_AT },
    {
      en: "/en/contact",
      ar: "/ar/contact",
      modified: newest(
        sections.find((row) => row.key === "contact")?.updated_at,
        CODE_CONTENT_UPDATED_AT,
      ),
    },
  ];
  const [suppressedArticles, suppressedServices, suppressedSectors] = await guardPromise;
  const allArticles = [
    ...published,
    ...fallbackArticles
      .filter(
        (a) =>
          !suppressedArticles.has(a.slug_en) && !published.some((p) => p.slug_en === a.slug_en),
      )
      .map((a) => ({
        slug_en: a.slug_en,
        slug_ar: a.slug_ar,
        category_id: a.category_id,
        updated_at: a.updated_at,
        published_at: a.published_at,
      })),
  ];
  const allCategories = [
    ...categories,
    ...fallbackCategories.filter((c) => !categories.some((d) => d.slug === c.slug)),
  ];
  if (allArticles.length) {
    const published = allArticles;
    const categories = allCategories;
    entries.push({
      en: "/en/insights",
      ar: "/ar/insights",
      modified: newest(latest(published), CODE_CONTENT_UPDATED_AT),
    });
    // Canonical category slugs only. DB rows may still carry legacy
    // slugs (brand12, performance2026, marketing-strategy...) whose
    // category URLs redirect, while the canonical pages they redirect
    // to were missing from the sitemap. Resolve every article's
    // category through the alias map — DB id, fallback id, or the
    // fallback catalogue entry for the same slug — and emit each
    // canonical category that actually has articles, once.
    const slugByCategoryId = new Map(
      categories.map((c) => [c.id, categoryAlias[c.slug] ?? c.slug]),
    );
    const fallbackSlugByArticle = new Map(
      fallbackArticles.map((a) => [
        a.slug_en,
        fallbackCategories.find((c) => c.id === a.category_id)?.slug,
      ]),
    );
    const categoryModified = new Map<string, string | null | undefined>();
    for (const article of published) {
      const slug =
        (article.category_id ? slugByCategoryId.get(article.category_id) : undefined) ??
        fallbackSlugByArticle.get(article.slug_en);
      if (!slug) continue;
      const current = categoryModified.get(slug);
      if (!current || (article.updated_at && article.updated_at > current))
        categoryModified.set(slug, article.updated_at);
    }
    // Fallback categories with catalogue articles exist as pages even
    // when every article also has a DB row under a legacy category.
    for (const category of fallbackCategories) {
      if (
        fallbackArticles.some((a) => a.category_id === category.id) &&
        !categoryModified.has(category.slug)
      ) {
        categoryModified.set(category.slug, category.updated_at);
      }
    }
    for (const [slug, modified] of categoryModified) {
      entries.push({
        en: `/en/insights/category/${slug}`,
        ar: `/ar/insights/category/${slug}`,
        modified: newest(modified, CODE_CONTENT_UPDATED_AT),
      });
    }
    published.forEach((article) =>
      entries.push({
        en: `/en/insights/${encodeURIComponent(article.slug_en)}`,
        ar: `/ar/insights/${encodeURIComponent(article.slug_ar)}`,
        modified: newest(article.updated_at, article.published_at, CODE_CONTENT_UPDATED_AT),
      }),
    );
  }
  const serviceSlugs = new Set([
    ...services.map((s) => s.slug),
    ...fallbackServices.filter((s) => !suppressedServices.has(s.slug)).map((s) => s.slug),
  ]);
  serviceSlugs.forEach((slug) =>
    entries.push({
      en: `/en/services/${slug}`,
      ar: `/ar/services/${slug}`,
      modified: newest(
        services.find((s) => s.slug === slug)?.updated_at,
        fallbackServices.find((s) => s.slug === slug)?.updated_at,
        CODE_CONTENT_UPDATED_AT,
      ),
    }),
  );
  const sectorSlugs = new Set([
    ...sectors.map((s) => s.slug),
    ...fallbackSectors.filter((s) => !suppressedSectors.has(s.slug)).map((s) => s.slug),
  ]);
  sectorSlugs.forEach((slug) =>
    entries.push({
      en: `/en/work/${slug}`,
      ar: `/ar/work/${slug}`,
      modified: newest(
        sectors.find((s) => s.slug === slug)?.updated_at,
        fallbackSectors.find((s) => s.slug === slug)?.updated_at,
        CODE_CONTENT_UPDATED_AT,
      ),
    }),
  );
  marketSlugs.forEach((slug) =>
    entries.push({
      en: `/en/markets/${slug}`,
      ar: `/ar/markets/${slug}`,
      modified: CODE_CONTENT_UPDATED_AT,
    }),
  );
  [
    "mcc-security",
    "monme-cafe",
    "intext-contracting",
    "mambo-juices",
    "go-egypt-app",
    "rokaya-jaheen",
    "al-dhafrah-rental",
    "cainira-natural",
    "savoury-hospitality",
    "kgy-pastry",
    "zoser-tech-egypt",
    "proenglish-uae",
    "rsa-plus-qatar",
    "99-general-trading-uae",
    "dotlynx-integrated-digital-growth",
    "egypt-national-expo",
    "ta-vie-fashion",
    "life-ev",
    "onestop-training",
    "new-life-clinics",
  ].forEach((slug) =>
    entries.push({
      en: `/en/work/case/${slug}`,
      ar: `/ar/work/case/${slug}`,
      modified: newest(latest(portfolio), CODE_CONTENT_UPDATED_AT),
    }),
  );

  const urlXml = (entry: Entry, lang: "en" | "ar") => {
    const alternates =
      (["en", "ar"] as const)
        .map(
          (alt) =>
            `<xhtml:link rel="alternate" hreflang="${alt}" href="${escapeXml(`${origin}${entry[alt]}`)}"/>`,
        )
        .join("") +
      `<xhtml:link rel="alternate" hreflang="x-default" href="${escapeXml(`${origin}${entry.ar}`)}"/>`;
    return `<url><loc>${escapeXml(`${origin}${entry[lang]}`)}</loc>${alternates}${lastmod(entry.modified)}</url>`;
  };
  // One entry per canonical path: no duplicated root/home or category
  // rows when DB and fallback sources overlap.
  const unique = [
    ...new Map(entries.filter((e) => e.en !== "/" && e.ar !== "/").map((e) => [e.en, e])).values(),
  ];
  return `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">${unique.map((entry) => urlXml(entry, "en") + urlXml(entry, "ar")).join("")}</urlset>`;
}
