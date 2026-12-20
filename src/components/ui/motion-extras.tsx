import { motion, useReducedMotion } from "motion/react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { MOTION } from "@/lib/motion";
import { registerScrollReveal } from "@/lib/gsap";
import { useHomeSmooth } from "./home-smooth-context";

// One easing for the whole site, single-sourced from the motion tokens.
export const EASE = MOTION.ease.out;

const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

/**
 * Section-heading reveal (motion category 2). Words only — Arabic letters
 * are never separated. SSR/no-JS/reduced-motion render the heading fully
 * visible; after hydration a heading still below the viewport is armed
 * and rises once when 20% enters (0.65s, 45ms stagger). A heading that
 * is already in view, jumped past, restored by Back, or swapped in by a
 * language switch is shown complete immediately — it can never sit
 * hidden inside the viewport. No Reveal wrapper may surround it.
 * Trigger engine: IntersectionObserver until the idle-loaded GSAP
 * ScrollTrigger engine takes over still-armed headings
 * (src/lib/gsap.ts); Motion animates the words either way, once.
 */
export function AnimatedHeading({
  text,
  className = "",
  as: Tag = "h2",
  delay = 0,
  id,
}: {
  text: string;
  className?: string;
  as?: "h1" | "h2";
  delay?: number;
  id?: string;
}) {
  const reduced = useReducedMotion();
  const homeSmooth = useHomeSmooth();
  const words = text.split(/\s+/).filter(Boolean);
  const ref = useRef<HTMLElement>(null);
  const [state, setState] = useState<"visible" | "armed" | "shown">("visible");
  useIsoLayoutEffect(() => {
    const el = ref.current;
    if (!el || reduced || homeSmooth || Tag === "h1") {
      setState("shown");
      return;
    }
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.92) {
      setState("shown");
      return;
    }
    setState("armed");
    let done = false;
    const show = () => {
      if (done) return;
      done = true;
      setState("shown");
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
            { threshold: 0.2 },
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
          viewportFactor: MOTION.trigger.headingViewport,
          fraction: MOTION.trigger.headingFraction,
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
  }, [reduced, homeSmooth, Tag, text]);
  if (reduced || homeSmooth)
    return (
      <Tag id={id} className={className}>
        {text}
      </Tag>
    );
  const MotionTag = Tag === "h1" ? motion.h1 : motion.h2;
  return (
    <MotionTag
      key={text}
      id={id}
      ref={ref as never}
      data-tv-motion-category={Tag === "h1" ? "page-intro" : "section-heading"}
      data-tv-motion={state}
      className={className}
      initial={false}
      animate={state === "armed" ? "hidden" : "show"}
      transition={{
        staggerChildren: Math.min(
          MOTION.delay.headingStagger,
          MOTION.delay.headingStaggerCap / Math.max(words.length - 1, 1),
        ),
        delayChildren: state === "shown" ? delay : 0,
      }}
      aria-label={text}
    >
      {words.map((word, i) => (
        <span
          key={`${word}-${i}`}
          aria-hidden
          className="inline-block overflow-hidden pb-[0.14em] -mb-[0.14em] align-bottom"
        >
          <motion.span
            className="inline-block"
            variants={{
              hidden: { y: "110%", opacity: 0 },
              show: {
                y: "0%",
                opacity: 1,
                transition: { duration: MOTION.duration.sectionHeading, ease: EASE },
              },
            }}
          >
            {word}
          </motion.span>
          {i < words.length - 1 ? "\u00A0" : null}
        </span>
      ))}
    </MotionTag>
  );
}
