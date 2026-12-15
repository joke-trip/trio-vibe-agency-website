import { createFileRoute } from "@tanstack/react-router";
import { verifyDocumentSignature } from "@/lib/media.server";
import { r2Download } from "@/lib/r2.server";

export const Route = createFileRoute("/api/documents/$")({
  server: {
    handlers: {
      GET: async ({ request, params }) => {
        try {
          const url = new URL(request.url);
          const path = decodeURIComponent(params._splat ?? "");
          const ok = await verifyDocumentSignature(path, url.searchParams.get("exp") ?? "", url.searchParams.get("sig") ?? "");
          if (!ok) return new Response("Forbidden", { status: 403 });
          return await r2Download("documents", path);
        } catch (error) {
          console.error("document download failed", error);
          return new Response(`Document error: ${error instanceof Error ? error.message : String(error)}`, { status: 500 });
        }
      },
    },
  },
});
