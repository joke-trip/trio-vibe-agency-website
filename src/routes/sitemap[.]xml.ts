import { createFileRoute } from "@tanstack/react-router";
import { createPublicClient, unwrap } from "@/lib/public-client.server";

function escapeXml(value: string) { return value.replace(/[<>&"']/g, (char) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;", "'": "&apos;" })[char]!); }
function latest(rows: { updated_at: string }[]) { return rows.map((row) => row.updated_at).sort().at(-1); }

export const Route = createFileRoute("/sitemap.xml")({
  server: { handlers: { GET: async ({ request }) => {
    const client = createPublicClient(process.env["SUPABASE_URL"]!, process.env["SUPABASE_PUBLISHABLE_KEY"]!);
    const [sections, services, sectors, articles, portfolio] = await Promise.all([
      client.from("sections").select("key,updated_at").eq("visible", true).then(unwrap),
      client.from("services").select("slug,updated_at").eq("status", "published").eq("visible", true).then(unwrap),
      client.from("sectors").select("slug,updated_at").eq("visible", true).then(unwrap),
      client.from("articles").select("slug_en,slug_ar,category_id,updated_at,published_at").eq("status", "published").eq("visible", true).lte("published_at", new Date().toISOString()).then(unwrap),
      client.from("portfolio_items").select("updated_at").eq("visible", true).then(unwrap),
    ]);
    const origin = (process.env["SITE_URL"] || new URL(request.url).origin).replace(/\/$/, "");
    const urls: { path: string; modified?: string }[] = [];
    for (const lang of ["en", "ar"] as const) {
      const homeDate = latest(sections); const workDate = latest(portfolio); const contactDate = sections.find((row) => row.key === "contact")?.updated_at; const insightsDate = latest(articles.map((article) => ({ updated_at: article.updated_at })));
      urls.push({ path: `/${lang}`, ...(homeDate ? { modified: homeDate } : {}) }, { path: `/${lang}/work`, ...(workDate ? { modified: workDate } : {}) }, { path: `/${lang}/contact`, ...(contactDate ? { modified: contactDate } : {}) }, { path: `/${lang}/insights`, ...(insightsDate ? { modified: insightsDate } : {}) });
      services.forEach((service) => urls.push({ path: `/${lang}/services/${service.slug}`, modified: service.updated_at }));
      sectors.forEach((sector) => urls.push({ path: `/${lang}/work/${sector.slug}`, modified: sector.updated_at }));
      articles.forEach((article) => urls.push({ path: `/${lang}/insights/${lang === "ar" ? article.slug_ar : article.slug_en}`, modified: article.updated_at }));
    }
    const body = `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.map((url) => `<url><loc>${escapeXml(`${origin}${url.path}`)}</loc>${url.modified ? `<lastmod>${url.modified.slice(0, 10)}</lastmod>` : ""}</url>`).join("")}</urlset>`;
    return new Response(body, { headers: { "content-type": "application/xml; charset=utf-8", "cache-control": "public, max-age=300" } });
  } } },
});
