import type Lenis from "lenis";
import { MOTION } from "@/lib/motion";

// GSAP ScrollTrigger engine, idle-loaded off the LCP path (same pattern
// as Lenis in the root route). Nothing here imports gsap statically, so
// the entry chunk carries only this registry; gsap + ScrollTrigger +
// CustomEase (~46KB gz) arrive as a lazy chunk when
// ScrollChoreography asks for them at idle. Until then — and forever
// if the chunk fails or the visitor prefers reduced motion —
// Reveal/AnimatedHeading run on their IntersectionObserver trigger
// with identical semantics. Once the engine lands it takes over every
// still-armed element: the component disconnects its observer
// (onTakeover) and a once-only ScrollTrigger with an equivalent start
// (see MOTION.trigger) fires the same idempotent show() callback.
// Reveals never scrub and never re-hide; the only scrubbed motion is
// decorative parallax (motion category 5) on [data-tv-parallax] /
// .hero-glow layers, written to --tv-parallax-y so it composes with
// the glow's own keyframe transform instead of fighting it.

type Gsap = (typeof import("gsap"))["gsap"];
type ScrollTriggerStatic = (typeof import("gsap/ScrollTrigger"))["ScrollTrigger"];
type ScrollTriggerInstance = ReturnType<ScrollTriggerStatic["create"]>;
type Tween = ReturnType<Gsap["to"]>;

interface Engine {
  gsap: Gsap;
  ScrollTrigger: ScrollTriggerStatic;
}

let engine: Engine | null = null;
let enginePromise: Promise<boolean> | null = null;

const reducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// --- Once-only reveal registry -------------------------------------------

export interface ScrollRevealEntry {
  el: HTMLElement;
  /** Idempotent: shows the element complete. Owned by the component. */
  show: () => void;
  /** Viewport line the element must cross (0.92 reveal, 1 heading). */
  viewportFactor: number;
  /** Share of the element that must be above that line (0.15 / 0.2). */
  fraction: number;
  /** Called when ScrollTrigger replaces the IntersectionObserver. */
  onTakeover: () => void;
}

const pendingReveals = new Set<ScrollRevealEntry>();
const attachedReveals = new Map<ScrollRevealEntry, ScrollTriggerInstance>();

function attachReveal(entry: ScrollRevealEntry) {
  if (!engine) return;
  const { el } = entry;
  if (!el.isConnected) {
    pendingReveals.delete(entry);
    return;
  }
  // Already past the start line (scrolled while the chunk loaded, or
  // jumped past): complete immediately, exactly as the observer's
  // jump-past guard would. Never arm a trigger behind the visitor.
  const startLine = window.innerHeight * entry.viewportFactor - el.offsetHeight * entry.fraction;
  if (el.getBoundingClientRect().top <= startLine) {
    pendingReveals.delete(entry);
    entry.onTakeover();
    entry.show();
    return;
  }
  entry.onTakeover();
  const fire = () => {
    attachedReveals.delete(entry);
    entry.show();
  };
  const trigger = engine.ScrollTrigger.create({
    trigger: el,
    // Function start re-evaluates on refresh (resize, route change),
    // keeping the IO-equivalent threshold at any viewport height.
    start: () =>
      `top ${window.innerHeight * entry.viewportFactor - el.offsetHeight * entry.fraction}px`,
    once: true,
    onEnter: fire,
    // A one-frame jump past the whole element fires enter+leave;
    // show() is idempotent, so completing on leave is the same guard
    // the observer path had for End-key/anchor jumps.
    onLeave: fire,
  });
  pendingReveals.delete(entry);
  attachedReveals.set(entry, trigger);
}

/**
 * Register an armed reveal/heading for ScrollTrigger takeover.
 * Returns an unregister function for component cleanup; safe to call
 * after the element has already shown.
 */
export function registerScrollReveal(entry: ScrollRevealEntry): () => void {
  if (typeof window === "undefined" || reducedMotion()) return () => undefined;
  pendingReveals.add(entry);
  if (engine) attachReveal(entry);
  return () => {
    pendingReveals.delete(entry);
    attachedReveals.get(entry)?.kill();
    attachedReveals.delete(entry);
  };
}

// --- Decorative parallax ---------------------------------------------------

const parallaxTweens = new Map<HTMLElement, Tween>();

function killParallax(el: HTMLElement) {
  const tween = parallaxTweens.get(el);
  if (!tween) return;
  tween.scrollTrigger?.kill();
  tween.kill();
  parallaxTweens.delete(el);
  el.style.removeProperty("--tv-parallax-y");
}

/**
 * Wire scrub parallax onto decorative layers: explicit
 * [data-tv-parallax] opt-ins (value = total travel in px) and the
 * ambient .hero-glow layers every section already renders. Reading
 * text, cards and headings are never targets. No-op until the engine
 * loads; safe to call on every DOM mutation batch.
 */
export function scanParallax() {
  if (!engine || typeof document === "undefined") return;
  if (reducedMotion()) {
    for (const el of [...parallaxTweens.keys()]) killParallax(el);
    return;
  }
  for (const el of [...parallaxTweens.keys()]) {
    if (!el.isConnected) killParallax(el);
  }
  const targets = document.querySelectorAll<HTMLElement>("[data-tv-parallax], .hero-glow");
  for (const el of targets) {
    if (parallaxTweens.has(el)) continue;
    // The fixed background glow (.tv-bg) and loader are not section
    // decoration; only in-flow section layers parallax.
    if (el.closest(".tv-bg, .loading-screen, header, footer")) continue;
    const declared = Number(el.dataset["tvParallax"]);
    const travel =
      Number.isFinite(declared) && declared > 0 ? declared : MOTION.parallax.glowTravel;
    const tween = engine.gsap.fromTo(
      el,
      { "--tv-parallax-y": `${-travel / 2}px` },
      {
        "--tv-parallax-y": `${travel / 2}px`,
        ease: "none",
        scrollTrigger: {
          trigger: el.closest("section") ?? el,
          start: "top bottom",
          end: "bottom top",
          scrub: MOTION.parallax.scrub,
        },
      },
    );
    parallaxTweens.set(el, tween);
    // Respect an already-engaged pause control (hero Welcome pause).
    if (el.closest('[data-hero-paused="true"]')) {
      tween.pause();
      el.style.setProperty("--tv-parallax-y", "0px");
    }
  }
}

/**
 * Pause/resume parallax inside a scope (the hero pause button stops
 * ALL hero motion). Pausing also zeroes the offset so the glow rests
 * exactly where the static design puts it.
 */
export function setParallaxPaused(scope: ParentNode, paused: boolean) {
  for (const [el, tween] of parallaxTweens) {
    if (!scope.contains(el)) continue;
    if (paused) {
      tween.pause();
      el.style.setProperty("--tv-parallax-y", "0px");
    } else {
      tween.resume();
      // Render the scrub position for the current scroll offset now,
      // not on the next scroll tick.
      const progress = tween.scrollTrigger?.progress;
      if (typeof progress === "number") tween.progress(progress);
    }
  }
}

export function refreshScrollTriggers() {
  if (!engine || reducedMotion()) return;
  engine.ScrollTrigger.refresh();
}

// --- Lenis driving -----------------------------------------------------------

interface LenisDriver {
  lenis: Lenis;
  frame: number;
  tick: ((time: number) => void) | null;
  offScroll: (() => void) | null;
}

const lenisDrivers = new Set<LenisDriver>();

function wireDriverToGsap(driver: LenisDriver) {
  if (!engine || driver.tick) return;
  cancelAnimationFrame(driver.frame);
  // Canonical Lenis + GSAP sync: Lenis rides the GSAP ticker (seconds
  // → Lenis wants ms), lag smoothing off so scroll-linked triggers
  // never drift from the smoothed position, and every Lenis scroll
  // event updates ScrollTrigger in the same frame.
  engine.gsap.ticker.lagSmoothing(0);
  driver.tick = (time: number) => driver.lenis.raf(time * 1000);
  engine.gsap.ticker.add(driver.tick);
  driver.offScroll = driver.lenis.on("scroll", engine.ScrollTrigger.update);
}

/**
 * Drive a Lenis instance: plain rAF until the GSAP engine lands, then
 * the GSAP ticker + ScrollTrigger.update. Touch/coarse-pointer and
 * reduced-motion visitors never create Lenis (root-route gate), so
 * they keep native scroll with ScrollTrigger on the native scroller.
 * Returns the cleanup the root route runs on unmount.
 */
export function driveLenis(lenis: Lenis): () => void {
  const driver: LenisDriver = { lenis, frame: 0, tick: null, offScroll: null };
  lenisDrivers.add(driver);
  if (engine) {
    wireDriverToGsap(driver);
  } else {
    const raf = (time: number) => {
      lenis.raf(time);
      driver.frame = requestAnimationFrame(raf);
    };
    driver.frame = requestAnimationFrame(raf);
  }
  return () => {
    lenisDrivers.delete(driver);
    cancelAnimationFrame(driver.frame);
    if (driver.tick && engine) engine.gsap.ticker.remove(driver.tick);
    driver.offScroll?.();
  };
}

// --- Engine loading ----------------------------------------------------------

/**
 * Idle-load gsap + ScrollTrigger + CustomEase once, register the one
 * brand easing, take over armed reveals, swap Lenis onto the ticker
 * and start decorative parallax. Resolves false (observer path keeps
 * running) under reduced motion or if the chunk fails.
 */
export function loadGsapEngine(): Promise<boolean> {
  if (engine) return Promise.resolve(true);
  if (typeof window === "undefined" || reducedMotion()) return Promise.resolve(false);
  enginePromise ??= (async () => {
    try {
      const [{ gsap }, { ScrollTrigger }, { CustomEase }] = await Promise.all([
        import("gsap"),
        import("gsap/ScrollTrigger"),
        import("gsap/CustomEase"),
      ]);
      gsap.registerPlugin(ScrollTrigger, CustomEase);
      // The one easing family: MOTION.ease.out as a GSAP ease, so any
      // future GSAP tween matches CSS --ease-out / Motion exactly.
      CustomEase.create(MOTION.ease.gsap, MOTION.ease.out.join(","));
      gsap.defaults({ ease: MOTION.ease.gsap, duration: MOTION.duration.contentReveal });
      // Mobile URL-bar show/hide must not refresh (and jump) triggers.
      ScrollTrigger.config({ ignoreMobileResize: true });
      engine = { gsap, ScrollTrigger };
      for (const driver of lenisDrivers) wireDriverToGsap(driver);
      for (const entry of [...pendingReveals]) attachReveal(entry);
      scanParallax();
      ScrollTrigger.refresh();
      return true;
    } catch {
      // Chunk failed (offline, stale deploy): the IntersectionObserver
      // path and rAF-driven Lenis keep working untouched.
      enginePromise = null;
      return false;
    }
  })();
  return enginePromise;
}
