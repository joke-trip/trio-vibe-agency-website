import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { withFetchTimeout } from "./fetch-timeout";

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

export function unwrap<T>(result: { data: T | null; error: { message: string } | null }): NonNullable<T> {
  if (result.error || result.data === null) {
    throw new Error("Published content is temporarily unavailable.");
  }
  return result.data as NonNullable<T>;
}

/** Non-throwing unwrap for public pages: one failing table must not
 *  take down the whole page; callers merge code fallback content. */
export function unwrapOr<T>(result: { data: T | null; error: { message: string } | null }, fallback: T): T {
  if (result.error) console.error("[content] query failed, using fallback:", result.error.message);
  return result.error || result.data === null ? fallback : result.data;
}
