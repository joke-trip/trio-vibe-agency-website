import { useEffect } from "react";
import { armAfterHydration } from "@/lib/arm-after-hydration";
import { FIRE_BG_DESKTOP, FIRE_BG_MOBILE } from "./fire-background-image";

/**
 * Restrained fire ambience (owner choice 2026-12-19, third round):
 * the photorealistic fire image, heavily darkened/desaturated and
 * masked to the bottom edge in styles.css, with sparse slow embers
 * and faint smoke — fire as suggestion, not subject; the trio and
 * content stay the lead (frontend-design restraint, impeccable
 * quieter, choreograph decoration role).
 * Composite-only transform/opacity animation per the animate and
 * animation-performance skills; reduced-motion / tab-hidden /
 * pinch-zoom pause live in styles.css.
 */
const EMBERS = [
  [8, 5, 26, 4, 18], [18, 4, 32, 14, -14], [29, 6, 24, 8, 22],
  [41, 4, 34, 20, -18], [52, 5, 28, 2, 16], [63, 4, 36, 16, -12],
  [74, 6, 25, 10, 20], [85, 4, 31, 22, -16], [93, 5, 27, 6, 14],
  [14, 3, 38, 26, -10], [47, 3, 40, 30, 12], [80, 3, 37, 28, -12],
] as const;
export function BackgroundGlow() {
  // Pause infinite decorative animations while their element is off
  // screen (evidence figures, marquees, hero scene): identity motion
  // resumes untouched when scrolled back into view.
  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach(
          (e) => ((e.target as HTMLElement).dataset["animOffscreen"] = String(!e.isIntersecting)),
        ),
      { rootMargin: "0px" },
    );
    const scan = () =>
      document.querySelectorAll(".marquee-track,.welcome3d").forEach((el) => io.observe(el));
    // Same hydration guard as the root observer: do not mutate SSR
    // classNames until the lazy route tree has hydrated.
    // The MutationObserver below must not scan before that first idle
    // scan either: hydration itself mutates the DOM, and observing
    // then toggles .anim-offscreen on not-yet-hydrated lazy sections
    // (service-slider evidence figures) — the same mismatch.
    let armed = false;
    const arm = () => {
      armed = true;
      scan();
    };
    // Arm only once hydration settles (arm-after-hydration.ts): a
    // fixed 400ms timer and even window load can both fire while the
    // lazy home route is still hydrating, and toggling
    // data-anim-offscreen on its figures is a hydration mismatch.
    const cancelArm = armAfterHydration(arm);
    let queued = false;
    const mo = new MutationObserver(() => {
      if (!armed || queued) return;
      queued = true;
      requestAnimationFrame(() => {
        queued = false;
        scan();
      });
    });
    mo.observe(document.body, { childList: true, subtree: true });
    return () => {
      cancelArm();
      io.disconnect();
      mo.disconnect();
    };
  }, []);
  return (
    <div aria-hidden className="tv-bg">
      <picture>
        <source media="(max-width: 640px)" srcSet={FIRE_BG_MOBILE} />
        <img className="tv-fire-img" src={FIRE_BG_DESKTOP} alt="" fetchPriority="low" />
      </picture>
      <span className="tv-fire-flicker" />
      <span className="tv-ember-haze" />
      {EMBERS.map(([left, size, dur, delay, drift], i) => (
        <span
          key={i}
          className="tv-ember"
          style={
            {
              left: `${left}%`,
              width: size,
              height: size,
              animationDuration: `${dur}s`,
              animationDelay: `${-delay}s`,
              "--ember-drift": `${drift}px`,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
}
