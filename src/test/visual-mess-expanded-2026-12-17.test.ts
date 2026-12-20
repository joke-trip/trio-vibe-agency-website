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

  it("no visible pause/play buttons anywhere; invisible sources self-resume", () => {
    // Owner (2026-12-19): pause/play buttons removed from hero,
    // welcome scene, partners, sectors, testimonials and the service
    // slider. Hover/focus/touch-drag/offscreen/reduced-motion pause
    // stays, and every source resumes on its own (no latch, no
    // userPaused button state).
    const testimonials = read("src/components/sections/testimonials/index.tsx");
    const partners = read("src/components/sections/partners/index.tsx");
    const hero = read("src/components/sections/hero/index.tsx");
    const welcome = read("src/components/ui/welcome-3d.tsx");
    const sectors = read("src/components/sections/sectors/index.tsx");
    const slider = read("src/components/sections/service-slider.tsx");
    for (const source of [testimonials, partners, hero, welcome, sectors, slider]) {
      expect(source).not.toContain("userPaused");
      expect(source).not.toContain("welcomePaused");
      expect(source).not.toMatch(/<Pause|<Play/);
    }
    expect(hero).not.toContain("Pause stage rotation");
    expect(welcome).not.toContain("Pause welcome animation");
    expect(testimonials).not.toContain("Pause testimonials");
    expect(testimonials).toContain("setExpanded(null)");
    expect(testimonials).toContain("dragPaused");
    expect(partners).toContain("const controlPaused = touchPaused || hoverPaused");
    expect(partners).toContain("IntersectionObserver");
    expect(partners).toContain("key={lang}");
    // One shared slider-motion family (embla-slider.tsx SLIDER_MOTION).
    const embla = read("src/components/ui/embla-slider.tsx");
    expect(embla).toContain("slideDuration: 28");
    expect(embla).toContain("serviceAutoplayDelayMs: 7000");
    expect(embla).toContain("testimonialDelayMinMs: 6000");
    expect(embla).toContain("testimonialDelayMaxMs: 9000");
    expect(embla).toContain("autoScrollSpeed: 0.75");
    expect(testimonials).toContain("SLIDER_MOTION.slideDuration");
    // Services left the slider family in the Buzzing-style restructure
    // (2026-12-20): numbered rows, no Embla/autoplay to pause.
    expect(slider).not.toContain("useEmblaCarousel");
    expect(slider).toContain('padStart(2, "0")');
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
