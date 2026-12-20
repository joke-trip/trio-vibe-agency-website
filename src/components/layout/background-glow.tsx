import { useEffect } from "react";
import { armAfterHydration } from "@/lib/arm-after-hydration";
import { EmberCanvas } from "@/components/ui/gang-motion";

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
    let glowRaf = 0;
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || glowRaf) return;
      glowRaf = requestAnimationFrame(() => {
        glowRaf = 0;
        const card = (e.target as HTMLElement).closest<HTMLElement>(
          ".card-surface,.card-surface-soft,.card-accent,.panel-accent",
        );
        if (!card) return;
        const r = card.getBoundingClientRect();
        card.style.setProperty("--mx", `${e.clientX - r.left}px`);
        card.style.setProperty("--my", `${e.clientY - r.top}px`);
      });
    };
    document.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      cancelArm();
      io.disconnect();
      mo.disconnect();
      document.removeEventListener("pointermove", onMove);
      if (glowRaf) cancelAnimationFrame(glowRaf);
    };
  }, []);
  return (
    <div aria-hidden className="tv-bg">
      <EmberCanvas />
      <span className="tv-holo-floor" />
      <span className="tv-holo-ring tv-holo-ring-a" />
      <span className="tv-holo-ring tv-holo-ring-b" />
      <span className="tv-holo-orbit">
        <i />
      </span>
      <span className="tv-holo-sheen" />
      <span className="tv-holo-dot tv-holo-dot-a" />
      <span className="tv-holo-dot tv-holo-dot-b" />
      <span className="tv-holo-dot tv-holo-dot-c" />
    </div>
  );
}
