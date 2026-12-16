import { createFileRoute } from "@tanstack/react-router";

// One-shot R2 asset migration finished 2026-12-16; endpoint retired.
export const Route = createFileRoute("/api/asset-migrate")({
  server: {
    handlers: {
      POST: async () => new Response("Gone", { status: 410 }),
    },
  },
});
