import { motion, useScroll } from "motion/react";
import { useRef } from "react";
import type { Lang } from "@/lib/content.types";
import { localized } from "@/lib/content.types";
import type { Tables } from "@/integrations/supabase/types";
import { SectionShell } from "@/components/ui/section-shell";
import { Reveal } from "@/components/ui/reveal";

// Process is a scroll-driven timeline fed by process_steps.
export function Process({ section, steps, lang, pillars = [] }: { section: Tables<"sections">; steps: Tables<"process_steps">[]; lang: Lang; pillars?: Tables<"pillars">[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 70%", "end 60%"] });
  return <SectionShell id="process" eyebrow={localized(section, "eyebrow", lang)} title={localized(section, "headline", lang)} sub={localized(section, "sub", lang)}><div ref={ref} className="relative ms-2 border-s border-border ps-6 sm:ms-4 sm:ps-8 md:ms-8 md:ps-14"><motion.div className="absolute -start-px top-0 h-full w-0.5 origin-top bg-primary" style={{ scaleY: scrollYProgress }} />{steps.map((step, index) => <Reveal key={step.id} className="relative border-b border-border py-6 last:border-0 sm:py-9"><span className="absolute -start-[2.05rem] top-8 size-3 sm:-start-[2.55rem] sm:top-11 rounded-full border-2 border-background bg-primary md:-start-[4.05rem]" /><div className="grid gap-4 md:grid-cols-[0.15fr_0.3fr_0.55fr]"><span className="bidi-num font-display text-3xl text-primary sm:text-4xl">0{index + 1}</span><h3 className="font-display text-3xl sm:text-4xl">{localized(step, "title", lang)}</h3><p className="max-w-xl text-base leading-8 text-muted-foreground">{localized(step, "description", lang)}</p></div></Reveal>)}</div>{pillars.length ? <div className="mt-10 grid border-t border-border sm:mt-14 sm:grid-cols-2 lg:grid-cols-4">{pillars.map((pillar, index) => <Reveal key={pillar.id} delay={index * 0.07} className="border-b border-border p-5 sm:border-e sm:p-6"><span className="bidi-num text-xs text-primary">0{index + 1}</span><h3 className="mt-4 text-sm font-semibold uppercase ltr:tracking-[0.08em]">{localized(pillar, "title", lang)}</h3><p className="mt-2 text-base leading-8 text-muted-foreground">{localized(pillar, "description", lang)}</p></Reveal>)}</div> : null}</SectionShell>;
}
