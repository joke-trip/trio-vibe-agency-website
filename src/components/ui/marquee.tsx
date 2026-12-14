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
        className="absolute end-2 top-1/2 grid size-11 -translate-y-1/2 cursor-pointer place-items-center rounded-full border border-primary/45 bg-black/60 text-muted-foreground backdrop-blur-md transition-[transform,box-shadow,border-color,color] duration-300 hover:border-primary hover:text-primary hover:shadow-[0_0_24px_-8px_oklch(72.3%_0.181_48.5/0.8)] focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary active:scale-[0.97] motion-reduce:transition-none motion-reduce:active:scale-100"
      >
        {paused ? <Play aria-hidden className="size-5" /> : <Pause aria-hidden className="size-5" />}
      </button>
    </div>
  );
}
