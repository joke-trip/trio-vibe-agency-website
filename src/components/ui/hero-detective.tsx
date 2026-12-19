import { motion, useReducedMotion, useSpring, useTransform, type MotionValue } from "motion/react";
import { useEffect, useRef, useState } from "react";
import type { Lang } from "@/lib/content.types";
import { heroTrio480, heroTrio720 } from "./hero-trio-image";

/**
 * Hero gang scene (owner, 2026-12-19): the flying detective with the gun
 * is replaced by his trio mafia artwork — three men in black suits and
 * fedoras holding cigars — standing in the same reserved strip below the
 * Welcome card, centred so it reads as one group on phone and desktop.
 * Same motion family as the detective: gentle float + scroll parallax,
 * transform/opacity only. Animated cigar smoke rises from each cigar tip
 * (percentage-positioned emitters inside the artwork box, so alignment
 * holds at every size, RTL and LTR — the artwork is not mirrored).
 * Tap/click/Enter (or mouse hover, throttled) stokes the embers and
 * puffs the smoke. Fully static for reduced motion; smoke pauses
 * offscreen and while the tab is hidden (CSS).
 */

// Cigar-tip positions inside the trimmed artwork (1231x817), measured on
// the cut-out: left man, centre man (cigar at his mouth), right man.
const CIGARS = [
  { left: "18.5%", top: "61.8%", delay: "0s" },
  { left: "49.6%", top: "44.7%", delay: "1.4s" },
  { left: "83.5%", top: "61.4%", delay: "2.7s" },
] as const;

export function HeroDetective({
  lang,
  progress,
  paused = false,
}: {
  lang: Lang;
  progress: MotionValue<number>;
  paused?: boolean;
}) {
  const ar = lang === "ar";
  const reduced = useReducedMotion();
  const still = reduced || paused;
  const [burst, setBurst] = useState(0);
  const [inView, setInView] = useState(true);
  const rootRef = useRef<HTMLButtonElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastPuff = useRef(0);

  // Gentle parallax as the hero scrolls away, same as the detective had.
  const y = useSpring(useTransform(progress, [0, 1], still ? [0, 0] : [0, -14]), {
    stiffness: 90,
    damping: 20,
  });

  // Smoke only animates while the scene is on screen.
  useEffect(() => {
    const el = rootRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([entry]) => setInView(entry?.isIntersecting ?? true), {
      rootMargin: "80px",
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const puff = () => {
    if (still) return;
    const now = performance.now();
    if (now - lastPuff.current < 1200) return;
    lastPuff.current = now;
    setBurst((n) => n + 1);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setBurst(0), 1600);
  };
  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  const smokePaused = still || !inView;

  return (
    <motion.button
      ref={rootRef}
      type="button"
      onClick={puff}
      onPointerEnter={(e) => {
        if (e.pointerType === "mouse") puff();
      }}
      aria-label={
        ar
          ? "ملف العصابة: نموّك — اضغط ليتوهج السيجار ويتصاعد الدخان"
          : "The gang file: your growth — press to stoke the cigars and raise the smoke"
      }
      style={{ y }}
      className={`hero-detective hero-trio group absolute z-10 min-h-11 min-w-11 cursor-pointer select-none rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary${smokePaused ? " hero-detective-paused" : ""}${burst > 0 ? " hero-trio-burst" : ""}`}
    >
      <span className="hero-detective-enter block">
        <span className="hero-trio-scene relative block">
          <img
            src={heroTrio720}
            srcSet={`${heroTrio480} 480w, ${heroTrio720} 720w`}
            sizes="(max-width: 640px) 300px, (max-width: 1023px) 360px, 460px"
            alt=""
            aria-hidden
            width={1231}
            height={817}
            draggable={false}
            loading="eager"
            fetchPriority="low"
            decoding="async"
            className="hero-trio-figure pointer-events-none h-auto w-full"
          />
          {CIGARS.map((cigar, ci) => (
            <span
              key={cigar.left}
              aria-hidden
              className="hero-trio-smoke pointer-events-none absolute"
              style={{ left: cigar.left, top: cigar.top }}
            >
              {/* Realistic wisps: tapered S-curve strokes, wave-warped and
                  blurred (the After Effects stroke+wave+blur recipe in SVG),
                  drawn/dissipated by dash offset — not oval blobs. */}
              <svg viewBox="0 0 60 150" className="hero-trio-wisps" focusable="false">
                <defs>
                  <linearGradient id={`tv-smoke-${ci}`} x1="0" y1="1" x2="0" y2="0">
                    <stop offset="0%" stopColor="rgb(240 234 226)" stopOpacity="0.85" />
                    <stop offset="45%" stopColor="rgb(226 218 208)" stopOpacity="0.45" />
                    <stop offset="100%" stopColor="rgb(214 206 196)" stopOpacity="0" />
                  </linearGradient>
                  <filter id={`tv-smoke-blur-${ci}`} x="-60%" y="-20%" width="220%" height="140%">
                    <feGaussianBlur stdDeviation="2.6" />
                  </filter>
                </defs>
                <g
                  fill="none"
                  stroke={`url(#tv-smoke-${ci})`}
                  strokeLinecap="round"
                  filter={`url(#tv-smoke-blur-${ci})`}
                >
                  <path
                    className="hero-trio-wisp"
                    style={{ animationDelay: cigar.delay }}
                    strokeWidth="5.5"
                    d="M30 148 C 26 128, 36 116, 30 96 C 24 76, 38 64, 31 42 C 26 26, 34 14, 30 2"
                  />
                  <path
                    className="hero-trio-wisp hero-trio-wisp-b"
                    style={{ animationDelay: `calc(${cigar.delay} + 2.1s)` }}
                    strokeWidth="3.8"
                    d="M30 148 C 34 130, 24 118, 31 98 C 37 80, 25 66, 32 46 C 36 32, 28 18, 33 4"
                  />
                  <path
                    className="hero-trio-wisp hero-trio-wisp-c"
                    style={{ animationDelay: `calc(${cigar.delay} + 4.2s)` }}
                    strokeWidth="2.6"
                    d="M30 148 C 28 134, 33 122, 29 104 C 25 86, 35 72, 30 52 C 27 38, 32 24, 29 8"
                  />
                </g>
              </svg>
              <b className="hero-trio-ember" style={{ animationDelay: cigar.delay }} />
            </span>
          ))}
        </span>
      </span>
      <span
        aria-hidden
        className="hero-detective-label hero-trio-label absolute block whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-bold text-primary"
      >
        {ar ? "ملف العصابة: نموّك" : "The gang file: your growth"}
      </span>
    </motion.button>
  );
}
