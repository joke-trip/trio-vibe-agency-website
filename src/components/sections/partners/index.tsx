import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import type { Lang } from "@/lib/content.types";
import { BRAND_GROUPS, brandCaptionRepeatsLogo } from "@/lib/brand-groups";
import { BrandLogo } from "@/components/ui/brand-logo";
import { AnimatedHeading } from "@/components/ui/motion-extras";
import { RouteLink as Link } from "@/components/ui/internal-link";

// Moving partners slider: every company from the work archive with its
// transparent, colour-unified logo, linking to that company's section on
// its sector page. Pauses on hover, touch and keyboard focus, and from a
// small icon-only pause/play button integrated into the section head
// (hover alone is undiscoverable, and touch has no hover at all; the
// owner rejected a large text button eating a layout row). Each brand floats on its own transparent glass card
// with breathing room between cards; the owner explicitly prefers that
// professional look over a literal zero-gap strip of dark contiguous
// tiles. No mask, backdrop-filter or solid logo plate is used, so iOS
// Safari paint stays reliable. The marquee animation is disabled under
// prefers-reduced-motion (see styles.css), where the row stays manually
// scrollable.
export function Partners({ lang }: { lang: Lang }) {
  const ar = lang === "ar";
  const [userPaused, setUserPaused] = useState(false);
  const [touchPaused, setTouchPaused] = useState(false);
  const [hoverPaused, setHoverPaused] = useState(false);
  const [started, setStarted] = useState(false);
  const viewportRef = useRef<HTMLDivElement>(null);
  const brands = BRAND_GROUPS;
  useEffect(() => {
    setUserPaused(false);
    setTouchPaused(false);
    setHoverPaused(false);
    setStarted(false);
  }, [lang]);
  // Start the marquee from phase zero the first time it is actually
  // visible, in both languages: without this gate the CSS animation
  // runs from page load, so the first-seen position depends on load
  // time, scroll speed and content height above the strip, and a
  // language switch inherits the previous language's phase.
  useEffect(() => {
    const el = viewportRef.current;
    if (!el || started) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) setStarted(true);
      },
      { threshold: 0.15 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [started, lang]);
  const controlPaused = userPaused || touchPaused || hoverPaused;
  return (
    <section
      id="partners"
      aria-label={ar ? "علامات من أرشيف أعمالنا" : "Brands from our work archive"}
      className="relative overflow-hidden section-rhythm-compact"
    >
      <div className="container-site">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="eyebrow">
              {ar ? "علامات من أرشيف أعمالنا" : "Brands from our work archive"}
            </p>
            <AnimatedHeading
              className="type-card-title mt-1"
              text={
                ar ? "أعمالها في الأرشيف حسب القطاع." : "Their work is in the archive, by sector."
              }
            />
          </div>
          <button
            type="button"
            onClick={() => {
              if (controlPaused) {
                setUserPaused(false);
                setTouchPaused(false);
                setHoverPaused(false);
              } else setUserPaused(true);
            }}
            aria-pressed={controlPaused}
            aria-label={
              controlPaused
                ? ar
                  ? "تشغيل الشريط"
                  : "Play logo strip"
                : ar
                  ? "إيقاف الشريط"
                  : "Pause logo strip"
            }
            className="grid size-11 shrink-0 place-items-center rounded-full btn-secondary"
          >
            {controlPaused ? (
              <Play aria-hidden className="size-4" />
            ) : (
              <Pause aria-hidden className="size-4" />
            )}
          </button>
        </div>
      </div>
      <div
        ref={viewportRef}
        dir="ltr"
        className="marquee-viewport partners-viewport relative overflow-hidden py-6 sm:py-6"
        onMouseEnter={() => setHoverPaused(true)}
        onMouseLeave={() => setHoverPaused(false)}
        onFocus={() => setHoverPaused(true)}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node)) setHoverPaused(false);
        }}
        onTouchStart={() => setTouchPaused(true)}
      >
        <div
          key={lang}
          className={`marquee-track flex w-max items-stretch ${!started || controlPaused ? "is-paused" : ""}`}
        >
          {[0, 1, 2].map((copy) => (
            <div
              key={copy}
              aria-hidden={copy > 0 || undefined}
              className="marquee-group flex shrink-0 items-stretch"
            >
              {brands.map((brand, brandIndex) => {
                const index = copy * brands.length + brandIndex;
                const duplicate = copy > 0;
                const name = ar ? brand.name_ar : brand.name_en;
                return (
                  <Link
                    key={`${brand.slug}-${index}`}
                    to="/$lang/work/$sector"
                    params={{ lang, sector: brand.sectorSlug }}
                    hash={`brand-${brand.slug}`}
                    aria-hidden={duplicate || undefined}
                    tabIndex={duplicate ? -1 : undefined}
                    {...(duplicate ? ({ inert: true } as Record<string, unknown>) : {})}
                    aria-label={ar ? `أعمال ${name}` : `${name} work`}
                    className="partner-card group me-3 flex min-h-[8.5rem] w-[8.75rem] shrink-0 flex-col items-center justify-center gap-1.5 rounded-2xl px-2 py-2.5 max-[380px]:me-2.5 max-[380px]:w-[8.25rem] sm:me-4 sm:min-h-40 sm:w-44 sm:px-3"
                  >
                    <BrandLogo
                      brand={brand}
                      lang={lang}
                      size="strip"
                      plate={false}
                      eager
                      priority={index < 8}
                    />
                    {/* Caption is the single visible name next to a
                        mark-only logo; wordmark assets already read as
                        the name, so their caption stays empty (the
                        link aria-label still carries the localised
                        name) instead of printing it twice. */}
                    <span className="flex min-h-5 max-w-full items-start justify-center text-center text-[13px] font-medium leading-5 text-muted-foreground transition-colors duration-200 group-hover:text-primary">
                      {brandCaptionRepeatsLogo(brand.slug, lang) ? "" : name}
                    </span>
                  </Link>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
