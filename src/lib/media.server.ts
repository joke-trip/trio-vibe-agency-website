import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database, Json } from "@/integrations/supabase/types";
import type { Media, MediaRow } from "./content.types";

type Admin = SupabaseClient<Database>;
type Derivative = { webp?: string; avif?: string };

function derivatives(value: Json): Record<string, Derivative> {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  return value as unknown as Record<string, Derivative>;
}

/** Public media lives in Cloudflare R2 behind media.triovibe.agency. */
export function publicPaths(bucket: string, paths: string[]) {
  const base = (process.env["MEDIA_BASE_URL"] ?? "https://media.triovibe.agency").replace(
    /\/$/,
    "",
  );
  const urls = new Map<string, string>();
  if (bucket !== "media") return urls;
  for (const path of new Set(paths.filter(Boolean))) {
    urls.set(path, `${base}/${path.split("/").map(encodeURIComponent).join("/")}`);
  }
  return urls;
}

let warnedMissingServiceKey = false;
export function warnIfServiceKeyMissing(): boolean {
  if (process.env["DOCUMENT_SIGNING_SECRET"] || process.env["SUPABASE_SERVICE_ROLE_KEY"])
    return false;
  if (!warnedMissingServiceKey) {
    warnedMissingServiceKey = true;
    console.warn(
      "[media] DOCUMENT_SIGNING_SECRET is not set: signed document URLs are unavailable.",
    );
  }
  return true;
}

async function hmacHex(secret: string, data: string) {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(data));
  return [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

export function isSafeDocumentPath(path: string): boolean {
  return (
    Boolean(path) &&
    !path.startsWith("/") &&
    !path.includes("\\") &&
    !/[\u0000-\u001f]/.test(path) &&
    path.split("/").every((segment) => segment !== "" && segment !== "." && segment !== "..")
  );
}

export async function verifyDocumentSignature(path: string, exp: string, sig: string) {
  const secret = process.env["DOCUMENT_SIGNING_SECRET"] || process.env["SUPABASE_SERVICE_ROLE_KEY"];
  if (
    !secret ||
    !isSafeDocumentPath(path) ||
    !/^\d{1,12}$/.test(exp) ||
    !/^[0-9a-f]{64}$/.test(sig)
  )
    return false;
  const expiry = Number(exp);
  const now = Math.floor(Date.now() / 1000);
  // Reject expired and absurdly far-future expiries (minted URLs live
  // 10 minutes to 2 hours; a week is a generous ceiling).
  if (expiry < now || expiry > now + 7 * 24 * 60 * 60) return false;
  const expected = await hmacHex(secret, `${path}.${exp}`);
  if (expected.length !== sig.length) return false;
  let diff = 0;
  for (let i = 0; i < expected.length; i++) diff |= expected.charCodeAt(i) ^ sig.charCodeAt(i);
  return diff === 0;
}

/** Private documents live in R2 and are streamed by /api/documents with an HMAC signature. */
export async function signPaths(_admin: Admin, bucket: string, paths: string[], seconds = 7200) {
  const unique = [...new Set(paths.filter(Boolean))];
  if (!unique.length) return new Map<string, string>();
  if (bucket === "media") return publicPaths(bucket, unique);
  const secret = process.env["DOCUMENT_SIGNING_SECRET"] || process.env["SUPABASE_SERVICE_ROLE_KEY"];
  const site = (process.env["SITE_URL"] ?? "https://triovibe.agency").replace(/\/$/, "");
  const urls = new Map<string, string>();
  if (!secret) {
    warnIfServiceKeyMissing();
    return urls;
  }
  const exp = String(Math.floor(Date.now() / 1000) + seconds);
  for (const path of unique) {
    const sig = await hmacHex(secret, `${path}.${exp}`);
    urls.set(
      path,
      `${site}/api/documents/${path.split("/").map(encodeURIComponent).join("/")}?exp=${exp}&sig=${sig}`,
    );
  }
  return urls;
}

export async function resolvePaths(admin: Admin, bucket: string, paths: string[], seconds = 7200) {
  if (bucket === "media") return publicPaths(bucket, paths);
  return signPaths(admin, bucket, paths, seconds);
}

export function mediaPaths(rows: MediaRow[]): string[] {
  const paths = new Set<string>();
  for (const row of rows) {
    if (row.storage_path) paths.add(row.storage_path);
    for (const d of Object.values(derivatives(row.optimized_paths))) {
      if (d.webp) paths.add(d.webp);
      if (d.avif) paths.add(d.avif);
    }
  }
  return [...paths];
}

export function toMedia(row: MediaRow, urls: Map<string, string>): Media {
  const webp: string[] = [];
  const avif: string[] = [];
  for (const [width, d] of Object.entries(derivatives(row.optimized_paths))) {
    if (d.webp && urls.has(d.webp)) webp.push(`${urls.get(d.webp)} ${width}w`);
    if (d.avif && urls.has(d.avif)) avif.push(`${urls.get(d.avif)} ${width}w`);
  }
  // optimized_paths is already expanded into the srcSets; shipping the
  // raw JSON too duplicated every derivative URL in SSR HTML.
  return {
    ...row,
    optimized_paths: {},
    src: urls.get(row.storage_path) ?? "",
    webpSrcSet: webp.join(", "),
    avifSrcSet: avif.join(", "),
  };
}

export async function resolveMedia(
  _admin: Admin,
  rows: MediaRow[],
): Promise<Record<string, Media>> {
  const urls = publicPaths("media", mediaPaths(rows));
  return Object.fromEntries(rows.map((row) => [row.id, toMedia(row, urls)]));
}

export const signMedia = resolveMedia;
