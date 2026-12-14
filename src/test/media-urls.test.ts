import { describe, expect, it, vi, afterEach } from "vitest";
import { resolvePaths } from "@/lib/media.server";

function fakeAdmin(result: { data: unknown; error: unknown }) {
  return {
    storage: { from: () => ({ createSignedUrls: vi.fn(async () => result) }) },
  } as never;
}

describe("resolvePaths bucket visibility", () => {
  afterEach(() => { delete process.env["SUPABASE_URL"]; });

  it("prefers signed URLs (private bucket)", async () => {
    process.env["SUPABASE_URL"] = "https://example.supabase.co";
    const admin = fakeAdmin({ data: [{ path: "a/b.jpg", signedUrl: "https://example.supabase.co/storage/v1/object/sign/media/a/b.jpg?token=x" }], error: null });
    const urls = await resolvePaths(admin, "media", ["a/b.jpg"]);
    expect(urls.get("a/b.jpg")).toContain("/object/sign/");
  });

  it("falls back to public URL when signing fails (public bucket)", async () => {
    process.env["SUPABASE_URL"] = "https://example.supabase.co";
    const admin = fakeAdmin({ data: null, error: { message: "nope" } });
    const urls = await resolvePaths(admin, "media", ["a/b c.jpg"]);
    expect(urls.get("a/b c.jpg")).toBe("https://example.supabase.co/storage/v1/object/public/media/a/b%20c.jpg");
  });
});
