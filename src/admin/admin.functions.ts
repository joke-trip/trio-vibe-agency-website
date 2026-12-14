import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { isAdminTable, registry, tableNames } from "./registry";
import type { AdminTable } from "./registry";
import { signPaths } from "@/lib/media.server";
import { describeError } from "@/lib/log-error";

type AuthContext = { supabase: any; userId: string; claims: Record<string, unknown> };

// Tables created by the Phase B migration. They grant select to the public and
// no write policy, so admin writes use the service role after the same
// allowlist and second-factor check as everything else.
const PHASE_B_TABLES = new Set(["testimonials", "client_logos", "work_cases", "work_case_sections", "work_case_steps", "work_case_gallery", "work_case_metrics"]);
async function access(context: AuthContext, mfa = true) {
  if (mfa && context.claims["aal"] !== "aal2") throw new Error("A verified second factor is required.");
  const { data, error } = await context.supabase.from("admin_users").select("role,email,active").or(`user_id.eq.${context.userId},email.eq.${String(context.claims["email"] ?? "")}`).eq("active", true).limit(1).maybeSingle();
  if (error || !data) throw new Error("This account is not on the admin allowlist.");
  return data.role as "admin" | "editor";
}
function fieldSchema(field: any) {
  let schema: z.ZodTypeAny;
  if (field.kind === "number") schema = z.coerce.number().finite();
  else if (field.kind === "boolean") schema = z.boolean();
  else if (field.kind === "json") schema = z.unknown().refine((value) => JSON.stringify(value).length < 50000, "JSON is too large");
  else if (field.kind === "select") schema = z.enum(field.options);
  else if (field.kind === "uuid") schema = z.string().uuid();
  else schema = z.string().trim().max(field.kind === "markdown" || field.kind === "textarea" ? 100000 : 500);
  if (field.key === "email") schema = z.string().trim().email().max(320);
  return field.required ? schema : schema.nullable().optional();
}
function payloadSchema(table: AdminTable) {
  return z.object(Object.fromEntries(registry[table].fields.map((field) => [field.key, fieldSchema(field)]))).strict();
}
function assertRole(table: AdminTable, role: "admin" | "editor") {
  if ("adminOnly" in registry[table] && registry[table].adminOnly && role !== "admin") throw new Error("Admin role required.");
}

export const getAdminSession = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const role = await access(context as AuthContext, false);
  return { role, aal: String(context.claims["aal"] ?? "aal1"), email: String(context.claims["email"] ?? "") };
});

export const getAdminData = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth])
  .inputValidator(z.object({ table: z.enum(tableNames as [AdminTable, ...AdminTable[]]), caseSlug: z.string().min(1).max(120).optional() }))
  .handler(async ({ data, context }) => {
    const role = await access(context as AuthContext); assertRole(data.table, role);
    const filterColumn = data.caseSlug ? (data.table === "work_cases" ? "slug" : "case_slug") : null;
    const base = (context.supabase as any).from(data.table).select("*").limit(250);
    const query = filterColumn ? base.eq(filterColumn, data.caseSlug) : base;
    const { data: rows, error } = await ("sort" in registry[data.table] && registry[data.table].sort ? query.order("sort_order") : query.order("created_at", { ascending: false }));
    if (error) {
      console.error(`[admin] load ${data.table} failed:`, describeError(error));
      throw new Error("Could not load this collection.");
    }
    if (data.table !== "articles") return { rows: rows ?? [], role, options: null };
    const [services, sectors, categories, media] = await Promise.all([
      context.supabase.from("services").select("id,title_en,title_ar").order("sort_order"),
      context.supabase.from("sectors").select("id,name_en,name_ar").order("sort_order"),
      context.supabase.from("article_categories").select("id,title_en,title_ar").order("sort_order"),
      context.supabase.from("media").select("id,alt_en,alt_ar,storage_path").order("created_at", { ascending: false }).limit(250),
    ]);
    const articleIds = (rows ?? []).map((row: any) => row.id);
    const [serviceLinks, sectorLinks, relatedLinks] = articleIds.length ? await Promise.all([
      context.supabase.from("article_services").select("*").in("article_id", articleIds),
      context.supabase.from("article_sectors").select("*").in("article_id", articleIds),
      context.supabase.from("article_related").select("*").in("article_id", articleIds),
    ]) : [{ data: [] }, { data: [] }, { data: [] }];
    return { rows: rows ?? [], role, options: { services: services.data ?? [], sectors: sectors.data ?? [], categories: categories.data ?? [], media: media.data ?? [], serviceLinks: serviceLinks.data ?? [], sectorLinks: sectorLinks.data ?? [], relatedLinks: relatedLinks.data ?? [] } };
  });

export const saveAdminRow = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator(z.object({ table: z.string(), id: z.string().uuid().nullable(), values: z.record(z.string(), z.unknown()) }))
  .handler(async ({ data, context }) => {
    if (!isAdminTable(data.table)) throw new Error("Unknown collection.");
    const role = await access(context as AuthContext); assertRole(data.table, role);
    const values: Record<string, unknown> = payloadSchema(data.table).parse(data.values);
    // Phase B tables grant no write policy: the allowlist and second-factor
    // check above is the gate, so the write goes through the service role.
    const writer: any = PHASE_B_TABLES.has(data.table) ? (await import("@/integrations/supabase/client.server")).supabaseAdmin : context.supabase;
    if (data.table === "articles" && values["status"] === "published") values["published_at"] = new Date().toISOString();
    let result = data.id ? await writer.from(data.table).update(values).eq("id", data.id).select().single() : await writer.from(data.table).insert(values).select().single();
    // Pricing deliverables/excluded/duration columns land via a later
    // migration (db/master-audit-pricing-columns.sql). Until then, retry
    // without them so editing a plan never breaks in admin.
    if (result.error && ((data.table === "pricing_plans" && /deliverables_|excluded_|duration_/.test(result.error.message)) || (data.table === "media" && /brand_/.test(result.error.message)))) {
      // The retry keeps the save working, but the dropped fields are logged
      // so a field the database does not have yet is never silently lost.
      console.warn(`[admin] ${data.table} save dropped fields the database does not have yet:`, describeError(result.error));
      const legacy = { ...values };
      for (const key of ["deliverables_en", "deliverables_ar", "excluded_en", "excluded_ar", "duration_en", "duration_ar", "brand_slug", "brand_name_en", "brand_name_ar", "brand_logo_crop"]) delete legacy[key];
      result = data.id ? await writer.from(data.table).update(legacy).eq("id", data.id).select().single() : await writer.from(data.table).insert(legacy).select().single();
    }
    if (result.error) {
      console.error(`[admin] save ${data.table} failed:`, describeError(result.error));
      throw new Error(result.error.message);
    }
    return result.data;
  });

export const deleteAdminRow = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator(z.object({ table: z.string(), id: z.string().uuid() }))
  .handler(async ({ data, context }) => {
    if (!isAdminTable(data.table) || data.table === "contact_submissions") throw new Error("This row cannot be deleted here.");
    const role = await access(context as AuthContext); assertRole(data.table, role);
    const { error } = await (context.supabase as any).from(data.table).delete().eq("id", data.id);
    if (error) {
      console.error(`[admin] delete from ${data.table} failed:`, describeError(error));
      throw new Error("The row could not be deleted. Remove dependent links first.");
    }
    return { ok: true };
  });

export const reorderAdminRows = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator(z.object({ table: z.string(), ids: z.array(z.string().uuid()).max(250) }))
  .handler(async ({ data, context }) => {
    if (!isAdminTable(data.table) || !("sort" in registry[data.table] && registry[data.table].sort)) throw new Error("This collection is not sortable.");
    const role = await access(context as AuthContext); assertRole(data.table, role);
    for (let index = 0; index < data.ids.length; index++) {
      const { error } = await (context.supabase as any).from(data.table).update({ sort_order: index + 1 }).eq("id", data.ids[index]);
      if (error) {
        console.error(`[admin] reorder ${data.table} failed:`, describeError(error));
        throw new Error("Could not save the new order.");
      }
    }
    return { ok: true };
  });

export const saveArticleRelations = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator(z.object({ articleId: z.string().uuid(), serviceIds: z.array(z.string().uuid()).max(20), sectorIds: z.array(z.string().uuid()).max(20), relatedIds: z.array(z.string().uuid()).max(20) }))
  .handler(async ({ data, context }) => {
    await access(context as AuthContext);
    const tables = [{ table: "article_services", key: "service_id", ids: data.serviceIds }, { table: "article_sectors", key: "sector_id", ids: data.sectorIds }, { table: "article_related", key: "related_article_id", ids: data.relatedIds.filter((id) => id !== data.articleId) }] as const;
    for (const relation of tables) {
      const { error: removeError } = await context.supabase.from(relation.table).delete().eq("article_id", data.articleId);
      if (removeError) {
        console.error(`[admin] clearing ${relation.table} failed:`, describeError(removeError));
        throw new Error("Could not update article relationships.");
      }
      if (relation.ids.length) {
        const rows = relation.ids.map((id) => ({ article_id: data.articleId, [relation.key]: id }));
        const { error } = await (context.supabase.from(relation.table) as any).insert(rows);
        if (error) {
          console.error(`[admin] writing ${relation.table} failed:`, describeError(error));
          throw new Error("Could not update article relationships.");
        }
      }
    }
    return { ok: true };
  });

export const getMediaLibrary = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  await access(context as AuthContext);
  const [{ data: media, error }, { data: documents }] = await Promise.all([context.supabase.from("media").select("*").order("created_at", { ascending: false }).limit(250), context.supabase.from("documents").select("*").order("sort_order")]);
  if (error) {
    console.error("[admin] load media failed:", describeError(error));
    throw new Error("Could not load media.");
  }
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const signed = await signPaths(supabaseAdmin, "media", (media ?? []).map((row: any) => row.storage_path));
  return { media: (media ?? []).map((row: any) => ({ ...row, signedUrl: signed.get(row.storage_path) ?? "" })), documents: documents ?? [] };
});

export const uploadMedia = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator((input) => { if (!(input instanceof FormData)) throw new Error("Form data required."); return input; })
  .handler(async ({ data, context }) => {
    await access(context as AuthContext);
    const original = data.get("original");
    if (!(original instanceof File) || !/^image\/(png|jpeg|webp|avif)$/.test(original.type) || original.size > 20 * 1024 * 1024) throw new Error("Use a PNG, JPEG, WebP or AVIF image up to 20 MB.");
    const id = crypto.randomUUID();
    const safeName = original.name.replace(/[^a-zA-Z0-9._-]/g, "-").slice(-100);
    const originalPath = `originals/library/${id}-${safeName}`;
    const uploads: Promise<unknown>[] = [context.supabase.storage.from("media").upload(originalPath, original, { contentType: original.type })];
    const optimized: Record<string, { webp?: string; avif?: string }> = {};
    for (const width of [480, 800, 1200]) for (const format of ["webp", "avif"] as const) {
      const file = data.get(`${format}_${width}`);
      if (file instanceof File && file.type === `image/${format}` && file.size < 20 * 1024 * 1024) {
        const path = `optimized/library/${id}-${width}.${format}`;
        (optimized[String(width)] ??= {})[format] = path;
        uploads.push(context.supabase.storage.from("media").upload(path, file, { contentType: file.type }));
      }
    }
    const results = await Promise.all(uploads);
    const failedUploads = results.filter((result: any) => result.error);
    if (failedUploads.length) {
      console.error("[admin] media upload failed:", failedUploads.map((result: any) => describeError(result.error)));
      throw new Error("One or more image files could not be uploaded.");
    }
    const metadata = z.object({ alt_en: z.string().trim().min(2).max(500), alt_ar: z.string().trim().min(2).max(500), width: z.coerce.number().int().min(1).max(20000), height: z.coerce.number().int().min(1).max(20000), section: z.string().trim().max(80), sector_id: z.string().uuid().nullable(), focal_x: z.coerce.number().min(0).max(100), focal_y: z.coerce.number().min(0).max(100), sort_order: z.coerce.number().int().min(0).max(100000) }).parse(JSON.parse(String(data.get("metadata"))));
    const { data: row, error } = await context.supabase.from("media").insert({ ...metadata, storage_path: originalPath, optimized_paths: optimized }).select().single();
    if (error) {
      console.error("[admin] media library row insert failed:", describeError(error));
      throw new Error("The image was uploaded but its library row could not be saved.");
    }
    return row;
  });

export const replaceDocument = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator((input) => { if (!(input instanceof FormData)) throw new Error("Form data required."); return input; })
  .handler(async ({ data, context }) => {
    await access(context as AuthContext);
    const id = z.string().uuid().parse(data.get("id")); const file = data.get("file");
    if (!(file instanceof File) || file.type !== "application/pdf" || file.size > 25 * 1024 * 1024) throw new Error("Choose a PDF up to 25 MB.");
    const { data: document, error: readError } = await context.supabase.from("documents").select("storage_path").eq("id", id).single();
    if (readError) throw new Error("Document not found.");
    const { error } = await context.supabase.storage.from("documents").upload(document.storage_path, file, { contentType: "application/pdf", upsert: true });
    if (error) throw new Error("The PDF could not be replaced.");
    return { ok: true };
  });

export const getAdminArticle = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth])
  .inputValidator(z.object({ id: z.string().uuid() }))
  .handler(async ({ data, context }) => {
    await access(context as AuthContext);
    const { data: article, error } = await context.supabase.from("articles").select("*").eq("id", data.id).single();
    if (error) throw new Error("Article not found.");
    let coverUrl = "";
    if (article.cover_media_id) {
      const { data: media } = await context.supabase.from("media").select("storage_path").eq("id", article.cover_media_id).single();
      if (media) { const { supabaseAdmin } = await import("@/integrations/supabase/client.server"); coverUrl = (await signPaths(supabaseAdmin, "media", [media.storage_path])).get(media.storage_path) ?? ""; }
    }
    return { article, coverUrl };
  });
