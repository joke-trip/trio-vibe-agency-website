import { createFileRoute } from "@tanstack/react-router";

// Web app manifest (was 404 and unlinked). Icons reuse the versioned
// brand logo; colors match the root shell background (#050403).
export const Route = createFileRoute("/manifest.webmanifest")({
  server: {
    handlers: {
      GET: () =>
        new Response(
          JSON.stringify({
            name: "Trio Vibe — Marketing & Design Agency",
            short_name: "Trio Vibe",
            description:
              "Brand identity, content systems and performance campaigns for brands in Egypt, Saudi Arabia and the UAE.",
            lang: "ar",
            dir: "rtl",
            start_url: "/ar",
            scope: "/",
            display: "standalone",
            background_color: "#050403",
            theme_color: "#050403",
            icons: [
              {
                src: "/brand/trio-vibe-icon-192.png",
                sizes: "192x192",
                type: "image/png",
                purpose: "any",
              },
              {
                src: "/brand/trio-vibe-icon-512.png",
                sizes: "512x512",
                type: "image/png",
                purpose: "any",
              },
              {
                src: "/brand/trio-vibe-logo-v3.svg",
                sizes: "any",
                type: "image/svg+xml",
                purpose: "any",
              },
            ],
          }),
          {
            headers: {
              "content-type": "application/manifest+json; charset=utf-8",
              "cache-control": "public, max-age=86400, stale-while-revalidate=604800",
            },
          },
        ),
    },
  },
});
