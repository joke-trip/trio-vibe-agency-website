type R2ObjectBody = { body: ReadableStream; size: number; httpMetadata?: { contentType?: string; cacheControl?: string } };
type R2Bucket = {
  get(key: string): Promise<R2ObjectBody | null>;
  put(key: string, value: ArrayBuffer | ReadableStream, options?: { httpMetadata?: { contentType?: string; cacheControl?: string } }): Promise<unknown>;
  delete(keys: string | string[]): Promise<void>;
};

function findBindings(value: unknown, depth: number, seen: Set<unknown>): Record<string, R2Bucket | undefined> | null {
  if (!value || typeof value !== "object" || depth < 0 || seen.has(value)) return null;
  seen.add(value);
  const record = value as Record<string, unknown>;
  if (record["MEDIA_BUCKET"] || record["DOCUMENTS_BUCKET"]) return record as Record<string, R2Bucket | undefined>;
  for (const key of Object.keys(record)) {
    try {
      const found = findBindings(record[key], depth - 1, seen);
      if (found) return found;
    } catch { /* ignore getters */ }
  }
  return null;
}

async function bindings(): Promise<Record<string, R2Bucket | undefined>> {
  const g = globalThis as unknown as Record<string, unknown>;
  const candidates: unknown[] = [g["__TV_ENV"], g["__TV_CTX"], g["__env__"], (process as unknown as { env?: unknown }).env];
  try {
    const server = (await import("@tanstack/react-start/server")) as unknown as { getRequest?: () => unknown };
    candidates.unshift(server.getRequest?.());
  } catch { /* no request context */ }
  for (const candidate of candidates) {
    const found = findBindings(candidate, 5, new Set());
    if (found) return found;
  }
  return {};
}

export async function r2Bucket(bucket: string): Promise<R2Bucket> {
  const all = await bindings();
  const binding = bucket === "media" ? all["MEDIA_BUCKET"] : all["DOCUMENTS_BUCKET"];
  if (!binding) throw new Error(`R2 binding missing for bucket ${bucket}`);
  return binding;
}

export async function r2Put(bucket: string, path: string, data: ArrayBuffer, contentType: string) {
  await (await r2Bucket(bucket)).put(path, data, {
    httpMetadata: { contentType, cacheControl: "public, max-age=31536000, immutable" },
  });
}

export async function r2Remove(bucket: string, paths: string[]) {
  if (paths.length) await (await r2Bucket(bucket)).delete(paths);
}

export async function r2Download(bucket: string, path: string, filename?: string) {
  const object = await (await r2Bucket(bucket)).get(path);
  if (!object) return new Response("Not found", { status: 404 });
  const name = filename ?? path.split("/").pop() ?? "file";
  return new Response(object.body, {
    headers: {
      "Content-Type": object.httpMetadata?.contentType ?? "application/octet-stream",
      "Content-Disposition": `attachment; filename="${name}"`,
      "Cache-Control": "private, max-age=0",
    },
  });
}
