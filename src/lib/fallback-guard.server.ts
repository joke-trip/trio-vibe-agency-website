// Unpublish/hide must actually unpublish.
//
// The public loaders merge code fallback content for any slug missing
// from the published/visible DB result. That also resurrects content
// the owner deliberately unpublished or hid in admin: the row exists
// but is draft/invisible, so the anon query cannot see it and the
// fallback copy shipped anyway (article fast path, insights list,
// home, sitemap and RSS all had this hole).
//
// This guard asks the service-role client (server-only; it can see
// draft rows) which fallback slugs exist in the DB in a non-public
// state. Those slugs are suppressed everywhere. Slugs with no DB row
// at all keep their fallback (current content survives a missing
// seed / DB outage), and any guard failure keeps the fallback too —
// availability first, with the failure logged.
//
// Known limit: hard-deleting a fallback-backed row is indistinguishable
// from "never seeded", so deleted fallback content returns. Unpublish
// or hide instead of deleting fallback-backed rows (documented in
// docs/BACKEND-SECURITY.md); a tombstone table is the future fix if
// hard delete must stick.

import { cachedContent } from "./server-cache";

type GuardTable = "articles" | "services" | "sectors" | "article_categories";

const CONFIG: Record<GuardTable, { slugColumn: string; select: string }> = {
  articles: { slugColumn: "slug_en", select: "slug_en,status,visible" },
  services: { slugColumn: "slug", select: "slug,status,visible" },
  sectors: { slugColumn: "slug", select: "slug,visible" },
  article_categories: { slugColumn: "slug", select: "slug,visible" },
};

type GuardState = { suppressed: Set<string>; present: Set<string>; ok: boolean };

export async function fallbackDbState(
  table: GuardTable,
  slugs: string[],
): Promise<{ suppressed: Set<string>; present: Set<string> }> {
  const unique = [...new Set(slugs.filter(Boolean))].sort();
  if (!unique.length) return { suppressed: new Set(), present: new Set() };
  // Cached per isolate (same TTL as the content it guards): home,
  // insights, sitemap and RSS each re-asked the identical service-role
  // question on every cold load. A failed check (ok=false) is degraded
  // and never pinned for the full TTL; a previous good answer wins
  // over a failed reload (server-cache stale-if-error).
  const state = await cachedContent(
    `fallback-guard|${table}|${unique.join(",")}`,
    () => loadFallbackDbState(table, unique),
    undefined,
    { cacheIf: (value) => value.ok },
  );
  return { suppressed: state.suppressed, present: state.present };
}

async function loadFallbackDbState(table: GuardTable, unique: string[]): Promise<GuardState> {
  try {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { slugColumn, select } = CONFIG[table];
    const { data, error } = await (
      supabaseAdmin.from(table) as never as {
        select: (columns: string) => {
          in: (
            column: string,
            values: string[],
          ) => Promise<{
            data: Record<string, unknown>[] | null;
            error: { message: string } | null;
          }>;
        };
      }
    )
      .select(select)
      .in(slugColumn, unique);
    if (error || !data) {
      if (error)
        console.error(`[fallback-guard] ${table} check failed, keeping fallback:`, error.message);
      return { suppressed: new Set(), present: new Set(), ok: false };
    }
    const suppressed = new Set<string>();
    const present = new Set<string>();
    for (const row of data) {
      const slug = String(row[slugColumn] ?? "");
      if (!slug) continue;
      present.add(slug);
      const isPublic =
        row["visible"] === true && (row["status"] === undefined || row["status"] === "published");
      if (!isPublic) suppressed.add(slug);
    }
    return { suppressed, present, ok: true };
  } catch (error) {
    console.error(`[fallback-guard] ${table} check threw, keeping fallback:`, error);
    return { suppressed: new Set(), present: new Set(), ok: false };
  }
}

export async function suppressedFallbackSlugs(
  table: GuardTable,
  slugs: string[],
): Promise<Set<string>> {
  return (await fallbackDbState(table, slugs)).suppressed;
}
