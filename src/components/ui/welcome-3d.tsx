import {
  animate,
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import { Pause, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { Lang } from "@/lib/content.types";
import { LOGO_DATA_URI } from "@/lib/logo-data";

/**
 * Animated 3D welcome scene replacing the static hero image: layered glass
 * card with the real TRIOVIBE logo, orbiting orange rings, floating service
 * chips and a rising growth chart. Pointer (mouse + touch drag) tilts the
 * scene, page scroll adds rotation/parallax, and it floats on its own so
 * mobile feels alive without input. Transform/opacity only; fully static
 * for reduced motion.
 */
export function Welcome3D({
  lang,
  stage = 0,
  paused: pausedProp,
  onPausedChange,
}: {
  lang: Lang;
  stage?: number;
  paused?: boolean;
  onPausedChange?: (paused: boolean) => void;
}) {
  const ar = lang === "ar";
  const reduced = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.15 });
  // Visible pause control for the whole scene; the first touch also stops
  // the autonomous drift for good, so the scene never fights the finger.
  const [internalPaused, setInternalPaused] = useState(false);
  const userPaused = pausedProp ?? internalPaused;
  const setUserPaused = (next: boolean) => {
    setInternalPaused(next);
    onPausedChange?.(next);
  };
  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const rotateY = useSpring(useTransform(px, [0, 1], [-5, 5]), {
    stiffness: 120,
    damping: 16,
    mass: 0.5,
  });
  const rotateX = useSpring(useTransform(py, [0, 1], [4.5, -4.5]), {
    stiffness: 120,
    damping: 16,
    mass: 0.5,
  });
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const scrollRotate = useTransform(
    scrollYProgress,
    [0, 1],
    [reduced || userPaused ? 0 : -2, reduced || userPaused ? 0 : 2],
  );
  const layerY = useTransform(
    scrollYProgress,
    [0, 1],
    [reduced || userPaused ? 0 : 6, reduced || userPaused ? 0 : -6],
  );
  const chips = ar ? ["الهوية", "المحتوى", "النمو"] : ["Identity", "Content", "Growth"];
  const [touched, setTouched] = useState(false);
  const paused = userPaused || !inView;
  // Touch devices: gentle autonomous 3D drift so the scene moves on its
  // own; a finger drag overrides it via onPointer below.
  useEffect(() => {
    if (reduced || paused || touched || typeof window === "undefined") return;
    if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const controls = [
      animate(px, [0.5, 0.62, 0.5, 0.38, 0.5], {
        duration: 10,
        repeat: Infinity,
        ease: "easeInOut",
      }),
      animate(py, [0.5, 0.4, 0.54, 0.6, 0.5], {
        duration: 12,
        repeat: Infinity,
        ease: "easeInOut",
      }),
    ];
    return () => controls.forEach((c) => c.stop());
  }, [reduced, paused, touched, px, py]);
  const onPointer = (e: React.PointerEvent) => {
    if (e.pointerType === "touch") setTouched(true);
    if (reduced || userPaused || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    if (!Number.isFinite(e.clientX) || !rect.width) return;
    px.set(Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width)));
    py.set(Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height)));
  };
  return (
    <div
      ref={ref}
      data-stage={stage}
      className={`welcome3d${paused ? " welcome3d-paused" : ""}`}
      onPointerMove={onPointer}
      onPointerDown={onPointer}
      onPointerLeave={(e) => {
        if (e.pointerType === "mouse") {
          px.set(0.5);
          py.set(0.5);
        }
      }}
    >
      <motion.div
        className="welcome3d-scene"
        style={reduced || userPaused ? {} : { rotateX, rotateY, transformStyle: "preserve-3d" }}
      >
        <motion.div
          className="welcome3d-scroll"
          style={
            reduced || userPaused
              ? {}
              : { rotateZ: scrollRotate, y: layerY, transformStyle: "preserve-3d" }
          }
        >
          <span aria-hidden className="welcome3d-floor" />
          <span aria-hidden className="welcome3d-ring welcome3d-ring-a" />
          <span aria-hidden className="welcome3d-ring welcome3d-ring-b" />
          <span aria-hidden className="welcome3d-orbit">
            <i />
          </span>
          <div
            className="welcome3d-card"
            dir="ltr"
          >
            <p
              className={`welcome3d-kicker${ar ? " welcome3d-kicker-ar" : ""}`}
              dir={ar ? "rtl" : "ltr"}
            >
              {ar ? "أهلًا بيك في" : "WELCOME TO"}
            </p>
            <img
              src={LOGO_DATA_URI}
              alt="Trio Vibe"
              width="480"
              height="142"
              fetchPriority="high"
              decoding="sync"
              className="welcome3d-logo"
            />
            <p className="welcome3d-tag">
              {ar
                ? "هوية · محتوى · نمو يقاس بالأرقام"
                : "Identity · Content · Growth you can measure"}
            </p>
            <span aria-hidden className="welcome3d-chart">
              <i />
              <i />
              <i />
              <i />
              <i />
            </span>
            <span aria-hidden className="welcome3d-sheen" />
          </div>
          {chips.map((chip, i) => (
            <span
              key={chip}
              aria-hidden
              className={`welcome3d-chip welcome3d-chip-${i}${i === stage ? " is-active" : ""}`}
            >
              {chip}
            </span>
          ))}
          <span aria-hidden className="welcome3d-dot welcome3d-dot-a" />
          <span aria-hidden className="welcome3d-dot welcome3d-dot-b" />
          <span aria-hidden className="welcome3d-dot welcome3d-dot-c" />
        </motion.div>
      </motion.div>
      <button
        type="button"
        aria-pressed={userPaused}
        aria-label={
          userPaused
            ? ar
              ? "تشغيل حركة الترحيب"
              : "Play welcome animation"
            : ar
              ? "إيقاف حركة الترحيب"
              : "Pause welcome animation"
        }
        onPointerDown={(e) => e.stopPropagation()}
        onClick={() => {
          setUserPaused(!userPaused);
          px.set(0.5);
          py.set(0.5);
        }}
        className="absolute bottom-3 start-3 z-20 grid size-11 cursor-pointer place-items-center rounded-full border border-primary/45 bg-black/60 text-primary backdrop-blur-md transition-[transform,box-shadow,border-color,color] duration-300 hover:border-primary hover:text-foreground hover:shadow-[0_0_24px_-8px_oklch(72.3%_0.181_48.5/0.8)] focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary active:scale-[0.97] motion-reduce:transition-none motion-reduce:active:scale-100"
      >
        {userPaused ? (
          <Play aria-hidden className="size-5" />
        ) : (
          <Pause aria-hidden className="size-5" />
        )}
      </button>
    </div>
  );
}
