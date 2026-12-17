import { useEffect } from "react";

/**
 * Living hologram background for the whole page, in the language of
 * the first hero hologram (welcome-3d): tilted orbital rings, an
 * orbiting light, a perspective floor grid, a slow sheen sweep and
 * floating dots on brand black/orange. Pure CSS transform/opacity,
 * no JS animation; reduced-motion and tab-hidden pause live in
 * styles.css, and the zoom guard hides the layer while pinch-zooming.
 */
export function BackgroundGlow() {
  // Pause infinite decorative animations while their element is off
  // screen (evidence figures, marquees, hero scene): identity motion
  // resumes untouched when scrolled back into view.
  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => (e.target as HTMLElement).dataset['animOffscreen'] = String(!e.isIntersecting)),
      { rootMargin: "0px" },
    );
    const scan = () =>
      document
        .querySelectorAll(".evidence-figure,.marquee-track,.welcome3d,.hero-detective-figure,.hdr-tape-track,.hero-glow,.hero-glow-b")
        .forEach((el) => io.observe(el));
    // Same hydration guard as the root observer: do not mutate SSR
    // classNames until the lazy route tree has hydrated.
    let timer = 0;
    // The MutationObserver below must not scan before that first idle
    // scan either: hydration itself mutates the DOM, and observing
    // then toggles .anim-offscreen on not-yet-hydrated lazy sections
    // (service-slider evidence figures) — the same mismatch.
    let armed = false;
    const arm = () => { armed = true; scan(); };
    // A fixed post-hydration delay, not requestIdleCallback: on a
    // page full of infinite animations idle may never arrive, which
    // left offscreen ambient motion running (measured 2026-12-17).
    timer = window.setTimeout(arm, 400);
    let queued = false;
    const mo = new MutationObserver(() => {
      if (!armed || queued) return;
      queued = true;
      requestAnimationFrame(() => { queued = false; scan(); });
    });
    mo.observe(document.body, { childList: true, subtree: true });
    return () => {
      if (timer) window.clearTimeout(timer);
      io.disconnect();
      mo.disconnect();
    };
  }, []);
  return (
    <div aria-hidden className="tv-bg">
      <span className="tv-holo-floor" />
      <span className="tv-holo-ring tv-holo-ring-a" />
      <span className="tv-holo-ring tv-holo-ring-b" />
      <span className="tv-holo-orbit"><i /></span>
      <span className="tv-holo-sheen" />
      <span className="tv-holo-dot tv-holo-dot-a" />
      <span className="tv-holo-dot tv-holo-dot-b" />
      <span className="tv-holo-dot tv-holo-dot-c" />
    </div>
  );
}
