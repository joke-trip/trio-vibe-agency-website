import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import useEmblaCarousel from "embla-carousel-react";
import AutoScroll from "embla-carousel-auto-scroll";
import type { Lang } from "@/lib/content.types";
import { BRAND_GROUPS, brandCaptionRepeatsLogo } from "@/lib/brand-groups";
import { BrandLogo } from "@/components/ui/brand-logo";
import { AnimatedHeading } from "@/components/ui/motion-extras";
import { RouteLink as Link } from "@/components/ui/internal-link";
import {
  SLIDER_MOTION,
  usePluginPlayback,
  usePrefersReducedMotion,
} from "@/components/ui/embla-slider";

// Moving partners logo wall: every company from the work archive with
// its transparent, colour-unified logo, linking to that company's
// section on its sector page, presented as grid cells inside one
// bordered wall panel (Buzzing-style restructure 2026-12-20; logos,
// links and motion behaviour unchanged). Embla Carousel with the
// AutoScroll plugin (looping,
// drag-free) replaces the old CSS marquee; the track stays LTR in both
// languages so the row never empties inside the RTL page. No visible
// pause/play button (owner, 2026-12-19): it pauses only invisibly —
// hover, keyboard focus, touch (resuming when the touch ends),
// offscreen and prefers-reduced-motion. Each brand floats on its own
// transparent glass card with breathing room between cards; the owner
// explicitly prefers that professional look over a literal zero-gap
// strip of dark contiguous tiles. No mask, backdrop-filter or solid
// logo plate is used, so iOS Safari paint stays reliable. Under
// prefers-reduced-motion the autoscroll never starts and the row stays
// drag/swipe/keyboard navigable.
export function Partners({ lang }: { lang: Lang }) {
  const ar = lang === "ar";
  const [touchPaused, setTouchPaused] = useState(false);
  const [hoverPaused, setHoverPaused] = useState(false);
  const [started, setStarted] = useState(false);
  const [onScreen, setOnScreen] = useState(false);
  const viewportRef = useRef<HTMLDivElement>(null);
  const brands = BRAND_GROUPS;
  const reduced = usePrefersReducedMotion();

  // Three copies of the brand set as individual Embla slides: the
  // loop always has content covering the viewport at every phase
  // (one set is ~3344px mobile / ~4224px desktop), and the duplicate
  // copies stay aria-hidden/inert exactly as in the CSS marquee.
  const options = useMemo(
    () => ({
      loop: true,
      dragFree: true,
      align: "start" as const,
      direction: "ltr" as const,
      containScroll: false as const,
    }),
    [],
  );
  const plugins = useMemo(
    () => [
      AutoScroll({
        // Shared marquee pace (SLIDER_MOTION in embla-slider.tsx):
        // 0.75px/frame ≈ 45px/s, same as the sectors rows.
        speed: SLIDER_MOTION.autoScrollSpeed,
        startDelay: 0,
        playOnInit: false,
        stopOnInteraction: false,
        stopOnMouseEnter: false,
        stopOnFocusIn: false,
      }),
    ],
    [],
  );
  const [emblaRef, emblaApi] = useEmblaCarousel(options, plugins);
  const setViewportRef = useCallback(
    (node: HTMLDivElement | null) => {
      viewportRef.current = node;
      emblaRef(node);
    },
    [emblaRef],
  );

  useEffect(() => {
    setTouchPaused(false);
    setHoverPaused(false);
    setStarted(false);
    setOnScreen(false);
  }, [lang]);
  // Start the strip from phase zero the first time it is actually
  // visible, in both languages: without this gate the scroll runs
  // from page load, so the first-seen position depends on load time,
  // scroll speed and content height above the strip, and a language
  // switch inherits the previous language's phase (key={lang} on the
  // viewport remounts Embla at position zero). Also pauses offscreen.
  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const intersecting = entries.some((entry) => entry.isIntersecting);
        setOnScreen(intersecting);
        if (intersecting) setStarted(true);
      },
      { threshold: 0.15 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [lang]);
  const controlPaused = touchPaused || hoverPaused;
  usePluginPlayback(emblaApi, "autoScroll", started && onScreen && !controlPaused && !reduced);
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
        </div>
      </div>
      <div className="container-site mt-5 sm:mt-6">
        <div className="overflow-hidden rounded-3xl border border-border/60 bg-card/20">
          <div
            key={lang}
            ref={setViewportRef}
            dir="ltr"
            className="embla-viewport marquee-viewport partners-viewport relative overflow-hidden py-5 sm:py-6"
            onMouseEnter={() => setHoverPaused(true)}
            onMouseLeave={() => setHoverPaused(false)}
            onFocus={() => setHoverPaused(true)}
            onBlur={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget as Node)) setHoverPaused(false);
            }}
            onTouchStart={() => setTouchPaused(true)}
            onTouchEnd={() => setTouchPaused(false)}
            onTouchCancel={() => setTouchPaused(false)}
          >
            <div className="embla-container items-stretch">
              {[0, 1, 2].map((copy) =>
                brands.map((brand, brandIndex) => {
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
                      className="partner-card group me-3 flex min-h-[8.5rem] w-[8.75rem] flex-col items-center justify-center gap-1.5 rounded-lg px-2 py-2.5 max-[380px]:me-2.5 max-[380px]:w-[8.25rem] sm:me-4 sm:min-h-40 sm:w-44 sm:px-3 embla-slide"
                    >
                      <BrandLogo brand={brand} lang={lang} size="strip" plate={false} />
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
                }),
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
