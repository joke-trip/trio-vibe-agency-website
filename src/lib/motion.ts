/**
 * Single motion system for Trio Vibe. Budget: at most two ambient
 * (infinite) animations visible per viewport; everything offscreen is
 * paused by the root IntersectionObserver, and reduced-motion users get
 * no ambient motion at all. New animation must use these tokens instead
 * of inventing durations/easings per component.
 */
export const MOTION = {
  duration: { instant: 0.01, fast: 0.18, base: 0.3, slow: 0.45, entrance: 0.55, ambient: 5.5 },
  delay: { none: 0, stagger: 0.08 },
  ease: {
    out: [0.16, 1, 0.3, 1] as const,
    smooth: [0.22, 1, 0.36, 1] as const,
    count: [0.65, 0, 0.35, 1] as const,
  },
} as const;
export const entrance = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-80px" },
  transition: { duration: MOTION.duration.entrance, ease: MOTION.ease.out },
} as const;
export const reducedMotionQuery = "(prefers-reduced-motion: reduce)";
