import { createFileRoute } from "@tanstack/react-router";
import { configuredSiteUrl, isIndexableSiteUrl } from "@/lib/site-url";

export const Route = createFileRoute("/robots.txt")({
  server: {
    handlers: {
      GET: () => {
        const origin = configuredSiteUrl(process.env["SITE_URL"]);
        const indexable = isIndexableSiteUrl(origin);
        // Pre-domain (temporary host): allow crawling so the noindex
        // meta is seen, but advertise no sitemap and no canonical host.
        const sitemap = indexable ? `\nSitemap: ${origin}/sitemap.xml\n` : "";
        return new Response(
          `User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /auth\nDisallow: /api/\nDisallow: /*?preview=\n${sitemap}`,
          {
            headers: {
              "content-type": "text/plain; charset=utf-8",
              "cache-control": "public, max-age=3600, stale-while-revalidate=86400",
            },
          },
        );
      },
    },
  },
});
