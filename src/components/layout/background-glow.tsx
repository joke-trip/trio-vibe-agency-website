import { useEffect } from "react";
import { armAfterHydration } from "@/lib/arm-after-hydration";
import { CITY_BG_DESKTOP, CITY_BG_MOBILE } from "./city-background-image";

/**
 * City-night background (owner choice 2026-12-19, option 2) refined
 * to a professional 3D gradient fade: layered depth — horizon glow,
 * far skyline, near skyline, rolling fog at the fade boundary. The
 * lower half of the city stays visible while the upper half dissolves
 * gradually into black via gradient masks. Skills applied:
 * frontend-design (background = decoration, content is the lead),
 * impeccable/quieter (drama reduced, identity kept), choreograph
 * (one depth gesture, layers move in parallel at different rates),
 * animate + animation-performance (transform/opacity/mask only,
 * reduced-motion + tab-hidden + pinch-zoom pause, zoom never hides).
 * Scroll parallax: one rAF-throttled listener writes --tv-scroll;
 * far layer travels slowest, fog mid, near layer fastest.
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
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const root = document.documentElement;
    let raf = 0;
    const update = () => {
      raf = 0;
      const y = Math.min(window.scrollY, window.innerHeight * 1.5);
      root.style.setProperty("--tv-scroll", `${y.toFixed(1)}px`);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (raf) cancelAnimationFrame(raf);
      root.style.removeProperty("--tv-scroll");
    };
  }, []);
  return (
    <div aria-hidden className="tv-bg">
      <span className="tv-city-moon" />
      <span className="tv-city-shooting-star" />
      <span className="tv-city-glow" />
      <picture>
        <source media="(max-width: 640px)" srcSet={CITY_BG_MOBILE} />
        <img className="tv-city-img tv-city-far" src={CITY_BG_DESKTOP} alt="" fetchPriority="low" />
      </picture>
      <picture>
        <source media="(max-width: 640px)" srcSet={CITY_BG_MOBILE} />
        <img className="tv-city-img tv-city-near" src={CITY_BG_DESKTOP} alt="" fetchPriority="low" />
      </picture>
      <span className="tv-city-twinkle" />
      <span className="tv-city-fog" />
      <span className="tv-city-reflection" />
    </div>
  );
}
