import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { createPublicClient, unwrap } from "./public-client.server";
import { parseSettings } from "./settings";
import { signPaths } from "./media.server";
import { requestSiteUrl } from "./server-context";

export const getShellContent = createServerFn({ method: "GET" })
  .inputValidator(z.object({ lang: z.enum(["en", "ar"]) }))
  .handler(async ({ data }) => {
    const client = createPublicClient(process.env["SUPABASE_URL"]!, process.env["SUPABASE_PUBLISHABLE_KEY"]!);
    const settings = unwrap(await client.from("site_settings").select("*"));
    const parsed = parseSettings(settings, data.lang, requestSiteUrl(process.env["SITE_URL"]));
    const paths = [parsed.brand.logo_path, parsed.brand.og_path].filter(Boolean);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const signed = await signPaths(supabaseAdmin, "media", paths);
    return {
      ...parsed,
      logoUrl: signed.get(parsed.brand.logo_path) ?? "",
      ogUrl: signed.get(parsed.brand.og_path) ?? "",
    };
  });
