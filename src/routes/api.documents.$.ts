import { createFileRoute } from "@tanstack/react-router";
import { verifyDocumentSignature } from "@/lib/media.server";
import { r2Download } from "@/lib/r2.server";

export const Route = createFileRoute("/api/documents/$")({
  server: {
    handlers: {
      GET: async ({ request, params }) => {
        const url = new URL(request.url);
        const path = params._splat ?? "";
        const ok = await verifyDocumentSignature(path, url.searchParams.get("exp") ?? "", url.searchParams.get("sig") ?? "");
        if (!ok) return new Response("Forbidden", { status: 403 });
        return r2Download("documents", path);
      },
    },
  },
});
