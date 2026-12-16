// TEMPORARY one-time derivatives backfill endpoint (2026-12-16).
// Token hash only in code; expires automatically and is removed
// (replaced with 410) in the follow-up commit after the backfill.
import { r2Put } from "./r2.server";

const TOKEN_SHA256 = "8f6e84a4bf6402a4096855adf89a929af7b700a16912e88f766f8e3351c71cd9";
const EXPIRES_AT = 1797412055; // unix seconds, +6h from creation
export const BACKFILL_PATH = "/api/__backfill-derivatives";

async function sha256Hex(value: string) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json", "cache-control": "private, no-store" },
  });
}

function supabaseEnv(env: Record<string, unknown>) {
  const url = String(env["SUPABASE_URL"] ?? process.env["SUPABASE_URL"] ?? "").replace(/\/$/, "");
  const key = String(env["SUPABASE_SERVICE_ROLE_KEY"] ?? process.env["SUPABASE_SERVICE_ROLE_KEY"] ?? "");
  return { url, key };
}

async function sbFetch(env: Record<string, unknown>, path: string, init: RequestInit = {}) {
  const { url, key } = supabaseEnv(env);
  if (!url || !key) throw new Error("supabase env missing");
  const headers = new Headers(init.headers);
  headers.set("apikey", key);
  if (!key.startsWith("sb_secret_")) headers.set("authorization", `Bearer ${key}`);
  headers.set("content-type", "application/json");
  return fetch(`${url}/rest/v1/${path}`, { ...init, headers });
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function handleBackfill(request: Request, env: unknown): Promise<Response> {
  if (Math.floor(Date.now() / 1000) > EXPIRES_AT) return json({ error: "gone" }, 410);
  const token = request.headers.get("x-backfill-token") ?? "";
  if (!token || (await sha256Hex(token)) !== TOKEN_SHA256) return json({ error: "unauthorized" }, 401);
  const record = (env ?? {}) as Record<string, unknown>;
  try {
    if (request.method === "POST" && (request.headers.get("content-type") ?? "").includes("multipart/form-data")) {
      const form = await request.formData();
      const id = String(form.get("id") ?? "");
      const width = String(form.get("width") ?? "");
      const format = String(form.get("format") ?? "");
      const file = form.get("file");
      if (!UUID.test(id) || !["480", "800", "1200"].includes(width) || !["webp", "avif"].includes(format) || !(file instanceof File)) {
        return json({ error: "bad upload" }, 400);
      }
      if (file.size === 0 || file.size > 10 * 1024 * 1024) return json({ error: "bad size" }, 400);
      const bytes = await file.arrayBuffer();
      const head = new Uint8Array(bytes.slice(0, 12));
      const magicOk = format === "webp"
        ? String.fromCharCode(...head.slice(0, 4)) === "RIFF" && String.fromCharCode(...head.slice(8, 12)) === "WEBP"
        : String.fromCharCode(...head.slice(4, 8)) === "ftyp";
      if (!magicOk) return json({ error: "bad magic" }, 400);
      const path = `optimized/library/${id}-${width}.${format}`;
      await r2Put("media", path, bytes, `image/${format}`);
      return json({ ok: true, path, size: file.size });
    }
    if (request.method !== "POST") return json({ error: "method" }, 405);
    const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
    if (body["action"] === "list") {
      const res = await sbFetch(record, "media?select=id,storage_path,width,height,optimized_paths&order=created_at.asc&limit=1000");
      if (!res.ok) return json({ error: `list ${res.status}` }, 502);
      const rows = (await res.json()) as Array<Record<string, unknown>>;
      const pending = rows.filter((r) => {
        const o = r["optimized_paths"];
        return !o || (typeof o === "object" && !Array.isArray(o) && Object.keys(o as object).length === 0);
      });
      return json({ total: rows.length, pending: pending.map((r) => ({ id: r["id"], storage_path: r["storage_path"], width: r["width"], height: r["height"] })) });
    }
    if (body["action"] === "update") {
      const id = String(body["id"] ?? "");
      const optimized = body["optimized"] as Record<string, Record<string, string>> | undefined;
      if (!UUID.test(id) || !optimized || typeof optimized !== "object") return json({ error: "bad update" }, 400);
      for (const [width, formats] of Object.entries(optimized)) {
        if (!["480", "800", "1200"].includes(width)) return json({ error: "bad width" }, 400);
        for (const [format, path] of Object.entries(formats)) {
          if (!["webp", "avif"].includes(format) || path !== `optimized/library/${id}-${width}.${format}`) {
            return json({ error: "bad path" }, 400);
          }
        }
      }
      const res = await sbFetch(record, `media?id=eq.${id}`, {
        method: "PATCH",
        headers: { prefer: "return=representation" },
        body: JSON.stringify({ optimized_paths: optimized }),
      });
      if (!res.ok) return json({ error: `update ${res.status}`, detail: (await res.text()).slice(0, 300) }, 502);
      const updated = (await res.json()) as unknown[];
      return json({ ok: true, updated: updated.length });
    }
    if (body["action"] === "verify") {
      const res = await sbFetch(record, "media?select=id,optimized_paths&limit=1000");
      if (!res.ok) return json({ error: `verify ${res.status}` }, 502);
      const rows = (await res.json()) as Array<{ optimized_paths: Record<string, unknown> | null }>;
      const withDerivatives = rows.filter((r) => r["optimized_paths"] && Object.keys(r["optimized_paths"]).length > 0).length;
      return json({ total: rows.length, withDerivatives, without: rows.length - withDerivatives });
    }
    return json({ error: "bad action" }, 400);
  } catch (error) {
    return json({ error: error instanceof Error ? error.message : "failed" }, 500);
  }
}
