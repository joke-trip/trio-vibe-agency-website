import type { ReactNode } from "react";
import { Reveal } from "./reveal";
import { AnimatedHeading } from "./motion-extras";
import { MafiaSeal, type MafiaIconName } from "./mafia-icons";

export function SectionShell({
  id,
  eyebrow,
  title,
  sub,
  children,
  className = "",
  level = 2,
  icon = "wax-seal",
}: {
  id?: string;
  eyebrow: string;
  title: string;
  sub?: string;
  children: ReactNode;
  className?: string;
  level?: 1 | 2;
  icon?: MafiaIconName;
}) {
  return (
    <section id={id} className={`section-shell relative py-5 sm:py-8 lg:py-10 ${className}`}>
      <div className="container-site">
        <Reveal>
          <div className="mb-5 md:mb-7">
            <div className="mb-3 flex items-center gap-3.5 md:mb-5">
              <MafiaSeal name={icon} size={20} />
              <p className="eyebrow">{eyebrow}</p>
              <span aria-hidden className="eyebrow-line h-px flex-1 bg-gradient-to-r from-primary/50 to-transparent rtl:bg-gradient-to-l" />
            </div>
            <AnimatedHeading
              as={level === 1 ? "h1" : "h2"}
              text={title}
              className={`max-w-5xl font-display font-bold leading-[1.26] rtl:leading-[1.45] ${level === 1 ? "text-[clamp(2.1rem,4.6vw,3.4rem)]" : "text-[clamp(1.75rem,4.5vw,2.75rem)]"}`}
            />
            {sub ? (
              <p className="mt-3 max-w-2xl text-base leading-8 text-muted-foreground md:mt-6 md:text-lg">
                {sub}
              </p>
            ) : null}
          </div>
        </Reveal>
        {children}
      </div>
    </section>
  );
}

/** Chapter divider: the family council's acts, one rhythm site-wide. */
export function MafiaChapter({
  icon,
  label,
}: {
  icon: MafiaIconName;
  label: string;
}) {
  return (
    <div className="container-site" aria-hidden>
      <div className="mafia-chapter">
        <span className="mafia-chapter-label">
          <MafiaSeal name={icon} size={18} />
          {label}
        </span>
      </div>
    </div>
  );
}
