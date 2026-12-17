import { readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";
import { deliverContactWebhook } from "@/lib/contact-webhook.server";
import { renderErrorPage } from "@/lib/error-page";
import { CODE_CONTENT_UPDATED_AT } from "@/lib/seo-text";

// Source assertions compare against whitespace-compacted source so
// Prettier formatting (line wraps, spacing around punctuation) does
// not break them; expectations below are written in the same compact
// form. Content is unchanged — only whitespace is normalized.
const compactSource = (source: string) =>
  source
    .replace(/\s+/g, " ")
    .replace(/ ?([{}();:,]) ?/g, "$1")
    .replace(/ \./g, ".");
const read = (path: string) => compactSource(readFileSync(path, "utf8"));

// Fix round B (2026-12-16): egress bounds on the home path, lead
// webhook failure visibility, sitemap lastmod source, CSP tightening.
describe("contact webhook delivery", () => {
  it("retries once on a transient 5xx and reports success", async () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    let calls = 0;
    const fetchFn = (async () => {
      calls++;
      return new Response(null, { status: calls === 1 ? 503 : 200 });
    }) as typeof fetch;
    await expect(
      deliverContactWebhook("https://example.test/hook", "{}", undefined, "evt-1", fetchFn),
    ).resolves.toBe(true);
    expect(calls).toBe(2);
  });

  it("does not retry a 4xx and logs the failure with the event id", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => undefined);
    let calls = 0;
    const fetchFn = (async () => {
      calls++;
      return new Response(null, { status: 410 });
    }) as typeof fetch;
    await expect(
      deliverContactWebhook("https://example.test/hook", "{}", undefined, "evt-2", fetchFn),
    ).resolves.toBe(false);
    expect(calls).toBe(1);
    expect(log.mock.calls.flat().join(" ")).toContain("evt-2");
  });

  it("never throws on network failure (the lead is already saved)", async () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    const fetchFn = (async () => {
      throw new Error("connection reset");
    }) as typeof fetch;
    await expect(
      deliverContactWebhook("https://example.test/hook", "{}", undefined, "evt-3", fetchFn),
    ).resolves.toBe(false);
  });
});

describe("home-path egress bounds", () => {
  const home = read("src/lib/home.functions.ts");

  it("media counts use narrow columns with an explicit limit", () => {
    expect(home).toContain('"id,sector_id,storage_path,brand_slug,sort_order,width,height"');
    expect(home).toContain(".limit(1000)");
  });

  it("sector wall picks from the narrow index, full fetch bounded to picked ids", () => {
    expect(home).toContain('.order("sort_order")');
    expect(home).toContain(".limit(32)");
    expect(home).not.toContain("sector_id.not.is.null,id.in.");
  });

  it("process_steps is not queried (the template hardcodes its phases)", () => {
    expect(home).not.toContain('from("process_steps")');
  });

  it("work/services routes use their slim scopes", () => {
    expect(read("src/routes/$lang.work.index.tsx")).toContain('scope:"work"');
    expect(read("src/routes/$lang.services.index.tsx")).toContain('scope:"services"');
  });
});

describe("sitemap lastmod source", () => {
  it("code-content date is a fixed real date, not render time", () => {
    expect(CODE_CONTENT_UPDATED_AT).toMatch(/^\d{4}-\d{2}-\d{2}T/);
    expect(Date.parse(CODE_CONTENT_UPDATED_AT)).toBeLessThanOrEqual(Date.now());
    const sitemap = read("src/routes/sitemap[.]xml.ts");
    expect(sitemap).toContain("CODE_CONTENT_UPDATED_AT");
    expect(sitemap).not.toContain("modified:new Date()");
  });
});

describe("CSP tightening", () => {
  it("forbids inline event handlers and the error page has none", () => {
    expect(read("src/server.ts")).toContain("script-src-attr 'none'");
    expect(renderErrorPage()).not.toContain("onclick");
  });
});

describe("CI gates", () => {
  it("runs dependency audit and secret scanning", () => {
    const ci = read(".github/workflows/ci.yml");
    expect(ci).toContain("npm audit --audit-level=high");
    expect(ci).toContain("gitleaks/gitleaks-action@v2");
  });
});
