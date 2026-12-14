import { describe, expect, it, vi, afterEach } from "vitest";
import { resolvePaths, signPaths } from "@/lib/media.server";

function fakeAdmin(result: { data: unknown; error: unknown }) {
  return {
    storage: { from: () => ({ createSignedUrls: vi.fn(async () => result) }) },
  } as never;
}

describe("resolvePaths bucket visibility", () => {
  afterEach(() => {
    delete process.env["SUPABASE_URL"];
    delete process.env["SUPABASE_SERVICE_ROLE_KEY"];
    vi.restoreAllMocks();
  });

  it("prefers signed URLs (private bucket)", async () => {
    process.env["SUPABASE_URL"] = "https://example.supabase.co";
    process.env["SUPABASE_SERVICE_ROLE_KEY"] = "test-key";
    const admin = fakeAdmin({ data: [{ path: "a/b.jpg", signedUrl: "https://example.supabase.co/storage/v1/object/sign/media/a/b.jpg?token=x" }], error: null });
    const urls = await resolvePaths(admin, "media", ["a/b.jpg"]);
    expect(urls.get("a/b.jpg")).toContain("/object/sign/");
  });

  it("falls back to public URL when signing fails (public bucket)", async () => {
    process.env["SUPABASE_URL"] = "https://example.supabase.co";
    process.env["SUPABASE_SERVICE_ROLE_KEY"] = "test-key";
    vi.spyOn(console, "warn").mockImplementation(() => {});
    const admin = fakeAdmin({ data: null, error: { message: "nope" } });
    const urls = await resolvePaths(admin, "media", ["a/b c.jpg"]);
    expect(urls.get("a/b c.jpg")).toBe("https://example.supabase.co/storage/v1/object/public/media/a/b%20c.jpg");
  });

  it("warns clearly (without any value) when SUPABASE_SERVICE_ROLE_KEY is missing", async () => {
    vi.resetModules();
    const fresh = await import("@/lib/media.server");
    process.env["SUPABASE_URL"] = "https://example.supabase.co";
    delete process.env["SUPABASE_SERVICE_ROLE_KEY"];
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const createSignedUrls = vi.fn(async () => ({ data: [], error: null }));
    const admin = { storage: { from: () => ({ createSignedUrls }) } } as never;
    const urls = await fresh.resolvePaths(admin, "media", ["a/b.jpg"]);
    // No signing attempt, public fallback still returned, one clear warning.
    expect(createSignedUrls).not.toHaveBeenCalled();
    expect(urls.get("a/b.jpg")).toContain("/object/public/");
    expect(warn).toHaveBeenCalledTimes(1);
    expect(String(warn.mock.calls[0]![0])).toContain("SUPABASE_SERVICE_ROLE_KEY is not set");
    // Once per isolate, not once per request.
    await fresh.resolvePaths(admin, "media", ["a/c.jpg"]);
    expect(warn).toHaveBeenCalledTimes(1);
  });

  it("signs chunks in parallel", async () => {
    process.env["SUPABASE_SERVICE_ROLE_KEY"] = "test-key";
    let inFlight = 0;
    let maxInFlight = 0;
    const createSignedUrls = vi.fn(async (chunk: string[]) => {
      inFlight += 1;
      maxInFlight = Math.max(maxInFlight, inFlight);
      await new Promise((resolve) => setTimeout(resolve, 10));
      inFlight -= 1;
      return { data: chunk.map((path) => ({ path, signedUrl: `https://example.supabase.co/sign/${path}` })), error: null };
    });
    const admin = { storage: { from: () => ({ createSignedUrls }) } } as never;
    const paths = Array.from({ length: 200 }, (_, i) => `p/${i}.jpg`);
    const urls = await signPaths(admin, "media", paths);
    expect(urls.size).toBe(200);
    expect(createSignedUrls).toHaveBeenCalledTimes(3); // 80 + 80 + 40
    expect(maxInFlight).toBe(3);
  });
});
