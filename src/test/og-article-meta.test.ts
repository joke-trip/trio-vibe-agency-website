import { describe, expect, it } from "vitest";
import { ogArticleBodies } from "@/lib/og-article-bodies.server";
import { ogArticleMeta } from "@/lib/og-article-meta.server";
import { normalizeArticleBody, readingMinutes } from "@/lib/article-body";

// The insights list ranks/labels from ogArticleMeta so it never parses
// the ~1.9MB of body text; this guards the precomputed numbers
// against drifting from the bodies they describe.
describe("og article meta", () => {
  it("covers exactly the transferred articles with matching depth/minutes", () => {
    expect(Object.keys(ogArticleMeta).sort()).toEqual(Object.keys(ogArticleBodies).sort());
    for (const [slug, body] of Object.entries(ogArticleBodies)) {
      expect(ogArticleMeta[slug]).toEqual({
        depth: body.en.length + body.ar.length,
        minutesEn: readingMinutes(normalizeArticleBody(body.en, "en"), "en"),
        minutesAr: readingMinutes(normalizeArticleBody(body.ar, "ar"), "ar"),
      });
    }
  });
});
