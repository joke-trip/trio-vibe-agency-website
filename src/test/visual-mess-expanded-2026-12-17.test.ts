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

  it("keeps pause controls driven by user state, not hover/focus", () => {
    const testimonials = read("src/components/sections/testimonials/index.tsx");
    const partners = read("src/components/sections/partners/index.tsx");
    expect(testimonials).toContain("aria-pressed={userPaused}");
    expect(testimonials).toContain("setInteractionPaused(false);\n                setUserPaused");
    expect(partners).toContain("const controlPaused = userPaused || touchPaused");
    expect(partners).toContain("}, [lang]);");
  });

  it("uses unified labels, bounded sector cards and aligned team stages", () => {
    expect(read("src/components/sections/about/index.tsx")).toContain(
      'className="tag-outline min-h-9 px-4">{t.eyebrow}',
    );
    expect(read("src/components/sections/sectors/index.tsx")).toContain("w-44 shrink-0");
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
