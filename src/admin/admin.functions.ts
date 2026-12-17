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

type AuthContext = {
  supabase: SupabaseClient<Database>;
  userId: string;
  claims: Record<string, unknown>;
};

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
  if (mfa && context.claims["aal"] !== "aal2")
    throw new Error("A verified second factor is required.");
  const email = String(context.claims["email"] ?? "");
  const byId = await context.supabase
    .from("admin_users")
    .select("id,role,email,active")
    .eq("user_id", context.userId)
    .eq("active", true)
    .limit(1)
    .maybeSingle();
  // Email fallback only for a verified email (see admin-access.ts):
  // an unverified registration under the owner's email must never
  // inherit admin. On a verified match, bind user_id so later
  // logins match by id alone.
  const match = adminMatch(context.claims, Boolean(byId.data));
  if (match.kind === "denied") throw new Error("This account is not on the admin allowlist.");
  const { data, error } = byId.data
    ? byId
    : await context.supabase
        .from("admin_users")
        .select("id,role,email,active")
        .eq("email", email)
        .eq("active", true)
        .limit(1)
        .maybeSingle();
  if (error || !data) throw new Error("This account is not on the admin allowlist.");
  // Bind only after the second factor (admin-access.ts): an aal1
  // session may learn its role for MFA setup but must not make the
  // permanent user_id claim.
  if (match.kind === "verified_email" && match.bindUserId) {
    await context.supabase
      .from("admin_users")
      .update({ user_id: context.userId })
      .eq("id", data.id)
      .is("user_id", null);
  }
  return data.role as "admin" | "editor";
}
function fieldSchema(
  field: Pick<AdminField, "key" | "kind" | "required"> & { options?: readonly string[] },
) {
  let schema: z.ZodTypeAny;
  if (field.kind === "number") schema = z.coerce.number().finite();
  else if (field.kind === "boolean") schema = z.boolean();
  else if (field.kind === "json")
    schema = z
      .unknown()
      .refine((value) => JSON.stringify(value).length < 50000, "JSON is too large");
  else if (field.kind === "select") schema = z.enum(field.options ?? []);
  else if (field.kind === "uuid") schema = z.string().uuid();
  else
    schema = z
      .string()
      .trim()
      .max(field.kind === "markdown" || field.kind === "textarea" ? 100000 : 500);
  if (field.key === "email") schema = z.string().trim().email().max(320);
  return field.required ? schema : schema.nullable().optional();
}
function payloadSchema(table: AdminTable) {
  return z
    .object(
      Object.fromEntries(registry[table].fields.map((field) => [field.key, fieldSchema(field)])),
    )
    .strict();
}
function assertRole(table: AdminTable, role: "admin" | "editor") {
  if ("adminOnly" in registry[table] && registry[table].adminOnly && role !== "admin")
    throw new Error("Admin role required.");
}

export const getAdminSession = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const role = await access(context as AuthContext, false);
    return {
      role,
      aal: String(context.claims["aal"] ?? "aal1"),
      email: String(context.claims["email"] ?? ""),
    };
  });

export const getAdminData = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ table: z.enum(tableNames as [AdminTable, ...AdminTable[]]) }))
  .handler(async ({ data, context }) => {
    const role = await access(context as AuthContext);
    assertRole(data.table, role);
    const columns = [
      ...new Set([
        "id",
        "created_at",
        "updated_at",
        ...registry[data.table].fields.map((f) => f.key),
      ]),
    ].join(",");
    // Fetch one past the cap so truncation is reported, never silent:
    // at exactly 250 rows the editor used to hide row 251+ with no sign.
    const query = dynamicTable(context as AuthContext, data.table)
      .select(columns)
      .limit(ADMIN_ROW_LIMIT + 1);
    const { data: fetched, error } = await ("sort" in registry[data.table] &&
    registry[data.table].sort
      ? query.order("sort_order")
      : query.order("created_at", { ascending: false }));
    if (error) throw new Error("Could not load this collection.");
    const truncated = (fetched?.length ?? 0) > ADMIN_ROW_LIMIT;
    const rows = (fetched ?? []).slice(0, ADMIN_ROW_LIMIT);
    if (data.table !== "articles")
      return { rows, role, options: null, truncated, limit: ADMIN_ROW_LIMIT };
    const [services, sectors, categories, media] = await Promise.all([
      context.supabase.from("services").select("id,title_en,title_ar").order("sort_order"),
      context.supabase.from("sectors").select("id,name_en,name_ar").order("sort_order"),
      context.supabase
        .from("article_categories")
        .select("id,title_en,title_ar")
        .order("sort_order"),
      context.supabase
        .from("media")
        .select("id,alt_en,alt_ar,storage_path")
        .order("created_at", { ascending: false })
        .limit(250),
    ]);
    const articleIds = rows.map((row) => String(row["id"]));
    const [serviceLinks, sectorLinks, relatedLinks] = articleIds.length
      ? await Promise.all([
          context.supabase
            .from("article_services")
            .select("article_id,service_id")
            .in("article_id", articleIds),
          context.supabase
            .from("article_sectors")
            .select("article_id,sector_id")
            .in("article_id", articleIds),
          context.supabase
            .from("article_related")
            .select("article_id,related_article_id")
            .in("article_id", articleIds),
        ])
      : [{ data: [] }, { data: [] }, { data: [] }];
    return {
      rows,
      role,
      truncated,
      limit: ADMIN_ROW_LIMIT,
      options: {
        services: services.data ?? [],
        sectors: sectors.data ?? [],
        categories: categories.data ?? [],
        media: media.data ?? [],
        serviceLinks: serviceLinks.data ?? [],
        sectorLinks: sectorLinks.data ?? [],
        relatedLinks: relatedLinks.data ?? [],
      },
    };
  });

export const saveAdminRow = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    z.object({
      table: z.string(),
      id: z.string().uuid().nullable(),
      values: z.record(z.string(), z.unknown()),
    }),
  )
  .handler(async ({ data, context }) => {
    if (!isAdminTable(data.table)) throw new Error("Unknown collection.");
    const role = await access(context as AuthContext);
    assertRole(data.table, role);
    const values: Record<string, unknown> = payloadSchema(data.table).parse(data.values);
    if (data.table === "articles" && values["status"] === "published") {
      // Stamp published_at on first publish only; re-stamping on every
      // edit churned sitemap/RSS dates and article ordering.
      const existing = data.id
        ? await context.supabase
            .from("articles")
            .select("status,published_at")
            .eq("id", data.id)
            .maybeSingle()
        : null;
      if (!existing?.data || existing.data.status !== "published" || !existing.data.published_at)
        values["published_at"] = new Date().toISOString();
    }
    let result = data.id
      ? await dynamicTable(context as AuthContext, data.table)
          .update(values as AdminRecord)
          .eq("id", data.id)
          .select()
          .single()
      : await dynamicTable(context as AuthContext, data.table)
          .insert(values as AdminRecord)
          .select()
          .single();
    // Pricing deliverables/excluded/duration columns land via a later
    // migration (db/master-audit-pricing-columns.sql). Until then, retry
    // without them so editing a plan never breaks in admin.
    if (
      result.error &&
      ((data.table === "pricing_plans" &&
        /deliverables_|excluded_|duration_/.test(result.error.message)) ||
        (data.table === "media" && /brand_/.test(result.error.message)))
    ) {
      const legacy = { ...values };
      for (const key of [
        "deliverables_en",
        "deliverables_ar",
        "excluded_en",
        "excluded_ar",
        "duration_en",
        "duration_ar",
        "brand_slug",
        "brand_name_en",
        "brand_name_ar",
        "brand_logo_crop",
      ])
        delete legacy[key];
      result = data.id
        ? await dynamicTable(context as AuthContext, data.table)
            .update(legacy as AdminRecord)
            .eq("id", data.id)
            .select()
            .single()
        : await dynamicTable(context as AuthContext, data.table)
            .insert(legacy as AdminRecord)
            .select()
            .single();
    }
    if (result.error) throw new Error(result.error.message);
    await writeAuditLog(context as AuthContext, {
      action: data.id ? `${data.table}.update` : `${data.table}.create`,
      entityType: data.table,
      entityId: typeof result.data?.["id"] === "string" ? result.data["id"] : data.id,
      values,
      extra: { role },
    });
    return result.data;
  });

export const deleteAdminRow = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ table: z.string(), id: z.string().uuid() }))
  .handler(async ({ data, context }) => {
    if (!isAdminTable(data.table) || data.table === "contact_submissions")
      throw new Error("This row cannot be deleted here.");
    const role = await access(context as AuthContext);
    assertRole(data.table, role);
    const { data: deleted, error } = await dynamicTable(context as AuthContext, data.table)
      .delete()
      .eq("id", data.id)
      .select("id");
    if (error) throw new Error("The row could not be deleted. Remove dependent links first.");
    if (!deleted?.length) throw new Error("Row not found (already deleted?).");
    await writeAuditLog(context as AuthContext, {
      action: `${data.table}.delete`,
      entityType: data.table,
      entityId: data.id,
      extra: { role },
    });
    return { ok: true };
  });

/** Call an admin RPC (migration 202612170001). Returns false only
 *  when the function does not exist yet (migration not applied), so
 *  callers can fall back; any real RPC error throws — silently
 *  falling back after a partial failure would hide it. */
async function callAdminRpc(
  context: AuthContext,
  name: string,
  args: Record<string, unknown>,
): Promise<boolean> {
  const rpc = (
    context.supabase as unknown as {
      rpc: (
        fn: string,
        params: Record<string, unknown>,
      ) => Promise<{ error: { message: string; code?: string } | null }>;
    }
  ).rpc.bind(context.supabase);
  const { error } = await rpc(name, args);
  if (!error) return true;
  if (
    error.code === "PGRST202" ||
    /could not find the function|function .* does not exist/i.test(error.message)
  )
    return false;
  throw new Error(error.message);
}

export const reorderAdminRows = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ table: z.string(), ids: z.array(z.string().uuid()).max(250) }))
  .handler(async ({ data, context }) => {
    if (!isAdminTable(data.table) || !("sort" in registry[data.table] && registry[data.table].sort))
      throw new Error("This collection is not sortable.");
    const role = await access(context as AuthContext);
    assertRole(data.table, role);
    // Atomic path: one RPC transaction updates every row or none
    // (the batched loop below could leave a half-applied order).
    const atomic = await callAdminRpc(context as AuthContext, "admin_reorder_rows", {
      p_table: data.table,
      p_ids: data.ids,
    });
    if (!atomic)
      for (let start = 0; start < data.ids.length; start += 10) {
        const results = await Promise.all(
          data.ids.slice(start, start + 10).map((id, offset) =>
            dynamicTable(context as AuthContext, data.table)
              .update({ sort_order: start + offset + 1 })
              .eq("id", id),
          ),
        );
        if (results.some((r) => r.error)) throw new Error("Could not save the new order.");
      }
    await writeAuditLog(context as AuthContext, {
      action: `${data.table}.reorder`,
      entityType: data.table,
      extra: { role, count: data.ids.length },
    });
    return { ok: true };
  });

export const saveArticleRelations = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    z.object({
      articleId: z.string().uuid(),
      serviceIds: z.array(z.string().uuid()).max(20),
      sectorIds: z.array(z.string().uuid()).max(20),
      relatedIds: z.array(z.string().uuid()).max(20),
    }),
  )
  .handler(async ({ data, context }) => {
    await access(context as AuthContext);
    const relatedIds = data.relatedIds.filter((id) => id !== data.articleId);
    // Atomic path: one RPC transaction replaces all three relation
    // sets or none of them.
    const atomic = await callAdminRpc(context as AuthContext, "admin_save_article_relations", {
      p_article_id: data.articleId,
      p_service_ids: data.serviceIds,
      p_sector_ids: data.sectorIds,
      p_related_ids: relatedIds,
    });
    if (!atomic) {
      // Fallback (RPC migration not applied yet): insert the new set
      // first (duplicates ignored), then delete only rows outside it.
      // A failure mid-way leaves a superset, never an article stripped
      // of its relations — the old delete-then-insert did the opposite.
      const tables = [
        { table: "article_services", key: "service_id", ids: data.serviceIds },
        { table: "article_sectors", key: "sector_id", ids: data.sectorIds },
        { table: "article_related", key: "related_article_id", ids: relatedIds },
      ] as const;
      for (const relation of tables) {
        if (relation.ids.length) {
          const rows = relation.ids.map((id) => ({
            article_id: data.articleId,
            [relation.key]: id,
          }));
          const upsert = (
            dynamicTable(context as AuthContext, relation.table) as unknown as {
              upsert: (
                values: AdminRecord[],
                options: { onConflict: string; ignoreDuplicates: boolean },
              ) => PromiseLike<{ error: QueryError }>;
            }
          ).upsert(rows, { onConflict: `article_id,${relation.key}`, ignoreDuplicates: true });
          const { error } = await upsert;
          if (error) throw new Error("Could not update article relationships.");
          const prune = (
            context.supabase.from(relation.table) as unknown as {
              delete: () => {
                eq: (
                  c: string,
                  v: string,
                ) => {
                  not: (c: string, op: string, v: string) => PromiseLike<{ error: QueryError }>;
                };
              };
            }
          )
            .delete()
            .eq("article_id", data.articleId)
            .not(relation.key, "in", `(${relation.ids.join(",")})`);
          const { error: pruneError } = await prune;
          if (pruneError) throw new Error("Could not update article relationships.");
        } else {
          const { error } = await context.supabase
            .from(relation.table)
            .delete()
            .eq("article_id", data.articleId);
          if (error) throw new Error("Could not update article relationships.");
        }
      }
    }
    await writeAuditLog(context as AuthContext, {
      action: "articles.relations",
      entityType: "articles",
      entityId: data.articleId,
      extra: {
        services: data.serviceIds.length,
        sectors: data.sectorIds.length,
        related: data.relatedIds.length,
      },
    });
    return { ok: true };
  });

export const getMediaLibrary = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await access(context as AuthContext);
    const [{ data: media, error }, { data: documents }] = await Promise.all([
      context.supabase
        .from("media")
        .select(
          "id,created_at,updated_at,sector_id,storage_path,optimized_paths,alt_en,alt_ar,width,height,section,sort_order,visible,focal_x,focal_y",
        )
        .order("created_at", { ascending: false })
        .limit(ADMIN_ROW_LIMIT + 1),
      context.supabase
        .from("documents")
        .select(
          "id,created_at,updated_at,title_en,title_ar,description_en,description_ar,language,file_size,page_count,storage_path,sort_order,visible",
        )
        .order("sort_order"),
    ]);
    if (error) throw new Error("Could not load media.");
    // Bucket visibility is NOT assumed: signed first, public fallback.
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const signed = await resolvePaths(
      supabaseAdmin,
      "media",
      (media ?? []).map((row) => row.storage_path),
    );
    const docSigned = await resolvePaths(
      supabaseAdmin,
      "documents",
      (documents ?? []).map((doc) => doc.storage_path),
    );
    return {
      media: (media ?? [])
        .slice(0, ADMIN_ROW_LIMIT)
        .map((row) => ({ ...row, signedUrl: signed.get(row.storage_path) ?? "" })),
      documents: (documents ?? []).map((doc) => ({
        ...doc,
        signedUrl: docSigned.get(doc.storage_path) ?? "",
      })),
      truncated: (media?.length ?? 0) > ADMIN_ROW_LIMIT,
      limit: ADMIN_ROW_LIMIT,
    };
  });

export const MEDIA_ORIGINAL_MAX_BYTES = 20 * 1024 * 1024;
export const MEDIA_DERIVATIVE_MAX_BYTES = 8 * 1024 * 1024;
export const MEDIA_UPLOAD_TOTAL_MAX_BYTES = 32 * 1024 * 1024;

/** Magic-byte check shared by the original and every derivative:
 *  the client-supplied MIME type proves nothing. WebP must carry
 *  both RIFF and WEBP markers; AVIF an ftyp box with an avif-family
 *  brand (a bare ftyp also matches MP4/MOV). */
export function imageMagicOk(type: string, head: Uint8Array): boolean {
  const ascii = (from: number, to: number) => String.fromCharCode(...head.slice(from, to));
  if (type === "image/png")
    return head[0] === 0x89 && head[1] === 0x50 && head[2] === 0x4e && head[3] === 0x47;
  if (type === "image/jpeg") return head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff;
  if (type === "image/webp") return ascii(0, 4) === "RIFF" && ascii(8, 12) === "WEBP";
  if (type === "image/avif")
    return (
      ascii(4, 8) === "ftyp" && ["avif", "avis", "mif1", "mif2", "msf1"].includes(ascii(8, 12))
    );
  return false;
}

export const uploadMedia = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => {
    if (!(input instanceof FormData)) throw new Error("Form data required.");
    return input;
  })
  .handler(async ({ data, context }) => {
    await access(context as AuthContext);
    const original = data.get("original");
    if (
      !(original instanceof File) ||
      !/^image\/(png|jpeg|webp|avif)$/.test(original.type) ||
      original.size > MEDIA_ORIGINAL_MAX_BYTES
    )
      throw new Error("Use a PNG, JPEG, WebP or AVIF image up to 20 MB.");
    // Validate metadata before uploading anything (invalid metadata
    // used to orphan files in R2), and sniff magic bytes: the MIME
    // type is client-supplied and proves nothing.
    const metadata = z
      .object({
        alt_en: z.string().trim().min(2).max(500),
        alt_ar: z.string().trim().min(2).max(500),
        width: z.coerce.number().int().min(1).max(20000),
        height: z.coerce.number().int().min(1).max(20000),
        section: z.string().trim().max(80),
        sector_id: z.string().uuid().nullable(),
        focal_x: z.coerce.number().min(0).max(100),
        focal_y: z.coerce.number().min(0).max(100),
        sort_order: z.coerce.number().int().min(0).max(100000),
      })
      .parse(JSON.parse(String(data.get("metadata"))));
    const originalBytes = await original.arrayBuffer();
    if (!imageMagicOk(original.type, new Uint8Array(originalBytes.slice(0, 12))))
      throw new Error("File content does not match its image type.");
    // Validate every derivative BEFORE uploading anything: each one
    // gets the same magic-byte check as the original, a per-file cap,
    // and a total-upload cap (six unchecked <20MB derivatives used to
    // allow ~140MB of arbitrary content into the public bucket).
    // A derivative that is present but invalid is an error, never a
    // silent skip that ships missing sizes.
    const derivatives: { width: number; format: "webp" | "avif"; bytes: ArrayBuffer }[] = [];
    let totalBytes = original.size;
    for (const width of [480, 800, 1200])
      for (const format of ["webp", "avif"] as const) {
        const file = data.get(`${format}_${width}`);
        if (!(file instanceof File) || file.size === 0) continue;
        if (file.type !== `image/${format}` || file.size > MEDIA_DERIVATIVE_MAX_BYTES) {
          throw new Error(
            `The ${width}px ${format.toUpperCase()} derivative must be a ${format.toUpperCase()} image up to 8 MB.`,
          );
        }
        const bytes = await file.arrayBuffer();
        if (!imageMagicOk(file.type, new Uint8Array(bytes.slice(0, 12)))) {
          throw new Error(
            `The ${width}px ${format.toUpperCase()} derivative content does not match its image type.`,
          );
        }
        totalBytes += file.size;
        derivatives.push({ width, format, bytes });
      }
    if (totalBytes > MEDIA_UPLOAD_TOTAL_MAX_BYTES)
      throw new Error("The original and its derivatives together must be up to 32 MB.");
    const id = crypto.randomUUID();
    const safeName = original.name.replace(/[^a-zA-Z0-9._-]/g, "-").slice(-100);
    const originalPath = `originals/library/${id}-${safeName}`;
    const uploads: Promise<unknown>[] = [
      r2Put("media", originalPath, originalBytes, original.type),
    ];
    const uploadedPaths = [originalPath];
    const optimized: Record<string, { webp?: string; avif?: string }> = {};
    for (const derivative of derivatives) {
      const path = `optimized/library/${id}-${derivative.width}.${derivative.format}`;
      (optimized[String(derivative.width)] ??= {})[derivative.format] = path;
      uploadedPaths.push(path);
      uploads.push(r2Put("media", path, derivative.bytes, `image/${derivative.format}`));
    }
    try {
      await Promise.all(uploads);
    } catch {
      // A failed derivative upload must not orphan the rest in R2.
      await r2Remove("media", uploadedPaths).catch(() => undefined);
      throw new Error("The image could not be uploaded.");
    }
    const { data: row, error } = await context.supabase
      .from("media")
      .insert({ ...metadata, storage_path: originalPath, optimized_paths: optimized })
      .select()
      .single();
    if (error) {
      await r2Remove("media", uploadedPaths).catch(() => undefined);
      throw new Error("The image was uploaded but its library row could not be saved.");
    }
    await writeAuditLog(context as AuthContext, {
      action: "media.upload",
      entityType: "media",
      entityId: row?.id,
      extra: { path: originalPath },
    });
    return row;
  });

export const replaceDocument = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => {
    if (!(input instanceof FormData)) throw new Error("Form data required.");
    return input;
  })
  .handler(async ({ data, context }) => {
    await access(context as AuthContext);
    const id = z.string().uuid().parse(data.get("id"));
    const file = data.get("file");
    if (!(file instanceof File) || file.type !== "application/pdf" || file.size > 25 * 1024 * 1024)
      throw new Error("Choose a PDF up to 25 MB.");
    const { data: document, error: readError } = await context.supabase
      .from("documents")
      .select("storage_path")
      .eq("id", id)
      .single();
    if (readError) throw new Error("Document not found.");
    const bytes = await file.arrayBuffer();
    if (String.fromCharCode(...new Uint8Array(bytes.slice(0, 4))) !== "%PDF")
      throw new Error("File content is not a PDF.");
    const error = await r2Put("documents", document.storage_path, bytes, "application/pdf").then(
      () => null,
      (e) => e,
    );
    if (error) throw new Error("The PDF could not be replaced.");
    await writeAuditLog(context as AuthContext, {
      action: "documents.replace",
      entityType: "documents",
      entityId: id,
      extra: { path: document.storage_path },
    });
    return { ok: true };
  });

export const getAdminArticle = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ id: z.string().uuid() }))
  .handler(async ({ data, context }) => {
    await access(context as AuthContext);
    const { data: article, error } = await context.supabase
      .from("articles")
      .select("*")
      .eq("id", data.id)
      .single();
    if (error) throw new Error("Article not found.");
    let coverUrl = "";
    if (article.cover_media_id) {
      const { data: media } = await context.supabase
        .from("media")
        .select("storage_path")
        .eq("id", article.cover_media_id)
        .single();
      if (media) {
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        coverUrl =
          (await resolvePaths(supabaseAdmin, "media", [media.storage_path])).get(
            media.storage_path,
          ) ?? "";
      }
    }
    return { article, coverUrl };
  });
