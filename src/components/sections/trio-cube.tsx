import { useReducedMotion } from "motion/react";
import type { Lang } from "@/lib/content.types";

// Trio cube: one mechanism, three faces (identity / content / growth).
// The cube turns to the active service group; copy stays readable text,
// Arabic is never split or letter-spaced, and reduced motion stops the turn.
const FACES = [
  { en: "Identity", ar: "هوية", line_en: "A mark people recognise.", line_ar: "علامة يتعرّف عليها الناس.", rotate: "rotateY(0deg)" },
  { en: "Content", ar: "محتوى", line_en: "An offer people understand.", line_ar: "عرض يفهمه الناس بسرعة.", rotate: "rotateY(-120deg)" },
  { en: "Growth", ar: "نمو", line_en: "Results you can measure.", line_ar: "نتائج تستطيع قياسها.", rotate: "rotateY(-240deg)" },
] as const;

export function TrioCube({ active, lang }: { active: number; lang: Lang }) {
  const ar = lang === "ar";
  const reduced = useReducedMotion();
  const face = FACES[active] ?? FACES[0];
  return (
    <div className="flex items-center gap-4" aria-label={ar ? `مكعب Trio: ${face.ar}` : `Trio cube: ${face.en}`}>
      <div className="relative size-20 shrink-0 sm:size-28" style={{ perspective: "640px" }} aria-hidden>
        <div
          className="absolute inset-0"
          style={{
            transformStyle: "preserve-3d",
            transform: `translateZ(-44px) ${face.rotate}`,
            transition: reduced ? "none" : "transform 0.65s cubic-bezier(0.16, 1, 0.3, 1)",
          }}
        >
          {FACES.map((f, i) => (
            <div
              key={f.en}
              className={`absolute inset-0 grid place-items-center rounded-2xl border text-center backdrop-blur-sm ${i === active ? "border-primary bg-primary/15" : "border-border bg-card/80"}`}
              style={{ transform: `rotateY(${i * 120}deg) translateZ(44px)`, backfaceVisibility: "hidden" }}
            >
              <span className="px-2">
                <span className="bidi-num block text-[11px] font-bold text-primary">0{i + 1}</span>
                <span className="mt-1 block font-display text-lg font-bold leading-tight">{ar ? f.ar : f.en}</span>
              </span>
            </div>
          ))}
        </div>
      </div>
      <p className="hidden min-w-0 text-sm font-semibold leading-6 text-primary sm:block" aria-live="polite">{ar ? face.line_ar : face.line_en}</p>
    </div>
  );
}
