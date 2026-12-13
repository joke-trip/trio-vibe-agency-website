import { motion, useReducedMotion, useScroll } from "motion/react";
import { useRef } from "react";
import type { Lang } from "@/lib/content.types";
import { localized } from "@/lib/content.types";
import type { Tables } from "@/integrations/supabase/types";
import { SectionShell } from "@/components/ui/section-shell";
import { Reveal } from "@/components/ui/reveal";

// Process is a scroll-driven timeline fed by process_steps.
export function Process({ section, steps, lang }: { section: Tables<"sections">; steps: Tables<"process_steps">[]; lang: Lang }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 70%", "end 60%"] });
  return <SectionShell id="process" eyebrow={localized(section, "eyebrow", lang)} title={localized(section, "headline", lang)} sub={localized(section, "sub", lang)}><div ref={ref} className="relative ms-2 border-s border-border ps-6 sm:ms-4 sm:ps-8 md:ms-8 md:ps-14"><motion.div className="absolute -start-px top-0 h-full w-0.5 origin-top bg-primary" style={{ scaleY: reduced ? 1 : scrollYProgress }} />{steps.map((step, index) => <Reveal key={step.id} className="relative border-b border-border py-3 last:border-0 sm:py-9"><span className="absolute -start-[1.875rem] top-8 size-3 sm:-start-[2.375rem] sm:top-11 rounded-full border-2 border-background bg-primary md:-start-[3.875rem]" /><div className="grid grid-cols-[auto_1fr] items-baseline gap-x-3 gap-y-1 sm:gap-4 md:grid-cols-[0.15fr_0.3fr_0.55fr]"><span className="bidi-num font-display text-2xl text-primary sm:text-4xl">0{index + 1}</span><h3 className="font-display text-2xl sm:text-4xl">{localized(step, "title", lang)}</h3><p className="col-span-2 max-w-xl text-base leading-7 line-clamp-2 md:col-span-1 sm:line-clamp-none sm:leading-8 text-muted-foreground">{localized(step, "description", lang)}</p></div></Reveal>)}</div></SectionShell>;
}
