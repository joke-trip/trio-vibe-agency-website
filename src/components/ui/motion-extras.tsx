import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "motion/react";
import { useEffect, useRef, type ReactNode } from "react";
import { MOTION } from "@/lib/motion";

// Velvet ease, single-sourced from the motion tokens.
export const EASE = MOTION.ease.out;

/**
 * Word-by-word heading reveal. Splits on WORDS only — Arabic letters are
 * never separated, so connected glyphs, hamzas and final punctuation stay
 * intact. Each word rises out of a clipped mask with a soft stagger.
 */
export function AnimatedHeading({
  text,
  className = "",
  as: Tag = "h2",
  delay = 0,
}: {
  text: string;
  className?: string;
  as?: "h1" | "h2";
  delay?: number;
}) {
  const reduced = useReducedMotion();
  const words = text.split(/\s+/).filter(Boolean);
  const MotionTag = Tag === "h1" ? motion.h1 : motion.h2;
  if (reduced) return <Tag className={className}>{text}</Tag>;
  return (
    <MotionTag
      // Keyed by the text itself: a language switch swaps the words in
      // place, and without a remount the new spans inherit the consumed
      // once:true whileInView state and stay hidden forever. Remounting
      // re-arms the reveal, so an in-view heading animates in again and
      // an off-screen one still waits for its first scroll into view.
      key={text}
      className={className}
      // Page titles (h1) are visible from the first paint: SSR used to
      // ship their words at opacity 0.001 / translateY(110%), so a hard
      // load whose hydration or whileInView trigger lagged on iPhone
      // showed an empty title area (Arabic Contact, 2026-12-17).
      // Section headings (h2) keep the scroll reveal.
      initial={Tag === "h1" ? "show" : "hidden"}
      {...(Tag === "h1" ? { animate: "show" } : { whileInView: "show" })}
      viewport={{ once: true, amount: 0.1, margin: "0px 0px 0px 0px" }}
      transition={{ staggerChildren: 0.055, delayChildren: delay }}
      aria-label={text}
    >
      {words.map((word, i) => (
        <span
          key={`${word}-${i}`}
          aria-hidden
          className="inline-block overflow-hidden pb-[0.14em] -mb-[0.14em] align-bottom"
        >
          <motion.span
            className="inline-block will-change-transform"
            variants={{
              hidden: { y: "110%", opacity: 0 },
              show: { y: "0%", opacity: 1, transition: { duration: 0.7, ease: EASE } },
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
  // Touch devices get a gentle autonomous 3D drift (self-running, light):
  // the hero card breathes in 3D without any pointer, 60fps transform only.
  useEffect(() => {
    if (reduced || typeof window === "undefined") return;
    if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const controls = [
      animate(px, [0.5, 0.68, 0.5, 0.32, 0.5], {
        duration: 9,
        repeat: Infinity,
        ease: "easeInOut",
      }),
      animate(py, [0.5, 0.38, 0.55, 0.62, 0.5], {
        duration: 11,
        repeat: Infinity,
        ease: "easeInOut",
      }),
    ];
    let onScreen = true;
    const sync = () =>
      controls.forEach((c) => (document.hidden || !onScreen ? c.pause() : c.play()));
    const io =
      typeof IntersectionObserver !== "undefined" && ref.current
        ? new IntersectionObserver(
            ([entry]) => {
              onScreen = entry?.isIntersecting ?? true;
              sync();
            },
            { threshold: 0.05 },
          )
        : null;
    if (io && ref.current) io.observe(ref.current);
    document.addEventListener("visibilitychange", sync);
    return () => {
      io?.disconnect();
      document.removeEventListener("visibilitychange", sync);
      controls.forEach((c) => c.stop());
    };
  }, [reduced, px, py]);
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
