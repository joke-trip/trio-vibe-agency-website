import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { useCallback, useEffect, useRef } from "react";
import type { Lang, Media } from "@/lib/content.types";

// Accessible image lightbox: Esc/backdrop close, arrow + swipe navigation,
// focus trapped on the dialog, scroll locked, caption from the image's own
// alt text (client/service where the data carries it, never invented).
export function Lightbox({ items, index, lang, onClose, onIndex, total }: {
  items: Media[];
  total?: number;
  index: number | null;
  lang: Lang;
  onClose: () => void;
  onIndex: (index: number) => void;
}) {
  const ar = lang === "ar";
  const reduced = useReducedMotion();
  const closeRef = useRef<HTMLButtonElement>(null);
  const returnFocusRef = useRef<HTMLElement | null>(null);
  const touchX = useRef<number | null>(null);
  const open = index !== null && items[index] !== undefined;
  const step = useCallback((dir: 1 | -1) => {
    if (index === null) return;
    onIndex((index + dir + items.length) % items.length);
  }, [index, items.length, onIndex]);

  // Open/close lifecycle only: scroll lock + focus in, focus back out.
  // Kept separate from the key handler so stepping between images never
  // runs the cleanup and steals focus back to the thumbnail.
  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    returnFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    closeRef.current?.focus();
    return () => {
      document.body.style.overflow = prevOverflow;
      returnFocusRef.current?.focus();
      returnFocusRef.current = null;
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") step(ar ? -1 : 1);
      if (e.key === "ArrowLeft") step(ar ? 1 : -1);
      if (e.key === "Tab") {
        const focusables = document.querySelectorAll<HTMLElement>("[data-lightbox] button, [data-lightbox] a[href]");
        if (!focusables.length) return;
        const first = focusables[0]!;
        const last = focusables[focusables.length - 1]!;
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose, step, ar]);

  const item = open ? items[index] : undefined;
  const caption = item ? (ar ? item.alt_ar : item.alt_en)
    .replace(/\s*من أرشيف أعمال Trio Vibe$/, "")
    .replace(/\s*from the Trio Vibe work archive$/, "") : "";

  return (
    <AnimatePresence>
      {open && item ? (
        <motion.div
          data-lightbox
          role="dialog"
          aria-modal="true"
          aria-label={caption || (ar ? "صورة من أعمالنا" : "Work image")}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduced ? 0 : 0.25 }}
          className="fixed inset-0 z-[95] flex flex-col bg-black/92 p-4 pb-[calc(1rem+env(safe-area-inset-bottom))] pt-[calc(1rem+env(safe-area-inset-top))] backdrop-blur-md sm:p-8"
          onClick={onClose}
          onTouchStart={(e) => { touchX.current = e.touches[0]?.clientX ?? null; }}
          onTouchEnd={(e) => {
            const start = touchX.current;
            const end = e.changedTouches[0]?.clientX;
            touchX.current = null;
            if (start === null || end === undefined || Math.abs(end - start) < 48) return;
            step(end < start ? (ar ? -1 : 1) : (ar ? 1 : -1));
          }}
        >
          <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-3">
            <p className="text-sm text-white/80"><span className="bidi-num" dir="ltr">{index + 1} / {total ?? items.length}</span></p>
            <button ref={closeRef} type="button" onClick={onClose} aria-label={ar ? "إغلاق" : "Close"} className="size-11 grid place-items-center rounded-full border border-primary/45 bg-black/60 text-white backdrop-blur-md transition-[transform,border-color,color] duration-300 hover:border-primary hover:text-primary hover:shadow-[0_0_24px_-8px_oklch(72.3%_0.181_48.5/0.8)] focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary active:scale-[0.97] motion-reduce:transition-none motion-reduce:active:scale-100 cursor-pointer">
              <X className="size-5" />
            </button>
          </div>
          <motion.figure
            key={item.id}
            initial={reduced ? false : { opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="mx-auto flex w-full max-w-5xl flex-1 flex-col items-center justify-center py-4"
            onClick={(e) => e.stopPropagation()}
          >
            <picture className="contents">
              {item.avifSrcSet ? <source type="image/avif" srcSet={item.avifSrcSet} sizes="100vw" /> : null}
              {item.webpSrcSet ? <source type="image/webp" srcSet={item.webpSrcSet} sizes="100vw" /> : null}
              <img src={item.src} alt={caption} width={item.width} height={item.height} loading="eager" decoding="async" className="max-h-[62dvh] w-auto max-w-full rounded-[24px] border border-white/15 object-contain" />
            </picture>
            {caption ? <figcaption className="mt-4 max-w-2xl text-center text-base leading-7 text-white/90">{caption}</figcaption> : null}
          </motion.figure>
          <div className="mx-auto flex w-full max-w-5xl items-center justify-center gap-3" onClick={(e) => e.stopPropagation()}>
            <button type="button" onClick={() => step(-1)} aria-label={ar ? "الصورة السابقة" : "Previous image"} className="size-12 grid place-items-center rounded-full border border-primary/45 bg-black/60 text-white backdrop-blur-md transition-[transform,border-color,color] duration-300 hover:border-primary hover:text-primary hover:shadow-[0_0_24px_-8px_oklch(72.3%_0.181_48.5/0.8)] focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary active:scale-[0.97] motion-reduce:transition-none motion-reduce:active:scale-100 cursor-pointer">
              {ar ? <ChevronRight className="size-6" /> : <ChevronLeft className="size-6" />}
            </button>
            <button type="button" onClick={() => step(1)} aria-label={ar ? "الصورة التالية" : "Next image"} className="size-12 grid place-items-center rounded-full border border-primary/45 bg-black/60 text-white backdrop-blur-md transition-[transform,border-color,color] duration-300 hover:border-primary hover:text-primary hover:shadow-[0_0_24px_-8px_oklch(72.3%_0.181_48.5/0.8)] focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary active:scale-[0.97] motion-reduce:transition-none motion-reduce:active:scale-100 cursor-pointer">
              {ar ? <ChevronLeft className="size-6" /> : <ChevronRight className="size-6" />}
            </button>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
