import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react";
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { MOTION } from "@/lib/motion";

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
  const words = text.split(/\s+/).filter(Boolean);
  const ref = useRef<HTMLElement>(null);
  const [state, setState] = useState<"visible" | "armed" | "shown">("visible");
  useIsoLayoutEffect(() => {
    const el = ref.current;
    if (!el || reduced || Tag === "h1") {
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
    return () => {
      io?.disconnect();
      window.removeEventListener("scroll", onScroll, true);
    };
  }, [reduced, Tag, text]);
  if (reduced)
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
        staggerChildren: MOTION.delay.headingStagger,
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

/**
 * Light 3D tilt for hero/card surfaces: pointer-driven rotateX/rotateY with
 * spring smoothing and a moving orange sheen. Hover-capable pointers only;
 * disabled for reduced motion and touch, so mobile stays at 60fps.
 */
export function Tilt({
  children,
  className = "",
  max = 6,
}: {
  children: ReactNode;
  className?: string;
  max?: number;
}) {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const rotateX = useSpring(useTransform(py, [0, 1], [max, -max]), {
    stiffness: 160,
    damping: 20,
    mass: 0.4,
  });
  const rotateY = useSpring(useTransform(px, [0, 1], [-max, max]), {
    stiffness: 160,
    damping: 20,
    mass: 0.4,
  });
  const sheenX = useTransform(px, [0, 1], ["15%", "85%"]);
  const sheenY = useTransform(py, [0, 1], ["15%", "85%"]);
  const sheen = useTransform(
    [sheenX, sheenY],
    ([x, y]) =>
      `radial-gradient(420px circle at ${x} ${y}, oklch(72.3% 0.181 48.5 / 0.16), transparent 65%)`,
  );
  if (reduced) return <div className={className}>{children}</div>;
  return (
    <div
      ref={ref}
      className={className}
      style={{ perspective: 1100 }}
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse" || !ref.current) return;
        const rect = ref.current.getBoundingClientRect();
        if (!Number.isFinite(e.clientX) || !rect.width) return;
        px.set((e.clientX - rect.left) / rect.width);
        py.set((e.clientY - rect.top) / rect.height);
      }}
      onPointerLeave={() => {
        px.set(0.5);
        py.set(0.5);
      }}
    >
      <motion.div
        className="relative will-change-transform"
        style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
      >
        {children}
        <motion.div
          aria-hidden
          className="pointer-events-none absolute inset-0 rounded-2xl"
          style={{ background: sheen, transform: "translateZ(24px)" }}
        />
      </motion.div>
    </div>
  );
}
