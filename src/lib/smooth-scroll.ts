import type Lenis from "lenis";

// The root route owns the Lenis instance (desktop fine-pointer only,
// idle-loaded). Programmatic jumps must go through it: a native smooth
// scrollIntoView/scrollTo started while a Lenis wheel animation is still
// running gets overridden frame by frame as Lenis continues toward its
// own target, so the first TOC click changed the hash without moving
// and only the second click (Lenis settled) reached the heading.
//
// The same override hit router navigations: TanStack scroll restoration
// uses a native instant scrollTo (top on push, saved position on
// back/forward, hash target otherwise), but Lenis ignores native scroll
// events while its own animation is running (isScrolling === "smooth")
// and keeps gliding toward the previous page's target, clamped to the
// new page's height. Clicking a footer link while the wheel glide to
// the footer was still settling therefore landed at the new page's
// footer instead of the top — only sometimes, depending on whether the
// glide had finished before the click. The root route calls
// stopLenisInertia() at both navigation boundaries (onBeforeLoad and
// onRendered) so no Lenis animation ever carries across a navigation.
// TOC jumps bypass the router entirely, so they are unaffected.
//
// Driving the instance (rAF, then the GSAP ticker +
// ScrollTrigger.update once the GSAP engine idle-loads) lives in
// driveLenis() in src/lib/gsap.ts; this module stays the registry +
// navigation safeguards, and neither imports gsap or lenis statically.
let lenis: Lenis | null = null;

export function registerLenis(instance: Lenis | null) {
  lenis = instance;
}

// Stop any in-flight Lenis animation where it is and re-sync it to the
// actual scroll position, so the router's own scroll (top / restored /
// hash) is the last word. Lenis.reset() is documented for exactly this:
// "Call it before something else scrolls the page, like a client-side
// router on navigation".
export function stopLenisInertia() {
  lenis?.reset();
}

// Fixed-header clearance, matching the [id] scroll-margin in styles.css.
// Computed manually because scrollIntoView would stack the html
// scroll-padding-top on top of that margin and land 240px short.
const HEADER_OFFSET = 120;

export function scrollToElement(target: HTMLElement) {
  const top = Math.max(0, target.getBoundingClientRect().top + window.scrollY - HEADER_OFFSET);
  if (lenis) {
    lenis.scrollTo(top);
    return;
  }
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.scrollTo({ top, behavior: reduced ? "auto" : "smooth" });
}
