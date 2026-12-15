import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database, Json } from "@/integrations/supabase/types";
import type { Media, MediaRow } from "./content.types";
import { createPublicClient } from "./public-client.server";

type Admin = SupabaseClient<Database>;
type Derivative = { webp?: string; avif?: string };

function derivatives(value: Json): Record<string, Derivative> {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  return value as unknown as Record<string, Derivative>;
}

export function publicPaths(bucket: string, paths: string[]) {
  const base = (process.env["SUPABASE_URL"] ?? "").replace(/\/$/, "");
  const urls = new Map<string, string>();
  if (!base) return urls;
  for (const path of new Set(paths.filter(Boolean))) {
    urls.set(path, `${base}/storage/v1/object/public/${bucket}/${path.split("/").map(encodeURIComponent).join("/")}`);
  }
  return urls;
}

// Warn once per isolate: a missing service-role key used to fail
// signing silently (the admin proxy throws, the catch below swallowed
// it, and private-bucket images just never loaded). The warning names
// the variable only — never any value.
let warnedMissingServiceKey = false;
export function warnIfServiceKeyMissing(): boolean {
  if (process.env["SUPABASE_SERVICE_ROLE_KEY"]) return false;
  if (!warnedMissingServiceKey) {
    warnedMissingServiceKey = true;
    console.warn(
      "[media] SUPABASE_SERVICE_ROLE_KEY is not set: signed URLs are unavailable, " +
      "so image URLs fall back to public paths. If the media/documents buckets are " +
      "private those images will not load. Set SUPABASE_SERVICE_ROLE_KEY in the server environment.",
    );
  }
  return true;
}

async function signWith(client: Admin, bucket: string, unique: string[], seconds: number) {
  const urls = new Map<string, string>();
  const chunks: string[][] = [];
  for (let index = 0; index < unique.length; index += 80) chunks.push(unique.slice(index, index + 80));
  const results = await Promise.all(chunks.map(async (chunk) => {
    try {
      const result = await client.storage.from(bucket).createSignedUrls(chunk, seconds);
      if (!result.error) return result.data;
    } catch { /* fall through to public fallback */ }
    return null;
  }));
  for (const data of results)
    (data ?? []).forEach((item) => {
      if (item.path && item.signedUrl) urls.set(item.path, item.signedUrl);
    });
  return urls;
}

export async function signPaths(admin: Admin, bucket: string, paths: string[], seconds = 7200, fallbackClient?: Admin) {
  const unique = [...new Set(paths.filter(Boolean))];
  if (!unique.length) return new Map<string, string>();
  if (!warnIfServiceKeyMissing()) {
    const urls = await signWith(admin, bucket, unique, seconds);
    if (urls.size) return urls;
    console.warn(`[media] Signing in bucket "${bucket}" returned no URLs; falling back to public URLs.`);
    return urls;
  }
  // No service key (local dev): try signing with the publishable key.
  // It grants nothing new — RLS/storage policies still govern — and it
  // only helps when an anon SELECT policy exists on storage.objects.
  // Media bucket only; documents stay service-key/public as before.
  if (bucket !== "media") return new Map<string, string>();
  const url = process.env["SUPABASE_URL"] ?? "";
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"] ?? "";
  const client = fallbackClient ?? (url && key ? (createPublicClient(url, key) as Admin) : null);
  if (!client) return new Map<string, string>();
  return signWith(client, bucket, unique, seconds);
}

export function mediaPaths(rows: MediaRow[]) {
  const paths: string[] = [];
  rows.forEach((row) => {
    paths.push(row.storage_path);
    Object.values(derivatives(row.optimized_paths)).forEach((item) => {
      if (item.webp) paths.push(item.webp);
      if (item.avif) paths.push(item.avif);
    });
  });
  return paths;
}

export function toMedia(row: MediaRow, urls: Map<string, string>): Media {
  const webp: string[] = [];
  const avif: string[] = [];
  Object.entries(derivatives(row.optimized_paths)).forEach(([width, item]) => {
    if (item.webp && urls.has(item.webp)) webp.push(`${urls.get(item.webp)} ${width}w`);
    if (item.avif && urls.has(item.avif)) avif.push(`${urls.get(item.avif)} ${width}w`);
  });
  const fileLabel = row.storage_path.split("/").pop()?.replace(/\.[a-z0-9]+$/i, "").replace(/[-_]+/g, " ").trim() ?? "";
  const enrich = (alt: string, lang: "ar" | "en") => {
    const clean = (alt ?? "").trim();
    if (clean.length >= 24 && !/^(تصميم|design)\b.*(قطاع|sector)/i.test(clean)) return clean;
    return lang === "ar" ? `${clean || "عمل من أرشيف Trio Vibe"} — ${fileLabel}` : `${clean || "Trio Vibe work"} — ${fileLabel}`;
  };
  return {
    ...row,
    alt_ar: enrich(row.alt_ar, "ar"),
    alt_en: enrich(row.alt_en, "en"),
    src: urls.get(row.storage_path) ?? "",
    webpSrcSet: webp.join(", "),
    avifSrcSet: avif.join(", "),
  };
}

export async function signMedia(_admin: Admin, rows: MediaRow[]) {
  // Public images use stable CDN URLs; signing them would defeat
  // browser/CDN caching. Kept name for existing callers.
  const urls = publicPaths("media", mediaPaths(rows));
  return Object.fromEntries(rows.map((row) => [row.id, toMedia(row, urls)]));
}

// Public/private split (owner decision):
// - `media` bucket is public-read: images get stable public CDN URLs
//   (cacheable, no expiry, no signing round trips).
// - `documents` stays private per project rules: signed URLs only,
//   never a public fallback. Stable public PDFs need owner approval
//   to move them to the public media bucket or public/.
// Run db/public-media-private-documents-audit-logs.sql so bucket
// visibility and storage policies match this split.
export async function resolvePaths(admin: Admin, bucket: string, paths: string[], seconds = 7200) {
  if (bucket === "media") return publicPaths(bucket, paths);
  return signPaths(admin, bucket, paths, seconds);
}

export async function resolveMedia(admin: Admin, rows: MediaRow[]) {
  const urls = await resolvePaths(admin, "media", mediaPaths(rows));
  return Object.fromEntries(rows.map((row) => [row.id, toMedia(row, urls)]));
}
