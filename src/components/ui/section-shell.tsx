import type { ReactNode } from "react";
import { AnimatedHeading } from "./motion-extras";

// Section heading block: eyebrow + title + lead. The title owns the
// section-heading motion alone — no Reveal wrapper around it (that was
// the double-motion defect). Eyebrow and lead are static by rule.
// Rhythm comes from the section tokens (--section-pad /
// --section-pad-compact / --section-head-gap in styles.css); the
// data-tv-section-shell marker is the choreography anchor
// (src/components/ui/scroll-choreography.tsx) — decorative layers
// inside may parallax, the heading block itself never scrubs.
// A leading case number or range ("02 — Sectors", "01 — 04") is isolated
// LTR so RTL bidi never renders it reversed ("04 — 01").
function EyebrowText({ text }: { text: string }) {
  const match = text.match(/^(\d+(?:\s—\s\d+)?)(.*)$/s);
  if (!match) return <>{text}</>;
  return (
    <>
      <bdi dir="ltr" className="tabular-nums">
        {match[1]}
      </bdi>
      {match[2]}
    </>
  );
}

export function SectionShell({
  id,
  eyebrow,
  title,
  sub,
  children,
  action,
  className = "",
  level = 2,
  density = "standard",
}: {
  id?: string;
  eyebrow: string;
  title: string;
  sub?: string;
  children: ReactNode;
  action?: ReactNode;
  className?: string;
  level?: 1 | 2;
  density?: "standard" | "compact";
}) {
  return (
    <section
      id={id}
      data-tv-section-shell=""
      data-tv-density={density}
      className={`section-shell relative ${density === "compact" ? "section-rhythm-compact" : "section-rhythm"} ${className}`}
    >
      <div className="container-site">
        <div className="section-head">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="min-w-0">
              <div className="mb-3 flex items-center gap-4 md:mb-5">
                <span aria-hidden className="eyebrow-line h-px w-10 shrink-0 bg-primary" />
                <p className="eyebrow">
                  <EyebrowText text={eyebrow} />
                </p>
              </div>
              <AnimatedHeading
                as={level === 1 ? "h1" : "h2"}
                text={title}
                className={`max-w-5xl ${level === 1 ? "type-display" : "type-title"}`}
              />
              {sub ? (
                <p className="type-lead mt-3 max-w-2xl text-muted-foreground md:mt-6">{sub}</p>
              ) : null}
            </div>
            {action}
          </div>
        </div>
        {children}
      </div>
    </section>
  );
}
