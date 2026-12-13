import { motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from "motion/react";
import { useEffect } from "react";

/**
 * Animated brand lights behind the whole page instead of flat black:
 * a warm orange light follows the mouse on PC and the finger on mobile
 * (pointermove covers both), two breathing glows drift with scroll, and
 * three small lights orbit on CSS paths. Transform/opacity only, radial
 * gradients instead of blur filters, fully static for reduced motion.
 */
export function BackgroundGlow() {
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const y = useTransform(scrollYProgress, [0, 1], ["-6%", reduced ? "-6%" : "34%"]);
  const glowOpacity = useTransform(scrollYProgress, [0, 0.08, 0.2, 1], [1, 0.72, 0.42, 0.34]);
  const x = useTransform(scrollYProgress, [0, 0.5, 1], ["0%", reduced ? "0%" : "6%", "0%"]);
  const px = useMotionValue(-400);
  const py = useMotionValue(-400);
  const lightX = useSpring(px, { stiffness: 55, damping: 18, mass: 0.6 });
  const lightY = useSpring(py, { stiffness: 55, damping: 18, mass: 0.6 });
  useEffect(() => {
    if (reduced) return;
    px.set(window.innerWidth * 0.72);
    py.set(window.innerHeight * 0.28);
    const onPointer = (e: PointerEvent) => { if (!Number.isFinite(e.clientX) || !Number.isFinite(e.clientY)) return; px.set(e.clientX); py.set(e.clientY); };
    window.addEventListener("pointermove", onPointer, { passive: true });
    window.addEventListener("pointerdown", onPointer, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("pointerdown", onPointer);
    };
  }, [reduced, px, py]);
  return (
    <motion.div aria-hidden className="tv-bg" style={{ opacity: reduced ? 0.55 : glowOpacity }}>
      <motion.div className="tv-bg-glow" style={{ y, x, willChange: "transform, opacity" }}
        animate={reduced ? false : { scale: [1, 1.14, 1], opacity: [0.75, 1, 0.75] }}
        transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }} />
      <motion.div className="tv-bg-glow tv-bg-glow-b" style={{ y, willChange: "transform, opacity" }}
        animate={reduced ? false : { scale: [1.1, 0.95, 1.1], opacity: [0.55, 0.85, 0.55] }}
        transition={{ duration: 9, repeat: Infinity, ease: "easeInOut", delay: -3 }} />
      <span className="tv-light tv-light-a" />
      <span className="tv-light tv-light-b" />
      <span className="tv-light tv-light-c" />
      <span className="tv-beam" />
      {!reduced ? (
        <motion.div className="tv-pointer-light" style={{ x: lightX, y: lightY }} />
      ) : null}
    </motion.div>
  );
}
