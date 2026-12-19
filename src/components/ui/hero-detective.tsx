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
 * Tap/click/Enter (or mouse hover, throttled) puffs the smoke.
 * No added ember dot — the artwork cigars already carry their ember
 * (owner 2026-12-19: the overlay read as an unprofessional dot).
 * Wisps rise past the trio and over the Welcome card edge, dissipating
 * before they can veil the logo. Fully static for reduced motion; smoke pauses
 * offscreen and while the tab is hidden (CSS).
 */

// Cigar-tip positions inside the trimmed artwork (1231x817), re-measured
// on the current cut-out 2026-12-19: left man, centre man (cigar at his
// mouth), right man. Percentages of the scene box, which is also the
// photo box inside the newspaper card, so the emitters ride the photo
// at every size instead of staying at the old below-card coordinates.
const CIGARS = [
  { left: "17.8%", top: "61.8%", delay: "0s" },
  { left: "49.8%", top: "43.6%", delay: "1.4s" },
  { left: "83.2%", top: "61.4%", delay: "2.7s" },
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
          ? "ملف العصابة: نموّك — اضغط ليتصاعد دخان السيجار"
          : "The gang file: your growth — press to raise the cigar smoke"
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
              className="hero-trio-smoke pointer-events-none absolute inset-0"
            >
              {/* Realistic wisps: tapered S-curve strokes, wave-warped and
                  blurred (the After Effects stroke+wave+blur recipe in SVG),
                  drawn/dissipated by dash offset — not oval blobs. */}
              <svg
                viewBox="0 0 60 340"
                className="hero-trio-wisps"
                style={{ left: cigar.left, top: cigar.top }}
                focusable="false"
              >
                <defs>
                  <linearGradient id={`tv-smoke-${ci}`} x1="0" y1="1" x2="0" y2="0">
                    <stop offset="0%" stopColor="rgb(240 234 226)" stopOpacity="0.95" />
                    <stop offset="35%" stopColor="rgb(228 220 210)" stopOpacity="0.58" />
                    <stop offset="70%" stopColor="rgb(218 210 200)" stopOpacity="0.24" />
                    <stop offset="100%" stopColor="rgb(214 206 196)" stopOpacity="0" />
                  </linearGradient>
                  <filter id={`tv-smoke-blur-${ci}`} x="-60%" y="-20%" width="220%" height="140%">
                    <feGaussianBlur stdDeviation="3.4" />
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
                    strokeWidth="5.4"
                    d="M30 338 C 25 312, 37 296, 30 268 C 23 240, 39 224, 31 194 C 24 166, 38 148, 30 118 C 23 90, 37 72, 31 44 C 27 26, 34 12, 30 2"
                  />
                  <path
                    className="hero-trio-wisp hero-trio-wisp-b"
                    style={{ animationDelay: `calc(${cigar.delay} + 2.1s)` }}
                    strokeWidth="3.9"
                    d="M30 338 C 35 314, 23 298, 31 270 C 38 244, 24 226, 32 196 C 39 168, 25 150, 32 120 C 38 94, 26 74, 33 46 C 36 30, 28 14, 33 4"
                  />
                  <path
                    className="hero-trio-wisp hero-trio-wisp-c"
                    style={{ animationDelay: `calc(${cigar.delay} + 4.2s)` }}
                    strokeWidth="2.7"
                    d="M30 338 C 27 318, 34 302, 29 276 C 24 250, 36 232, 30 204 C 25 176, 35 156, 29 126 C 24 98, 34 78, 30 50 C 27 32, 32 16, 29 6"
                  />
                </g>
              </svg>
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
