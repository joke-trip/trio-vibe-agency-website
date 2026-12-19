import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { articleCategoryOverride } from "@/lib/route-aliases";
import { ogArticleSeeds } from "@/lib/og-articles";

const read = (path: string) => readFileSync(path, "utf8");

describe("visual mess remnants 2026-12-17", () => {
  it("booking article is categorised as e-marketing tips, not SEO", () => {
    const slug = "online-booking-ordering-own-or-platform";
    expect(articleCategoryOverride[slug]).toBe("e-marketing-tips");
    expect(ogArticleSeeds.find((a) => a.slug === slug)?.cat).toBe("e-marketing-tips");
    expect(read("src/components/insights/article-card.tsx")).toContain(
      "articleCategoryOverride[article.slug_en]",
    );
    expect(read("src/routes/$lang.insights.$slug.tsx")).toContain(
      "articleCategoryOverride[article.slug_en]",
    );
  });

  it("sector price ranges keep a space after the bidi-isolated amount", () => {
    const sector = read("src/routes/$lang.work.$sector.tsx");
    expect(sector).not.toContain("دولار للمشروع ،");
    expect(sector).not.toContain("per project ,");
    expect(sector.match(/<\/bdi>\{" "\}/g)).toHaveLength(11);
  });

  it("final CTA tag is a caption below the character, never an overlay on its feet", () => {
    const home = read("src/components/sections/home-page.tsx");
    const cta = home.slice(home.indexOf('id="start"'));
    expect(cta).toContain('tag={lang === "en" ? "Your move." : "دورك الآن."}');
    expect(cta).not.toContain('tagPlacement="overlay"');
  });

  it("sector row peeks, eyebrow ranges isolate, contact bidi is explicit", () => {
    expect(read("src/styles.css")).toContain("width: min(11.5rem, calc((100vw - 5.5rem) / 2))");
    expect(read("src/components/ui/section-shell.tsx")).toContain("EyebrowText");
    expect(read("src/routes/$lang.services.index.tsx")).toContain(
      '<bdi dir="ltr" className="tabular-nums">',
    );
    expect(read("src/components/ui/brand-select.tsx")).toContain("[unicode-bidi:plaintext]");
    expect(read("src/components/sections/contact/contact-form.tsx")).toContain("\\u2066");
  });

  it("testimonial pointer drag pauses transiently, never latches; header active is exact", () => {
    const testimonials = read("src/components/sections/testimonials/index.tsx");
    expect(testimonials).not.toContain('event.pointerType === "touch"');
    // No pause button and no latch (owner, 2026-12-19): pointer down
    // pauses, pointer up/cancel (incl. vertical-scroll cancel)
    // resumes — nothing needs a Play button to undo it.
    expect(testimonials).not.toContain("setUserPaused");
    expect(testimonials).not.toContain("dragStartX");
    expect(testimonials).toContain("setDragPaused(true)");
    expect(testimonials).toContain("setDragPaused(false)");
    const header = read("src/components/layout/site-header.tsx");
    expect(header.match(/activeOptions=\{\{ exact: true \}\}/g)).toHaveLength(2);
  });

  it("article avatar and summary cards use balanced columns", () => {
    expect(read("src/components/ui/detective-role.tsx")).toContain(
      "grid-cols-[6rem_minmax(0,1fr)]",
    );
    expect(read("src/routes/$lang.insights.$slug.tsx")).toContain(
      "md:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]",
    );
  });
});
