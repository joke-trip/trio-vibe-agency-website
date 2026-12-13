import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Lang } from "@/lib/content.types";

// Trio cube: a real rotating triangular prism — three faces
// (identity / content / growth) joined edge to edge. Drag with mouse or
// touch to spin it; it snaps to the nearest face and syncs the service
// index. Arabic is never split or letter-spaced; reduced motion stops
// the turn and the idle sway.
const FACES = [
  { en: "Identity", ar: "هوية", line_en: "A mark people recognise.", line_ar: "علامة يتعرّف عليها الناس." },
  { en: "Content", ar: "محتوى", line_en: "An offer people understand.", line_ar: "عرض يفهمه الناس بسرعة." },
  { en: "Growth", ar: "نمو", line_en: "Results you can measure.", line_ar: "نتائج تستطيع قياسها." },
] as const;

// Face width 160px; apothem = width / (2 * tan(60deg)) ≈ 46px, so the
// three faces meet at shared vertical edges instead of floating apart.
const FACE_W = 160;
const APOTHEM = 46;

export function TrioCube({ active, lang, onSelect }: { active: number; lang: Lang; onSelect?: (index: number) => void }) {
  const ar = lang === "ar";
  const reduced = useReducedMotion();
  const [drag, setDrag] = useState<number | null>(null);
  const startX = useRef(0);
  const moved = useRef(false);
  const dragRef = useRef<number | null>(null);
  const face = FACES[active] ?? FACES[0];
  const baseRotation = -active * 120;
  const rotation = drag ?? baseRotation;

  // Keep the nearest-face snap in sync if the parent changes the tab.
  useEffect(() => { setDrag(null); }, [active]);

  const snap = (deg: number) => {
    const nearest = Math.round(-deg / 120);
    const index = ((nearest % 3) + 3) % 3;
    setDrag(null);
    if (index !== active) onSelect?.(index);
  };

  return (
    <div className="flex flex-col items-center gap-3" aria-label={ar ? `مكعب Trio: ${face.ar}` : `Trio cube: ${face.en}`}>
      <div
        role="slider"
        aria-label={ar ? "اسحب لتدوير مكعب Trio" : "Drag to rotate the Trio cube"}
        aria-valuemin={1}
        aria-valuemax={3}
        aria-valuenow={active + 1}
        aria-valuetext={ar ? face.ar : face.en}
        tabIndex={0}
        className="relative cursor-grab touch-pan-y select-none rounded-3xl outline-none focus-visible:ring-2 focus-visible:ring-primary active:cursor-grabbing"
        style={{ width: FACE_W + 56, height: 196, perspective: "900px" }}
        onPointerDown={(e) => { startX.current = e.clientX; moved.current = false; (e.target as HTMLElement).setPointerCapture?.(e.pointerId); }}
        onPointerMove={(e) => {
          if (e.buttons !== 1) return;
          const dx = e.clientX - startX.current;
          if (Math.abs(dx) > 4) moved.current = true;
          if (moved.current) { dragRef.current = baseRotation + dx * 0.55; setDrag(dragRef.current); }
        }}
        onPointerUp={() => { if (dragRef.current !== null) snap(dragRef.current); dragRef.current = null; }}
        onPointerCancel={() => { dragRef.current = null; setDrag(null); }}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
            e.preventDefault();
            const dir = (e.key === "ArrowRight" ? 1 : -1) * (ar ? -1 : 1);
            onSelect?.(((active + dir) % 3 + 3) % 3);
          }
        }}
      >
        {/* floor shadow */}
        <div aria-hidden className="absolute bottom-1 left-1/2 h-5 w-36 -translate-x-1/2 rounded-full bg-black/60 blur-md" />
        <div
          aria-hidden
          className="absolute left-1/2 top-3"
          style={{
            width: FACE_W,
            height: 168,
            marginLeft: -FACE_W / 2,
            transformStyle: "preserve-3d",
            transform: `rotateX(-8deg) rotateY(${rotation - 22}deg)`,
            transition: drag !== null || reduced ? "none" : "transform 0.7s cubic-bezier(0.16, 1, 0.3, 1)",
          }}
        >
          {FACES.map((f, i) => (
            <div
              key={f.en}
              className="absolute inset-0 grid place-items-center overflow-hidden rounded-2xl border text-center"
              style={{
                transform: `rotateY(${i * 120}deg) translateZ(${APOTHEM}px)`,
                filter: i === active ? "none" : "brightness(0.55)",
                borderColor: i === active ? "var(--primary)" : "var(--border)",
                background: i === active
                  ? "linear-gradient(150deg, color-mix(in oklab, var(--primary) 32%, var(--card)), var(--card) 72%)"
                  : "linear-gradient(150deg, color-mix(in oklab, var(--primary) 10%, var(--card)), var(--card) 78%)",
                boxShadow: "inset 0 1px 0 rgb(255 255 255 / 0.14), inset 0 -18px 28px rgb(0 0 0 / 0.45)",
              }}
            >
              <span className="px-3">
                <span className="bidi-num block text-xs font-bold text-primary">0{i + 1}</span>
                <span className="mt-1 block font-display text-2xl font-bold leading-tight">{ar ? f.ar : f.en}</span>
                <span className="mt-2 block text-xs leading-5 text-muted-foreground">{ar ? f.line_ar : f.line_en}</span>
              </span>
            </div>
          ))}
        </div>
      </div>
      <div className="flex items-center gap-2">
        <button type="button" aria-label={ar ? "الوجه السابق" : "Previous face"} onClick={() => onSelect?.(((active - 1) % 3 + 3) % 3)} className="grid size-11 place-items-center rounded-full border border-border text-primary transition-colors hover:border-primary focus-visible:outline-2 focus-visible:outline-primary">
          <ChevronRight className="size-5 rtl:hidden" /><ChevronLeft className="hidden size-5 rtl:block" />
        </button>
        <p className="min-w-28 text-center text-sm font-semibold text-primary" aria-live="polite">{ar ? face.line_ar : face.line_en}</p>
        <button type="button" aria-label={ar ? "الوجه التالي" : "Next face"} onClick={() => onSelect?.((active + 1) % 3)} className="grid size-11 place-items-center rounded-full border border-border text-primary transition-colors hover:border-primary focus-visible:outline-2 focus-visible:outline-primary">
          <ChevronLeft className="size-5 rtl:hidden" /><ChevronRight className="hidden size-5 rtl:block" />
        </button>
      </div>
    </div>
  );
}
