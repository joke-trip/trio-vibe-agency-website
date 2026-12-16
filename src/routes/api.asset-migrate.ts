import { createFileRoute } from "@tanstack/react-router";
import { r2Put } from "@/lib/r2.server";

// TEMPORARY one-shot migration endpoint: copies public/ site assets into
// R2 (site/v1/…) so the Worker stops shipping 56MB of static files.
// Auth is a single-use bearer token whose SHA-256 only lives here; the
// route is gutted to 410 in the follow-up commit once verified.
const TOKEN_SHA256 = "ca69544b49368047a0a9e2b9822d30fe3ffaab2759a345670a35748e97017165";
const PREFIXES = ["site/v1/brand/", "site/v1/brand-logos/", "site/v1/case-studies/", "site/v1/articles/", "site/v1/client-logos/"];

async function sha256Hex(value: string) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

export const Route = createFileRoute("/api/asset-migrate")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const auth = request.headers.get("authorization") ?? "";
        if (!auth.startsWith("Bearer ") || (await sha256Hex(auth.slice(7))) !== TOKEN_SHA256) {
          return new Response("Forbidden", { status: 403 });
        }
        // Batch multipart: field name = R2 key, value = file bytes.
        const form = await request.formData();
        let count = 0;
        let bytes = 0;
        for (const [, value] of form.entries()) {
          if (typeof value === "string") continue;
          const key = value.name;
          if (!PREFIXES.some((p) => key.startsWith(p)) || key.includes("..") || key.length > 220) {
            return new Response("Bad key", { status: 400 });
          }
          const body = await value.arrayBuffer();
          if (!body.byteLength || body.byteLength > 8 * 1024 * 1024) {
            return new Response("Bad size", { status: 400 });
          }
          const type = key.endsWith(".mp4") ? "video/mp4" : "image/svg+xml";
          await r2Put("media", key, body, type);
          count++;
          bytes += body.byteLength;
        }
        return Response.json({ ok: true, count, bytes });
      },
    },
  },
});
