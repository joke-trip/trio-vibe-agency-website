import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const read = (path: string) => readFileSync(path, "utf8");

describe("language-switch pending flash (iPhone 2026-12-17)", () => {
  it("root head never carries the Arabic 404 title", () => {
    const root = read("src/routes/__root.tsx");
    const head = root.slice(root.indexOf("head: ({ matches })"));
    expect(head).not.toContain("الصفحة غير موجودة — Trio Vibe");
    expect(head).toContain('title: "Trio Vibe"');
  });

  it("the catch-all still owns the real 404 title", () => {
    const catchAll = read("src/routes/$.tsx");
    expect(catchAll).toContain("الصفحة غير موجودة — Trio Vibe");
    expect(catchAll).toContain("Page not found — Trio Vibe");
  });

  it("pending skeleton is a fixed overlay and never touches scroll", () => {
    const pending = read("src/components/ui/pending-skeleton.tsx");
    expect(pending).toContain("fixed inset-0 z-40 overflow-hidden bg-background");
    expect(pending).not.toContain("scrollTo");
    expect(pending).not.toContain('"aria-label": "Loading"');
  });

  it("previous page stays painted through ordinary loader latency", () => {
    const router = read("src/router.tsx");
    expect(router).toContain("defaultPendingMs: 800");
  });
});
