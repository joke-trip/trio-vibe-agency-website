import { createFileRoute } from "@tanstack/react-router";
// Stable public URL; a fresh signed URL is minted per request so the
// link baked into pages never expires. documents bucket stays private.
export const Route = createFileRoute("/downloads/$file")({
  server: {
    handlers: {
      GET: async ({ params }) => {
        const lang =
          params.file === "trio-vibe-content-plan-ar.pdf"
            ? "ar"
            : params.file === "trio-vibe-content-plan-en.pdf"
              ? "en"
              : null;
        if (!lang) return new Response("Not found", { status: 404 });
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const { resolvePaths } = await import("@/lib/media.server");
        const urls = await resolvePaths(
          supabaseAdmin,
          "documents",
          [`content-plan/trio-vibe-content-plan-${lang}.pdf`],
          600,
        );
        const url = urls.get(`content-plan/trio-vibe-content-plan-${lang}.pdf`);
        if (!url) return new Response("Unavailable", { status: 503 });
        return Response.redirect(url, 302);
      },
    },
  },
});
