// One-time import of the built-in copy into the Phase B tables.
//
// Admin only, and idempotent: every insert ignores duplicates and nothing is
// ever updated, so running it twice cannot duplicate a row and cannot undo an
// edit made in the admin afterwards.
//
// Each table gets its own row builder and its own conflict target here. There
// is deliberately no fallback: a table that is not listed cannot be imported,
// and a wrong conflict target fails the import-columns test instead of the
// production insert.
import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { describeError } from "@/lib/log-error";
import {
  clientLogoRows,
  testimonialRows,
  workCaseGalleryRows,
  workCaseMetricRows,
  workCaseRows,
  workCaseSectionRows,
  workCaseStepRows,
} from "@/lib/content-seed";

type AuthContext = { supabase: any; userId: string; claims: Record<string, unknown> };

export type ImportSpec = {
  table: string;
  rows: () => Record<string, unknown>[];
  /** Column list for ON CONFLICT, or null when the table has no natural key. */
  conflict: string | null;
  /** Seed only when the table has no rows, for tables without a natural key. */
  seedOnlyWhenEmpty?: boolean;
};

export const IMPORT_TABLES: ImportSpec[] = [
  { table: "testimonials", rows: testimonialRows, conflict: null, seedOnlyWhenEmpty: true },
  { table: "client_logos", rows: clientLogoRows, conflict: "src" },
  { table: "work_cases", rows: workCaseRows, conflict: "slug" },
  { table: "work_case_sections", rows: workCaseSectionRows, conflict: "case_slug,lang,sort_order" },
  { table: "work_case_steps", rows: workCaseStepRows, conflict: "case_slug,lang,sort_order" },
  { table: "work_case_gallery", rows: workCaseGalleryRows, conflict: "case_slug,src" },
  { table: "work_case_metrics", rows: workCaseMetricRows, conflict: "case_slug,sort_order" },
];

async function requireAdmin(context: AuthContext) {
  if (context.claims["aal"] !== "aal2") throw new Error("A verified second factor is required.");
  const { data, error } = await context.supabase
    .from("admin_users")
    .select("role")
    .or(`user_id.eq.${context.userId},email.eq.${String(context.claims["email"] ?? "")}`)
    .eq("active", true)
    .limit(1)
    .maybeSingle();
  if (error || !data) throw new Error("This account is not on the admin allowlist.");
  if ((data as { role?: string }).role !== "admin") throw new Error("Admin role required.");
}

type InsertResult = { table: string; attempted: number; inserted: number };

async function insertIgnoringDuplicates(admin: any, spec: ImportSpec, rows: Record<string, unknown>[]): Promise<InsertResult> {
  if (!rows.length) return { table: spec.table, attempted: 0, inserted: 0 };
  let inserted = 0;
  for (let index = 0; index < rows.length; index += 200) {
    const chunk = rows.slice(index, index + 200);
    const options = spec.conflict ? { onConflict: spec.conflict, ignoreDuplicates: true } : { ignoreDuplicates: true };
    const { data, error } = await admin.from(spec.table).upsert(chunk, options).select("id");
    if (error) {
      console.error(`[import] ${spec.table} chunk failed:`, describeError(error));
      throw new Error(`The import stopped at ${spec.table}: ${error.message}`);
    }
    inserted += Array.isArray(data) ? data.length : 0;
  }
  return { table: spec.table, attempted: rows.length, inserted };
}

export const importBuiltInContent = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  await requireAdmin(context as AuthContext);
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const results: InsertResult[] = [];
  for (const spec of IMPORT_TABLES) {
    const rows = spec.rows();
    if (spec.seedOnlyWhenEmpty) {
      const existing = await (supabaseAdmin as any).from(spec.table).select("id", { count: "exact", head: true });
      if (existing.count) {
        results.push({ table: spec.table, attempted: rows.length, inserted: 0 });
        continue;
      }
    }
    results.push(await insertIgnoringDuplicates(supabaseAdmin, spec, rows));
  }
  console.info("[import] built-in content imported", results);
  return { ok: true as const, results };
});

// What the import would write, so the admin can show the counts before running it.
export const previewImport = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  await requireAdmin(context as AuthContext);
  const counts: Record<string, number> = {};
  for (const spec of IMPORT_TABLES) counts[spec.table] = spec.rows().length;
  return counts;
});
