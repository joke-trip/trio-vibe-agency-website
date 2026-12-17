import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { slugFor } from "@/lib/url";
import { SHORT_REDIRECTS } from "@/lib/short-redirects";

const read = (path: string) => readFileSync(path, "utf8");

describe("expanded visual mess fixes 2026-12-17", () => {
  it("canonicalises the broken Insights slug and redirects the old URL", () => {
    expect(
      slugFor(
        {
          slug_en: "online-booking-ordering-own-or-platform",
          slug_ar: "online-booking-vs-platform",
        },
        "ar",
      ),
    ).toBe("online-booking-ordering-own-or-platform");
    expect(SHORT_REDIRECTS["/ar/insights/online-booking-vs-platform"]).toBe(
      "/ar/insights/online-booking-ordering-own-or-platform",
    );
  });

  it("pause controls reflect effective state and Play clears every source", () => {
    const testimonials = read("src/components/sections/testimonials/index.tsx");
    const partners = read("src/components/sections/partners/index.tsx");
    expect(testimonials).toContain("aria-pressed={paused}");
    expect(testimonials).toContain("setExpanded(null)");
    expect(partners).toContain("const controlPaused = userPaused || touchPaused || hoverPaused");
    expect(partners).toContain("IntersectionObserver");
    expect(partners).toContain("key={lang}");
  });

  it("sector title gets full footer width and pricing badge is in flow", () => {
    const sectors = read("src/components/sections/sectors/index.tsx");
    expect(sectors).toContain("[overflow-wrap:anywhere] [word-break:normal]");
    expect(sectors).not.toContain("justify-between gap-2 p-3");
    const pricing = read("src/components/pricing/pricing-section.tsx");
    expect(pricing).not.toContain("absolute -top-3.5");
    expect(pricing).toContain("grid-cols-[1fr_auto_1fr]");
  });

  it("uses unified labels, bounded sector cards and aligned team stages", () => {
    expect(read("src/components/sections/about/index.tsx")).toContain(
      'className="tag-outline min-h-9 px-4">{t.eyebrow}',
    );
    expect(read("src/components/sections/sectors/index.tsx")).toContain("w-[9.25rem] shrink-0");
    expect(read("src/components/ui/detective-role.tsx")).toContain("grid h-40 w-full");
    expect(read("src/components/ui/detective-role.tsx")).toContain("size-10 shrink-0");
  });

  it("bounds Work/Pricing/FAQ/Contact spacing inside the card system", () => {
    expect(read("src/components/sections/work/case-grid.tsx")).toContain(
      "grid grid-cols-2 gap-2 sm:flex",
    );
    expect(read("src/components/pricing/pricing-section.tsx")).toContain("snap-center");
    expect(read("src/routes/$lang.services.index.tsx")).toContain("group card-surface-soft");
    expect(read("src/components/sections/contact/contact-form.tsx")).toContain(
      "card-surface/40 p-3 sm:p-5",
    );
    expect(read("src/routes/$.tsx")).toContain("rounded-[2rem] border border-primary/30");
  });
});
