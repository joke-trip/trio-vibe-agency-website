import { describe, expect, it } from "vitest";
import { SHORT_REDIRECTS } from "@/lib/short-redirects";
import { categoryAlias } from "@/lib/fallback-content";
describe("comprehensive fix round", () => {
  it("broken market/category shapes redirect to canonical routes", () => {
    expect(SHORT_REDIRECTS["/ar/marketing-agency-egypt"]).toBe("/ar/markets/egypt");
    expect(SHORT_REDIRECTS["/en/insights/marketing-strategy"]).toBe(
      "/en/insights/category/e-marketing-tips",
    );
    expect(categoryAlias["marketing-strategy"]).toBe("e-marketing-tips");
  });
});
