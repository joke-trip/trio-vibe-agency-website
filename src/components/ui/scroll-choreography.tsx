import { useEffect } from "react";
import { useRouterState } from "@tanstack/react-router";
import { armAfterHydration } from "@/lib/arm-after-hydration";
import { loadGsapEngine, refreshScrollTriggers, scanParallax, setParallaxPaused } from "@/lib/gsap";

// Unified section choreography host (mounted once in the root route,
// public pages only). It idle-loads the GSAP ScrollTrigger engine —
// off the hero/LCP path, same pattern as Lenis — which then takes
// over armed Reveal/AnimatedHeading triggers and wires decorative
// glow parallax (src/lib/gsap.ts). SSR/no-JS render everything
// visible; reduced-motion visitors never load the engine at all and
// keep the fully-visible static page. Renders nothing.
export function ScrollChoreography() {
  const pathname = useRouterState({ select: (state) => state.location.pathname });

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let cancelled = false;
    const start = () => {
      if (!cancelled) void loadGsapEngine();
    };
    const idle = window.requestIdleCallback?.(start, { timeout: 2500 });
    const timer = idle === undefined ? window.setTimeout(start, 1200) : undefined;
    return () => {
      cancelled = true;
      if (idle !== undefined) window.cancelIdleCallback?.(idle);
      if (timer !== undefined) window.clearTimeout(timer);
    };
  }, []);

  // Parallax targets mount with lazy sections and route changes.
  // Scanning writes inline custom properties, so — like the root
  // route's other observers — it arms only after hydration settles,
  // then rescans (rAF-debounced) on DOM changes. The same observer
  // honours the hero pause control: data-hero-paused stops parallax
  // inside that section along with every other hero motion.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let armed = false;
    let queued = false;
    const scan = () => scanParallax();
    const cancelArm = armAfterHydration(() => {
      armed = true;
      scan();
    });
    const mo = new MutationObserver((records) => {
      if (!armed) return;
      let needsScan = false;
      for (const record of records) {
        if (record.type === "attributes" && record.target instanceof HTMLElement) {
          setParallaxPaused(record.target, record.target.dataset["heroPaused"] === "true");
        }
        // Only rescan when nodes that could carry a parallax layer
        // entered or left — counters/sliders mutate the DOM constantly
        // and must not trigger a document-wide query per frame.
        for (const node of [...record.addedNodes, ...record.removedNodes]) {
          if (
            node instanceof HTMLElement &&
            (node.matches("[data-tv-parallax], .hero-glow, section") ||
              node.querySelector("[data-tv-parallax], .hero-glow"))
          ) {
            needsScan = true;
          }
        }
      }
      if (!needsScan || queued) return;
      queued = true;
      requestAnimationFrame(() => {
        queued = false;
        scan();
      });
    });
    mo.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["data-hero-paused"],
    });
    // If the visitor switches reduced motion on mid-session, drop
    // parallax back to the static design (reveals are already
    // once-only and CSS forces them visible under reduced motion).
    const reducedQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onReducedChange = () => scanParallax();
    reducedQuery.addEventListener?.("change", onReducedChange);
    return () => {
      cancelArm();
      mo.disconnect();
      reducedQuery.removeEventListener?.("change", onReducedChange);
    };
  }, []);

  // New route, new section geometry: rescan for parallax targets and
  // recalculate trigger starts after the new page paints. Reveal
  // entries register themselves on mount; this only refreshes.
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      scanParallax();
      refreshScrollTriggers();
    });
    return () => cancelAnimationFrame(frame);
  }, [pathname]);

  return null;
}
