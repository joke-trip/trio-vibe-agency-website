import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { withFetchTimeout } from "./fetch-timeout";
import { cachedContent } from "./server-cache";
import { SETTINGS_KEYS } from "./settings";
import type { SettingsRow } from "./content.types";

export function createPublicClient(url: string, key: string) {
  return createClient<Database>(url, key, {
    auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => {
        const headers = new Headers(init?.headers);
        if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) {
          headers.delete("Authorization");
        }
        headers.set("apikey", key);
        return fetch(input, withFetchTimeout({ ...init, headers }));
      },
    },
  });
}

export function unwrap<T>(result: {
  data: T | null;
  error: { message: string } | null;
}): NonNullable<T> {
  if (result.error || result.data === null) {
    throw new Error("Published content is temporarily unavailable.");
  }
  return result.data as NonNullable<T>;
}

/** Non-throwing unwrap for public pages: one failing table must not
 *  take down the whole page; callers merge code fallback content. */
export function unwrapOr<T>(
  result: { data: T | null; error: { message: string } | null },
  fallback: T,
): T {
  if (result.error) console.error("[content] query failed, using fallback:", result.error.message);
  return result.error || result.data === null ? fallback : result.data;
}

/** site_settings rows, shared by every public loader in the isolate.
 *  The shell loader and the page loader each queried the same four
 *  rows on every cold SSR (and again on the next page), doubling a
 *  PostgREST round-trip on the exact MISS path behind the 1102s.
 *  One cached read per TTL window now serves shell/home/pages/
 *  insights/seo. An empty result (DB down / RLS) is degraded and is
 *  not pinned for the full TTL (server-cache cacheIf). */
export function loadPublicSettings(): Promise<SettingsRow[]> {
  return cachedContent(
    "site-settings",
    async () => {
      const client = createPublicClient(
        process.env["SUPABASE_URL"]!,
        process.env["SUPABASE_PUBLISHABLE_KEY"]!,
      );
      return unwrapOr(
        await client
          .from("site_settings")
          .select("key,value")
          .in("key", [...SETTINGS_KEYS])
          .limit(SETTINGS_KEYS.length),
        [],
      ) as SettingsRow[];
    },
    undefined,
    { cacheIf: (rows) => rows.length > 0 },
  );
}
