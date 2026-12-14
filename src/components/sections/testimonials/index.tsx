import { ArrowLeft, ArrowRight, Pause, Play, Quote } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Lang } from "@/lib/content.types";
import { Reveal } from "@/components/ui/reveal";
import { BrandCharacter } from "@/components/ui/brand-character";
import { TESTIMONIALS, type Testimonial } from "@/lib/testimonials";

// Twelve client testimonials transferred from the owner's previous agency
// site (ogagencye.com) with permission, Arabic and English as published
// there; the only adaptation is the agency name OG -> Trio Vibe.
export { TESTIMONIALS };

export function Testimonials({ lang, items }: { lang: Lang; items?: Testimonial[] | undefined }) {
  const list = items && items.length ? items : TESTIMONIALS;
  const ar = lang === "ar";
  const [index, setIndex] = useState(0);
  const [userPaused, setUserPaused] = useState(false);
  const [interactionPaused, setInteractionPaused] = useState(false);
  const paused = userPaused || interactionPaused;
  const [dragX, setDragX] = useState(0);
  const [dragging, setDragging] = useState(false);
  const startX = useRef(0);
  const moved = useRef(false);
  const rootRef = useRef<HTMLElement>(null);
  const [onScreen, setOnScreen] = useState(true);

  const go = useCallback((next: number) => {
    setIndex(((next % list.length) + list.length) % list.length);
  }, []);

  useEffect(() => {
    const el = rootRef.current;
    if (!el || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(
      ([entry]) => setOnScreen(Boolean(entry?.isIntersecting)),
      { rootMargin: "80px 0px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (paused || dragging || !onScreen) return;
    const timer = window.setInterval(() => {
      if (!document.hidden) go(index + 1);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [dragging, go, index, onScreen, paused]);

  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    startX.current = event.clientX;
    moved.current = false;
    setDragging(true);
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    const dx = event.clientX - startX.current;
    if (Math.abs(dx) > 6) moved.current = true;
    setDragX(dx);
  };
  const endDrag = () => {
    if (!dragging) return;
    // In RTL the next testimony sits to the left, so a rightward drag advances.
    const advance = ar ? dragX > 48 : dragX < -48;
    const back = ar ? dragX < -48 : dragX > 48;
    if (advance) go(index + 1);
    else if (back) go(index - 1);
    setDragX(0);
    setDragging(false);
  };

  const controlClass =
    "grid size-11 place-items-center rounded-full border border-border text-muted-foreground transition-colors hover:border-primary hover:text-primary";

  return (
    <section
      ref={rootRef}
      id="testimonials"
      aria-roledescription="carousel"
      aria-label={ar ? "شهادات العملاء" : "Client testimonials"}
      className="container-site py-3 sm:py-8 lg:py-10"
      onMouseEnter={() => setInteractionPaused(true)}
      onMouseLeave={() => setInteractionPaused(false)}
      onFocus={() => setInteractionPaused(true)}
      onBlur={() => setInteractionPaused(false)}
      onKeyDown={(event) => {
        if (event.key === "ArrowRight") go(ar ? index - 1 : index + 1);
        if (event.key === "ArrowLeft") go(ar ? index + 1 : index - 1);
      }}
    >
      <Reveal className="relative overflow-hidden rounded-3xl border border-primary/30 bg-card px-6 py-8 sm:px-10 sm:py-12">
        <div aria-hidden className="hero-glow" />
        {/* Evidence-board dressing: red pin + string across the file card */}
        <span aria-hidden className="absolute start-8 top-6 size-3 rounded-full bg-red-600 shadow-[0_0_0_4px_rgba(220,38,38,0.18)]" />
        <span aria-hidden className="absolute start-9 top-8 h-px w-40 -rotate-6 bg-red-600/60 sm:w-64" />
        <BrandCharacter
          src="/brand/fingerprint-evidence.svg"
          className="absolute -bottom-4 end-2 w-28 opacity-80 sm:end-8 sm:w-40"
        />
        <div className="relative flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow">{ar ? "شهادات من ملف القضية" : "Testimonies from the case file"}</p>
            <h2 className="mt-4 font-display text-[clamp(1.7rem,4.5vw,2.6rem)] font-bold leading-[1.3] rtl:leading-[1.5]">
              {ar ? "بكلمات عملائنا" : "In our clients’ words"}
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <span aria-hidden dir="ltr" className="me-1 text-sm font-bold tabular-nums text-muted-foreground">
              {String(index + 1).padStart(2, "0")} / {list.length}
            </span>
            <button
              type="button"
              onClick={() => setUserPaused((value) => !value)}
              aria-label={
                userPaused
                  ? ar
                    ? "تشغيل شهادات العملاء"
                    : "Play testimonials"
                  : ar
                    ? "إيقاف شهادات العملاء"
                    : "Pause testimonials"
              }
              className={controlClass}
            >
              {userPaused ? <Play className="size-5" /> : <Pause className="size-5" />}
            </button>
            <button
              type="button"
              onClick={() => go(index - 1)}
              aria-label={ar ? "الشهادة السابقة" : "Previous testimonial"}
              className={controlClass}
            >
              <ArrowLeft className="size-5 rtl:-scale-x-100" />
            </button>
            <button
              type="button"
              onClick={() => go(index + 1)}
              aria-label={ar ? "الشهادة التالية" : "Next testimonial"}
              className={controlClass}
            >
              <ArrowRight className="size-5 rtl:-scale-x-100" />
            </button>
          </div>
        </div>

        <div
          className="relative overflow-hidden"
          style={{ touchAction: "pan-y", cursor: dragging ? "grabbing" : "grab" }}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
        >
          <div
            data-testid="testimonials-track"
            className={`flex w-full ${dragging ? "" : "transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"} motion-reduce:transition-none`}
            dir="ltr"
            style={{ transform: `translateX(calc(${-index * 100}% + ${dragX}px))` }}
          >
            {list.map((item, i) => (
              <figure
                key={item.name_en}
                role="group"
                dir={ar ? "rtl" : "ltr"}
                aria-roledescription="slide"
                aria-label={
                  ar
                    ? `${i + 1} من ${list.length}: ${item.name_ar}`
                    : `${i + 1} of ${list.length}: ${item.name_en}`
                }
                aria-hidden={i !== index}
                className="flex min-h-[27rem] w-full shrink-0 flex-col justify-center pe-2 sm:min-h-[21rem] lg:min-h-[19rem]"
              >
                <Quote aria-hidden className="size-8 shrink-0 text-primary rtl:-scale-x-100" />
                <blockquote className="mt-4 max-w-3xl text-lg leading-9 text-foreground sm:text-xl sm:leading-10">
                  {ar ? item.quote_ar : item.quote_en}
                </blockquote>
                <figcaption className="mt-6 max-w-3xl border-t border-border pt-5">
                  <p className="font-display text-lg font-bold">{ar ? item.name_ar : item.name_en}</p>
                  <p className="mt-1 text-sm text-muted-foreground">{ar ? item.role_ar : item.role_en}</p>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>

        <div className="relative mt-2 flex items-center gap-1.5">
          {list.map((item, i) => (
            <button
              key={item.name_en}
              type="button"
              onClick={() => go(i)}
              aria-label={ar ? `اذهب إلى شهادة ${item.name_ar}` : `Go to ${item.name_en}’s testimonial`}
              aria-current={i === index}
              className="group grid min-h-11 flex-1 place-items-center"
            >
              <span
                className={`block h-1 w-full rounded-full transition-colors motion-reduce:transition-none ${
                  i === index
                    ? "bg-primary shadow-[0_0_14px_oklch(72.3%_0.181_48.5/0.8)]"
                    : "bg-white/15 group-hover:bg-white/35"
                }`}
              />
            </button>
          ))}
        </div>
        <p className="relative text-center text-xs text-muted-foreground">
          {ar ? "اسحب أو استخدم الأسهم للتنقل بين الشهادات" : "Drag or use the arrows to move between testimonies"}
        </p>
      </Reveal>
    </section>
  );
}
