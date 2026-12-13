import { animate, useInView, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";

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
  const inView = useInView(ref, { amount: 0.6 });
  const reduced = useReducedMotion();
  const [display, setDisplay] = useState(reduced ? value : 0);
  const [landed, setLanded] = useState(false);

  useEffect(() => {
    if (reduced) {
      setDisplay(value);
      setLanded(true);
      return;
    }
    if (!inView) {
      setDisplay(0);
      setLanded(false);
      return;
    }
    const controls = animate(0, value, {
      duration: 1.7,
      delay,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: setDisplay,
      onComplete: () => setLanded(true),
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
    <span ref={ref} className={`stat-counter${landed ? " is-landed" : ""}`} dir={ar ? "rtl" : "ltr"}>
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
