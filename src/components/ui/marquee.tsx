import { Pause, Play } from "lucide-react";
import { useState } from "react";

// Scrolling strip with a visible pause control; touching the strip also
// pauses it, and the button resumes. Language for the label is read from
// the items themselves so existing callers need no new prop.
export function Marquee({ items }: { items: string[] }) {
  const [paused, setPaused] = useState(false);
  const ar = /[\u0600-\u06FF]/.test(items.join(" "));
  const doubled = [...items, ...items];
  return (
    <div
      className="marquee-viewport relative overflow-hidden border-y border-border py-4 pe-14"
      aria-label={items.join(", ")}
      onTouchStart={() => setPaused(true)}
    >
      <div className={`marquee-track flex gap-6 sm:gap-10 ${paused ? "is-paused" : ""}`}>
        {doubled.map((item, index) => (
          <span key={`${item}-${index}`} className="flex shrink-0 items-center gap-6 text-xs uppercase ltr:tracking-[0.15em] sm:gap-10 text-muted-foreground" aria-hidden={index >= items.length}>
            {item}<span className="size-1 rounded-full bg-primary" />
          </span>
        ))}
      </div>
      <button
        type="button"
        aria-pressed={paused}
        aria-label={
          paused
            ? ar
              ? "تشغيل الشريط المتحرك"
              : "Play scrolling strip"
            : ar
              ? "إيقاف الشريط المتحرك"
              : "Pause scrolling strip"
        }
        onClick={() => setPaused((v) => !v)}
        className="absolute end-2 top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-full border border-border bg-background/80 text-muted-foreground backdrop-blur-sm transition-colors hover:border-primary hover:text-primary"
      >
        {paused ? <Play aria-hidden className="size-5" /> : <Pause aria-hidden className="size-5" />}
      </button>
    </div>
  );
}
