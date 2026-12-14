import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database, Json } from "@/integrations/supabase/types";
import type { Media, MediaRow } from "./content.types";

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

export async function signPaths(admin: Admin, bucket: string, paths: string[], seconds = 7200) {
  // Bucket visibility is not assumed: signed URLs first (works when
  // private), public fallback in resolvePaths (works when public).
  const urls = new Map<string, string>();
  const unique = [...new Set(paths.filter(Boolean))];
  if (!unique.length) return urls;
  if (warnIfServiceKeyMissing()) return urls;
  const chunks: string[][] = [];
  for (let index = 0; index < unique.length; index += 80) chunks.push(unique.slice(index, index + 80));
  // All signing chunks in parallel instead of one round trip at a time.
  const results = await Promise.all(chunks.map(async (chunk) => {
    try {
      const result = await admin.storage.from(bucket).createSignedUrls(chunk, seconds);
      if (!result.error) return result.data;
      console.warn(`[media] Signing ${chunk.length} path(s) in bucket "${bucket}" failed; falling back to public URLs for them.`);
    } catch {
      console.warn(`[media] Signing ${chunk.length} path(s) in bucket "${bucket}" threw; falling back to public URLs for them.`);
    }
    return null;
  }));
  // Signing failure must never 500 the page: content renders without
  // those images (empty srcs are filtered by components / logo fallback).
  for (const data of results)
    (data ?? []).forEach((item) => {
      if (item.path && item.signedUrl) urls.set(item.path, item.signedUrl);
    });
  return urls;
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

export async function signMedia(admin: Admin, rows: MediaRow[]) {
  const urls = await signPaths(admin, "media", mediaPaths(rows));
  return Object.fromEntries(rows.map((row) => [row.id, toMedia(row, urls)]));
}

// Bucket-visibility-proof URLs: signed first (works when the bucket is
// private), public URL as fallback for any path signing could not cover
// (works when the bucket is public-read). Never assume bucket visibility:
// publishing public URLs before confirming public-read broke images live.
export async function resolvePaths(admin: Admin, bucket: string, paths: string[], seconds = 7200) {
  const urls = await signPaths(admin, bucket, paths, seconds);
  for (const [path, url] of publicPaths(bucket, paths)) {
    if (!urls.has(path)) urls.set(path, url);
  }
  return urls;
}

export async function resolveMedia(admin: Admin, rows: MediaRow[]) {
  const urls = await resolvePaths(admin, "media", mediaPaths(rows));
  return Object.fromEntries(rows.map((row) => [row.id, toMedia(row, urls)]));
}
