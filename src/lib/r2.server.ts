type R2ObjectBody = {
  body: ReadableStream;
  size: number;
  httpMetadata?: { contentType?: string; cacheControl?: string };
};
type R2Bucket = {
  get(key: string): Promise<R2ObjectBody | null>;
  put(
    key: string,
    value: ArrayBuffer | ReadableStream,
    options?: { httpMetadata?: { contentType?: string; cacheControl?: string } },
  ): Promise<unknown>;
  delete(keys: string | string[]): Promise<void>;
};

import { requestEnv } from "./request-env.server";

function findBindings(
  value: unknown,
  depth: number,
  seen: Set<unknown>,
): Record<string, R2Bucket | undefined> | null {
  if (!value || typeof value !== "object" || depth < 0 || seen.has(value)) return null;
  seen.add(value);
  const record = value as Record<string, unknown>;
  if (record["MEDIA_BUCKET"] || record["DOCUMENTS_BUCKET"])
    return record as Record<string, R2Bucket | undefined>;
  for (const key of Object.keys(record)) {
    try {
      const found = findBindings(record[key], depth - 1, seen);
      if (found) return found;
    } catch {
      /* ignore */
    }
  }
  return null;
}
async function bindings(): Promise<Record<string, R2Bucket | undefined>> {
  try {
    const cf = (await import(/* @vite-ignore */ "cloudflare:workers")) as {
      env?: Record<string, R2Bucket | undefined>;
    };
    if (cf.env?.["MEDIA_BUCKET"] || cf.env?.["DOCUMENTS_BUCKET"]) return cf.env;
  } catch {
    /* not on Workers */
  }
  return findBindings(requestEnv(), 6, new Set()) ?? {};
}

export async function r2Bucket(bucket: string): Promise<R2Bucket> {
  const all = await bindings();
  const binding = bucket === "media" ? all["MEDIA_BUCKET"] : all["DOCUMENTS_BUCKET"];
  if (!binding) throw new Error(`R2 binding missing for bucket ${bucket}`);
  return binding;
}

export async function r2Put(bucket: string, path: string, data: ArrayBuffer, contentType: string) {
  await (
    await r2Bucket(bucket)
  ).put(path, data, {
    httpMetadata: {
      contentType,
      // Private documents must never carry public cache metadata;
      // only public media is immutable-cacheable.
      cacheControl:
        bucket === "media" ? "public, max-age=31536000, immutable" : "private, no-store",
    },
  });
}

export async function r2Remove(bucket: string, paths: string[]) {
  if (paths.length) await (await r2Bucket(bucket)).delete(paths);
}

export async function r2Download(bucket: string, path: string, filename?: string) {
  const object = await (await r2Bucket(bucket)).get(path);
  if (!object) return new Response("Not found", { status: 404 });
  const name = (filename ?? path.split("/").pop() ?? "file").replace(/[^A-Za-z0-9._-]/g, "_");
  return new Response(object.body, {
    headers: {
      "Content-Type": object.httpMetadata?.contentType ?? "application/octet-stream",
      "Content-Disposition": `attachment; filename="${name}"`,
      "Cache-Control": "private, no-store",
    },
  });
}
