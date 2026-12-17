const SUPA = "https://vbpzdbtlxcdrzhjuldsl.supabase.co";
async function listAll(env, bucket, root) {
  let out = [],
    stack = [root || ""];
  while (stack.length) {
    let prefix = stack.pop();
    let offset = 0;
    while (true) {
      let r = await fetch(SUPA + "/storage/v1/object/list/" + bucket, {
        method: "POST",
        headers: {
          apikey: env.SUPABASE_SERVICE_ROLE_KEY,
          Authorization: "Bearer " + env.SUPABASE_SERVICE_ROLE_KEY,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          prefix,
          limit: 1000,
          offset,
          sortBy: { column: "name", order: "asc" },
        }),
      });
      if (!r.ok) throw new Error("list " + r.status);
      let items = await r.json();
      for (let it of items) {
        let p = prefix ? prefix + "/" + it.name : it.name;
        if (it.id)
          out.push({
            path: p,
            size: it.metadata?.size || 0,
            mime: it.metadata?.mimetype || "application/octet-stream",
          });
        else stack.push(p);
      }
      if (items.length < 1000) break;
      offset += 1000;
    }
  }
  return out.sort((a, b) => a.path.localeCompare(b.path));
}
async function copyOne(env, bucket, r2, f) {
  let r = await fetch(
    SUPA +
      "/storage/v1/object/" +
      bucket +
      "/" +
      f.path.split("/").map(encodeURIComponent).join("/"),
    {
      headers: {
        apikey: env.SUPABASE_SERVICE_ROLE_KEY,
        Authorization: "Bearer " + env.SUPABASE_SERVICE_ROLE_KEY,
      },
    },
  );
  if (!r.ok) throw new Error("get " + f.path + " " + r.status);
  await r2.put(f.path, r.body, {
    httpMetadata: {
      contentType: r.headers.get("content-type") || f.mime,
      cacheControl: "public, max-age=31536000, immutable",
    },
  });
  return "copied";
}
export default {
  async fetch(req, env) {
    let u = new URL(req.url);
    if (u.searchParams.get("token") !== env.MIGRATE_TOKEN)
      return new Response("unauthorized", { status: 401 });
    let bucket = u.searchParams.get("bucket") || "media";
    let r2 = bucket === "media" ? env.MEDIA_BUCKET : env.DOCUMENTS_BUCKET;
    let files = await listAll(env, bucket, u.searchParams.get("prefix") || "");
    if (u.searchParams.get("mode") === "count") {
      let listed = await r2.list({ limit: 1000 });
      let objs = [...listed.objects];
      while (listed.truncated) {
        listed = await r2.list({ limit: 1000, cursor: listed.cursor });
        objs.push(...listed.objects);
      }
      return Response.json({
        bucket,
        source: files.length,
        sourceBytes: files.reduce((a, f) => a + f.size, 0),
        r2: objs.length,
        r2Bytes: objs.reduce((a, o) => a + o.size, 0),
      });
    }
    let start = +u.searchParams.get("start") || 0;
    let n = Math.min(+u.searchParams.get("n") || 20, 40);
    let slice = files.slice(start, start + n);
    let res = { copied: 0, errors: [] };
    for (let i = 0; i < slice.length; i += 10) {
      let batch = slice.slice(i, i + 10);
      let rs = await Promise.allSettled(batch.map((f) => copyOne(env, bucket, r2, f)));
      rs.forEach((r, j) => {
        if (r.status === "fulfilled") res.copied++;
        else res.errors.push(batch[j].path + ": " + r.reason.message);
      });
    }
    return Response.json({
      bucket,
      total: files.length,
      start,
      next: start + slice.length,
      done: start + slice.length >= files.length,
      ...res,
    });
  },
};
