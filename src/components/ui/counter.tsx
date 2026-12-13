import { animate, useInView, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";

// Velvet-style stat counter: heavy sans numerals, one line, localized
// suffixes in Arabic, symbols placed for correct visual reading, and no
// recount after a language switch within the same session.
export function Counter({ value, prefix = "", suffix = "", lang = "en" }: { value: number; prefix?: string; suffix?: string; lang?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const reduced = useReducedMotion();
  const seenKey = `tv-counter-${value}-${suffix}`;
  const [display, setDisplay] = useState(() => {
    if (reduced) return value;
    try { return sessionStorage.getItem(seenKey) ? value : 0; } catch { return 0; }
  });
  useEffect(() => {
    if (!inView) return;
    if (reduced || display === value) { setDisplay(value); return; }
    const controls = animate(0, value, {
      duration: 1.4, ease: [0.16, 1, 0.3, 1], onUpdate: setDisplay,
      onComplete: () => { try { sessionStorage.setItem(seenKey, "1"); } catch { /* private mode */ } },
    });
    return () => controls.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView, reduced, value]);
  const formatted = Number.isInteger(value) ? Math.round(display).toString() : display.toFixed(1);
  const ar = lang === "ar";
  let tail = suffix.trim();
  if (ar) tail = tail.replace(/K\+?\s*SAR/i, "ألف+ ر.س").replace(/\bSAR\b/i, "ر.س").replace(/K\+/i, "ألف+").replace(/K\b/i, "ألف");
  const head = prefix.trim();
  const reserve = `${head}${Number.isInteger(value) ? value : value.toFixed(1)}${tail ? ` ${tail}` : ""}`;
  return (
    <span ref={ref} className="stat-counter" dir={ar ? "rtl" : "ltr"}>
      <span aria-hidden className="stat-reserve">{reserve}</span>
      <span className="stat-live" dir={ar ? "rtl" : "ltr"}>
        {head ? <span className="stat-sym">{head}</span> : null}
        <span dir="ltr" className="bidi-num">{formatted}</span>
        {tail ? <span className="stat-tail" dir={ar && /[\u0600-\u06FF]/.test(tail) ? "rtl" : "ltr"}>{tail}</span> : null}
      </span>
    </span>
  );
}
