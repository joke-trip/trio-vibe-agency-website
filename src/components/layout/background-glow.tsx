import { useEffect } from "react";
import { armAfterHydration } from "@/lib/arm-after-hydration";
import { FIRE_BG_DESKTOP, FIRE_BG_MOBILE } from "./fire-background-image";

/**
 * Real-fire background for the whole site (owner choice 2026-12-19,
 * second round): a photorealistic flames/embers/smoke image fixed
 * behind everything, slowly drifting (scale/pan) with a flickering
 * warm glow and a light rising-ember overlay, like the approved
 * mockup. CSS-only embers alone were rejected as fake; a particle
 * library (tsParticles) was evaluated and skipped: still dots, extra
 * weight and main-thread cost for less realism than the image.
 * Composite-only transform/opacity animation per the animate and
 * animation-performance skills; reduced-motion / tab-hidden /
 * pinch-zoom pause live in styles.css.
 */
const EMBERS = [
  [2, 14, 15, 2, 30], [6, 10, 19, 11, -22], [9, 18, 13, 5, 40],
  [13, 11, 21, 16, -30], [17, 15, 16, 8, 24], [21, 10, 23, 3, -38],
  [25, 20, 14, 12, 20], [29, 12, 18, 6, -18], [33, 16, 15, 14, 34],
  [37, 10, 22, 1, -28], [41, 14, 17, 9, 26], [45, 11, 20, 17, -20],
  [49, 19, 13, 4, 38], [53, 12, 19, 13, -34], [57, 15, 16, 7, 22],
  [61, 10, 24, 18, -16], [65, 17, 14, 10, 32], [69, 11, 21, 2, -26],
  [73, 14, 17, 15, 28], [77, 20, 13, 6, -40], [81, 12, 20, 12, 18],
  [85, 16, 15, 8, -24], [89, 10, 22, 16, 36], [93, 15, 16, 3, -20],
  [97, 12, 19, 10, 24], [15, 9, 25, 20, -14], [39, 9, 26, 21, 16],
  [59, 9, 24, 19, -18], [79, 9, 25, 22, 14], [95, 9, 27, 23, -12],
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
