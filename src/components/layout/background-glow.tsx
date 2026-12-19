import { useEffect } from "react";
import { armAfterHydration } from "@/lib/arm-after-hydration";
import { CITY_BG_DESKTOP, CITY_BG_MOBILE } from "./city-background-image";

/**
 * City-night background (owner choice 2026-12-19, option 2): the
 * exact chosen artwork — black skyline, orange windows, smoky sky —
 * fixed site-wide as decoration; content stays the lead
 * (frontend-design restraint, choreograph decoration role).
 * Composite-only slow drift + fog movement per animate and
 * animation-performance; reduced-motion / tab-hidden / pinch-zoom
 * pause live in styles.css, zoom never hides the background.
 */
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
        <source media="(max-width: 640px)" srcSet={CITY_BG_MOBILE} />
        <img className="tv-city-img" src={CITY_BG_DESKTOP} alt="" fetchPriority="low" />
      </picture>
      <span className="tv-city-fog" />
    </div>
  );
}
