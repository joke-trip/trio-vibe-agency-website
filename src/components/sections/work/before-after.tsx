import { ChevronsLeftRight } from "lucide-react";
import { useRef, useState } from "react";
import type { Lang } from "@/lib/content.types";
import type { CaseGalleryImage } from "@/lib/case-studies-detail";
import { localSrcSet } from "@/lib/responsive-image";

// Before/after evidence slider, taken from the owner's original site and
// rebuilt in Trio Vibe's investigation identity: the "after" is pinned over
// the "before" and a red thread with a fingerprint handle wipes between
// them. Drag with mouse or touch, or use the accessible range control.
// Pairs are derived from real gallery files (before-*/after-*), never faked.
export type BeforeAfterPair = { key: string; label_en: string; label_ar: string; before: CaseGalleryImage; after: CaseGalleryImage };

const pairLabels: Record<string, { en: string; ar: string }> = {
  home: { en: "Homepage", ar: "الصفحة الرئيسية" },
  courses: { en: "Course cards", ar: "كروت الكورسات" },
  "course-page": { en: "Course page", ar: "صفحة الكورس" },
  mobile: { en: "Mobile", ar: "الموبايل" },
};

export function beforeAfterPairs(gallery: CaseGalleryImage[]): BeforeAfterPair[] {
  const pairs: BeforeAfterPair[] = [];
  for (const img of gallery) {
    const match = img.src.match(/before-([a-z-]+)\.svg$/);
    if (!match) continue;
    const key = match[1]!;
    const after = gallery.find((g) => g.src.endsWith(`after-${key}.svg`));
    if (!after) continue;
    const label = pairLabels[key] ?? { en: key, ar: key };
    pairs.push({ key, label_en: label.en, label_ar: label.ar, before: img, after });
  }
  return pairs;
}

export function BeforeAfter({ pairs, lang }: { pairs: BeforeAfterPair[]; lang: Lang }) {
  const ar = lang === "ar";
  const [pairIndex, setPairIndex] = useState(0);
  const [pos, setPos] = useState(50);
  const frameRef = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);
  const pair = pairs[pairIndex] ?? pairs[0]!;

  const setFromClientX = (clientX: number) => {
    const rect = frameRef.current?.getBoundingClientRect();
    if (!rect) return;
    // In RTL the wipe still follows the finger: position is physical.
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setPos(Math.min(96, Math.max(4, pct)));
  };

  return (
    <div>
      {pairs.length > 1 ? (
        <div className="mb-3 flex flex-wrap gap-1.5" role="group" aria-label={ar ? "اختار شاشة المقارنة" : "Choose comparison screen"}>
          {pairs.map((p, i) => (
            <button
              key={p.key}
              type="button"
              aria-pressed={i === pairIndex}
              onClick={() => { setPairIndex(i); setPos(50); }}
              className={`min-h-11 rounded-full border px-4 text-sm font-semibold transition-colors motion-reduce:transition-none ${
                i === pairIndex ? "btn-chip-active" : "btn-chip"
              }`}
            >
              {ar ? p.label_ar : p.label_en}
            </button>
          ))}
        </div>
      ) : null}

      <div
        ref={frameRef}
        dir="ltr"
        className="before-after relative select-none overflow-hidden rounded-2xl border border-border bg-black"
        style={{ touchAction: "pan-y", cursor: "ew-resize" }}
        onPointerDown={(event) => {
          dragging.current = true;
          event.currentTarget.setPointerCapture(event.pointerId);
          setFromClientX(event.clientX);
        }}
        onPointerMove={(event) => { if (dragging.current) setFromClientX(event.clientX); }}
        onPointerUp={() => { dragging.current = false; }}
        onPointerCancel={() => { dragging.current = false; }}
      >
        <img
          src={pair.before.src}
          srcSet={localSrcSet(pair.before.src)}
          sizes="(max-width: 768px) 100vw, 960px"
          alt={ar ? pair.before.alt_ar : pair.before.alt_en}
          width={pair.before.w}
          height={pair.before.h}
          loading="lazy"
          decoding="async"
          fetchPriority="low"
          draggable={false}
          className="aspect-[16/10] w-full object-cover object-top grayscale-[35%]"
        />
        <img
          src={pair.after.src}
          srcSet={localSrcSet(pair.after.src)}
          sizes="(max-width: 768px) 100vw, 960px"
          alt={ar ? pair.after.alt_ar : pair.after.alt_en}
          width={pair.after.w}
          height={pair.after.h}
          loading="lazy"
          decoding="async"
          fetchPriority="low"
          draggable={false}
          className="absolute inset-0 aspect-[16/10] h-full w-full object-cover object-top"
          style={{ clipPath: `inset(0 0 0 ${pos}%)` }}
        />
        <span className="absolute start-3 top-3 rounded-full bg-black/75 px-3 py-1 text-xs font-black text-white/90">
          {ar ? "قبل" : "Before"}
        </span>
        <span className="absolute end-3 top-3 -rotate-3 rounded border-2 border-primary/90 bg-black/55 px-2.5 py-0.5 text-xs font-black uppercase text-primary">
          {ar ? "بعد" : "After"}
        </span>
        <span aria-hidden className="before-after-thread" style={{ left: `${pos}%` }}>
          <span className="before-after-handle">
            <ChevronsLeftRight className="size-5" />
          </span>
        </span>
      </div>

      <label className="mt-3 flex items-center gap-3 text-sm font-semibold text-muted-foreground">
        <span>{ar ? "قبل" : "Before"}</span>
        <input
          type="range"
          min={4}
          max={96}
          value={Math.round(pos)}
          onChange={(event) => setPos(Number(event.target.value))}
          aria-label={ar ? `مقارنة قبل وبعد: ${pair.label_ar}` : `Before and after comparison: ${pair.label_en}`}
          className="before-after-range min-h-11 flex-1"
        />
        <span className="text-primary">{ar ? "بعد" : "After"}</span>
      </label>
      <p className="mt-1 text-center text-xs text-muted-foreground">
        {ar ? "اسحب الخيط الأحمر لترى الفرق بنفسك" : "Drag the red thread to see the difference yourself"}
      </p>
    </div>
  );
}
