import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { createPublicClient, unwrap } from "./public-client.server";

export const getRedirect = createServerFn({ method: "GET" })
  .inputValidator(z.object({ path: z.string().max(500) }))
  .handler(async ({ data }) => {
    const client = createPublicClient(process.env["SUPABASE_URL"]!, process.env["SUPABASE_PUBLISHABLE_KEY"]!);
    const result = await client.from("redirects").select("new_path,status_code").eq("old_path", data.path).eq("visible", true).maybeSingle();
    if (result.error) return null;
    return result.data;
  });

export const getSitemapContent = createServerFn({ method: "GET" }).handler(async () => {
  const client = createPublicClient(process.env["SUPABASE_URL"]!, process.env["SUPABASE_PUBLISHABLE_KEY"]!);
  const [sections, services, sectors, articles] = await Promise.all([
    client.from("sections").select("key,updated_at").eq("visible", true).then(unwrap),
    client.from("services").select("slug,updated_at").eq("status", "published").eq("visible", true).then(unwrap),
    client.from("sectors").select("slug,updated_at").eq("visible", true).then(unwrap),
    client.from("articles").select("slug_en,slug_ar,updated_at,published_at").eq("status", "published").eq("visible", true).lte("published_at", new Date().toISOString()).then(unwrap),
  ]);
  return { sections, services, sectors, articles };
});

export const getRssContent = createServerFn({ method: "GET" }).handler(async () => {
  const client = createPublicClient(process.env["SUPABASE_URL"]!, process.env["SUPABASE_PUBLISHABLE_KEY"]!);
  const [settings, articles] = await Promise.all([
    client.from("site_settings").select("*").then(unwrap),
    client.from("articles").select("*").eq("status", "published").eq("visible", true).not("published_at", "is", null).lte("published_at", new Date().toISOString()).order("published_at", { ascending: false }).limit(50).then(unwrap),
  ]);
  return { settings, articles };
});
