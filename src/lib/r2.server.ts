type R2ObjectBody = { body: ReadableStream; size: number; httpMetadata?: { contentType?: string; cacheControl?: string } };
type R2Bucket = {
  get(key: string): Promise<R2ObjectBody | null>;
  put(key: string, value: ArrayBuffer | ReadableStream, options?: { httpMetadata?: { contentType?: string; cacheControl?: string } }): Promise<unknown>;
  delete(keys: string | string[]): Promise<void>;
};

function bindings(): Record<string, R2Bucket | undefined> {
  return (globalThis as unknown as { __TV_ENV?: Record<string, R2Bucket | undefined> }).__TV_ENV ?? {};
}

export function r2Bucket(bucket: string): R2Bucket {
  const all = bindings();
  const binding = bucket === "media" ? all["MEDIA_BUCKET"] : all["DOCUMENTS_BUCKET"];
  if (!binding) throw new Error(`R2 binding missing for bucket ${bucket}`);
  return binding;
}

export async function r2Put(bucket: string, path: string, data: ArrayBuffer, contentType: string) {
  await r2Bucket(bucket).put(path, data, {
    httpMetadata: { contentType, cacheControl: "public, max-age=31536000, immutable" },
  });
}

export async function r2Remove(bucket: string, paths: string[]) {
  if (paths.length) await r2Bucket(bucket).delete(paths);
}

export async function r2Download(bucket: string, path: string, filename?: string) {
  const object = await r2Bucket(bucket).get(path);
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
