import { useEffect } from "react";
import { armAfterHydration } from "@/lib/arm-after-hydration";

/**
 * Unified ember-fire background for the whole site (owner choice
 * 2026-12-19): deep brand black, slow rising orange embers, subtle
 * smoke haze along the bottom and a warm glow. One layer replaces
 * the old hologram stack (dot grid, orbit rings, holo floor, sheen,
 * floating dots). Pure CSS transform/opacity, few embers, no blur;
 * reduced-motion / tab-hidden / pinch-zoom pause live in styles.css
 * and the layer itself stays visible while zooming.
 */
const EMBERS = [
  [4, 3, 16, 0, 26], [11, 2, 21, 6, -18], [18, 4, 14, 3, 34],
  [26, 2, 19, 9, -24], [33, 3, 15, 1, 20], [41, 2, 23, 7, -30],
  [48, 4, 13, 4, 16], [55, 2, 20, 11, -14], [62, 3, 16, 2, 28],
  [69, 2, 22, 8, -22], [76, 4, 14, 5, 18], [83, 2, 18, 10, -26],
  [90, 3, 15, 0, 24], [96, 2, 21, 6, -16],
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
