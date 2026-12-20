import { useEffect, useLayoutEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { MOTION } from "@/lib/motion";
import { registerScrollReveal } from "@/lib/gsap";
import { useHomeSmooth } from "./home-smooth-context";

// Content reveal (motion category 3): cards/groups rise 16px once when
// 15% enters, 0.55s, one easing, 60ms stagger. Never scrub: scrolling
// back up never re-hides anything, and jumping past an element shows it
// complete. SSR/no-JS/reduced-motion render fully visible — the hidden
// "armed" state is only applied after hydration, only to elements still
// below the viewport, so nothing on screen can flash or stay hidden.
// Trigger engine: IntersectionObserver from arming until the
// idle-loaded GSAP ScrollTrigger engine takes over still-armed
// elements (src/lib/gsap.ts) with the equivalent once-only start;
// the CSS transition below animates either way, so there is exactly
// one animation per element, never a double reveal.
const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

function useContentReveal<T extends HTMLElement>(delay: number) {
  const ref = useRef<T>(null);
  const homeSmooth = useHomeSmooth();
  useIsoLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    // Inside a home section block, the section container owns the
    // entrance (home-reveal.tsx); cards stagger via CSS there and
    // never arm their own GSAP/observer trigger.
    if (homeSmooth) {
      el.dataset["tvMotion"] = "settled";
      return;
    }
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.dataset["tvMotion"] = "shown";
      return;
    }
    const rect = el.getBoundingClientRect();
    // Already in view or jumped past: complete immediately, no replay.
    if (rect.top < window.innerHeight * 0.92) {
      el.dataset["tvMotion"] = "shown";
      return;
    }
    el.dataset["tvMotion"] = "armed";
    el.style.setProperty("--tv-reveal-delay", `${Math.min(delay, MOTION.delay.staggerCap)}s`);
    let done = false;
    const show = () => {
      if (done) return;
      done = true;
      el.dataset["tvMotion"] = "shown";
      window.setTimeout(() => {
        el.dataset["tvMotion"] = "settled";
      }, 800);
      io?.disconnect();
      window.removeEventListener("scroll", onScroll, true);
    };
    const onScroll = () => {
      const r = el.getBoundingClientRect();
      // Fast jump / End key / anchor: passed elements complete at once.
      if (r.bottom < 0) show();
    };
    const io =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(
            (entries) => {
              for (const entry of entries) {
                if (entry.isIntersecting || entry.boundingClientRect.bottom < 0) show();
              }
            },
            { threshold: 0.15, rootMargin: "0px 0px -8% 0px" },
          )
        : null;
    if (io) io.observe(el);
    else show();
    window.addEventListener("scroll", onScroll, { capture: true, passive: true });
    const unregister = done
      ? () => undefined
      : registerScrollReveal({
          el,
          show,
          viewportFactor: MOTION.trigger.revealViewport,
          fraction: MOTION.trigger.revealFraction,
          onTakeover: () => {
            io?.disconnect();
            window.removeEventListener("scroll", onScroll, true);
          },
        });
    return () => {
      unregister();
      io?.disconnect();
      window.removeEventListener("scroll", onScroll, true);
    };
  }, [delay, homeSmooth]);
  return ref;
}

export function Reveal({
  children,
  className = "",
  delay = 0,
  as: Tag = "div",
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  as?: "div" | "li" | "article" | "section";
}) {
  const ref = useContentReveal<HTMLElement>(delay);
  return (
    <Tag
      ref={ref as never}
      data-tv-motion-category="content-reveal"
      className={`reveal-anim ${className}`}
      style={{ "--tv-reveal-duration": `${MOTION.duration.contentReveal}s` } as CSSProperties}
    >
      {children}
    </Tag>
  );
}

export function Stagger({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`stagger-anim ${className}`}>{children}</div>;
}

export function StaggerItem({
  children,
  className = "",
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  const ref = useContentReveal<HTMLDivElement>(delay);
  return (
    <div
      ref={ref}
      data-tv-motion-category="content-reveal"
      className={`reveal-anim stagger-item ${className}`}
      style={{ "--tv-reveal-duration": `${MOTION.duration.contentReveal}s` } as CSSProperties}
    >
      {children}
    </div>
  );
}
