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

export async function signPaths(admin: Admin, bucket: string, paths: string[], seconds = 7200) {
  // Public site media/documents use stable public URLs (see migration
  // making media+documents buckets public-read). Signed URLs remain only
  // as a fallback when SUPABASE_URL is unavailable.
  const pub = publicPaths(bucket, paths);
  if (pub.size) return pub;
  const urls = new Map<string, string>();
  const unique = [...new Set(paths.filter(Boolean))];
  for (let index = 0; index < unique.length; index += 80) {
    const chunk = unique.slice(index, index + 80);
    const { data, error } = await admin.storage.from(bucket).createSignedUrls(chunk, seconds);
    if (error) throw new Error("Media is temporarily unavailable.");
    data.forEach((item) => {
      if (item.path && item.signedUrl) urls.set(item.path, item.signedUrl);
    });
  }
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
  return {
    ...row,
    src: urls.get(row.storage_path) ?? "",
    webpSrcSet: webp.join(", "),
    avifSrcSet: avif.join(", "),
  };
}

export async function signMedia(admin: Admin, rows: MediaRow[]) {
  const urls = await signPaths(admin, "media", mediaPaths(rows));
  return Object.fromEntries(rows.map((row) => [row.id, toMedia(row, urls)]));
}
