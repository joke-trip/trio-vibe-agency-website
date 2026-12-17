import { describe, expect, it, afterEach } from "vitest";
import { resolvePaths, verifyDocumentSignature } from "@/lib/media.server";

const admin = {} as never;
describe("R2 media / private documents", () => {
  afterEach(() => {
    delete process.env["DOCUMENT_SIGNING_SECRET"];
    delete process.env["SUPABASE_SERVICE_ROLE_KEY"];
  });
  it("media images get stable R2 CDN URLs", async () => {
    const urls = await resolvePaths(admin, "media", ["a/b c.jpg"]);
    expect(urls.get("a/b c.jpg")).toBe("https://media.triovibe.agency/a/b%20c.jpg");
  });
  it("documents get HMAC signed site URLs, never public", async () => {
    process.env["DOCUMENT_SIGNING_SECRET"] = "test-signing-secret";
    const urls = await resolvePaths(admin, "documents", ["plan.pdf"]);
    const url = new URL(urls.get("plan.pdf")!);
    expect(url.pathname).toBe("/api/documents/plan.pdf");
    expect(
      await verifyDocumentSignature(
        "plan.pdf",
        url.searchParams.get("exp")!,
        url.searchParams.get("sig")!,
      ),
    ).toBe(true);
    expect(
      await verifyDocumentSignature("plan.pdf", url.searchParams.get("exp")!, "0".repeat(64)),
    ).toBe(false);
  });
  it("documents get no URL when no signing secret exists", async () => {
    const urls = await resolvePaths(admin, "documents", ["plan.pdf"]);
    expect(urls.has("plan.pdf")).toBe(false);
  });
});
