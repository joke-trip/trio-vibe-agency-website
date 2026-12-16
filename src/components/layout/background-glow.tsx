import { useEffect } from "react";

/**
 * Unified evidence-board background, pure CSS: one fingerprint/target
 * ring, one orange evidence thread and three evidence pins on black.
 * Transform/opacity only, no JS animation, no pointer light, no blur.
 * Reduced motion and tab-hidden pause live in styles.css; the zoom
 * guard hides the whole layer while pinch-zooming.
 */
export function BackgroundGlow() {
  // Pause infinite decorative animations while their element is off
  // screen (evidence figures, marquees, hero scene): identity motion
  // resumes untouched when scrolled back into view.
  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.target.classList.toggle("anim-offscreen", !e.isIntersecting)),
      { rootMargin: "80px" },
    );
    const scan = () =>
      document
        .querySelectorAll(".evidence-figure,.marquee-track,.welcome3d,.hero-detective-figure,.hdr-tape-track")
        .forEach((el) => io.observe(el));
    // Same hydration guard as the root observer: do not mutate SSR
    // classNames until the lazy route tree has hydrated.
    let idle = 0;
    let timer = 0;
    // The MutationObserver below must not scan before that first idle
    // scan either: hydration itself mutates the DOM, and observing
    // then toggles .anim-offscreen on not-yet-hydrated lazy sections
    // (service-slider evidence figures) — the same mismatch.
    let armed = false;
    const arm = () => { armed = true; scan(); };
    if (typeof window.requestIdleCallback === "function") {
      idle = window.requestIdleCallback(arm, { timeout: 1500 });
    } else {
      timer = window.setTimeout(arm, 350);
    }
    let queued = false;
    const mo = new MutationObserver(() => {
      if (!armed || queued) return;
      queued = true;
      requestAnimationFrame(() => { queued = false; scan(); });
    });
    mo.observe(document.body, { childList: true, subtree: true });
    return () => {
      if (idle) window.cancelIdleCallback?.(idle);
      if (timer) window.clearTimeout(timer);
      io.disconnect();
      mo.disconnect();
    };
  }, []);
  return (
    <div aria-hidden className="tv-bg">
      <span className="tv-evidence-ring" />
      <span className="tv-evidence-thread" />
      <span className="tv-evidence-pin tv-evidence-pin-a" />
      <span className="tv-evidence-pin tv-evidence-pin-b" />
      <span className="tv-evidence-pin tv-evidence-pin-c" />
    </div>
  );
}
