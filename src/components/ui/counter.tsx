import { animate, useInView, useReducedMotion } from "motion/react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";

// Layout effect on the client (pre-paint), plain effect during SSR so
// React does not warn about useLayoutEffect on the server.
const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

// Brand stat counter: counts up every time it scrolls into view (and resets
// out of view so the motion replays), gradient orange numerals with a glow
// pulse on landing, and a progress bar under the number tracking the count.
// The numeric token itself is always an isolated LTR unit (+04, +121,
// +$120K) so symbols keep their conventional order inside Arabic RTL text;
// the surrounding label and progress bar still follow the page direction.
export function Counter({
  value,
  prefix = "",
  suffix = "",
  lang = "en",
  minIntegerDigits = 1,
  delay = 0,
}: {
  value: number;
  prefix?: string;
  suffix?: string;
  lang?: string;
  minIntegerDigits?: number;
  delay?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { amount: 0.6, once: true });
  const reduced = useReducedMotion();
  // SSR/no-JS render the final value. On the client, zero the display
  // before first paint (layout effect) so the count-up never visibly
  // jumps final -> 0 when the counter scrolls into view; reduced-motion
  // visitors keep the final value throughout.
  const [display, setDisplay] = useState(value);
  const [landed, setLanded] = useState(false);
  useIsoLayoutEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // Jumped past / restored below: final value, never a stuck zero.
    const rect = ref.current?.getBoundingClientRect();
    if (rect && rect.bottom < 0) {
      setDisplay(value);
      setLanded(true);
      return;
    }
    setDisplay(0);
  }, [value]);

  useEffect(() => {
    if (reduced) {
      setDisplay(value);
      setLanded(true);
      return;
    }
    if (!inView) {
      const rect = ref.current?.getBoundingClientRect();
      if (rect && rect.bottom < 0) {
        setDisplay(value);
        setLanded(true);
      }
      return;
    }
    const controls = animate(0, value, {
      duration: 0.8,
      delay,
      ease: [0.16, 1, 0.3, 1],
      // Integer counters only re-render when the shown digit changes.
      onUpdate: (latest) =>
        setDisplay((prev) => {
          const next = Number.isInteger(value) ? Math.round(latest) : latest;
          return prev === next ? prev : next;
        }),
      onComplete: () => {
        setDisplay(value);
        setLanded(true);
      },
    });
    return () => controls.stop();
  }, [delay, inView, reduced, value]);

  const fmtNum = (n: number) =>
    Number.isInteger(value)
      ? Math.round(n).toLocaleString("en-US", { minimumIntegerDigits: minIntegerDigits })
      : n.toFixed(1);
  const formatted = fmtNum(display);
  const progress = value === 0 ? 1 : Math.min(1, display / value);
  const ar = lang === "ar";
  let tail = suffix.trim();
  if (ar) {
    tail = tail.replace(/\bSAR\b/i, "ر.س");
  }
  const head = prefix.trim();
  const reserve = `${head}${fmtNum(value)}${tail ? (tail === "K" ? tail : ` ${tail}`) : ""}`;

  return (
    <span
      ref={ref}
      className={`stat-counter${landed ? " is-landed" : ""}`}
      dir={ar ? "rtl" : "ltr"}
    >
      <span className="sr-only">{reserve}</span>
      <span aria-hidden className="stat-reserve" dir="ltr">
        {reserve}
      </span>
      <span aria-hidden className="stat-live" dir="ltr">
        {head ? <span className="stat-sym">{head}</span> : null}
        <span dir="ltr" className="bidi-num stat-num">
          {formatted}
        </span>
        {tail ? (
          <span className="stat-tail" dir={ar && /[\u0600-\u06FF]/.test(tail) ? "rtl" : "ltr"}>
            {tail}
          </span>
        ) : null}
      </span>
      <span aria-hidden className="stat-bar">
        <i style={{ transform: `scaleX(${progress})` }} />
      </span>
    </span>
  );
}
