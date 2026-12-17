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
 */
export const MOTION = {
  duration: {
    pageIntro: 0.7,
    sectionHeading: 0.65,
    contentReveal: 0.55,
    interactive: 0.18,
    menu: 0.24,
    ambient: 5.5,
  },
  delay: { none: 0, stagger: 0.06, headingStagger: 0.045 },
  distance: { contentReveal: 16 },
  ease: {
    out: [0.16, 1, 0.3, 1] as const,
  },
} as const;
export const entrance = {
  initial: { opacity: 0, y: MOTION.distance.contentReveal },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.15 },
  transition: { duration: MOTION.duration.contentReveal, ease: MOTION.ease.out },
} as const;
export const reducedMotionQuery = "(prefers-reduced-motion: reduce)";
