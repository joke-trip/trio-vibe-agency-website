import { describe, expect, it } from "vitest";
import { fitTitle, marketTitle, pageHead } from "@/components/seo/meta";
import { SHORT_REDIRECTS } from "@/lib/seo.functions";

describe("stage 1 SEO/contact guards", () => {
  it("absolutizes canonical, og and hreflang when SITE_URL is set", () => {
    const head = pageHead({
      lang: "en",
      siteUrl: "https://triovibe.agency",
      path: "/en",
      title: "Trio Vibe",
      description: "Agency",
    });
    expect(head.links.every((l) => l.href.startsWith("https://"))).toBe(true);
    expect(head.meta.find((m) => "property" in m && m.property === "og:image")?.content).toContain(
      "https://triovibe.agency/og-default.jpg",
    );
    expect(head.meta.some((m) => "name" in m && m.name === "robots")).toBe(false);
  });
  it("keeps noindex before the real origin is configured", () => {
    const head = pageHead({
      lang: "en",
      siteUrl: "",
      path: "/en",
      title: "Trio Vibe",
      description: "Agency",
    });
    expect(head.meta.some((m) => "name" in m && m.name === "robots")).toBe(true);
  });
  it("fits titles without putting keywords before the page title", () => {
    expect(
      fitTitle("A very long service title for a growing company in Egypt — Trio Vibe").length,
    ).toBeLessThanOrEqual(60);
    expect(marketTitle("Market Research Services — Trio Vibe", "en").length).toBeLessThanOrEqual(
      60,
    );
  });
  it("defines every short menu redirect", () => {
    expect(SHORT_REDIRECTS["/contact"]).toBe("/en/contact");
    expect(Object.keys(SHORT_REDIRECTS)).toHaveLength(19);
  });
});
