import type Lenis from "lenis";

// The root route owns the Lenis instance (desktop fine-pointer only,
// idle-loaded). Programmatic jumps must go through it: a native smooth
// scrollIntoView/scrollTo started while a Lenis wheel animation is still
// running gets overridden frame by frame as Lenis continues toward its
// own target, so the first TOC click changed the hash without moving
// and only the second click (Lenis settled) reached the heading.
let lenis: Lenis | null = null;

export function registerLenis(instance: Lenis | null) {
  lenis = instance;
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
