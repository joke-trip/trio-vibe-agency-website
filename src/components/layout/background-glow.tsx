import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";

// Living orange background behind the whole page: breathing glow that
// drifts with scroll (transform/opacity only, Velvet-style halo).
export function BackgroundGlow() {
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const y = useTransform(scrollYProgress, [0, 1], ["-6%", reduced ? "-6%" : "34%"]);
  const x = useTransform(scrollYProgress, [0, 0.5, 1], ["0%", reduced ? "0%" : "6%", "0%"]);
  return (
    <div aria-hidden className="tv-bg" >
      <motion.div className="tv-bg-glow" style={{ y, x, willChange: "transform, opacity" }}
        animate={reduced ? false : { scale: [1, 1.14, 1], opacity: [0.75, 1, 0.75] }}
        transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }} />
      <motion.div className="tv-bg-glow tv-bg-glow-b" style={{ y, willChange: "transform, opacity" }}
        animate={reduced ? false : { scale: [1.1, 0.95, 1.1], opacity: [0.55, 0.85, 0.55] }}
        transition={{ duration: 9, repeat: Infinity, ease: "easeInOut", delay: -3 }} />
    </div>
  );
}
