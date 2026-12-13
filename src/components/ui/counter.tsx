import { animate, useInView, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";

// Brand stat counter: counts up every time it scrolls into view (and resets
// out of view so the motion replays), gradient orange numerals with a glow
// pulse on landing, and a progress bar under the number tracking the count.
// Localized suffixes in Arabic; symbols placed for correct visual reading.
export function Counter({ value, prefix = "", suffix = "", lang = "en" }: { value: number; prefix?: string; suffix?: string; lang?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { amount: 0.6 });
  const reduced = useReducedMotion();
  const [display, setDisplay] = useState(reduced ? value : 0);
  const [landed, setLanded] = useState(false);
  useEffect(() => {
    if (reduced) { setDisplay(value); setLanded(true); return; }
    if (!inView) { setDisplay(0); setLanded(false); return; }
    const controls = animate(0, value, {
      duration: 1.8, ease: [0.16, 1, 0.3, 1],
      onUpdate: setDisplay,
      onComplete: () => setLanded(true),
    });
    return () => controls.stop();
  }, [inView, reduced, value]);
  const formatted = Number.isInteger(value) ? Math.round(display).toString() : display.toFixed(1);
  const progress = value === 0 ? 1 : Math.min(1, display / value);
  const ar = lang === "ar";
  let tail = suffix.trim();
  if (ar) tail = tail.replace(/K\+?\s*SAR/i, "ألف+ ر.س").replace(/\bSAR\b/i, "ر.س").replace(/K\+/i, "ألف+").replace(/K\b/i, "ألف");
  const head = prefix.trim();
  const reserve = `${head}${Number.isInteger(value) ? value : value.toFixed(1)}${tail ? ` ${tail}` : ""}`;
  return (
    <span ref={ref} className={`stat-counter${landed ? " is-landed" : ""}`} dir={ar ? "rtl" : "ltr"}>
      <span aria-hidden className="stat-reserve">{reserve}</span>
      <span className="stat-live" dir={ar ? "rtl" : "ltr"}>
        {head ? <span className="stat-sym">{head}</span> : null}
        <span dir="ltr" className="bidi-num stat-num">{formatted}</span>
        {tail ? <span className="stat-tail" dir={ar && /[\u0600-\u06FF]/.test(tail) ? "rtl" : "ltr"}>{tail}</span> : null}
      </span>
      <span aria-hidden className="stat-bar"><i style={{ transform: `scaleX(${progress})` }} /></span>
    </span>
  );
}
