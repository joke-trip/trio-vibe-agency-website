import { useEffect, useLayoutEffect, useRef, type ReactNode } from "react";
import { HomeSmoothContext } from "./home-smooth-context";

// Home smooth motion (2026-12-20, Abdo's direction): below the hero,
// each home section enters as ONE block — fade + 28px rise, 0.7s,
// cubic-bezier(0.22, 1, 0.36, 1) — with its cards/body staggering in
// shortly after (styles.css, [data-home-reveal]), like his portfolio
// site. The hero is never wrapped and keeps its own motion untouched;
// the sectors section is never wrapped either (paused by Abdo).
// While a section is inside HomeReveal, its inner AnimatedHeading /
// Reveal elements render complete with no motion of their own
// (HomeSmoothContext), so text never animates alone while cards stand
// still, and no GSAP ScrollTrigger trigger is armed for them — one
// IntersectionObserver per section, transform/opacity only, once.
// SSR/no-JS/reduced-motion render fully visible; the armed state is
// only applied after hydration to sections still below the viewport,
// and jumping past a section shows it complete, never hidden.
const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

export function HomeReveal({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useIsoLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.dataset["homeReveal"] = "settled";
      return;
    }
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.92) {
      el.dataset["homeReveal"] = "settled";
      return;
    }
    el.dataset["homeReveal"] = "armed";
    let done = false;
    const show = () => {
      if (done) return;
      done = true;
      el.dataset["homeReveal"] = "shown";
      window.setTimeout(() => {
        el.dataset["homeReveal"] = "settled";
      }, 1100);
      io?.disconnect();
      window.removeEventListener("scroll", onScroll, true);
    };
    const onScroll = () => {
      if (el.getBoundingClientRect().bottom < 0) show();
    };
    const io =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(
            (entries) => {
              for (const entry of entries) {
                if (entry.isIntersecting || entry.boundingClientRect.bottom < 0) show();
              }
            },
            { threshold: 0, rootMargin: "0px 0px -12% 0px" },
          )
        : null;
    if (io) io.observe(el);
    else show();
    window.addEventListener("scroll", onScroll, { capture: true, passive: true });
    return () => {
      io?.disconnect();
      window.removeEventListener("scroll", onScroll, true);
    };
  }, []);
  return (
    <HomeSmoothContext.Provider value={true}>
      <div ref={ref} data-home-reveal="visible">
        {children}
      </div>
    </HomeSmoothContext.Provider>
  );
}
