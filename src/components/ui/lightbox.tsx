import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ChevronLeft, ChevronRight, X, ZoomIn, ZoomOut } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { Lang } from "@/lib/content.types";

// Accessible image lightbox: Esc/backdrop close, arrow + swipe navigation,
// focus trapped on the dialog, scroll locked, caption from the image's own
// alt text (client/service where the data carries it, never invented).
// Zoom is transform-only: double-tap/double-click toggles 1x/2x at the
// tapped point, pinch scales 1x-3x, one finger drags while zoomed, and
// +/-/0 keys plus zoom buttons cover keyboard and switch users. Swipe
// navigation only runs at 1x, so panning never flips the image.
// Minimal item shape: archive Media rows satisfy it as-is, and case
// galleries map onto it (Arabic variant + separate caption preserved),
// so every gallery shares this one dialog instead of rebuilding it.
export type LightboxItem = {
  id?: string;
  src: string;
  src_ar?: string;
  alt_en: string;
  alt_ar: string;
  caption_en?: string;
  caption_ar?: string;
  width?: number | null;
  height?: number | null;
  w?: number;
  h?: number;
  webpSrcSet?: string | undefined;
  avifSrcSet?: string | undefined;
};

export function Lightbox({
  items,
  index,
  lang,
  onClose,
  onIndex,
  total,
}: {
  items: LightboxItem[];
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
  const [zoom, setZoom] = useState({ scale: 1, x: 0, y: 0, ox: 50, oy: 50 });
  const [gesturing, setGesturing] = useState(false);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const pinch = useRef<{
    dist: number;
    scale: number;
    cx: number;
    cy: number;
    x: number;
    y: number;
  } | null>(null);
  const drag = useRef<{
    x: number;
    y: number;
    ox: number;
    oy: number;
    moved: boolean;
    at: number;
  } | null>(null);
  const lastTap = useRef<{ x: number; y: number; at: number } | null>(null);
  const suppressSwipeUntil = useRef(0);
  const open = index !== null && items[index] !== undefined;
  const step = useCallback(
    (dir: 1 | -1) => {
      if (index === null) return;
      onIndex((index + dir + items.length) % items.length);
    },
    [index, items.length, onIndex],
  );

  // Open/close lifecycle only: scroll lock + focus in, focus back out.
  // Kept separate from the key handler so stepping between images never
  // runs the cleanup and steals focus back to the thumbnail.
  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    returnFocusRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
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
      if (e.key === "+" || e.key === "=")
        setZoom((z) => ({ ...z, scale: Math.min(3, z.scale * 1.5) }));
      if (e.key === "-" || e.key === "_")
        setZoom((z) => {
          const scale = Math.max(1, z.scale / 1.5);
          return scale === 1 ? { scale: 1, x: 0, y: 0, ox: 50, oy: 50 } : { ...z, scale };
        });
      if (e.key === "0") setZoom({ scale: 1, x: 0, y: 0, ox: 50, oy: 50 });
      // Keyboard arrows match the visible buttons' positions: in RTL
      // "previous" sits at the right with a right-pointing chevron and
      // "next" at the left, so ArrowRight = previous, ArrowLeft = next
      // (same convention as the proof carousel). LTR is the mirror.
      if (e.key === "ArrowRight") step(ar ? -1 : 1);
      if (e.key === "ArrowLeft") step(ar ? 1 : -1);
      if (e.key === "Tab") {
        const focusables = document.querySelectorAll<HTMLElement>(
          "[data-lightbox] button, [data-lightbox] a[href]",
        );
        if (!focusables.length) return;
        const first = focusables[0]!;
        const last = focusables[focusables.length - 1]!;
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose, step, ar]);

  // Every image starts unzoomed, including after arrow/swipe steps.
  useEffect(() => {
    setZoom({ scale: 1, x: 0, y: 0, ox: 50, oy: 50 });
    pointers.current.clear();
    pinch.current = null;
    drag.current = null;
    lastTap.current = null;
  }, [index, open]);

  const clampZoom = (scale: number, x: number, y: number) => {
    const limit = Math.max(0, (scale - 1) * 220);
    return {
      scale,
      x: Math.min(limit, Math.max(-limit, x)),
      y: Math.min(limit, Math.max(-limit, y)),
    };
  };
  const toggleZoom = (clientX: number, clientY: number, rect: DOMRect) => {
    setZoom((z) =>
      z.scale > 1
        ? { scale: 1, x: 0, y: 0, ox: 50, oy: 50 }
        : {
            scale: 2,
            x: 0,
            y: 0,
            ox: rect.width
              ? Math.min(100, Math.max(0, ((clientX - rect.left) / rect.width) * 100))
              : 50,
            oy: rect.height
              ? Math.min(100, Math.max(0, ((clientY - rect.top) / rect.height) * 100))
              : 50,
          },
    );
  };
  const zoomBy = (factor: number) =>
    setZoom((z) => {
      const scale = Math.min(3, Math.max(1, z.scale * factor));
      return scale === 1
        ? { scale: 1, x: 0, y: 0, ox: 50, oy: 50 }
        : { ...z, ...clampZoom(scale, z.x, z.y) };
    });

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture?.(e.pointerId);
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    setGesturing(true);
    if (pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()] as [
        { x: number; y: number },
        { x: number; y: number },
      ];
      pinch.current = {
        dist: Math.hypot(a.x - b.x, a.y - b.y) || 1,
        scale: zoom.scale,
        cx: (a.x + b.x) / 2,
        cy: (a.y + b.y) / 2,
        x: zoom.x,
        y: zoom.y,
      };
      drag.current = null;
    } else if (pointers.current.size === 1) {
      drag.current = {
        x: e.clientX,
        y: e.clientY,
        ox: zoom.x,
        oy: zoom.y,
        moved: false,
        at: Date.now(),
      };
    }
  };
  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!pointers.current.has(e.pointerId)) return;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pinch.current && pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()] as [
        { x: number; y: number },
        { x: number; y: number },
      ];
      const start = pinch.current;
      const scale = Math.min(
        3,
        Math.max(1, (start.scale * Math.hypot(a.x - b.x, a.y - b.y)) / start.dist),
      );
      setZoom((z) => ({
        ...z,
        ...clampZoom(
          scale,
          start.x + (a.x + b.x) / 2 - start.cx,
          start.y + (a.y + b.y) / 2 - start.cy,
        ),
      }));
    } else if (drag.current) {
      const dx = e.clientX - drag.current.x;
      const dy = e.clientY - drag.current.y;
      if (Math.hypot(dx, dy) > 6) drag.current.moved = true;
      if (zoom.scale <= 1) return;
      setZoom((z) => ({
        ...z,
        ...clampZoom(z.scale, drag.current!.ox + dx, drag.current!.oy + dy),
      }));
    }
  };
  const onPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const wasDrag = drag.current;
    if (pinch.current) suppressSwipeUntil.current = Date.now() + 400;
    pointers.current.delete(e.pointerId);
    if (pointers.current.size < 2) pinch.current = null;
    if (pointers.current.size === 0) {
      setGesturing(false);
      drag.current = null;
      setZoom((z) => (z.scale < 1.05 ? { scale: 1, x: 0, y: 0, ox: 50, oy: 50 } : z));
      // Double-tap (touch has no reliable dblclick): two short, still
      // taps close together toggle zoom at the tapped point.
      if (e.pointerType === "touch" && wasDrag && !wasDrag.moved && Date.now() - wasDrag.at < 300) {
        const prev = lastTap.current;
        if (
          prev &&
          Date.now() - prev.at < 350 &&
          Math.hypot(e.clientX - prev.x, e.clientY - prev.y) < 48
        ) {
          lastTap.current = null;
          suppressSwipeUntil.current = Date.now() + 400;
          toggleZoom(e.clientX, e.clientY, e.currentTarget.getBoundingClientRect());
        } else {
          lastTap.current = { x: e.clientX, y: e.clientY, at: Date.now() };
        }
      }
    }
  };

  const item = open ? items[index] : undefined;
  const stripArchive = (text: string) =>
    text
      .replace(/\s*من أرشيف أعمال Trio Vibe$/, "")
      .replace(/\s*from the Trio Vibe work archive$/, "");
  const alt = item ? stripArchive(ar ? item.alt_ar : item.alt_en) : "";
  const caption = item
    ? stripArchive((ar ? item.caption_ar : item.caption_en) ?? (ar ? item.alt_ar : item.alt_en))
    : "";
  const itemSrc = item ? (ar && item.src_ar ? item.src_ar : item.src) : "";
  const useSrcSets = !(ar && item?.src_ar);

  // Portal to <body>: rendered in place, the dialog sat inside the
  // page's stacking contexts (reveal transforms, z-[1] content wrapper)
  // and the fixed site header painted over its top bar on iPhone —
  // counter over the logo, close X over the menu button. At body level
  // with z-[120] the viewer is above the header (z-50), its backdrop is
  // fully opaque (a 92% black let the dimmed header show through in the
  // same strip), and on phones its top bar sits below the header's
  // safe-area strip so counter/X never share the logo/burger row.
  if (typeof document === "undefined") return null;
  return createPortal(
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
          className="fixed inset-0 z-[120] flex flex-col bg-[#050403] p-4 pb-[calc(1rem+env(safe-area-inset-bottom))] pt-[calc(5.75rem+env(safe-area-inset-top))] sm:p-8 sm:pt-[calc(2rem+env(safe-area-inset-top))]"
          onClick={onClose}
          onTouchStart={(e) => {
            touchX.current = e.touches[0]?.clientX ?? null;
          }}
          onTouchEnd={(e) => {
            const start = touchX.current;
            const end = e.changedTouches[0]?.clientX;
            touchX.current = null;
            if (
              zoom.scale > 1 ||
              Date.now() < suppressSwipeUntil.current ||
              start === null ||
              end === undefined ||
              Math.abs(end - start) < 48
            )
              return;
            step(end < start ? (ar ? -1 : 1) : ar ? 1 : -1);
          }}
        >
          <div className="relative z-10 mx-auto flex w-full max-w-5xl items-center justify-between gap-3">
            <p className="rounded-full bg-black/60 px-3 py-1 text-sm text-white/90">
              <span className="bidi-num" dir="ltr">
                {index + 1} / {total ?? items.length}
              </span>
            </p>
            <button
              ref={closeRef}
              type="button"
              onClick={onClose}
              aria-label={ar ? "إغلاق" : "Close"}
              className="btn-icon shrink-0"
            >
              <X className="size-5" />
            </button>
          </div>
          <motion.figure
            key={item.id ?? item.src}
            initial={reduced ? false : { opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="mx-auto flex min-h-0 w-full max-w-5xl flex-1 flex-col items-center justify-center overflow-hidden py-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div
              className={`max-w-full touch-none select-none ${zoom.scale > 1 ? "cursor-grab active:cursor-grabbing" : "cursor-zoom-in"}`}
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={onPointerUp}
              onPointerCancel={onPointerUp}
              onDoubleClick={(e) =>
                toggleZoom(e.clientX, e.clientY, e.currentTarget.getBoundingClientRect())
              }
            >
              <picture className="contents">
                {useSrcSets && item.avifSrcSet ? (
                  <source type="image/avif" srcSet={item.avifSrcSet} sizes="100vw" />
                ) : null}
                {useSrcSets && item.webpSrcSet ? (
                  <source type="image/webp" srcSet={item.webpSrcSet} sizes="100vw" />
                ) : null}
                <img
                  src={itemSrc}
                  alt={alt}
                  width={item.width ?? item.w}
                  height={item.height ?? item.h}
                  loading="eager"
                  decoding="async"
                  draggable={false}
                  className="max-h-[54dvh] w-auto max-w-full rounded-[24px] border border-white/15 object-contain will-change-transform sm:max-h-[62dvh]"
                  style={{
                    transform: `translate(${zoom.x}px, ${zoom.y}px) scale(${zoom.scale})`,
                    transformOrigin: `${zoom.ox}% ${zoom.oy}%`,
                    transition:
                      gesturing || reduced
                        ? "none"
                        : "transform 0.3s cubic-bezier(0.16, 1, 0.3, 1)",
                  }}
                />
              </picture>
            </div>
            {caption ? (
              <figcaption className="relative z-10 mt-4 max-w-2xl rounded-2xl bg-black/60 px-4 py-2 text-center text-base leading-7 text-white/90">
                {caption}
              </figcaption>
            ) : null}
          </motion.figure>
          <div
            className="relative z-10 mx-auto flex w-full max-w-5xl items-center justify-center gap-3"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => step(-1)}
              aria-label={ar ? "الصورة السابقة" : "Previous image"}
              className="btn-icon btn-icon-lg"
            >
              {ar ? <ChevronRight className="size-6" /> : <ChevronLeft className="size-6" />}
            </button>
            <button
              type="button"
              onClick={() => zoomBy(1 / 1.5)}
              disabled={zoom.scale <= 1}
              aria-label={ar ? "تصغير الصورة" : "Zoom out"}
              className="btn-icon btn-icon-lg"
            >
              <ZoomOut className="size-6" />
            </button>
            <button
              type="button"
              onClick={() => zoomBy(1.5)}
              disabled={zoom.scale >= 3}
              aria-label={ar ? "تكبير الصورة" : "Zoom in"}
              className="btn-icon btn-icon-lg"
            >
              <ZoomIn className="size-6" />
            </button>
            <button
              type="button"
              onClick={() => step(1)}
              aria-label={ar ? "الصورة التالية" : "Next image"}
              className="btn-icon btn-icon-lg"
            >
              {ar ? <ChevronLeft className="size-6" /> : <ChevronRight className="size-6" />}
            </button>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>,
    document.body,
  );
}
