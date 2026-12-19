import { useEffect, useRef, useState, type RefObject } from "react";
import type useEmblaCarousel from "embla-carousel-react";
import "./embla.css";

// Shared Embla wiring for the home sliders. Everything here is
// SSR-safe: no window/document access at module scope or during the
// first render, so server markup and the first client render agree;
// motion preferences and visibility resolve in effects after mount.

export type EmblaApi = NonNullable<ReturnType<typeof useEmblaCarousel>[1]>;

/**
 * One slider-motion family for every Embla slider (2026-12-19):
 *  - slideDuration 28 (~560ms; Embla's duration is a frame-ish scale,
 *    25 ≈ 500ms) for every snap-advancing slider, so services and
 *    testimonials glide with the same feel. Embla's easing is its
 *    built-in scroll physics — there is no per-slider easing option —
 *    so sharing the duration is what unifies the easing feel.
 *  - Autoplay delays: services a fixed 7000ms; testimonials stay
 *    length-based (reading time) clamped to 6000–9000ms.
 *  - autoScrollSpeed 0.75 px/frame (~45px/s) for both marquee rows
 *    (partners and sectors), travelling at one pace.
 * No visible pause/play controls anywhere (owner, 2026-12-19): the
 * only pause sources are invisible and self-resuming — hover, focus,
 * touch/drag, offscreen, tab-hidden and prefers-reduced-motion.
 */
export const SLIDER_MOTION = {
  slideDuration: 28,
  serviceAutoplayDelayMs: 7000,
  testimonialDelayMinMs: 6000,
  testimonialDelayMaxMs: 9000,
  autoScrollSpeed: 0.75,
} as const;

/** Live prefers-reduced-motion. Starts false (matches SSR), then
 *  resolves on mount and tracks OS-level changes. */
export function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(query.matches);
    const onChange = (event: MediaQueryListEvent) => setReduced(event.matches);
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);
  return reduced;
}

/** Selected scroll-snap index, kept in sync with Embla (arrows, dots,
 *  drag, autoplay and reInit all funnel through select/reInit). */
export function useSelectedSnap(emblaApi: EmblaApi | undefined): number {
  const [index, setIndex] = useState(0);
  useEffect(() => {
    if (!emblaApi) return;
    const update = () => setIndex(emblaApi.selectedScrollSnap());
    update();
    emblaApi.on("select", update);
    emblaApi.on("reInit", update);
    return () => {
      emblaApi.off("select", update);
      emblaApi.off("reInit", update);
    };
  }, [emblaApi]);
  return index;
}

/** Whether an element is (near) the viewport, for pausing autoplay /
 *  autoscroll offscreen. `initial` is the pre-observer value. */
export function useOnScreen(
  ref: RefObject<HTMLElement | null>,
  { rootMargin, threshold, initial }: { rootMargin?: string; threshold?: number; initial: boolean },
): boolean {
  const [onScreen, setOnScreen] = useState(initial);
  useEffect(() => {
    const el = ref.current;
    if (!el || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(
      (entries) => setOnScreen(entries.some((entry) => entry.isIntersecting)),
      {
        ...(rootMargin !== undefined ? { rootMargin } : {}),
        ...(threshold !== undefined ? { threshold } : {}),
      },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref, rootMargin, threshold]);
  return onScreen;
}

type PlayablePlugin = {
  play: (arg?: number | boolean) => void;
  stop: () => void;
  isPlaying: () => boolean;
};

/**
 * Drive an Embla Autoplay/AutoScroll plugin from React state.
 *
 * The plugins are created with playOnInit/stopOnInteraction/
 * stopOnMouseEnter/stopOnFocusIn all false, because each slider
 * already owns its pause sources (hover, focus, touch/drag,
 * offscreen, reduced motion — no visible pause button) and folds
 * them into one `shouldPlay`. Two plugin behaviours still need
 * guarding:
 *  - pointerDown stops the plugin mid-drag and pointerUp resumes it
 *    on its own; the guard below re-stops it when a pause source
 *    (e.g. hover/focus) says it must stay stopped, and the
 *    pointerUp sync restarts it after an ordinary mouse drag.
 *  - AutoScroll resumes after settle following a drag; same guard.
 */
export function usePluginPlayback(
  emblaApi: EmblaApi | undefined,
  pluginName: "autoplay" | "autoScroll",
  shouldPlay: boolean,
): void {
  const shouldPlayRef = useRef(shouldPlay);
  shouldPlayRef.current = shouldPlay;

  useEffect(() => {
    if (!emblaApi) return;
    const plugin = (emblaApi.plugins() as unknown as Record<string, PlayablePlugin | undefined>)[pluginName];
    if (!plugin) return;
    // Both plugins bail out of init when there is at most one scroll
    // snap (e.g. zero-size layout before first paint in some embeds),
    // leaving play() to crash on uninitialised internals. Nothing to
    // advance in that state anyway.
    if (shouldPlay && emblaApi.scrollSnapList().length > 1) {
      // AutoScroll.play(startDelay): resume immediately, the marquee
      // should not sit still for the plugin's default 1s delay.
      if (pluginName === "autoScroll") plugin.play(0);
      else plugin.play();
    } else {
      plugin.stop();
    }
  }, [emblaApi, pluginName, shouldPlay]);

  useEffect(() => {
    if (!emblaApi) return;
    const plugin = () =>
      (emblaApi.plugins() as unknown as Record<string, PlayablePlugin | undefined>)[pluginName];
    // Plugin play events are typed via each plugin package's module
    // augmentation, which this shared file deliberately does not
    // import (plugins load only where used); subscribe by name.
    const on = emblaApi.on as (event: string, callback: () => void) => void;
    const off = emblaApi.off as (event: string, callback: () => void) => void;
    const playEvent = pluginName === "autoplay" ? "autoplay:play" : "autoScroll:play";
    const guard = () => {
      if (!shouldPlayRef.current) plugin()?.stop();
    };
    const resumeAfterDrag = () => {
      if (!shouldPlayRef.current || emblaApi.scrollSnapList().length <= 1) return;
      const current = plugin();
      if (current && !current.isPlaying()) {
        if (pluginName === "autoScroll") current.play(0);
        else current.play();
      }
    };
    on(playEvent, guard);
    emblaApi.on("pointerUp", resumeAfterDrag);
    return () => {
      off(playEvent, guard);
      emblaApi.off("pointerUp", resumeAfterDrag);
    };
  }, [emblaApi, pluginName]);
}
