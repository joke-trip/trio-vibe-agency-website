/**
 * The one Trio Vibe text-motion system (2026-12-17).
 *
 * Five categories only — every animated text element belongs to exactly
 * one, and the category is chosen by the element's ROLE, never by page:
 *  1. page intro     — H1/eyebrow/lead/CTA, once on load, then still.
 *  2. section heading — masked rise, once, when 20% enters; jumping past
 *                       it shows it complete, never hidden.
 *  3. content reveal — cards/groups only, 16px rise, once (never scrub,
 *                       never re-hide on scroll-up), 60ms stagger.
 *  4. interactive    — buttons/links/menus, one response per element.
 *  5. ambient        — decorative background only, max two infinite
 *                       animations per viewport, no reading text.
 * Static by rule: article body, prices, forms/errors, footer, tables.
 * One easing everywhere; reduced motion and no-JS show everything.
 *
 * Engine (2026-12-19 harmonization): Reveal/AnimatedHeading keep this
 * API and these semantics. Their trigger is IntersectionObserver until
 * the idle-loaded GSAP ScrollTrigger engine (src/lib/gsap.ts) takes
 * over the still-armed elements with equivalent once-only starts;
 * decorative parallax (category 5 only) is GSAP scrub. The CSS mirror
 * of these tokens lives in the :root block of src/styles.css
 * (--motion-*, --ease-out, --dur-*); keep the two in sync.
 */
export const MOTION = {
  duration: {
    pageIntro: 0.7,
    sectionHeading: 0.65,
    contentReveal: 0.55,
    interactive: 0.18,
    menu: 0.24,
    ambient: 5.5,
    carousel: 0.5,
    // Home section block entrance below the hero (home-reveal.tsx).
    homeSection: 0.7,
  },
  delay: {
    none: 0,
    stagger: 0.06,
    headingStagger: 0.045,
    staggerCap: 0.18,
    headingStaggerCap: 0.18,
  },
  distance: { contentReveal: 16, homeSection: 28 },
  ease: {
    out: [0.16, 1, 0.3, 1] as const,
    // Same curve as a CSS timing function (--ease-out in styles.css)
    // and as the GSAP CustomEase registered by src/lib/gsap.ts.
    css: "cubic-bezier(0.16, 1, 0.3, 1)",
    gsap: "tv-out",
  },
  // ScrollTrigger starts mirror the IntersectionObserver thresholds
  // they replace: reveal fires when 15% of the element is above the
  // 92%-of-viewport line, a heading when 20% is above the fold line.
  trigger: {
    revealViewport: 0.92,
    revealFraction: 0.15,
    headingViewport: 1,
    headingFraction: 0.2,
  },
  // Decorative parallax only (category 5): total vertical travel of a
  // glow layer across its section's pass through the viewport, and the
  // scrub catch-up. Reading text and cards never scrub.
  parallax: { glowTravel: 48, scrub: 0.6 },
} as const;
