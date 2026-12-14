// One-time import of the built-in copy into the Phase B tables.
//
// Admin only, and idempotent: every insert uses "on conflict do nothing" and
// nothing is ever updated, so running it twice cannot duplicate a row and
// cannot undo an edit made in the admin afterwards.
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

async function insertIgnoringDuplicates(admin: any, table: string, rows: Record<string, unknown>[]): Promise<InsertResult> {
  if (!rows.length) return { table, attempted: 0, inserted: 0 };
  let inserted = 0;
  for (let index = 0; index < rows.length; index += 200) {
    const chunk = rows.slice(index, index + 200);
    const { data, error } = await admin.from(table).upsert(chunk, { onConflict: conflictKey(table), ignoreDuplicates: true }).select("id");
    if (error) {
      console.error(`[import] ${table} chunk failed:`, describeError(error));
      throw new Error(`The import stopped at ${table}: ${error.message}`);
    }
    inserted += Array.isArray(data) ? data.length : 0;
  }
  return { table, attempted: rows.length, inserted };
}

function conflictKey(table: string) {
  if (table === "client_logos") return "src";
  if (table === "work_cases") return "slug";
  if (table === "work_case_sections" || table === "work_case_steps") return "case_slug,lang,sort_order";
  if (table === "work_case_gallery") return "case_slug,src";
  return "case_slug,sort_order";
}

export const importBuiltInContent = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  await requireAdmin(context as AuthContext);
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const results: InsertResult[] = [];
  // Testimonials have no natural unique key, so they are seeded once: if the
  // table already has a row, the import leaves it alone.
  const existingTestimonials = await (supabaseAdmin as any).from("testimonials").select("id", { count: "exact", head: true });
  if (existingTestimonials.count) results.push({ table: "testimonials", attempted: testimonialRows().length, inserted: 0 });
  else results.push(await insertIgnoringDuplicates(supabaseAdmin, "testimonials", testimonialRows()));
  results.push(await insertIgnoringDuplicates(supabaseAdmin, "client_logos", clientLogoRows()));
  results.push(await insertIgnoringDuplicates(supabaseAdmin, "work_cases", workCaseRows()));
  results.push(await insertIgnoringDuplicates(supabaseAdmin, "work_case_sections", workCaseSectionRows()));
  results.push(await insertIgnoringDuplicates(supabaseAdmin, "work_case_steps", workCaseStepRows()));
  results.push(await insertIgnoringDuplicates(supabaseAdmin, "work_case_gallery", workCaseGalleryRows()));
  results.push(await insertIgnoringDuplicates(supabaseAdmin, "work_case_metrics", workCaseMetricRows()));
  console.info("[import] built-in content imported", results);
  return { ok: true as const, results };
});

// What the import would write, so the admin can show the counts before running it.
export const previewImport = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  await requireAdmin(context as AuthContext);
  return {
    testimonials: testimonialRows().length,
    client_logos: clientLogoRows().length,
    work_cases: workCaseRows().length,
    work_case_sections: workCaseSectionRows().length,
    work_case_steps: workCaseStepRows().length,
    work_case_gallery: workCaseGalleryRows().length,
    work_case_metrics: workCaseMetricRows().length,
  };
});
