import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { unwrapOr } from "@/lib/public-client.server";

const read = (p: string) => readFileSync(p, "utf8");

describe("fix round 2026-12-15", () => {
  it("one failing content query falls back instead of throwing", () => {
    expect(unwrapOr({ data: null, error: { message: "down" } }, [])).toEqual([]);
    expect(unwrapOr({ data: [1], error: null }, [])).toEqual([1]);
  });
  it("loader is not hidden after first visit and scan-line element exists", () => {
    const root = read("src/routes/__root.tsx");
    expect(root).not.toContain("tv-intro-seen");
    expect(root).toContain('className="loading-flare"');
    expect(root).toContain('backgroundColor: "#050403"');
  });
  it("R2 bindings come from request context, not globals", () => {
    expect(read("src/lib/r2.server.ts")).not.toContain("__TV_");
    expect(read("src/server.ts")).toContain("runWithRequestEnv");
    expect(read("src/server.ts")).toContain("content-security-policy");
  });
  it("document signing uses an independent secret first", () => {
    expect(read("src/lib/media.server.ts")).toContain("DOCUMENT_SIGNING_SECRET");
  });
  it("turnstile fails closed when unconfigured", () => {
    expect(read("src/lib/contact.functions.ts")).toContain("if (!secret || !siteKey)");
  });
});
