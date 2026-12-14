// Server-side reads for the work case pages, so the route file never imports a
// .server module and the public key stays on the server.
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { createPublicClient } from "./public-client.server";
import { loadWorkCase } from "./work-content";

export const getWorkCase = createServerFn({ method: "GET" })
  .inputValidator(z.object({ slug: z.string().min(1).max(120) }))
  .handler(async ({ data }) => {
    const client = createPublicClient(process.env["SUPABASE_URL"]!, process.env["SUPABASE_PUBLISHABLE_KEY"]!);
    return loadWorkCase(client, data.slug);
  });
