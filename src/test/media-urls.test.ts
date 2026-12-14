import { describe, expect, it, vi, afterEach } from "vitest";
import { resolvePaths, signPaths } from "@/lib/media.server";

function fakeAdmin(result: { data: unknown; error: unknown }) {
  return {
    storage: { from: () => ({ createSignedUrls: vi.fn(async () => result) }) },
  } as never;
}

describe("resolvePaths public media / private documents", () => {
  afterEach(() => {
    delete process.env["SUPABASE_URL"];
    delete process.env["SUPABASE_SERVICE_ROLE_KEY"];
    delete process.env["SUPABASE_PUBLISHABLE_KEY"];
    vi.restoreAllMocks();
  });

  it("media images get stable public CDN URLs, never signed", async () => {
    process.env["SUPABASE_URL"] = "https://example.supabase.co";
    process.env["SUPABASE_SERVICE_ROLE_KEY"] = "test-key";
    const createSignedUrls = vi.fn(async () => ({ data: [], error: null }));
    const admin = { storage: { from: () => ({ createSignedUrls }) } } as never;
    const urls = await resolvePaths(admin, "media", ["a/b c.jpg"]);
    expect(urls.get("a/b c.jpg")).toBe("https://example.supabase.co/storage/v1/object/public/media/a/b%20c.jpg");
    expect(createSignedUrls).not.toHaveBeenCalled();
  });

  it("documents stay signed, never public", async () => {
    process.env["SUPABASE_URL"] = "https://example.supabase.co";
    process.env["SUPABASE_SERVICE_ROLE_KEY"] = "test-key";
    const admin = fakeAdmin({ data: [{ path: "plan.pdf", signedUrl: "https://example.supabase.co/storage/v1/object/sign/documents/plan.pdf?token=x" }], error: null });
    const urls = await resolvePaths(admin, "documents", ["plan.pdf"]);
    expect(urls.get("plan.pdf")).toContain("/object/sign/documents/");
    expect(urls.get("plan.pdf")).not.toContain("/object/public/");
  });

  it("documents get no public fallback when signing fails", async () => {
    process.env["SUPABASE_URL"] = "https://example.supabase.co";
    process.env["SUPABASE_SERVICE_ROLE_KEY"] = "test-key";
    vi.spyOn(console, "warn").mockImplementation(() => {});
    const admin = fakeAdmin({ data: null, error: { message: "nope" } });
    const urls = await resolvePaths(admin, "documents", ["plan.pdf"]);
    expect(urls.has("plan.pdf")).toBe(false);
  });

  it("signs with publishable fallback when service key is missing", async () => {
    vi.resetModules();
    const fresh = await import("@/lib/media.server");
    process.env["SUPABASE_URL"] = "https://example.supabase.co";
    delete process.env["SUPABASE_SERVICE_ROLE_KEY"];
    vi.spyOn(console, "warn").mockImplementation(() => {});
    const admin = fakeAdmin({ data: null, error: { message: "no key" } });
    const fallback = fakeAdmin({ data: [{ path: "a/b.jpg", signedUrl: "https://example.supabase.co/storage/v1/object/sign/media/a/b.jpg?token=x" }], error: null });
    const urls = await fresh.signPaths(admin, "media", ["a/b.jpg"], 7200, fallback);
    expect(urls.get("a/b.jpg")).toContain("/object/sign/");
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
