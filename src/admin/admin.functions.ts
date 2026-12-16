import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database, Json } from "@/integrations/supabase/types";
import { isAdminTable, registry, tableNames } from "./registry";
import type { AdminField, AdminTable } from "./registry";
import { resolvePaths } from "@/lib/media.server";
import { r2Put, r2Remove } from "@/lib/r2.server";
import { writeAuditLog } from "@/lib/audit.server";
import { adminMatch } from "./admin-access";

type AuthContext = { supabase: SupabaseClient<Database>; userId: string; claims: Record<string, unknown> };

export const ADMIN_ROW_LIMIT = 250;

// The registry drives tables/columns dynamically, and a few registry
// tables (channels, process_steps, budget_rules) are absent from the
// generated Database types, so dynamic queries go through this narrow
// structural view instead of `any`: rows are JSON records (what
// PostgREST returns, and serializable across the server-fn boundary)
// and errors carry a message; nothing else is assumed.
type AdminRecord = { [key: string]: Json | undefined };
type QueryError = { message: string } | null;
interface DynamicQuery extends PromiseLike<{ data: AdminRecord[] | null; error: QueryError }> {
  select(columns?: string): DynamicQuery;
  eq(column: string, value: unknown): DynamicQuery;
  order(column: string, options?: { ascending: boolean }): DynamicQuery;
  limit(count: number): DynamicQuery;
  single(): PromiseLike<{ data: AdminRecord | null; error: QueryError }>;
}
interface DynamicTable {
  select(columns: string): DynamicQuery;
  insert(values: AdminRecord | AdminRecord[]): DynamicQuery;
  update(values: AdminRecord): DynamicQuery;
  delete(): DynamicQuery;
}
function dynamicTable(context: AuthContext, table: string): DynamicTable {
  return (context.supabase as unknown as { from: (name: string) => DynamicTable }).from(table);
}
async function access(context: AuthContext, mfa = true) {
  if (mfa && context.claims["aal"] !== "aal2") throw new Error("A verified second factor is required.");
  const email = String(context.claims["email"] ?? "");
  const byId = await context.supabase.from("admin_users").select("id,role,email,active").eq("user_id", context.userId).eq("active", true).limit(1).maybeSingle();
  // Email fallback only for a verified email (see admin-access.ts):
  // an unverified registration under the owner's email must never
  // inherit admin. On a verified match, bind user_id so later
  // logins match by id alone.
  const match = adminMatch(context.claims, Boolean(byId.data));
  if (match.kind === "denied") throw new Error("This account is not on the admin allowlist.");
  const { data, error } = byId.data ? byId : await context.supabase.from("admin_users").select("id,role,email,active").eq("email", email).eq("active", true).limit(1).maybeSingle();
  if (error || !data) throw new Error("This account is not on the admin allowlist.");
  if (match.kind === "verified_email") {
    await context.supabase.from("admin_users").update({ user_id: context.userId }).eq("id", data.id).is("user_id", null);
  }
  return data.role as "admin" | "editor";
}
function fieldSchema(field: Pick<AdminField, "key" | "kind" | "required"> & { options?: readonly string[] }) {
  let schema: z.ZodTypeAny;
  if (field.kind === "number") schema = z.coerce.number().finite();
  else if (field.kind === "boolean") schema = z.boolean();
  else if (field.kind === "json") schema = z.unknown().refine((value) => JSON.stringify(value).length < 50000, "JSON is too large");
  else if (field.kind === "select") schema = z.enum(field.options ?? []);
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
  .inputValidator(z.object({ table: z.enum(tableNames as [AdminTable, ...AdminTable[]]) }))
  .handler(async ({ data, context }) => {
    const role = await access(context as AuthContext); assertRole(data.table, role);
    const columns = [...new Set(["id", "created_at", "updated_at", ...registry[data.table].fields.map((f) => f.key)])].join(",");
    // Fetch one past the cap so truncation is reported, never silent:
    // at exactly 250 rows the editor used to hide row 251+ with no sign.
    const query = dynamicTable(context as AuthContext, data.table).select(columns).limit(ADMIN_ROW_LIMIT + 1);
    const { data: fetched, error } = await ("sort" in registry[data.table] && registry[data.table].sort ? query.order("sort_order") : query.order("created_at", { ascending: false }));
    if (error) throw new Error("Could not load this collection.");
    const truncated = (fetched?.length ?? 0) > ADMIN_ROW_LIMIT;
    const rows = (fetched ?? []).slice(0, ADMIN_ROW_LIMIT);
    if (data.table !== "articles") return { rows, role, options: null, truncated, limit: ADMIN_ROW_LIMIT };
    const [services, sectors, categories, media] = await Promise.all([
      context.supabase.from("services").select("id,title_en,title_ar").order("sort_order"),
      context.supabase.from("sectors").select("id,name_en,name_ar").order("sort_order"),
      context.supabase.from("article_categories").select("id,title_en,title_ar").order("sort_order"),
      context.supabase.from("media").select("id,alt_en,alt_ar,storage_path").order("created_at", { ascending: false }).limit(250),
    ]);
    const articleIds = rows.map((row) => String(row["id"]));
    const [serviceLinks, sectorLinks, relatedLinks] = articleIds.length ? await Promise.all([
      context.supabase.from("article_services").select("article_id,service_id").in("article_id", articleIds),
      context.supabase.from("article_sectors").select("article_id,sector_id").in("article_id", articleIds),
      context.supabase.from("article_related").select("article_id,related_article_id").in("article_id", articleIds),
    ]) : [{ data: [] }, { data: [] }, { data: [] }];
    return { rows, role, truncated, limit: ADMIN_ROW_LIMIT, options: { services: services.data ?? [], sectors: sectors.data ?? [], categories: categories.data ?? [], media: media.data ?? [], serviceLinks: serviceLinks.data ?? [], sectorLinks: sectorLinks.data ?? [], relatedLinks: relatedLinks.data ?? [] } };
  });

export const saveAdminRow = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator(z.object({ table: z.string(), id: z.string().uuid().nullable(), values: z.record(z.string(), z.unknown()) }))
  .handler(async ({ data, context }) => {
    if (!isAdminTable(data.table)) throw new Error("Unknown collection.");
    const role = await access(context as AuthContext); assertRole(data.table, role);
    const values: Record<string, unknown> = payloadSchema(data.table).parse(data.values);
    if (data.table === "articles" && values["status"] === "published") {
      // Stamp published_at on first publish only; re-stamping on every
      // edit churned sitemap/RSS dates and article ordering.
      const existing = data.id ? await context.supabase.from("articles").select("status,published_at").eq("id", data.id).maybeSingle() : null;
      if (!existing?.data || existing.data.status !== "published" || !existing.data.published_at) values["published_at"] = new Date().toISOString();
    }
    let result = data.id ? await dynamicTable(context as AuthContext, data.table).update(values as AdminRecord).eq("id", data.id).select().single() : await dynamicTable(context as AuthContext, data.table).insert(values as AdminRecord).select().single();
    // Pricing deliverables/excluded/duration columns land via a later
    // migration (db/master-audit-pricing-columns.sql). Until then, retry
    // without them so editing a plan never breaks in admin.
    if (result.error && ((data.table === "pricing_plans" && /deliverables_|excluded_|duration_/.test(result.error.message)) || (data.table === "media" && /brand_/.test(result.error.message)))) {
      const legacy = { ...values };
      for (const key of ["deliverables_en", "deliverables_ar", "excluded_en", "excluded_ar", "duration_en", "duration_ar", "brand_slug", "brand_name_en", "brand_name_ar", "brand_logo_crop"]) delete legacy[key];
      result = data.id ? await dynamicTable(context as AuthContext, data.table).update(legacy as AdminRecord).eq("id", data.id).select().single() : await dynamicTable(context as AuthContext, data.table).insert(legacy as AdminRecord).select().single();
    }
    if (result.error) throw new Error(result.error.message);
    await writeAuditLog(context as AuthContext, { action: data.id ? `${data.table}.update` : `${data.table}.create`, entityType: data.table, entityId: typeof result.data?.["id"] === "string" ? result.data["id"] : data.id, values, extra: { role } });
    return result.data;
  });

export const deleteAdminRow = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator(z.object({ table: z.string(), id: z.string().uuid() }))
  .handler(async ({ data, context }) => {
    if (!isAdminTable(data.table) || data.table === "contact_submissions") throw new Error("This row cannot be deleted here.");
    const role = await access(context as AuthContext); assertRole(data.table, role);
    const { data: deleted, error } = await dynamicTable(context as AuthContext, data.table).delete().eq("id", data.id).select("id");
    if (error) throw new Error("The row could not be deleted. Remove dependent links first.");
    if (!deleted?.length) throw new Error("Row not found (already deleted?).");
    await writeAuditLog(context as AuthContext, { action: `${data.table}.delete`, entityType: data.table, entityId: data.id, extra: { role } });
    return { ok: true };
  });

export const reorderAdminRows = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator(z.object({ table: z.string(), ids: z.array(z.string().uuid()).max(250) }))
  .handler(async ({ data, context }) => {
    if (!isAdminTable(data.table) || !("sort" in registry[data.table] && registry[data.table].sort)) throw new Error("This collection is not sortable.");
    const role = await access(context as AuthContext); assertRole(data.table, role);
    for (let start = 0; start < data.ids.length; start += 10) {
      const results = await Promise.all(data.ids.slice(start, start + 10).map((id, offset) =>
        dynamicTable(context as AuthContext, data.table).update({ sort_order: start + offset + 1 }).eq("id", id)));
      if (results.some((r) => r.error)) throw new Error("Could not save the new order.");
    }
    await writeAuditLog(context as AuthContext, { action: `${data.table}.reorder`, entityType: data.table, extra: { role, count: data.ids.length } });
    return { ok: true };
  });

export const saveArticleRelations = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator(z.object({ articleId: z.string().uuid(), serviceIds: z.array(z.string().uuid()).max(20), sectorIds: z.array(z.string().uuid()).max(20), relatedIds: z.array(z.string().uuid()).max(20) }))
  .handler(async ({ data, context }) => {
    await access(context as AuthContext);
    const tables = [{ table: "article_services", key: "service_id", ids: data.serviceIds }, { table: "article_sectors", key: "sector_id", ids: data.sectorIds }, { table: "article_related", key: "related_article_id", ids: data.relatedIds.filter((id) => id !== data.articleId) }] as const;
    for (const relation of tables) {
      const { error: removeError } = await context.supabase.from(relation.table).delete().eq("article_id", data.articleId);
      if (removeError) throw new Error("Could not update article relationships.");
      if (relation.ids.length) {
        const rows = relation.ids.map((id) => ({ article_id: data.articleId, [relation.key]: id }));
        const { error } = await dynamicTable(context as AuthContext, relation.table).insert(rows);
        if (error) throw new Error("Could not update article relationships.");
      }
    }
    await writeAuditLog(context as AuthContext, { action: "articles.relations", entityType: "articles", entityId: data.articleId, extra: { services: data.serviceIds.length, sectors: data.sectorIds.length, related: data.relatedIds.length } });
    return { ok: true };
  });

export const getMediaLibrary = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  await access(context as AuthContext);
  const [{ data: media, error }, { data: documents }] = await Promise.all([context.supabase.from("media").select("id,created_at,updated_at,sector_id,storage_path,optimized_paths,alt_en,alt_ar,width,height,section,sort_order,visible,focal_x,focal_y").order("created_at", { ascending: false }).limit(ADMIN_ROW_LIMIT + 1), context.supabase.from("documents").select("id,created_at,updated_at,title_en,title_ar,description_en,description_ar,language,file_size,page_count,storage_path,sort_order,visible").order("sort_order")]);
  if (error) throw new Error("Could not load media.");
  // Bucket visibility is NOT assumed: signed first, public fallback.
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const signed = await resolvePaths(supabaseAdmin, "media", (media ?? []).map((row) => row.storage_path));
  const docSigned = await resolvePaths(supabaseAdmin, "documents", (documents ?? []).map((doc) => doc.storage_path));
  return { media: (media ?? []).slice(0, ADMIN_ROW_LIMIT).map((row) => ({ ...row, signedUrl: signed.get(row.storage_path) ?? "" })), documents: (documents ?? []).map((doc) => ({ ...doc, signedUrl: docSigned.get(doc.storage_path) ?? "" })), truncated: (media?.length ?? 0) > ADMIN_ROW_LIMIT, limit: ADMIN_ROW_LIMIT };
});

export const uploadMedia = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator((input) => { if (!(input instanceof FormData)) throw new Error("Form data required."); return input; })
  .handler(async ({ data, context }) => {
    await access(context as AuthContext);
    const original = data.get("original");
    if (!(original instanceof File) || !/^image\/(png|jpeg|webp|avif)$/.test(original.type) || original.size > 20 * 1024 * 1024) throw new Error("Use a PNG, JPEG, WebP or AVIF image up to 20 MB.");
    // Validate metadata before uploading anything (invalid metadata
    // used to orphan files in R2), and sniff magic bytes: the MIME
    // type is client-supplied and proves nothing.
    const metadata = z.object({ alt_en: z.string().trim().min(2).max(500), alt_ar: z.string().trim().min(2).max(500), width: z.coerce.number().int().min(1).max(20000), height: z.coerce.number().int().min(1).max(20000), section: z.string().trim().max(80), sector_id: z.string().uuid().nullable(), focal_x: z.coerce.number().min(0).max(100), focal_y: z.coerce.number().min(0).max(100), sort_order: z.coerce.number().int().min(0).max(100000) }).parse(JSON.parse(String(data.get("metadata"))));
    const originalBytes = await original.arrayBuffer();
    const head = new Uint8Array(originalBytes.slice(0, 12));
    const magicOk =
      (original.type === "image/png" && head[0] === 0x89 && head[1] === 0x50) ||
      (original.type === "image/jpeg" && head[0] === 0xff && head[1] === 0xd8) ||
      (original.type === "image/webp" && String.fromCharCode(...head.slice(0, 4)) === "RIFF") ||
      (original.type === "image/avif" && String.fromCharCode(...head.slice(4, 8)) === "ftyp");
    if (!magicOk) throw new Error("File content does not match its image type.");
    const id = crypto.randomUUID();
    const safeName = original.name.replace(/[^a-zA-Z0-9._-]/g, "-").slice(-100);
    const originalPath = `originals/library/${id}-${safeName}`;
    const uploads: Promise<unknown>[] = [r2Put("media", originalPath, originalBytes, original.type)];
    const uploadedPaths = [originalPath];
    const optimized: Record<string, { webp?: string; avif?: string }> = {};
    for (const width of [480, 800, 1200]) for (const format of ["webp", "avif"] as const) {
      const file = data.get(`${format}_${width}`);
      if (file instanceof File && file.type === `image/${format}` && file.size < 20 * 1024 * 1024) {
        const path = `optimized/library/${id}-${width}.${format}`;
        (optimized[String(width)] ??= {})[format] = path;
        uploadedPaths.push(path);
        uploads.push(file.arrayBuffer().then((buffer) => r2Put("media", path, buffer, file.type)));
      }
    }
    await Promise.all(uploads);
    const { data: row, error } = await context.supabase.from("media").insert({ ...metadata, storage_path: originalPath, optimized_paths: optimized }).select().single();
    if (error) {
      await r2Remove("media", uploadedPaths).catch(() => undefined);
      throw new Error("The image was uploaded but its library row could not be saved.");
    }
    await writeAuditLog(context as AuthContext, { action: "media.upload", entityType: "media", entityId: row?.id, extra: { path: originalPath } });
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
    const bytes = await file.arrayBuffer();
    if (String.fromCharCode(...new Uint8Array(bytes.slice(0, 4))) !== "%PDF") throw new Error("File content is not a PDF.");
    const error = await r2Put("documents", document.storage_path, bytes, "application/pdf").then(() => null, (e) => e);
    if (error) throw new Error("The PDF could not be replaced.");
    await writeAuditLog(context as AuthContext, { action: "documents.replace", entityType: "documents", entityId: id, extra: { path: document.storage_path } });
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
      if (media) { const { supabaseAdmin } = await import("@/integrations/supabase/client.server"); coverUrl = (await resolvePaths(supabaseAdmin, "media", [media.storage_path])).get(media.storage_path) ?? ""; }
    }
    return { article, coverUrl };
  });
